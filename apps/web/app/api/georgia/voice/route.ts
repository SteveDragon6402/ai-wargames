import { NextRequest, NextResponse } from "next/server";
import { config as loadDotenv } from "dotenv";
import { resolve } from "node:path";
import {
  GEORGIA_LANGUAGE_CODE,
  GEORGIA_TTS_MODEL,
  georgiaVoiceIdFor,
} from "@/app/georgia/lib/voices";

export const maxDuration = 30;

function refreshEnv(): void {
  try {
    loadDotenv({ path: resolve(process.cwd(), "../../.env"), override: true });
    loadDotenv({ path: resolve(process.cwd(), ".env"), override: true });
  } catch {
    // ignore
  }
}

const PCM = { "content-type": "application/octet-stream", "x-sample-rate": "24000", "cache-control": "no-store" };
const cache = new Map<string, ArrayBuffer>();

function stripTags(raw: string): string {
  return raw
    .replace(/\*[^*]{1,80}\*/g, " ")
    .replace(/\[[^\]]{1,64}\]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Prefer Mkhedruli for pronunciation; latin still works with language_code ka. */
function looksMkhedruli(text: string): boolean {
  return /[\u10A0-\u10FF]/.test(text);
}

async function requestElevenLabs(key: string, voice: string, spokenText: string): Promise<Response> {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${voice}/stream?output_format=pcm_24000`;
  const payload = JSON.stringify({
    text: spokenText,
    model_id: GEORGIA_TTS_MODEL,
    // Enforce Georgian phonology (ignored on multilingual_v2; required intent for v3).
    language_code: GEORGIA_LANGUAGE_CODE,
    voice_settings: {
      stability: 0.42,
      similarity_boost: 0.78,
      style: looksMkhedruli(spokenText) ? 0.15 : 0.05,
    },
  });
  const first = await fetch(url, {
    method: "POST",
    headers: { "xi-api-key": key, "content-type": "application/json" },
    body: payload,
  });
  if (first.ok && first.body) return first;
  if (first.status === 429 || first.status >= 500) {
    await new Promise((r) => setTimeout(r, 350));
    return fetch(url, {
      method: "POST",
      headers: { "xi-api-key": key, "content-type": "application/json" },
      body: payload,
    });
  }
  return first;
}

async function collect(stream: ReadableStream<Uint8Array>): Promise<ArrayBuffer> {
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value?.length) continue;
    chunks.push(value);
    total += value.length;
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.length;
  }
  return merged.buffer;
}

export async function POST(req: NextRequest) {
  refreshEnv();
  const key = process.env.ELEVENLABS_API_KEY?.trim();
  if (!key) return NextResponse.json({ error: "ElevenLabs is not configured." }, { status: 503 });

  let character = "tutor";
  let text = "";
  try {
    const body = (await req.json()) as { character?: unknown; text?: unknown };
    character = typeof body.character === "string" && body.character ? body.character : "tutor";
    text = typeof body.text === "string" ? body.text.trim().slice(0, 800) : "";
  } catch {
    return NextResponse.json({ error: "Say something." }, { status: 400 });
  }

  const spokenText = stripTags(text);
  if (!spokenText) return NextResponse.json({ error: "Say something." }, { status: 400 });

  const voice = georgiaVoiceIdFor(character);
  const cacheKey = `${GEORGIA_TTS_MODEL}:${GEORGIA_LANGUAGE_CODE}:${voice}:${spokenText}`;
  const cached = cache.get(cacheKey);
  if (cached) return new NextResponse(cached, { headers: PCM });

  let spoken: Response;
  try {
    spoken = await requestElevenLabs(key, voice, spokenText);
  } catch {
    return NextResponse.json({ error: "The voice didn't come through." }, { status: 502 });
  }
  if (!spoken.ok || !spoken.body) {
    const errText = await spoken.text().catch(() => "");
    console.error("[georgia/voice] ElevenLabs error:", spoken.status, errText);
    return NextResponse.json({ error: "The voice didn't come through.", status: spoken.status }, { status: 502 });
  }

  const [toClient, toCache] = spoken.body.tee();
  void collect(toCache)
    .then((bytes) => {
      if (!bytes.byteLength) return;
      cache.set(cacheKey, bytes);
      while (cache.size > 60) cache.delete(cache.keys().next().value as string);
    })
    .catch(() => {});
  return new NextResponse(toClient, { headers: PCM });
}
