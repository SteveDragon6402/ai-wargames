import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  let body: { text?: string };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Malformed JSON" }, { status: 400 });
  }
  return NextResponse.json({
    helpDe: "Formuliere klarer: Beleg nennen, dann Frage. Soft Help gibt keine Mystery-Lösung.",
    en: "State the evidence, then ask. Soft help never dumps the mystery solution.",
    echo: typeof body.text === "string" ? body.text.slice(0, 200) : "",
  });
}
