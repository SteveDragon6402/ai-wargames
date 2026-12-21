"use client";

import { looksTargetLanguage } from "./looks";
import type { StayTrackId } from "./types";

let playing: HTMLAudioElement | null = null;
let ticket = 0;
let inflight: AbortController | null = null;
let audioCtx: AudioContext | null = null;
let sources: AudioBufferSourceNode[] = [];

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
}

export function stopStayHearing() {
  ticket += 1;
  silence();
}

export async function hearStay(
  track: StayTrackId,
  character: string,
  text: string,
  stems: readonly string[],
  notLanguage: string,
): Promise<string | null> {
  const line = text.trim();
  if (!line) return "Say something.";
  if (stems.length && !looksTargetLanguage(line, stems)) return notLanguage;
  const mine = ++ticket;
  silence();
  const controller = new AbortController();
  inflight = controller;
  let response: Response;
  try {
    response = await fetch(`/api/stay/${track}/voice`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ character, text: line }),
      signal: controller.signal,
    });
  } catch {
    return mine === ticket ? "No connection." : null;
  }
  if (mine !== ticket) return null;
  if (!response.ok) {
    const data = (await response.json().catch(() => null)) as { error?: string; note?: string } | null;
    if (data?.note === "muted") return null;
    return data?.error ?? "The voice didn't come through.";
  }
  const reader = response.body?.getReader();
  if (!reader) return "The voice didn't come through.";
  const rate = Number(response.headers.get("x-sample-rate")) || 24000;
  const ctx = audioCtx ?? new AudioContext();
  audioCtx = ctx;
  if (ctx.state === "suspended") await ctx.resume().catch(() => undefined);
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
      await new Promise<void>((resolve) => setTimeout(resolve, remainingMs + 80));
    }
  }
  return null;
}
