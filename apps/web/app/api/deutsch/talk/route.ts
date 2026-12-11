import { NextRequest, NextResponse } from "next/server";
import type Anthropic from "@anthropic-ai/sdk";
import { anthropicClient, createMessage, toolUses, textOf } from "@/lib/anthropic";
import { DEUTSCH_SPEECH_RULE, personById } from "@/app/deutsch/content/people";
import { ankeMayNameRheinaue, hasFlag } from "@/app/deutsch/lib/mystery";
import { MAP_DIRECTION_CANON } from "@/app/deutsch/lib/review";

export const maxDuration = 60;

interface Turn {
  who?: string;
  text?: string;
}

interface Body {
  personId?: string;
  day?: number;
  flags?: string[];
  history?: Turn[];
  said?: string;
  placeId?: string;
  /** Diegetic desk-review brief when editor interrupted a shortfall draft. */
  editorBriefDe?: string;
}

const SPEAK: Anthropic.Tool = {
  name: "speak",
  description: "Say the German line aloud. Call this last.",
  input_schema: {
    type: "object",
    properties: {
      line: {
        type: "string",
        description: "German chat bubble only. No English. No tool/flag talk.",
      },
    },
    required: ["line"],
  },
};

const NOTE_FACT: Anthropic.Tool = {
  name: "note_fact",
  description: "Record a world fact this character believes (German).",
  input_schema: {
    type: "object",
    properties: { textDe: { type: "string" } },
    required: ["textDe"],
  },
};

const UPDATE_OPINION: Anthropic.Tool = {
  name: "update_opinion",
  description: "Update opinion of the player (-3..+3).",
  input_schema: {
    type: "object",
    properties: {
      score: { type: "integer", minimum: -3, maximum: 3 },
      rationaleDe: { type: "string" },
    },
    required: ["score"],
  },
};

export async function POST(req: NextRequest) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Malformed JSON" }, { status: 400 });
  }

  const personId = body.personId;
  const person = personId ? personById(personId as never) : undefined;
  if (!person || person.id === "kalle") {
    return NextResponse.json({ error: "Unknown person" }, { status: 400 });
  }

  const day = typeof body.day === "number" ? body.day : 1;
  const flags = Array.isArray(body.flags) ? body.flags.filter((f) => typeof f === "string") : [];
  const history = Array.isArray(body.history) ? body.history.slice(-40) : [];
  const said = typeof body.said === "string" ? body.said.trim().slice(0, 800) : "";

  const mysteryHardRules = `
HARD MYSTERY RULES:
- Never dump the solution (buyer name, kinship, elim list) unprompted.
- Never say "strike X" or "the buyer is Y" as a gift.
- Confirm facts only when the player presents/asks correctly (director may have already handled gates).
- Anke must NEVER name Rheinaue or Steen's sister unless flag confirm_rheinaue or steen_kinship_unlock is set (currently: ${ankeMayNameRheinaue(flags) ? "ALLOWED" : "FORBIDDEN"}).
- Clerk: insist file is complete unless player already earned clerk_named_steen (${hasFlag(flags, "clerk_named_steen")}).
- Leyla: do not volunteer missing-memo substance; titled asks are handled server-side.
- Soil agency: never quote other clients.
${DEUTSCH_SPEECH_RULE}
- Never mention tools, flags, Review, or being an AI.
${MAP_DIRECTION_CANON}
Day ${day}. Place: ${body.placeId ?? "?"}. Flags (private): ${flags.slice(0, 40).join(", ") || "(none)"}.
`;

  // After earned present, clerk must not contradict Steen removal.
  if (person.id === "clerk" && hasFlag(flags, "clerk_named_steen")) {
    return NextResponse.json({
      line: fallbackLine(person.id, day, flags),
      flags: [],
    });
  }

  const client = anthropicClient();
  if ("error" in client) {
    return NextResponse.json({
      line: fallbackLine(person.id, day, flags),
      flags: [],
    });
  }

  const deskReview = typeof body.editorBriefDe === "string" && body.editorBriefDe.trim()
    ? `\nDESK REVIEW MODE: You walked over because today's draft falls short. Problems to raise (in character, German, as an editor — never say "reject" or "system"): ${body.editorBriefDe.trim()}
Push for a same-day rewrite. Be concrete. Do not dump mystery solutions.`
    : "";

  const messages: Anthropic.MessageParam[] = [
    {
      role: "user",
      content: `Scene brief for ${person.nameDe}.\n${mysteryHardRules}${deskReview}\nRecent turns:\n${history
        .map((t) => `${t.who === "you" ? "Volontär:in" : person.nameDe}: ${t.text ?? ""}`)
        .join("\n")}\n\nVolontär:in just said: ${said || "(öffnet das Gespräch)"}\nRespond in character with the speak tool.`,
    },
  ];

  try {
    const result = await createMessage(client, {
      max_tokens: 800,
      system: `${person.systemPrompt}\n${mysteryHardRules}${deskReview}`,
      tools: [SPEAK, NOTE_FACT, UPDATE_OPINION],
      tool_choice: { type: "tool", name: "speak" },
      messages,
    });
    if ("error" in result) {
      return NextResponse.json({ line: fallbackLine(person.id, day, flags), flags: [] });
    }

    const uses = toolUses(result);
    const speak = uses.find((u) => u.name === "speak");
    let line =
      typeof speak?.input === "object" && speak.input && "line" in speak.input
        ? String((speak.input as { line?: string }).line ?? "")
        : textOf(result);

    line = (line || fallbackLine(person.id, day, flags)).trim().slice(0, 800);

    if (person.id === "anke" && !ankeMayNameRheinaue(flags) && /rheinaue/i.test(line)) {
      line = "Dazu spekuliere ich nicht. Bring Belege — dann reden wir.";
    }

    return NextResponse.json({ line, flags: [] });
  } catch {
    return NextResponse.json({ line: fallbackLine(person.id, day, flags), flags: [] });
  }
}

function fallbackLine(personId: string, day: number, flags: string[]): string {
  if (personId === "clerk") {
    return hasFlag(flags, "clerk_named_steen")
      ? "Ja — nach Prüfung: zwei Vorgänge wurden von Herrn Steen in die interne Ablage genommen. Mehr steht hier nicht."
      : "Die Akte ist vollständig, soweit sie hier vorliegt.";
  }
  if (personId === "mira") {
    return "Na super. Noch ein Tag ohne Aufmacher. Antworte auf Deutsch — und ohne Quellen zu verbrennen.";
  }
  if (personId === "anke") {
    return day >= 2 && !hasFlag(flags, "archive_flipped")
      ? "Archiv zuerst — Karte, Treppe, UG Lesesaal. Ich rate keinen Käufer."
      : "Papiere, keine Theorien.";
  }
  if (personId === "steen") {
    return "Weitere Auskünfte erteile ich nicht.";
  }
  return "Mhm. Weiter — auf Deutsch.";
}
