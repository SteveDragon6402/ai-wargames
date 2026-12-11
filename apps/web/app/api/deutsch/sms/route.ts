import { NextRequest, NextResponse } from "next/server";
import type Anthropic from "@anthropic-ai/sdk";
import { anthropicClient, createMessage, toolUses, textOf } from "@/lib/anthropic";
import { DEUTSCH_SPEECH_RULE, personById } from "@/app/deutsch/content/people";
import { ankeMayNameRheinaue, hasFlag } from "@/app/deutsch/lib/mystery";
import { MAP_DIRECTION_CANON } from "@/app/deutsch/lib/review";
import type { PersonId } from "@/app/deutsch/types";

export const maxDuration = 60;

interface Body {
  threadId?: string;
  personId?: string | null;
  day?: number;
  flags?: string[];
  history?: { from?: string; textDe?: string; outbound?: boolean }[];
  said?: string;
  notebookDigest?: string;
  opinionScore?: number;
}

const SPEAK: Anthropic.Tool = {
  name: "sms_reply",
  description: "Send one German SMS reply in character. Call this.",
  input_schema: {
    type: "object",
    properties: {
      textDe: {
        type: "string",
        description: "German SMS body only. Short (1–3 sentences). No English. No tools/flags talk.",
      },
    },
    required: ["textDe"],
  },
};

export async function POST(req: NextRequest) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Malformed JSON" }, { status: 400 });
  }

  const said = typeof body.said === "string" ? body.said.trim().slice(0, 600) : "";
  if (!said) {
    return NextResponse.json({ error: "Empty SMS" }, { status: 400 });
  }

  const day = typeof body.day === "number" ? body.day : 1;
  const flags = Array.isArray(body.flags) ? body.flags.filter((f) => typeof f === "string") : [];
  const history = Array.isArray(body.history) ? body.history.slice(-20) : [];
  const personId = typeof body.personId === "string" ? (body.personId as PersonId) : null;
  const person = personId ? personById(personId) : undefined;

  const fairPlay = `
HARD SMS RULES (fair-play mystery):
${DEUTSCH_SPEECH_RULE}
- Stay in character. Use notebook/opinion tone if provided.
- Never dump the solution (Rheinaue, kinship, elim list) unprompted.
- Never hand the player the next answer as a gift ("streich X", "der Käufer ist Y", photocopy dumps).
- Confirm only facts the player already earned via flags; otherwise stay suggestive / practical / desk-tone.
- Anke must NEVER name Rheinaue/kinship unless confirm_rheinaue or steen_kinship_unlock (currently: ${
    ankeMayNameRheinaue(flags) ? "ALLOWED" : "FORBIDDEN"
  }).
- Tipster / unknown numbers: cryptic, local, useful as atmosphere — point at places/docs the player can open, never name the buyer.
- Never mention tools, flags, Review, or being an AI.
${MAP_DIRECTION_CANON}
Day ${day}. Thread ${body.threadId ?? "?"}. Flags (private): ${flags.slice(0, 40).join(", ") || "(none)"}.
Opinion score: ${typeof body.opinionScore === "number" ? body.opinionScore : "n/a"}.
Notebook: ${body.notebookDigest?.slice(0, 500) || "(none)"}.
`;

  const client = anthropicClient();
  if ("error" in client) {
    console.warn("[deutsch/sms] offline client", client.error);
    return NextResponse.json({ textDe: offlineSms(personId, day, flags), from: senderName(personId) });
  }

  const speakerLabel = person?.nameDe ?? "Unbekannt";
  const system = person
    ? `${person.systemPrompt}\nYou are texting by SMS (short, phone register). ${fairPlay}`
    : `Du bist eine anonyme Tippgeber:in in Leipzig-Plagwitz (SMS). Knapp, leicht kryptisch, lokal. ${fairPlay}`;

  const transcript = history
    .map((m) => {
      const who = m.outbound ? "Volontär:in" : (m.from || speakerLabel);
      return `${who}: ${m.textDe ?? ""}`;
    })
    .join("\n");

  try {
    const result = await createMessage(client, {
      max_tokens: 400,
      system,
      tools: [SPEAK],
      tool_choice: { type: "tool", name: "sms_reply" },
      messages: [
        {
          role: "user",
          content: `SMS thread.\n${transcript}\n\nVolontär:in just texted: ${said}\nCall sms_reply.`,
        },
      ],
    });
    if ("error" in result) {
      console.warn("[deutsch/sms] createMessage error", result.error);
      return NextResponse.json({ textDe: offlineSms(personId, day, flags), from: senderName(personId) });
    }
    const use = toolUses(result).find((u) => u.name === "sms_reply");
    let textDe =
      typeof use?.input === "object" && use.input && "textDe" in use.input
        ? String((use.input as { textDe?: string }).textDe ?? "")
        : textOf(result);
    textDe = (textDe || offlineSms(personId, day, flags)).trim().slice(0, 600);

    if (personId === "anke" && !ankeMayNameRheinaue(flags) && /rheinaue/i.test(textDe)) {
      textDe = "Dazu spekuliere ich nicht per SMS. Bring Belege.";
    }
    if (/rheinaue/i.test(textDe) && !hasFlag(flags, "confirm_rheinaue") && !personId) {
      textDe = "Schau die Akte. Und den Mietvertrag. Mehr nicht über SMS.";
    }

    return NextResponse.json({ textDe, from: senderName(personId) });
  } catch (err) {
    console.warn("[deutsch/sms] exception", err instanceof Error ? err.message : err);
    return NextResponse.json({ textDe: offlineSms(personId, day, flags), from: senderName(personId) });
  }
}

function senderName(personId: PersonId | null): string {
  if (!personId) return "Unbekannt";
  return personById(personId)?.nameDe ?? "Unbekannt";
}

function offlineSms(personId: PersonId | null, day: number, flags: string[]): string {
  if (!personId) {
    return hasFlag(flags, "archive_flipped")
      ? "Du warst im Archiv. Gut. Zähl nochmal — Index und Inhalt."
      : "Bürgerarchiv: Karte → Treppe → UG Lesesaal. Hafenhalle-Akte. Selbst blättern.";
  }
  if (personId === "mira") {
    return "Per SMS keine Scoop-Dumps. Bring etwas Druckbares — ohne Quelle zu verbrennen.";
  }
  if (personId === "anke") {
    return day >= 2 && !hasFlag(flags, "archive_flipped")
      ? "Archiv zuerst — Karte, Treppe, UG. Ich rate keinen Käufer."
      : "Papiere, keine Theorien. Schreib mir, wenn du was hast.";
  }
  if (personId === "jonas") {
    return "Alles klar. Hör dich um — aber streich nur mit Beleg.";
  }
  return "Mhm. Kurz und auf Deutsch.";
}
