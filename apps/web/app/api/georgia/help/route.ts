import { NextRequest, NextResponse } from "next/server";
import type Anthropic from "@anthropic-ai/sdk";
import { anthropicClient, createMessage, toolUses } from "@/lib/anthropic";
import { sceneById } from "@/app/georgia/content/scenes";
import { offlineHelp } from "@/app/georgia/lib/offline-help";
import { scrubLatinFromProse } from "@/app/georgia/lib/npc-line";
import { taughtLatinForDay } from "@/app/georgia/lib/spoken";

export const maxDuration = 60;

export interface GeorgiaHelpResponse {
  diagnosis: string;
  advice: string;
  phrasesToTry: { latin: string; en: string; ka?: string }[];
  npcPromptInjection?: string;
}

const TOOL: Anthropic.Tool = {
  name: "tourist_help",
  description: "Soft help for a stuck tourist in a Georgian roleplay. Hints only — never full spoon-fed answers on first help.",
  input_schema: {
    type: "object",
    properties: {
      diagnosis: { type: "string" },
      advice: { type: "string", description: "Friendly next step. Soft hint. Restate meaning if they missed." },
      phrasesToTry: {
        type: "array",
        items: {
          type: "object",
          properties: {
            latin: { type: "string" },
            en: { type: "string" },
            ka: { type: "string" },
          },
          required: ["latin", "en"],
        },
      },
      npcPromptInjection: {
        type: "string",
        description: "Hidden note for the NPC next turn: slow down, offer a choice, accept broken Georgian, etc.",
      },
    },
    required: ["diagnosis", "advice", "phrasesToTry"],
  },
};

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as {
    sceneId?: string;
    history?: { who?: string; text?: string }[];
    playerMessage?: string;
    helpCount?: number;
    allowedLatin?: string[];
    goalsMissing?: string[];
  } | null;

  const scene = typeof body?.sceneId === "string" ? sceneById(body.sceneId) : undefined;
  const taught = taughtLatinForDay(scene?.day ?? 1, scene);
  const clientAllowed = Array.isArray(body?.allowedLatin)
    ? body!.allowedLatin!.filter((s): s is string => typeof s === "string")
    : [];
  const mergedAllowed: string[] = [];
  const seenAllowed = new Set<string>();
  for (const form of [...clientAllowed, ...taught, ...(scene?.allowedLatin ?? [])]) {
    const key = form.trim().toLowerCase();
    if (!key || seenAllowed.has(key)) continue;
    seenAllowed.add(key);
    mergedAllowed.push(form.trim());
    if (mergedAllowed.length >= 64) break;
  }
  const fallbackAllowed = mergedAllowed.slice(0, 24);

  const helpCount = typeof body?.helpCount === "number" && body.helpCount > 0 ? Math.min(6, body.helpCount) : 1;
  const client = anthropicClient();
  if ("error" in client) {
    return NextResponse.json({ ...offlineHelp(fallbackAllowed, helpCount), error: client.error }, { status: 500 });
  }
  const history = (Array.isArray(body?.history) ? body.history : [])
    .filter((t) => (t?.who === "you" || t?.who === "them") && typeof t.text === "string")
    .slice(-16)
    .map((t) => `${t.who === "you" ? "Guest" : "NPC"}: ${String(t.text).slice(0, 300)}`)
    .join("\n");
  const allowed = mergedAllowed.join(", ");
  const missing = Array.isArray(body?.goalsMissing) ? body!.goalsMissing!.slice(0, 8).join("; ") : "";
  const note = typeof body?.playerMessage === "string" ? body.playerMessage.trim().slice(0, 400) : "";

  const softRule =
    helpCount <= 1
      ? "First help: soft hints only. Do NOT give the exact full target sentence. Do NOT write any Georgian latin words (no gamarjoba, tsqali, khachapuri, etc.) in diagnosis or advice — English meaning only. Return phrasesToTry as an empty array."
      : helpCount === 2
        ? "Second help: stronger hint OK — short phrase fragments in phrasesToTry (1 item max), still not a long script."
        : "They asked repeatedly: you may give a short usable latin line in phrasesToTry (up to 2).";

  const response = await createMessage(client, {
    max_tokens: 600,
    system: `You are a quiet tourist coach for Georgian (latin typing). ${softRule}
Wrong attempts: restate what they were trying to mean in English, then nudge.
Prefer words they have already been taught (lesson, prior days, script labels → latin, scene cues). NEVER say a listed word was not taught or not in the script: ${allowed || "survival greetings/food/hotel"}.
Missing goals (private): ${missing || "none listed"}.
Inject a short npcPromptInjection so the NPC helps without spoiling.`,
    tools: [TOOL],
    tool_choice: { type: "tool", name: "tourist_help" },
    messages: [
      {
        role: "user",
        content: `Scene: ${scene?.title ?? body?.sceneId ?? "tourist"}\n${scene?.framing ?? ""}\n\nTranscript:\n${history || "(empty)"}\n\nGuest note: ${note || "(none)"}\nHelp count: ${helpCount}`,
      },
    ],
  });
  if ("error" in response) {
    return NextResponse.json({ ...offlineHelp(fallbackAllowed, helpCount), error: response.error }, { status: 502 });
  }

  const input = (toolUses(response)[0]?.input ?? {}) as {
    diagnosis?: unknown;
    advice?: unknown;
    phrasesToTry?: unknown;
    npcPromptInjection?: unknown;
  };

  const phrasesRaw = Array.isArray(input.phrasesToTry) ? input.phrasesToTry : [];
  const phrasesToTry: { latin: string; en: string; ka?: string }[] = [];
  // Enforce soft tiers even if the model returns full latin on help #1.
  const phraseCap = helpCount <= 1 ? 0 : helpCount === 2 ? 1 : 2;
  for (const p of phrasesRaw) {
    if (phrasesToTry.length >= phraseCap) break;
    if (!p || typeof p !== "object") continue;
    const row = p as { latin?: unknown; en?: unknown; ka?: unknown };
    const latin = typeof row.latin === "string" ? row.latin.trim().slice(0, 80) : "";
    const en = typeof row.en === "string" ? row.en.trim().slice(0, 120) : "";
    const ka = typeof row.ka === "string" ? row.ka.trim().slice(0, 80) : undefined;
    if (!latin || !en) continue;
    phrasesToTry.push(ka ? { latin, en, ka } : { latin, en });
  }

  const fallback = offlineHelp(fallbackAllowed, helpCount);
  let diagnosis = typeof input.diagnosis === "string" ? input.diagnosis.trim().slice(0, 400) : fallback.diagnosis;
  let advice = typeof input.advice === "string" ? input.advice.trim().slice(0, 500) : fallback.advice;
  // Hard guard: first Soft Help must not spoon latin cues inside free-text advice.
  if (helpCount <= 1) {
    diagnosis = scrubLatinFromProse(diagnosis, fallbackAllowed);
    advice = scrubLatinFromProse(advice, fallbackAllowed);
  }
  const result: GeorgiaHelpResponse = {
    diagnosis,
    advice,
    phrasesToTry: helpCount <= 1 ? [] : phrasesToTry.length ? phrasesToTry : fallback.phrasesToTry,
    npcPromptInjection:
      typeof input.npcPromptInjection === "string"
        ? input.npcPromptInjection.trim().slice(0, 400)
        : fallback.npcPromptInjection,
  };

  return NextResponse.json(result);
}
