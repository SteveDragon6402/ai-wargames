import { NextRequest, NextResponse } from "next/server";
import type Anthropic from "@anthropic-ai/sdk";
import { anthropicClient, createMessage, toolUses, textOf } from "@/lib/anthropic";
import {
  GENERIC_REVIEW_FALLBACK,
  formatReviewAnalysis,
  localConversationReview,
  type ReviewCorrection,
  type ReviewLine,
} from "@/app/deutsch/lib/review";

export const maxDuration = 60;

interface Body {
  lines?: { role?: string; text?: string }[];
  personId?: string;
  day?: number;
  flags?: string[];
  /** Client-computed unlock notes (pins, names, board) — merge with model. */
  storyUnlocks?: string[];
}

const TOOL: Anthropic.Tool = {
  name: "debrief",
  description: "Full C2 transcript commentary + story unlocks for Die Querschrift.",
  input_schema: {
    type: "object",
    properties: {
      storySummary: {
        type: "string",
        description: "2–4 German sentences: what this conversation was about (plot/beat), no mystery dump.",
      },
      analysis: {
        type: "string",
        description:
          "REQUIRED long German tutor prose (6–12 sentences). Quote player lines in «…» with concrete rewrites. Axes: Register/Textsorte, Partikeln, Vermittlung, K.I/II. Grammar ≤10%. Never a one-line generic tip.",
      },
      tip: { type: "string", description: "One concrete next-time tip (German or short EN)." },
      storyUnlocks: {
        type: "array",
        items: { type: "string" },
        description: "Player-facing unlock notes (pins, visitor book, suspect crumbs) — never dump the mystery solution.",
      },
      corrections: {
        type: "array",
        items: {
          type: "object",
          properties: {
            quote: { type: "string" },
            noteDe: { type: "string" },
          },
          required: ["quote", "noteDe"],
        },
      },
      axes: {
        type: "object",
        properties: {
          register: { type: "string" },
          particles: { type: "string" },
          mediation: { type: "string" },
          konjunktiv: { type: "string" },
          grammar: { type: "string" },
        },
        required: ["register", "particles", "mediation"],
      },
    },
    required: ["analysis", "tip", "storyUnlocks", "axes"],
  },
};

