import { NextRequest, NextResponse } from "next/server";
import { anthropicClient, createMessage, textOf } from "@/lib/anthropic";

export const maxDuration = 30;

/** Georgian (Mkhedruli or latin) and English of one highlighted line. */
export async function POST(req: NextRequest) {
  const client = anthropicClient();
  if ("error" in client) return NextResponse.json({ error: client.error }, { status: 500 });

  let text = "";
  try {
    const body = (await req.json()) as { text?: unknown };
    text = typeof body.text === "string" ? body.text.trim().slice(0, 400) : "";
  } catch {
    return NextResponse.json({ error: "Nothing to translate." }, { status: 400 });
  }
  if (text.length < 2) return NextResponse.json({ error: "Highlight a little more." }, { status: 400 });

  const system = `You translate one short line for someone learning Georgian for travel. Reply with JSON only, no markdown: {"ka":"...","latin":"...","en":"..."}.
ka is Mkhedruli Georgian when possible (or empty if unknown). latin is roman/latin Georgian. en is English.
If the line is already Georgian (Mkhedruli or latin), keep that and put English in en. If it is English, put Georgian in ka/latin and keep English in en. Keep names. No notes.`;

  const response = await createMessage(client, {
    max_tokens: 300,
    system,
    messages: [{ role: "user", content: text }],
  });
  if ("error" in response) return NextResponse.json({ error: "The translation didn't come through." }, { status: 502 });

  const raw = textOf(response);
  const json = raw.match(/\{[\s\S]*\}/)?.[0] ?? "";
  try {
    const parsed = JSON.parse(json) as { ka?: unknown; latin?: unknown; en?: unknown };
    const ka = typeof parsed.ka === "string" ? parsed.ka.trim().slice(0, 180) : "";
    const latin = typeof parsed.latin === "string" ? parsed.latin.trim().slice(0, 180) : "";
    const en = typeof parsed.en === "string" ? parsed.en.trim().slice(0, 180) : "";
    if (!en || (!ka && !latin)) return NextResponse.json({ error: "The translation didn't come through." }, { status: 502 });
    return NextResponse.json({ ka, latin: latin || ka, en });
  } catch {
    return NextResponse.json({ error: "The translation didn't come through." }, { status: 502 });
  }
}
