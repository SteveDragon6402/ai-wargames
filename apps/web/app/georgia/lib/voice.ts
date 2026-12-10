"use client";

let playing: HTMLAudioElement | null = null;
let ticket = 0;
let inflight: AbortController | null = null;
let audioCtx: AudioContext | null = null;
let sources: AudioBufferSourceNode[] = [];
let resolveWaiters: (() => void)[] = [];

function silence() {
  inflight?.abort();
  inflight = null;
  for (const source of sources) {
    try {
      source.stop();
    } catch {
      /* already finished */
    }
  }
  sources = [];
  if (playing) {
    playing.pause();
    playing.src = "";
    playing = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
  const list = resolveWaiters;
  resolveWaiters = [];
  for (const fn of list) fn();
}

export function stopHearing() {
  ticket += 1;
  silence();
}

function ensureAudio() {
  if (typeof window === "undefined") return;
  try {
    if (!audioCtx && typeof AudioContext !== "undefined") audioCtx = new AudioContext();
    if (audioCtx?.state === "suspended") void audioCtx.resume().catch(() => undefined);
  } catch {
    /* ignore */
  }
}

/** Browser speech fallback when ElevenLabs fails (latin or ka). */
function speakBrowser(text: string): Promise<string | null> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return Promise.resolve("No voice available.");
  }
  return new Promise((resolve) => {
    const utter = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const ka = voices.find((v) => /ka(-|_|$)|georgian/i.test(`${v.lang} ${v.name}`));
    if (ka) utter.voice = ka;
    utter.lang = ka?.lang || (/[\u10A0-\u10FF]/.test(text) ? "ka-GE" : "en-US");
    utter.rate = 0.92;
    utter.onend = () => resolve(null);
    utter.onerror = () => resolve("The voice couldn't play.");
    window.speechSynthesis.speak(utter);
  });
}

async function playPcm(response: Response, mine: number): Promise<string | null> {
  const reader = response.body?.getReader();
  if (!reader) return "The voice didn't come through.";
  const rate = Number(response.headers.get("x-sample-rate")) || 24000;
  const ctx = audioCtx ?? new AudioContext();
  audioCtx = ctx;
  if (ctx.state === "suspended") {
    await Promise.race([ctx.resume().catch(() => undefined), new Promise<void>((r) => setTimeout(r, 350))]);
  }
  let pending = new Uint8Array(0);
  let next = ctx.currentTime + 0.02;
  let lastSource: AudioBufferSourceNode | null = null;
  while (true) {
    const { done, value } = await reader.read();
    if (mine !== ticket) {
      await reader.cancel().catch(() => undefined);
      return null;
    }
    if (done) break;
    if (!value?.length) continue;
    const merged = new Uint8Array(pending.length + value.length);
    merged.set(pending);
    merged.set(value, pending.length);
    const usable = merged.length - (merged.length % 2);
    pending = merged.slice(usable);
    if (usable < 2) continue;
    const samples = usable / 2;
    const buffer = ctx.createBuffer(1, samples, rate);
    const channel = buffer.getChannelData(0);
    const view = new DataView(merged.buffer, merged.byteOffset, usable);
    for (let i = 0; i < samples; i++) channel[i] = view.getInt16(i * 2, true) / 32768;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    const start = Math.max(next, ctx.currentTime);
    source.start(start);
    next = start + buffer.duration;
    sources.push(source);
    lastSource = source;
  }
  if (lastSource && mine === ticket) {
    const remainingMs = Math.max(0, (next - ctx.currentTime) * 1000);
    if (remainingMs > 20) {
      await new Promise<void>((resolve) => {
        const timer = setTimeout(resolve, remainingMs + 120);
        const finish = () => {
          clearTimeout(timer);
          resolve();
        };
        resolveWaiters.push(finish);
        lastSource.onended = finish;
      });
    }
  }
  return null;
}