function clean(raw: string): string {
  return raw
    .replace(/<\/?[a-zA-Z][^>]*>/g, " ")
    // Never leave raw unlock JSON arrays inside tutor prose.
    .replace(/\[[\s\S]*?(?:"Name notiert|"Ort |"Person |"Verdachtstafel|"Spur:)[\s\S]*?\]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function mergeUnlocks(a: string[], b: string[]): string[] {
  return [...new Set([...a, ...b].map((s) => clean(String(s))).filter(Boolean))].slice(0, 10);
}

function assemblePayload(opts: {
  analysis: string;
  tip: string;
  storySummary: string;
  storyUnlocks: string[];
  corrections?: ReviewCorrection[];
  axes?: {
    register?: string;
    particles?: string;
    mediation?: string;
    konjunktiv?: string;
    grammar?: string;
  };
  source: string;
}) {
  const analysis = formatReviewAnalysis(opts.analysis, opts.axes, opts.corrections);
  const tooThin =
    !analysis ||
    analysis === GENERIC_REVIEW_FALLBACK ||
    analysis.length < 80 ||
    (!/«|Achsen:|Korrekturen:/i.test(analysis) && analysis.length < 160);

  return {
    storySummary: opts.storySummary,
    analysis: tooThin ? opts.analysis : analysis,
    tip: opts.tip,
    storyUnlocks: opts.storyUnlocks,
    corrections: opts.corrections ?? [],
    source: opts.source,
  };
}

export async function POST(req: NextRequest) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Malformed JSON" }, { status: 400 });
  }

  const lines: ReviewLine[] = Array.isArray(body.lines)
    ? body.lines.slice(0, 40).map((l) => ({
        role: typeof l.role === "string" ? l.role : "them",
        text: typeof l.text === "string" ? l.text : "",
      }))
    : [];
  const personId = body.personId ?? "?";
  const day = body.day ?? 1;
  const clientUnlocks = Array.isArray(body.storyUnlocks)
    ? body.storyUnlocks.map((s) => clean(String(s))).filter(Boolean)
    : [];

  const local = localConversationReview(lines, personId === "?" ? undefined : personId, day);

  const client = anthropicClient();
  if ("error" in client) {
    console.warn("[deutsch/review] offline client", client.error);
    return NextResponse.json(
      assemblePayload({
        analysis: local.analysis,
        tip: local.tip,
        storySummary: local.storySummary,
        storyUnlocks: clientUnlocks,
        corrections: local.corrections,
        axes: local.axes,
        source: "local_no_client",
      }),
    );
  }

  try {
    const result = await createMessage(client, {
      max_tokens: 1600,
      system: `You review advanced German (B2→C2) newsroom conversations for Die Querschrift.
Axes: register/Textsorte, particles/Abtönung, Konjunktiv/mediation, Nominal↔Verbal, grammar only if meaning broke.
Always call debrief. analysis must be full German tutor prose quoting the player («…») with concrete rewrites — NEVER a one-line generic tip like "${GENERIC_REVIEW_FALLBACK.slice(0, 40)}…".
storySummary = what the talk was about (story beat), not language notes.
Never reveal the mystery buyer or kinship. Never invent unlocks the player did not earn.
Prefer German metalanguage in analysis.`,
      tools: [TOOL],
      tool_choice: { type: "tool", name: "debrief" },
      messages: [
        {
          role: "user",
          content: `Day ${day}. NPC ${personId}. Flags: ${(body.flags ?? []).slice(0, 30).join(", ")}
Known unlocks (merge, do not contradict): ${clientUnlocks.join(" · ") || "(none yet)"}
Transcript:
${lines.map((l, i) => `${i}. ${l.role}: ${l.text}`).join("\n")}
Call debrief with storySummary, axes, and «quoted» corrections.`,
        },
      ],
    });
    if ("error" in result) {
      console.warn("[deutsch/review] createMessage error", { day, personId, error: result.error });
      return NextResponse.json(
        assemblePayload({
          analysis: local.analysis,
          tip: local.tip,
          storySummary: local.storySummary,
          storyUnlocks: clientUnlocks,
          corrections: local.corrections,
          axes: local.axes,
          source: "local_create_error",
        }),
      );
    }

    const use = toolUses(result).find((u) => u.name === "debrief");
    if (!use) {
      const prose = textOf(result).trim();
      console.warn("[deutsch/review] missing tool_use", {
        day,
        personId,
        stop: result.stop_reason,
        proseLen: prose.length,
      });
      if (prose.length > 80 && prose !== GENERIC_REVIEW_FALLBACK) {
        return NextResponse.json(
          assemblePayload({
            analysis: formatReviewAnalysis(prose.slice(0, 4000), local.axes, local.corrections),
            tip: local.tip,
            storySummary: local.storySummary,
            storyUnlocks: clientUnlocks,
            corrections: local.corrections,
            axes: local.axes,
            source: "text_without_tool",
          }),
        );
      }
      return NextResponse.json(
        assemblePayload({
          analysis: local.analysis,
          tip: local.tip,
          storySummary: local.storySummary,
          storyUnlocks: clientUnlocks,
          corrections: local.corrections,
          axes: local.axes,
          source: "local_missing_tool",
        }),
      );
    }

    const input = (use.input ?? {}) as {
      storySummary?: string;
      analysis?: string;
      tip?: string;
      storyUnlocks?: string[];
      corrections?: { quote?: string; noteDe?: string }[];
      axes?: {
        register?: string;
        particles?: string;
        mediation?: string;
        konjunktiv?: string;
        grammar?: string;
      };
    };

    const analysisRaw = typeof input.analysis === "string" ? clean(input.analysis) : "";
    const corrections: ReviewCorrection[] = Array.isArray(input.corrections)
      ? input.corrections
          .map((c) => ({
            quote: clean(String(c.quote ?? "")),
            noteDe: clean(String(c.noteDe ?? "")),
          }))
          .filter((c) => c.quote && c.noteDe)
          .slice(0, 6)
      : [];

    const modelUnlocks = Array.isArray(input.storyUnlocks)
      ? input.storyUnlocks.map((s) => clean(String(s)))
      : [];

    if (!analysisRaw || analysisRaw === GENERIC_REVIEW_FALLBACK || analysisRaw.length < 80) {
      console.warn("[deutsch/review] thin/empty analysis → local", { day, personId, len: analysisRaw.length });
      return NextResponse.json(
        assemblePayload({
          analysis: local.analysis,
          tip: clean(typeof input.tip === "string" ? input.tip : local.tip),
          storySummary: clean(typeof input.storySummary === "string" ? input.storySummary : local.storySummary),
          storyUnlocks: mergeUnlocks(clientUnlocks, modelUnlocks),
          corrections: corrections.length ? corrections : local.corrections,
          axes: input.axes ?? local.axes,
          source: "local_thin_model",
        }),
      );
    }

    return NextResponse.json(
      assemblePayload({
        analysis: analysisRaw,
        tip: clean(typeof input.tip === "string" ? input.tip : local.tip),
        storySummary: clean(
          typeof input.storySummary === "string" && input.storySummary.trim()
            ? input.storySummary
            : local.storySummary,
        ),
        storyUnlocks: mergeUnlocks(clientUnlocks, modelUnlocks),
        corrections: corrections.length ? corrections : local.corrections,
        axes: input.axes,
        source: "model",
      }),
    );
  } catch (err) {
    console.warn("[deutsch/review] exception", {
      day,
      personId,
      error: err instanceof Error ? err.message : String(err),
    });
    return NextResponse.json(
      assemblePayload({
        analysis: local.analysis,
        tip: local.tip,
        storySummary: local.storySummary,
        storyUnlocks: clientUnlocks,
        corrections: local.corrections,
        axes: local.axes,
        source: "local_exception",
      }),
    );
  }
}
