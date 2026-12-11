import { NextRequest, NextResponse } from "next/server";
import type Anthropic from "@anthropic-ai/sdk";
import { anthropicClient, createMessage, toolUses } from "@/lib/anthropic";
import { hasFlag } from "@/app/deutsch/lib/mystery";
import type { PersonId } from "@/app/deutsch/types";

export const maxDuration = 60;

interface Body {
  day?: number;
  text?: string;
  secondaryText?: string;
  flags?: string[];
  textsorte?: string;
}

const TOOL: Anthropic.Tool = {
  name: "judge_publish",
  description: "GM/editor-in-the-loop judgement of what was actually published. Mystery facts stay fixed; only consequences vary.",
  input_schema: {
    type: "object",
    properties: {
      sensationalist: { type: "boolean" },
      claimsSupported: {
        type: "boolean",
        description: "True only if claims map to evidence the player actually found (flags).",
      },
      fairToSources: {
        type: "boolean",
        description: "False if Leyla or other fragile sources are burned without protect path.",
      },
      toneMeasured: { type: "boolean" },
      summaryDe: {
        type: "string",
        description: "German GM summary of how the desk/world reacts (3–6 sentences).",
      },
      consequenceLines: {
        type: "array",
        items: { type: "string" },
        description: "Player-facing aftermath beats in German (letters, praise, backlash).",
      },
      opinionDeltas: {
        type: "array",
        items: {
          type: "object",
          properties: {
            personId: {
              type: "string",
              enum: ["mira", "anke", "jonas", "tom", "greta", "leyla", "steen"],
            },
            delta: { type: "integer", minimum: -2, maximum: 2 },
            noteDe: { type: "string" },
          },
          required: ["personId", "delta", "noteDe"],
        },
      },
      smsBeats: {
        type: "array",
        description: "Optional inbound SMS threads sparked by the publish.",
        items: {
          type: "object",
          properties: {
            threadId: { type: "string" },
            titleDe: { type: "string" },
            from: { type: "string" },
            textDe: { type: "string" },
            personId: { type: "string" },
          },
          required: ["threadId", "titleDe", "from", "textDe"],
        },
      },
    },
    required: [
      "sensationalist",
      "claimsSupported",
      "fairToSources",
      "toneMeasured",
      "summaryDe",
      "consequenceLines",
      "opinionDeltas",
    ],
  },
};

type Judgement = {
  sensationalist: boolean;
  claimsSupported: boolean;
  fairToSources: boolean;
  toneMeasured: boolean;
  summaryDe: string;
  consequenceLines: string[];
  opinionDeltas: { personId: PersonId; delta: number; noteDe: string }[];
  smsBeats: {
    threadId: string;
    titleDe: string;
    from: string;
    textDe: string;
    personId?: string;
  }[];
};

function offlineJudge(flags: string[], text: string): Judgement {
  const burnsLeyla = /leyla\s+haas/i.test(text) && !hasFlag(flags, "leyla_protect_ok") && !hasFlag(flags, "mira_greenlight");
  const namesRheinaue = /rheinaue/i.test(text);
  const hasConfirm = hasFlag(flags, "confirm_rheinaue");
  const unsupported = namesRheinaue && !hasConfirm;
  const sensationalist = /skandal|bombe|entlarvt|korrupt(?:ion)?!|aufgedeckt!!!/i.test(text) || (unsupported && /muss|beweisen|schuldig/i.test(text));
  const claimsSupported = hasConfirm && hasFlag(flags, "elim_elster") && !unsupported;
  const fairToSources = !burnsLeyla;
  const toneMeasured = !sensationalist && fairToSources;

  if (!claimsSupported || !fairToSources || sensationalist) {
    return {
      sensationalist,
      claimsSupported,
      fairToSources,
      toneMeasured,
      summaryDe:
        "Der Text ist draußen — und die Reaktion kommt sofort. Zu scharf, zu dünn belegt, oder eine Quelle zu nah am Feuer. Die Redaktion spürt den Gegenwind; Rheinaue und Leserschaft lassen nicht lange auf sich warten.",
      consequenceLines: [
        unsupported || sensationalist
          ? "Anwaltsschreiben von Rheinaue Konzept GmbH: Unterlassung und Gegendarstellung verlangt."
          : "Interne Korrektur: Formulierungen müssen zurückgenommen werden.",
        burnsLeyla
          ? "Leyla meldet sich nicht mehr. Mira ist eisig."
          : "Steen lässt über die Empfangsdame ausrichten, weitere Gespräche seien unerwünscht.",
        "Mira: Vertrauen −1. Jonas: Craft-Nacharbeit nötig.",
      ],
      opinionDeltas: [
        { personId: "mira", delta: -1, noteDe: "Zu heiß oder zu dünn belegt veröffentlicht." },
        { personId: "jonas", delta: -1, noteDe: "Craft und Belegkette nicht sauber genug." },
        ...(burnsLeyla
          ? [{ personId: "leyla" as PersonId, delta: -2, noteDe: "Quelle namentlich verbrannt." }]
          : [{ personId: "steen" as PersonId, delta: -1, noteDe: "Öffentlicher Druck ohne Feingefühl." }]),
      ],
      smsBeats: [
        {
          threadId: "rheinaue_legal",
          titleDe: "Kanzlei · Rheinaue",
          from: "Kanzlei Hoffmann",
          textDe:
            "Namens unserer Mandantin Rheinaue Konzept GmbH fordern wir unverzügliche Richtigstellung. Weitere Schritte behalten wir uns vor.",
        },
      ],
    };
  }

  return {
    sensationalist: false,
    claimsSupported: true,
    fairToSources: true,
    toneMeasured: true,
    summaryDe:
      "Der Text hält. Belege tragen, Ton bleibt gemessen, Quellen geschützt. Mira nickt knapp — das ist Lob. Anke schickt einen Nachzieh-Tipp; eine Leserin meldet sich mit einem Hinweis zur Mietkette.",
    consequenceLines: [
      "Mira: „Druckbar. Endlich.“ Vertrauen +1.",
      "Anke schickt eine SMS mit einem Follow-up-Winkel (ohne Lösung zu verschenken).",
      "Eine Leserin bietet ein Hintergrundgespräch an — Tür geht auf.",
    ],
    opinionDeltas: [
      { personId: "mira", delta: 1, noteDe: "Sauber publiziert, Quelle geschützt." },
      { personId: "anke", delta: 1, noteDe: "Belegkette trägt." },
      { personId: "jonas", delta: 1, noteDe: "Craft okay — saubere Struktur." },
    ],
    smsBeats: [
      {
        threadId: "anke_followup",
        titleDe: "Anke Richter",
        from: "Anke Richter",
        textDe: "Sauber. Wenn du willst: schau nochmal die Mietkette am Hafen — nicht spekulieren, nur lesen. Ich deck dich.",
        personId: "anke",
      },
    ],
  };
}

