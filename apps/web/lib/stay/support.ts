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
import type { StayTrackId } from "./types";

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
): Promise<Record<string, unknown> | { error: string; status: number }> {
  const client = anthropicClient();
  if ("error" in client) return { error: client.error, status: 503 };
  const response = await createMessage(client, {
    max_tokens: 700,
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

export async function handleStayCoach(track: StayTrackId, body: Record<string, unknown>) {
  const pack = stayPack(track);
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
