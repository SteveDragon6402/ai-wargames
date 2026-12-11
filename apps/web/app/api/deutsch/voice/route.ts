import { NextResponse } from "next/server";

/** Voice parity hook — TTS wired later. */
export async function POST() {
  return NextResponse.json({ ok: true, audio: null, note: "Voice stub for deutsch parity." });
}
