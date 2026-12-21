import type Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { anthropicClient, createMessage, textOf, toolUses } from "@/lib/anthropic";
import {
  parseStayHelpDecision,
  stayHelpFallback,
  STAY_RESCUE_TOOL,
  type StayHelpRequest,
} from "./help";
import { stayPack } from "./packs";
import type { StaySkill, StayTrackId } from "./types";
import { liveRatings, STAY_SKILLS } from "./world";
import { looksTargetLanguage } from "./looks";

function isToolError(result: Record<string, unknown> | { error: string; status: number }): result is { error: string; status: number } {
  return (
    "error" in result &&
    typeof result.error === "string" &&
    "status" in result &&
    typeof result.status === "number"
  );
}

async function jsonFromTool(
  system: string,
  user: string,
  tool: Anthropic.Tool,
  maxTokens = 700,
): Promise<Record<string, unknown> | { error: string; status: number }> {
  const client = anthropicClient();
  if ("error" in client) return { error: client.error, status: 503 };
  const response = await createMessage(client, {
    max_tokens: maxTokens,
    system,
    tools: [tool],
    tool_choice: { type: "tool", name: tool.name },
    messages: [{ role: "user", content: user }],
  });
  if ("error" in response) return { error: response.error, status: 502 };
  const call = toolUses(response)[0];
  if (call?.input && typeof call.input === "object") return call.input as Record<string, unknown>;
  const text = textOf(response);
  return { text };
}

function asHelpRequest(body: Record<string, unknown>, pack: ReturnType<typeof stayPack>): StayHelpRequest {
  const history = Array.isArray(body.history)
    ? body.history
        .filter((row): row is Record<string, unknown> => Boolean(row && typeof row === "object"))
        .map((row) => ({ who: String(row.who ?? ""), text: String(row.text ?? "").slice(0, 320) }))
        .slice(-18)
    : [];
  const asRows = (value: unknown) =>
    Array.isArray(value)
      ? value
          .filter((row): row is Record<string, unknown> => Boolean(row && typeof row === "object"))
          .map((row) => ({
            id: String(row.id ?? ""),
            label: String(row.label ?? row.id ?? ""),
            qty: Math.max(0, Number(row.qty) || 0),
            unitPriceCents: Math.max(0, Number(row.unitPriceCents) || 0),
          }))
          .filter((row) => row.id)
      : [];
  const catalog = Array.isArray(body.catalog)
    ? body.catalog
        .filter((row): row is Record<string, unknown> => Boolean(row && typeof row === "object"))
        .map((row) => ({
          id: String(row.id ?? ""),
          label: String(row.label ?? row.id ?? ""),
          priceCents: Math.max(0, Number(row.priceCents) || 0),
        }))
        .filter((row) => row.id)
    : [];
  return {
    scene: typeof body.scene === "string" ? body.scene.slice(0, 80) : undefined,
    npcName: typeof body.npcName === "string" ? body.npcName.slice(0, 80) : undefined,
    context: typeof body.context === "string" ? body.context.slice(0, 1000) : undefined,
    history,
    counter: asRows(body.counter),
    basket: asRows(body.basket),
    catalog,
    totalCents: Number(body.totalCents) || 0,
    paidCents: Number(body.paidCents) || 0,
    remainingDueCents: Number(body.remainingDueCents) || 0,
    walletCents: Number(body.walletCents) || 0,
    canEnd: Boolean(body.canEnd),
    blockedReason: typeof body.blockedReason === "string" ? body.blockedReason.slice(0, 240) : undefined,
    playerMessage: typeof body.playerMessage === "string" ? body.playerMessage.slice(0, 400) : undefined,
    helpCount: Number(body.helpCount) || 1,
    forceIntervention: Boolean(body.forceIntervention),
    language: pack.language,
    town: pack.town,
  };
}