export async function POST(req: NextRequest) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Malformed JSON" }, { status: 400 });
  }

  const text = typeof body.text === "string" ? body.text.trim() : "";
  const secondary = typeof body.secondaryText === "string" ? body.secondaryText.trim() : "";
  const flags = Array.isArray(body.flags) ? body.flags.filter((f) => typeof f === "string") : [];
  const day = body.day ?? 7;
  const combined = `${text}\n${secondary}`;

  const earned = flags.filter((f) =>
    /^(confirm_|elim_|clerk_|missing_|leyla_|found_|steen_|archive_|tip_)/.test(f),
  );

  const client = anthropicClient();
  if ("error" in client) {
    console.warn("[deutsch/gm] offline", client.error);
    return NextResponse.json(offlineJudge(flags, combined));
  }

  try {
    const result = await createMessage(client, {
      max_tokens: 1200,
      system: `You are the hidden GM / editor-in-the-loop for Die Querschrift.
Judge ONLY the published German text against evidence the player earned (flags).
Mystery facts are fixed — do not invent new plot. Vary ONLY consequences.
Criteria: sensationalist? claimsSupported by flags? fairToSources (esp. Leyla)? toneMeasured?
Examples: unsupported/sensational → Rheinaue legal letter, correction, angry Steen/readers, Mira trust down.
Careful well-sourced → praise, follow-up tips, sources open up, trust up.
All German player-facing strings (summaryDe, consequenceLines, noteDe, smsBeats textDe): Standarddeutsch only — no regional dialect word-forms (no gell, fei, passt scho, Servus-as-dialect, net-for-nicht, des-for-das, etc.). Rich register OK.
Call judge_publish.`,
      tools: [TOOL],
      tool_choice: { type: "tool", name: "judge_publish" },
      messages: [
        {
          role: "user",
          content: `Day ${day}. Textsorte ${body.textsorte ?? "investigativ_publish"}.
Earned flags: ${earned.join(", ") || "(none)"}
All flags: ${flags.slice(0, 50).join(", ")}

Published text:
${combined.slice(0, 8000)}

Call judge_publish.`,
        },
      ],
    });
    if ("error" in result) {
      console.warn("[deutsch/gm] createMessage error", result.error);
      return NextResponse.json(offlineJudge(flags, combined));
    }
    const use = toolUses(result).find((u) => u.name === "judge_publish");
    if (!use || typeof use.input !== "object" || !use.input) {
      console.warn("[deutsch/gm] missing tool");
      return NextResponse.json(offlineJudge(flags, combined));
    }
    const input = use.input as Partial<Judgement>;
    const fallback = offlineJudge(flags, combined);
    return NextResponse.json({
      sensationalist: Boolean(input.sensationalist),
      claimsSupported: Boolean(input.claimsSupported),
      fairToSources: Boolean(input.fairToSources),
      toneMeasured: Boolean(input.toneMeasured),
      summaryDe:
        typeof input.summaryDe === "string" && input.summaryDe.trim()
          ? input.summaryDe.trim()
          : fallback.summaryDe,
      consequenceLines: Array.isArray(input.consequenceLines)
        ? input.consequenceLines.map(String).slice(0, 8)
        : fallback.consequenceLines,
      opinionDeltas: Array.isArray(input.opinionDeltas)
        ? input.opinionDeltas.slice(0, 8)
        : fallback.opinionDeltas,
      smsBeats: Array.isArray(input.smsBeats) ? input.smsBeats.slice(0, 4) : fallback.smsBeats,
    });
  } catch (err) {
    console.warn("[deutsch/gm] exception", err instanceof Error ? err.message : err);
    return NextResponse.json(offlineJudge(flags, combined));
  }
}
