import { NextRequest, NextResponse } from "next/server";
import type Anthropic from "@anthropic-ai/sdk";
import { anthropicClient, createMessage, toolUses } from "@/lib/anthropic";
import { georgiaObjectById } from "@/app/georgia/content/objects";
import { sceneById } from "@/app/georgia/content/scenes";
import {
  canonicalizePhrase,
  canonicalizePracticeItem,
  canonicalizeTouristLatin,
  sanitizeTouristLatin,
} from "@/app/georgia/lib/review-canon";

export const maxDuration = 60;

interface Body {
  lines?: { role?: string; text?: string; pointed?: string }[];
  scene?: string;
}

const SAID = ["Understood", "Close", "English", "Unclear", "Georgian"] as const;

const TOOL: Anthropic.Tool = {
  name: "debrief",
  description: "Record the review and coaching notes for this Georgian tourist conversation.",
  input_schema: {
    type: "object",
    properties: {
      glosses: {
        type: "array",
        description: "One entry per NPC line, using the index given.",
        items: {
          type: "object",
          properties: { index: { type: "integer" }, en: { type: "string" } },
          required: ["index", "en"],
        },
      },
      yours: {
        type: "array",
        description: "One entry per player line, using the index given.",
        items: {
          type: "object",
          properties: {
            index: { type: "integer" },
            said: {
              type: "string",
              enum: [...SAID],
              description: "Understood if the Georgian moved the conversation. Georgian if words are Georgian. Close if almost. English if English. Unclear if unclear.",
            },
            note: { type: "string", description: "One or two sentences. Quote the short latin Georgian they could say next time." },
            en: { type: "string", description: "Plain English translation of this player line." },
            latin: {
              type: "string",
              description: "The shortest tourist latin Georgian for this line when they spoke English. Few words.",
            },
          },
          required: ["index", "said", "note", "en"],
        },
      },
      analysis: {
        type: "string",
        description: "Three to five sentences of plain prose about this conversation.",
      },
      phrases: {
        type: "array",
        description: "Three to five short reusable tourist Georgian phrases from this scene.",
        items: {
          type: "object",
          properties: { latin: { type: "string" }, ka: { type: "string" }, en: { type: "string" } },
          required: ["latin", "en"],
        },
      },
      tip: { type: "string", description: "One concrete sentence for next time, in English." },
      errors: {
        type: "array",
        description: "Up to 3 things to type again from this conversation.",
        items: {
          type: "object",
          properties: {
            topic: { type: "string" },
            said: { type: "string" },
            correct: { type: "string", description: "Shortest latin Georgian they should type." },
          },
          required: ["topic", "said", "correct"],
        },
      },
    },
    required: ["glosses", "yours", "analysis", "phrases", "tip"],
  },
};

function asArray<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value.filter((item) => item && typeof item === "object") as T[];
  if (typeof value === "string") {
    try {
      return asArray<T>(JSON.parse(value));
    } catch {
      return [];
    }
  }
  return [];
}