/** Overnight mute: set NEXT_PUBLIC_GEORGIA_VOICE_MUTE=1 (cloud Runtime Secret / env) so Roleplay skips ElevenLabs; unset for morning. */
const VOICE_MUTED = process.env.NEXT_PUBLIC_GEORGIA_VOICE_MUTE === "1";

/** True when autoplay + Hear are silenced. Letter tiles still render; clicks soft-no-op with muted UI. */
export function isGeorgiaVoiceMuted(): boolean {
  return VOICE_MUTED;
}

/** Prefer Mkhedruli for TTS when available. No-ops when NEXT_PUBLIC_GEORGIA_VOICE_MUTE=1 (incl. auto-play + Hear again). */
export async function hear(character: string, text: string, fallbackLatin?: string): Promise<string | null> {
  if (VOICE_MUTED) return null;
  const line = text.trim();
  if (!line) return "Say something.";
  ensureAudio();
  const mine = ++ticket;
  silence();

  const controller = new AbortController();
  inflight = controller;
  try {
    const response = await fetch("/api/georgia/voice", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ character, text: line }),
      signal: controller.signal,
    });
    if (mine !== ticket) return null;
    if (!response.ok) {
      return speakBrowser(line || fallbackLatin || "");
    }
    if ((response.headers.get("content-type") ?? "").includes("mpeg")) {
      const url = URL.createObjectURL(await response.blob());
      if (mine !== ticket) {
        URL.revokeObjectURL(url);
        return null;
      }
      const audio = new Audio(url);
      playing = audio;
      return new Promise<string | null>((resolve) => {
        const done = () => {
          URL.revokeObjectURL(url);
          if (playing === audio) playing = null;
          resolve(null);
        };
        resolveWaiters.push(done);
        audio.onended = done;
        audio.onerror = () => {
          URL.revokeObjectURL(url);
          if (playing === audio) playing = null;
          void speakBrowser(fallbackLatin || line).then(resolve);
        };
        audio.play().catch(() => {
          URL.revokeObjectURL(url);
          if (playing === audio) playing = null;
          void speakBrowser(fallbackLatin || line).then(resolve);
        });
      });
    }
    return playPcm(response, mine);
  } catch {
    if (mine !== ticket) return null;
    return speakBrowser(fallbackLatin || line);
  }
}

export interface GeorgiaTalkTurn {
  who: "you" | "them";
  text: string;
  audio?: string;
  latinHint?: string;
  pointed?: string;
  gesture?: string;
}

export interface GeorgiaTalkReply {
  line: string;
  audio: string;
  latinHint?: string;
  phrases: { latin: string; en: string; ka?: string }[];
  goalsDone: string[];
  /** Object ids the NPC handed the guest (On your table). */
  handed: string[];
  error?: string;
}

export async function talkGeorgia(body: {
  sceneId: string;
  role: string;
  who: string;
  history: GeorgiaTalkTurn[];
  said: string;
  context: string;
  opening?: boolean;
  knownLatin?: string[];
  helpDirective?: string;
  goalsDone?: string[];
  difficulty?: "gentle" | "steady" | "stretch";
  pointed?: string;
  gesture?: string;
}): Promise<GeorgiaTalkReply> {
  const empty: GeorgiaTalkReply = { line: "", audio: "", phrases: [], goalsDone: [], handed: [] };
  try {
    const response = await fetch("/api/georgia/talk", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await response.json().catch(() => null)) as Partial<GeorgiaTalkReply> | null;
    if (!response.ok) return { ...empty, error: data?.error ?? "They didn't answer." };
    return {
      line: data?.line ?? "",
      audio: data?.audio ?? data?.line ?? "",
      latinHint: data?.latinHint,
      phrases: Array.isArray(data?.phrases) ? data.phrases : [],
      goalsDone: Array.isArray(data?.goalsDone) ? data.goalsDone.filter((id): id is string => typeof id === "string") : [],
      handed: Array.isArray(data?.handed)
        ? data.handed.filter((id): id is string => typeof id === "string")
        : [],
      error: data?.line ? undefined : data?.error,
    };
  } catch {
    return { ...empty, error: "No connection." };
  }
}