export async function handleStayHelp(track: StayTrackId, body: Record<string, unknown>) {
  const pack = stayPack(track);
  const request = asHelpRequest(body, pack);
  const fallback = stayHelpFallback(track, request);
  const client = anthropicClient();
  if ("error" in client) return NextResponse.json(fallback);

  const historyLines = (request.history ?? [])
    .map((turn) => `${turn.who === "you" ? "Student" : request.npcName || "NPC"}: ${turn.text}`)
    .join("\n");
  const counterDesc =
    (request.counter ?? []).map((row) => `${row.qty}x ${row.id} (${row.label})`).join(", ") || "empty";
  const basketDesc =
    (request.basket ?? []).map((row) => `${row.qty}x ${row.id} (${row.label})`).join(", ") || "empty";
  const catalogDesc =
    (request.catalog ?? []).map((row) => `${row.id}: ${row.label}`).join("; ") || "n/a";
  const snapshot = [
    `Stay: ${pack.label} in ${pack.town} (${pack.language})`,
    `Scene: ${request.scene ?? "unknown"} | NPC: ${request.npcName ?? "Villager"}`,
    `Help clicks: ${request.helpCount ?? 1} | forceIntervention: ${request.forceIntervention ? "YES" : "NO"}`,
    request.playerMessage ? `Student's note: "${request.playerMessage}"` : "Student's note: (none)",
    `Can leave (canEnd): ${request.canEnd ? "YES" : "NO"}`,
    `Blocked: ${request.blockedReason || "none"}`,
    `Counter: ${counterDesc}`,
    `Basket: ${basketDesc}`,
    `Catalog: ${catalogDesc}`,
    `Money: total=${request.totalCents} paid=${request.paidCents} due=${request.remainingDueCents} wallet=${request.walletCents}`,
    `Context: ${request.context ?? ""}`,
    `Recent conversation:\n${historyLines || "(none)"}`,
  ].join("\n");

  const result = await jsonFromTool(
    `You are the Rescue & Guidance Agent for ${pack.label}, an immersive ${pack.language} village stay in ${pack.town}.
FIRST RESORT (forceIntervention false, helpCount 1): diagnose, coach, give 1-3 ${pack.language} phrases, optional npcPromptInjection. Do NOT populate overrides unless the state is impossible.
LAST RESORT (forceIntervention true, helpCount >= 2, or the player asks to fix/unlock): you MAY setCounter, setBasket, topUpCents, markPaid, unlockExit.
Phrases must be natural A1 ${pack.language} for this town. Diagnosis and advice in English.`,
    snapshot,
    STAY_RESCUE_TOOL as Anthropic.Tool,
  );
  if (isToolError(result)) return NextResponse.json(fallback);
  const parsed = parseStayHelpDecision(track, request, result);
  if (request.forceIntervention && !request.canEnd) {
    parsed.overrides = {
      ...parsed.overrides,
      unlockExit: true,
      overrideSummary: parsed.overrides?.overrideSummary ?? "Unlocked the scene exit button so you can continue.",
    };
  }
  return NextResponse.json(parsed);
}

function asObjectArray(value: unknown): Record<string, unknown>[] {
  if (!Array.isArray(value)) return [];
  return value.filter((row): row is Record<string, unknown> => Boolean(row && typeof row === "object"));
}

function stayReviewLines(body: Record<string, unknown>) {
  const raw = Array.isArray(body.lines) ? body.lines : [];
  return raw
    .map((row, index) => {
      const item = row && typeof row === "object" ? (row as Record<string, unknown>) : {};
      const role = item.role === "you" || item.who === "you" ? "you" : "them";
      const text = typeof item.text === "string" ? item.text.slice(0, 400) : "";
      return { index, role, text };
    })
    .filter((line) => line.text.trim())
    .slice(-60);
}

export async function handleStayCoach(track: StayTrackId, body: Record<string, unknown>) {
  const pack = stayPack(track);
  const question = typeof body.question === "string" ? body.question.trim().slice(0, 400) : "";
  if (question) {
    const lines = stayReviewLines(body);
    const quotes = Array.isArray(body.quotes)
      ? body.quotes.filter((row): row is string => typeof row === "string").slice(0, 4)
      : [];
    const scene = typeof body.scene === "string" ? body.scene.slice(0, 40) : "host";
    const script = lines.map((line) => `[${line.index}] ${line.role === "you" ? "You" : "Them"}: ${line.text}`).join("\n");
    const result = await jsonFromTool(
      `You are the A1 ${pack.language} coach after a conversation in ${pack.town} (${scene}).
Answer the learner's question about the quoted lines. Reply in English, with the ${pack.language} they should say next time.
Keep it short. Do not invent English L1 grammar lectures.`,
      `Quoted:\n${quotes.map((q) => `“${q}”`).join("\n") || "(none)"}\n\nScene:\n${script || "(empty)"}\n\nQuestion: ${question}`,
      {
        name: "coach_ask",
        description: "Answer a review-coach question.",
        input_schema: {
          type: "object",
          properties: { say: { type: "string" } },
          required: ["say"],
        },
      },
      500,
    );
    if (isToolError(result)) return NextResponse.json({ error: result.error }, { status: result.status });
    return NextResponse.json({ say: String(result.say ?? "").slice(0, 800) });
  }
  const transcript = typeof body.transcript === "string" ? body.transcript.slice(0, 2500) : "";
  const result = await jsonFromTool(
    `You are an A1 ${pack.language} coach after a conversation in ${pack.town}.
Write praise, correction, and reuseNative IN ${pack.language} (short A1 sentences). reuseEn is only an English gloss of reuseNative.
Coach from the learner's actual ${pack.language} lines in the transcript. Never invent English the learner did not say. Never correct English (no "I have 25 years", no "in English we don't use have"). Correct ${pack.language} grammar, usted/Sie, and town phrases they used.
If the transcript is empty, coach a typical ${pack.language} line from this town's café or bakery.`,
    transcript || "(empty)",
    {
      name: "coach",
      description: "Post-scene coach.",
      input_schema: {
        type: "object",
        properties: {
          praise: { type: "string" },
          correction: { type: "string" },
          reuseNative: { type: "string" },
          reuseEn: { type: "string" },
        },
        required: ["praise", "correction", "reuseNative", "reuseEn"],
      },
    },
  );
  if (isToolError(result)) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json(result);
}