function looksGeorgianOrLatinTourist(text: string): boolean {
  if (/[\u10A0-\u10FF]/.test(text)) return true;
  // Rough: short latin tourist words without many English function words.
  const lower = text.toLowerCase();
  if (/\b(the|and|what|where|please|hello|thank|water|food|yes|no|i|you|do|don't|dont)\b/.test(lower) && !/[\u10A0-\u10FF]/.test(text)) {
    // May still be mixed; if clearly English sentence, false.
    if (/\b(i|you|we|they|is|are|was|have|want|need|can|could|would)\b/.test(lower)) return false;
  }
  return /[a-z]/i.test(text);
}

export async function POST(req: NextRequest) {
  const client = anthropicClient();
  if ("error" in client) return NextResponse.json({ error: client.error }, { status: 500 });
  const body = (await req.json().catch(() => null)) as Body | null;
  const sceneId = typeof body?.scene === "string" ? body.scene : "cabin_day1";
  const scene = sceneById(sceneId);
  const who = scene?.npcName ?? "Them";
  const desc = scene ? `${scene.title} (${scene.place})` : "a Georgian tourist conversation";

  const lines = (Array.isArray(body?.lines) ? body.lines : [])
    .map((line, index) => {
      const pointed = typeof line?.pointed === "string" ? georgiaObjectById(line.pointed) : undefined;
      return {
        index,
        role: line?.role === "gerard" || line?.role === "them" ? "them" : "you",
        text: typeof line?.text === "string" ? line.text.slice(0, 400) : "",
        pointed: pointed ? `${pointed.en} (${pointed.latin})` : "",
      };
    })
    .filter((line) => line.text.trim() || line.pointed)
    .slice(-60);

  if (!lines.length) {
    return NextResponse.json({
      glosses: [],
      yours: [],
      phrases: [],
      tip: "",
      analysis: "",
      practice: [],
      englishFixes: [],
    });
  }

  const script = lines
    .map((line) => {
      const doing = line.pointed ? `pointing at ${line.pointed}` : "";
      const said = line.text.trim();
      const bodyText = [doing ? `(${doing})` : "", said].filter(Boolean).join(" ");
      return `[${line.index}] ${line.role === "them" ? who : "You"}: ${bodyText}`;
    })
    .join("\n");

  const allow = (scene?.allowedLatin ?? []).slice(0, 40).join(", ");
  const response = await createMessage(client, {
    max_tokens: 2000,
    system: `You are a patient Georgian travel tutor reviewing ${desc}.
Cover both sides using the actual words spoken. The student types latin Georgian.

Curriculum latin for this scene (prefer these frozen chunks; do NOT invent grammar):
${allow || "gamarjoba, madloba, tu sheidzleba, ki, ara"}

Hard rules for phrases.latin, yours.latin, and errors.correct:
- Prefer the scene allowlist forms above.
- Thank you = madloba (not gmadlobt / gmadloba).
- Please softener = tu sheidzleba (not gtxovt).
- Do you speak English? = inglisuri itsit (not inglisurad laparakobt).
- The bill, please = angarishi, tu sheidzleba (or bare angarishi) — not angarishi, gtxovt.
- If they already used a curriculum form, do NOT mark it as an error or "upgrade" it to a different invention.

Call debrief with:
- glosses: for every ${who} line, index + natural English.
- yours: for every You line, index, said label, 1-2 sentence coaching note quoting fuller latin Georgian next time, English of what they said.
- yours.latin: when a You line is English, shortest tourist latin for it.
- analysis: three to five sentences; never empty. What worked, what to try.
- phrases: three to five short reusable latin (+ optional ka) with English. Include English-line fixes.
- tip: one concrete next-time sentence.
- errors: up to 3 practice items; said = what they typed; correct = shortest curriculum latin for that meaning.`,
    tools: [TOOL],
    tool_choice: { type: "tool", name: "debrief" },
    messages: [{ role: "user", content: script }],
  });

  if ("error" in response) {
    const englishFixes = lines
      .filter((line) => line.role === "you" && line.text.trim() && !looksGeorgianOrLatinTourist(line.text))
      .map((line) => ({ latin: "gamarjoba", en: line.text.trim().slice(0, 160), ka: "" }))
      .slice(0, 4);
    return NextResponse.json({
      glosses: [],
      yours: [],
      phrases: englishFixes,
      tip: "",
      analysis: englishFixes.length
        ? englishFixes.map((fix) => `You said “${fix.en}” in English. Next time try a short latin line.`).join(" ")
        : "The review didn't come back.",
      practice: [],
      englishFixes,
      error: response.error,
    });
  }

  const input = (toolUses(response)[0]?.input ?? {}) as Record<string, unknown>;
  const rawAnalysis = typeof input.analysis === "string" ? input.analysis.trim() : "";
  const phrases = asArray<{ latin?: string; ka?: string; en?: string }>(input.phrases)
    .filter((p) => typeof p.latin === "string" && typeof p.en === "string")
    .slice(0, 6)
    .map((p) => {
      const canon = canonicalizePhrase({
        latin: String(p.latin),
        en: String(p.en),
        ka: typeof p.ka === "string" ? p.ka : "",
      });
      return { latin: canon.latin, ka: canon.ka, en: canon.en };
    })
    .filter((p) => p.latin);

  const modelYours = asArray<{ index?: number; latin?: unknown }>(input.yours);
  const englishFixes = lines
    .filter((line) => line.role === "you" && line.text.trim() && !/[\u10A0-\u10FF]/.test(line.text) && /\b(i|you|we|the|want|please|hello|thank|water|food)\b/i.test(line.text))
    .map((line) => {
      const fromModel = modelYours.find((item) => item.index === line.index);
      const latin = typeof fromModel?.latin === "string" ? canonicalizeTouristLatin(fromModel.latin) : "";
      if (!latin) return null;
      return { latin: latin.slice(0, 80), en: line.text.trim().slice(0, 160), ka: "" };
    })
    .filter((item): item is { latin: string; en: string; ka: string } => Boolean(item))
    .slice(0, 6);

  const practice = asArray<{ topic?: unknown; said?: unknown; correct?: unknown }>(input.errors)
    .filter((item) => typeof item.said === "string" && typeof item.correct === "string" && String(item.correct).trim())
    .map((item) =>
      canonicalizePracticeItem({
        topic: typeof item.topic === "string" ? item.topic : "",
        said: sanitizeTouristLatin(String(item.said)),
        correct: String(item.correct),
      }),
    )
    .filter((item): item is { topic: string; said: string; correct: string } => Boolean(item))
    .slice(0, 3);

  /** Soft-replace invented chunks inside coach prose so it matches the drills. */
  function scrubCoachCopy(text: string): string {
    return text
      .replace(/\binglisurad\s+laparakobt\??/gi, "inglisuri itsit")
      .replace(/\bgtxovt\b/gi, "tu sheidzleba")
      .replace(/\bgmadlobt\b/gi, "madloba")
      .replace(/\bgmadloba\b/gi, "madloba");
  }

  let analysis = scrubCoachCopy(rawAnalysis).slice(0, 1200);
  if (!analysis) {
    analysis = englishFixes.length
      ? englishFixes.map((fix) => `You said “${fix.en}” in English. Next time, say “${fix.latin}”.`).join(" ")
      : "You kept the conversation going. Next time, try one short latin Georgian line from below.";
  }

  return NextResponse.json({
    glosses: asArray<{ index?: number; en?: string }>(input.glosses)
      .filter((g) => Number.isInteger(g.index) && typeof g.en === "string")
      .map((g) => ({ index: g.index as number, en: String(g.en).slice(0, 400) })),
    yours: asArray<{ index?: number; said?: unknown; note?: string; en?: unknown }>(input.yours)
      .filter((item) => Number.isInteger(item.index) && typeof item.note === "string")
      .map((item) => ({
        index: item.index as number,
        said: typeof item.said === "string" ? item.said : "Close",
        note: scrubCoachCopy(String(item.note)).slice(0, 400),
        en: typeof item.en === "string" ? item.en.slice(0, 300) : "",
      })),
    phrases,
    tip: typeof input.tip === "string" ? scrubCoachCopy(input.tip.trim()).slice(0, 300) : "",
    analysis,
    practice,
    englishFixes,
  });
}
