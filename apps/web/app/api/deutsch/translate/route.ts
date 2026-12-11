import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  let body: { text?: string };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Malformed JSON" }, { status: 400 });
  }
  const text = typeof body.text === "string" ? body.text.trim().slice(0, 500) : "";
  return NextResponse.json({
    de: text,
    en: text
      ? "(Translate stub — use SelectionMenu pattern later; meaning aid only, not mystery spoilers.)"
      : "",
  });
}