export async function handleStayReview(track: StayTrackId, body: Record<string, unknown>) {
  const pack = stayPack(track);
  const lines = stayReviewLines(body);
  if (lines.length) {
    const scene = typeof body.scene === "string" ? body.scene.slice(0, 40) : "host";
    const readingAssist = Boolean(body.readingAssist);
    const playerTexts = lines.filter((line) => line.role === "you").map((line) => line.text);
    const baseline = liveRatings(scene, playerTexts, { readingAssist });
    const exam = pack.id === "espanol" ? "DELE A1" : "Goethe A1";
    const script = lines
      .map((line) => `[${line.index}] ${line.role === "you" ? "You" : "Them"}: ${line.text}`)
      .join("\n");
    const result = await jsonFromTool(
      `You are the ${exam} Teacher & Coach reviewing a conversation in ${pack.town} (${pack.language}), scene ${scene}.
Call debrief with:
- glosses: English for every Them line (use the index).
- yours: for every You line: index, said (Understood/Close/English/Unclear/${pack.language}), note, en, and native (shortest A1 ${pack.language} they should have said).
- analysis: three to five sentences of plain English prose. Never leave this empty.
- phrases: three to five reusable ${pack.language} phrases with English.
- tip: one concrete sentence for next time.
- ratings: integer 0–4 for skills that came up among ${STAY_SKILLS.join(", ")}. 2 = broken ${pack.language} that still works.
- errors: up to 3 mistakes (topic, said, correct) where correct is the shortest A1 ${pack.language} line.
Vous/Sie/usted for the host and shop staff. Tú/du only with young friends.
Never invent English L1 errors. Never treat the learner as studying English.`,
      script,
      {
        name: "debrief",
        description: "In-flow stay review.",
        input_schema: {
          type: "object",
          properties: {
            glosses: {
              type: "array",
              items: {
                type: "object",
                properties: { index: { type: "integer" }, en: { type: "string" } },
                required: ["index", "en"],
              },
            },
            yours: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  index: { type: "integer" },
                  said: { type: "string" },
                  note: { type: "string" },
                  en: { type: "string" },
                  native: { type: "string" },
                },
                required: ["index", "said", "note", "en"],
              },
            },
            analysis: { type: "string" },
            phrases: {
              type: "array",
              items: {
                type: "object",
                properties: { native: { type: "string" }, en: { type: "string" } },
                required: ["native", "en"],
              },
            },
            tip: { type: "string" },
            ratings: {
              type: "object",
              properties: Object.fromEntries(STAY_SKILLS.map((skill) => [skill, { type: "integer", minimum: 0, maximum: 4 }])),
            },
            errors: {
              type: "array",
              items: {
                type: "object",
                properties: { topic: { type: "string" }, said: { type: "string" }, correct: { type: "string" } },
                required: ["said", "correct"],
              },
            },
          },
          required: ["glosses", "yours", "analysis", "phrases", "tip", "ratings"],
        },
      },
      2400,
    );
    const fallbackFixes = playerTexts
      .filter((text) => !looksTargetLanguage(text, pack.stems))
      .slice(0, 4)
      .map((en) => ({ native: pack.id === "espanol" ? "No entiendo." : "Ich verstehe nicht.", en: en.slice(0, 160) }));
    if (isToolError(result)) {
      return NextResponse.json({
        glosses: [],
        yours: [],
        analysis: fallbackFixes.length
          ? fallbackFixes.map((fix) => `You said “${fix.en}”. Next time, say “${fix.native}”.`).join(" ")
          : "The review didn't come back. The scores above are a first pass.",
        phrases: fallbackFixes,
        tip: pack.id === "espanol" ? "Keep one short Spanish line ready." : "Keep one short German line ready.",
        ratings: baseline,
        practice: [],
        englishFixes: fallbackFixes,
        error: result.error,
      });
    }
    const modelRatings: Partial<Record<StaySkill, number>> = {};
    const rawRatings = result.ratings && typeof result.ratings === "object" ? (result.ratings as Record<string, unknown>) : {};
    for (const skill of STAY_SKILLS) {
      const value = Number(rawRatings[skill]);
      if (Number.isFinite(value)) modelRatings[skill] = Math.max(0, Math.min(4, Math.round(value)));
    }
    const ratings = { ...baseline, ...modelRatings };
    if (readingAssist && ratings.listening && ratings.listening > 1) ratings.listening = 1;
    const phrases = asObjectArray(result.phrases)
      .filter((row) => typeof row.native === "string" && typeof row.en === "string")
      .slice(0, 6)
      .map((row) => ({ native: String(row.native).slice(0, 160), en: String(row.en).slice(0, 160) }));
    const yours = asObjectArray(result.yours)
      .filter((row) => Number.isInteger(row.index) && typeof row.note === "string")
      .map((row) => ({
        index: Number(row.index),
        said: String(row.said ?? "Understood").slice(0, 24),
        note: String(row.note).slice(0, 400),
        en: typeof row.en === "string" ? row.en.slice(0, 300) : "",
        native: typeof row.native === "string" ? row.native.slice(0, 120) : "",
      }));
    const englishFixes = [
      ...yours
        .filter((row) => row.native && playerTexts[row.index] && !looksTargetLanguage(lines.find((l) => l.index === row.index)?.text ?? "", pack.stems))
        .map((row) => ({ native: row.native, en: row.en || String(lines.find((l) => l.index === row.index)?.text ?? "") })),
      ...fallbackFixes,
    ].slice(0, 6);
    const practice = asObjectArray(result.errors)
      .filter((row) => typeof row.said === "string" && typeof row.correct === "string")
      .slice(0, 3)
      .map((row) => ({
        topic: typeof row.topic === "string" ? row.topic.slice(0, 60) : "",
        said: String(row.said).slice(0, 200),
        correct: String(row.correct).slice(0, 200),
      }));
    return NextResponse.json({
      glosses: asObjectArray(result.glosses)
        .filter((row) => Number.isInteger(row.index) && typeof row.en === "string")
        .map((row) => ({ index: Number(row.index), en: String(row.en).slice(0, 400) })),
      yours,
      analysis: String(result.analysis ?? "").slice(0, 1200) || "You kept the conversation going. Try one short line from below next time.",
      phrases,
      tip: String(result.tip ?? "").slice(0, 280),
      ratings,
      practice,
      englishFixes,
    });
  }

  const transcript = typeof body.transcript === "string" ? body.transcript.slice(0, 2500) : "";
  const result = await jsonFromTool(
    `A1 ${pack.language} debrief of THIS transcript from ${pack.town}.
summaryEn may be English. phrases[].native must be ${pack.language} lines to keep from the outing (or typical town lines if empty). gap is the ${pack.language} they still need, in ${pack.language} plus a short English gloss if useful.
errors[] are ${pack.language} learner mistakes from this outing (topic, said, correct). gapLessonId is a grammar lesson id they should retry if you can tell.
Never invent English L1 errors. Never treat the learner as speaking English.`,
    transcript || "(empty)",
    {
      name: "review",
      description: "Debrief.",
      input_schema: {
        type: "object",
        properties: {
          summaryEn: { type: "string" },
          phrases: {
            type: "array",
            items: {
              type: "object",
              properties: { native: { type: "string" }, en: { type: "string" } },
              required: ["native", "en"],
            },
          },
          gap: { type: "string" },
          gapLessonId: { type: "string" },
          errors: {
            type: "array",
            items: {
              type: "object",
              properties: {
                topic: { type: "string" },
                said: { type: "string" },
                correct: { type: "string" },
              },
              required: ["said", "correct"],
            },
          },
        },
        required: ["summaryEn", "phrases"],
      },
    },
  );
  if (isToolError(result)) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json(result);
}

export async function handleStayTranslate(track: StayTrackId, body: Record<string, unknown>) {
  const pack = stayPack(track);
  const text = typeof body.text === "string" ? body.text.slice(0, 400) : "";
  const result = await jsonFromTool(
    `Translate between English and ${pack.language} for an A1 guest in ${pack.town}. JSON {native,en}.
If the input is English, native is the ${pack.language} they should say in town (natural A1, not a calque). If the input is ${pack.language}, en is a short gloss. Do not coach English grammar.`,
    text || "(empty)",
    {
      name: "translate",
      description: "Gloss.",
      input_schema: {
        type: "object",
        properties: { native: { type: "string" }, en: { type: "string" } },
        required: ["native", "en"],
      },
    },
  );
  if (isToolError(result)) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json(result);
}
