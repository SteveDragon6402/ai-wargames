import { NextResponse } from "next/server";
import { loadAppEnv } from "@/lib/load-app-env";
import { stayPack } from "./packs";
import type { StayTrackId } from "./types";

const PCM = { "content-type": "application/octet-stream", "x-sample-rate": "24000", "cache-control": "no-store" };
const cache = new Map<string, ArrayBuffer>();

function stripTags(raw: string): string {
  return raw
    .replace(/\*[^*]{1,80}\*/g, " ")
    .replace(/\[[^\]]{1,64}\]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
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

export async function handleStayVoice(track: StayTrackId, body: { character?: unknown; text?: unknown }) {
  loadAppEnv();
  const pack = stayPack(track);
  if (process.env[pack.muteEnv] === "1") {
    return NextResponse.json({ ok: true, audio: null, note: "muted" });
  }
  const character = typeof body.character === "string" ? body.character.trim().slice(0, 32) : pack.hostId;
  const text = typeof body.text === "string" ? stripTags(body.text).slice(0, 500) : "";
  if (!text) return NextResponse.json({ error: "Say something." }, { status: 400 });

  const voice = pack.voices[character] ?? pack.voices[pack.hostId];
  const key = process.env.ELEVENLABS_API_KEY?.trim();
  if (!key) {
    return NextResponse.json({ error: "Voice is not configured." }, { status: 503 });
  }

  const cacheKey = `${track}:${pack.ttsModel}:${pack.languageCode}:${voice}:${text}`;
  const cached = cache.get(cacheKey);
  if (cached) {
    return new NextResponse(cached, { headers: PCM });
  }

  const url = `https://api.elevenlabs.io/v1/text-to-speech/${voice}/stream?output_format=pcm_24000`;
  const payload = JSON.stringify({
    text,
    model_id: pack.ttsModel,
    language_code: pack.languageCode,
    voice_settings: { stability: 0.42, similarity_boost: 0.75, style: 0.08 },
  });
  const res = await fetch(url, {
    method: "POST",
    headers: { "xi-api-key": key, "content-type": "application/json" },
    body: payload,
  });
  if (!res.ok || !res.body) {
    return NextResponse.json({ error: "The voice didn't come through." }, { status: 502 });
  }
  const buffer = await collect(res.body);
  if (cache.size > 40) cache.clear();
  cache.set(cacheKey, buffer);
  return new NextResponse(buffer, { headers: PCM });
}
