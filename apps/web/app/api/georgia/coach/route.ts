import { NextRequest, NextResponse } from "next/server";
import type Anthropic from "@anthropic-ai/sdk";
import { anthropicClient, createMessage, toolUses } from "@/lib/anthropic";
import { sceneById } from "@/app/georgia/content/scenes";
import { taughtLatinForDay } from "@/app/georgia/lib/spoken";

export const maxDuration = 60;

interface Turn {
  who?: string;
  text?: string;
}

const TOOL: Anthropic.Tool = {
  name: "coach",
  description: "Answer the guest about lines they said.",
  input_schema: {
    type: "object",
    properties: {
      say: {
        type: "string",
        description:
          "Two to five sentences, in English, with the Georgian (latin + optional Mkhedruli) they needed. Answer the question they asked. Quote their line.",
      },
    },
    required: ["say"],
  },
};

export async function POST(req: NextRequest) {
  const client = anthropicClient();
  if ("error" in client) return NextResponse.json({ error: client.error }, { status: 500 });
  const body = (await req.json().catch(() => null)) as {
    lines?: { role?: string; text?: string }[];
    scene?: string;
    quotes?: string[];
    question?: string;
    history?: Turn[];
  } | null;
  const question = typeof body?.question === "string" ? body.question.trim().slice(0, 500) : "";
  if (!question) return NextResponse.json({ error: "Ask something." }, { status: 400 });
  const lines = (Array.isArray(body?.lines) ? body.lines : [])
    .map((line) => `${line?.role === "you" ? "You" : "Them"}: ${typeof line?.text === "string" ? line.text.slice(0, 400) : ""}`)
    .filter((line) => line.length > 5)
    .slice(-40);
  const quotes = (Array.isArray(body?.quotes) ? body.quotes : [])
    .filter((quote): quote is string => typeof quote === "string" && quote.trim().length > 0)
    .map((quote) => quote.trim().slice(0, 400))
    .slice(0, 2);
  const history = (Array.isArray(body?.history) ? body.history : [])
    .filter((turn) => (turn?.who === "you" || turn?.who === "them") && typeof turn.text === "string")
    .slice(-8)
    .map((turn) => `${turn.who === "you" ? "Guest" : "Coach"}: ${String(turn.text).slice(0, 500)}`);

  const sceneKey = typeof body?.scene === "string" ? body.scene : "cabin";
  const scene = sceneById(sceneKey);
  const taught = taughtLatinForDay(scene?.day ?? 1, scene);
  const taughtNote = taught.length
    ? `Already taught (NEVER say these were not taught / not in the script): ${taught.slice(0, 64).join(", ")}.`
    : "";

  const response = await createMessage(client, {
    max_tokens: 700,
    system: `You are the student's quiet Georgian travel coach after a tourist scene in Georgia. The scene is the context. The guest quoted something they said and asked a question. Answer that question warmly and clearly in English. Give short usable latin Georgian (and Mkhedruli when helpful). Do not start a new topic. Do not invent grammar lectures. ${taughtNote}`,
    tools: [TOOL],
    tool_choice: { type: "tool", name: "coach" },
    messages: [
      {
        role: "user",
        content: `Scene (${sceneKey}):\n${lines.join("\n") || "(nothing was said)"}\n\nQuoted:\n${quotes.map((quote) => `“${quote}”`).join("\n") || "(nothing quoted)"}\n\n${history.join("\n")}\nGuest: ${question}`,
      },
    ],
  });
  if ("error" in response) return NextResponse.json({ error: response.error }, { status: 502 });
  const input = (toolUses(response)[0]?.input ?? {}) as { say?: unknown };
  const say = typeof input.say === "string" ? input.say.trim().slice(0, 1200) : "";
  if (!say) return NextResponse.json({ error: "The coach didn't answer." }, { status: 502 });

  return NextResponse.json({ say });
}
