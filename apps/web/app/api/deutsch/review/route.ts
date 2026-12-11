import { NextRequest, NextResponse } from "next/server";
import type Anthropic from "@anthropic-ai/sdk";
import { anthropicClient, createMessage, toolUses, textOf } from "@/lib/anthropic";

export const maxDuration = 60;

interface Body {
  lines?: { role?: string; text?: string }[];
  personId?: string;
  day?: number;
  flags?: string[];
}

const TOOL: Anthropic.Tool = {
  name: "debrief",
  description: "Full C2 transcript commentary + story unlocks for Die Querschrift.",
  input_schema: {
    type: "object",
    properties: {
      analysis: {
        type: "string",
        description:
          "German metalanguage preferred: Register, Abtönung, Indirektheit, Textsorte. 4–8 sentences. Quote player lines in «…». Grammar ≤10% unless meaning broke.",
      },
      tip: { type: "string", description: "One concrete next-time tip (German or short EN)." },
      storyUnlocks: {
        type: "array",
        items: { type: "string" },
        description: "Player-facing unlock notes (pins, visitor book, suspect crumbs) — never dump the mystery solution.",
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

const FALLBACK = {
  analysis:
    "Gespräch beendet. Achte auf Sie/du, Partikeln (doch, halt, wohl) und ob du Belege vorgelegt oder präzise gefragt hast — nicht nach der Lösung gebettelt.",
  tip: "Nächstes Mal: Evidence-Tray nutzen und gezielt vorlegen.",
  storyUnlocks: [] as string[],
};

function formatAnalysis(
  analysis: string,
  axes?: {
    register?: string;
    particles?: string;
    mediation?: string;
    konjunktiv?: string;
    grammar?: string;
  },
): string {
  if (!axes) return analysis;
  const lines = [
    axes.register ? `Register: ${axes.register}` : null,
    axes.particles ? `Partikeln: ${axes.particles}` : null,
    axes.mediation ? `Vermittlung: ${axes.mediation}` : null,
    axes.konjunktiv ? `Konjunktiv: ${axes.konjunktiv}` : null,
    axes.grammar ? `Grammatik: ${axes.grammar}` : null,
  ].filter(Boolean);
  return lines.length ? `${analysis}\n\n${lines.join("\n")}` : analysis;
}

export async function POST(req: NextRequest) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Malformed JSON" }, { status: 400 });
  }

  const lines = Array.isArray(body.lines) ? body.lines.slice(0, 40) : [];
  const personId = body.personId ?? "?";
  const day = body.day ?? 1;

  const client = anthropicClient();
  if ("error" in client) {
    console.warn("[deutsch/review] offline client", client.error);
    return NextResponse.json({ ...FALLBACK, fallbackReason: "no_client" });
  }

  try {
    const result = await createMessage(client, {
      max_tokens: 1400,
      system: `You review advanced German (B2→C2) newsroom conversations for Die Querschrift.
Axes: register/Textsorte, particles/Abtönung, Konjunktiv/mediation, Nominal↔Verbal, grammar only if meaning broke.
Always call debrief. analysis must be full German tutor prose quoting the player («…»).
Never reveal the mystery buyer or kinship. Never invent unlocks the player did not earn.
Prefer German metalanguage in analysis.`,
      tools: [TOOL],
      tool_choice: { type: "tool", name: "debrief" },
      messages: [
        {
          role: "user",
          content: `Day ${day}. NPC ${personId}. Flags: ${(body.flags ?? []).slice(0, 30).join(", ")}\nTranscript:\n${lines
            .map((l, i) => `${i}. ${l.role}: ${l.text}`)
            .join("\n")}\nCall debrief with axes.`,
        },
      ],
    });
    if ("error" in result) {
      console.warn("[deutsch/review] createMessage error", { day, personId, error: result.error });
      return NextResponse.json({ ...FALLBACK, fallbackReason: "create_error" });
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
      if (prose.length > 40) {
        return NextResponse.json({
          analysis: prose.slice(0, 4000),
          tip: FALLBACK.tip,
          storyUnlocks: [],
          fallbackReason: "text_without_tool",
        });
      }
      return NextResponse.json({ ...FALLBACK, fallbackReason: "missing_tool" });
    }

    const input = (use.input ?? {}) as {
      analysis?: string;
      tip?: string;
      storyUnlocks?: string[];
      axes?: {
        register?: string;
        particles?: string;
        mediation?: string;
        konjunktiv?: string;
        grammar?: string;
      };
    };
    const clean = (raw: string) =>
      raw
        .replace(/<\/?[a-zA-Z][^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim();

    const analysisRaw = typeof input.analysis === "string" ? clean(input.analysis) : "";
    if (!analysisRaw) {
      console.warn("[deutsch/review] empty analysis", { day, personId });
      return NextResponse.json({ ...FALLBACK, fallbackReason: "empty_analysis" });
    }

    return NextResponse.json({
      analysis: formatAnalysis(analysisRaw, input.axes),
      tip: clean(typeof input.tip === "string" ? input.tip : FALLBACK.tip),
      storyUnlocks: Array.isArray(input.storyUnlocks)
        ? input.storyUnlocks.slice(0, 8).map((s) => clean(String(s)))
        : [],
    });
  } catch (err) {
    console.warn("[deutsch/review] exception", {
      day,
      personId,
      error: err instanceof Error ? err.message : String(err),
    });
    return NextResponse.json({ ...FALLBACK, fallbackReason: "exception" });
  }
}
