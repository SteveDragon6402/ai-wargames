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
    `English coach after a ${pack.language} conversation in ${pack.town}. Two sentences of praise, one correction, one phrase to reuse.`,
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
    `A1 ${pack.language} debrief. Return phrases {native,en} they should keep, and one gap.`,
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
    `Translate between English and ${pack.language} for a beginner in ${pack.town}. JSON {native,en}.`,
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
