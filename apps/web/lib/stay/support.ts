import type Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { anthropicClient, createMessage, textOf, toolUses } from "@/lib/anthropic";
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

export async function handleStayHelp(track: StayTrackId, body: Record<string, unknown>) {
  const pack = stayPack(track);
  const stuck = typeof body.stuck === "string" ? body.stuck.slice(0, 400) : "";
  const result = await jsonFromTool(
    `You are a quiet English rescue for a ${pack.language} village stay in ${pack.town}. Give one short English hint and one ${pack.language} line they can try. Never dump a whole dialogue.`,
    stuck || "The learner is stuck in town.",
    {
      name: "help",
      description: "Rescue hint.",
      input_schema: {
        type: "object",
        properties: {
          hintEn: { type: "string" },
          tryNative: { type: "string" },
        },
        required: ["hintEn", "tryNative"],
      },
    },
  );
  if (isToolError(result)) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json(result);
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
