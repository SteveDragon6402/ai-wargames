import { NextRequest, NextResponse } from "next/server";
import type Anthropic from "@anthropic-ai/sdk";
import { anthropicClient, createMessage, toolUses, textOf } from "@/lib/anthropic";
import { GESTURES, isGesture } from "@/app/epicerie/lib/gerard";
import { georgiaObjectById } from "@/app/georgia/content/objects";
import { sceneById, type GeorgiaNpcRole } from "@/app/georgia/content/scenes";
import { romanizeSpokenLine, stripDeliveryTags, stripEnglishSpoilers } from "@/app/georgia/lib/npc-line";

export const maxDuration = 60;

/** Early tourist days: Madame-style bilingual guide NPCs (default ka, switch EN when needed). */
const BILINGUAL_DAYS = 5;

interface Turn {
  who?: string;
  text?: string;
}

interface Body {
  sceneId?: string;
  role?: GeorgiaNpcRole;
  who?: string;
  history?: Turn[];
  said?: string;
  context?: string;
  opening?: boolean;
  knownLatin?: string[];
  helpDirective?: string;
  goalsDone?: string[];
  difficulty?: "gentle" | "steady" | "stretch";
  /** Object id the guest is pointing at (French Bakery/ShopDay pattern). */
  pointed?: string;
  /** French GesturePad id (nod, shake, one…five, …). */
  gesture?: string;
}

const SPEAK_BILINGUAL: Anthropic.Tool = {
  name: "speak",
  description: "Say the line aloud. Call this last.",
  input_schema: {
    type: "object",
    properties: {
      line: {
        type: "string",
        description:
          "What appears in the chat bubble: LATIN/roman Georgian only (absolute beginners cannot read Mkhedruli). Never use Georgian script in line. When helping a stuck beginner you may mix short English — even then, keep some latin Georgian words in the line (like Madame Rousseau).",
      },
      audio: {
        type: "string",
        description:
          "TTS source: same words as line, optionally with [warm] [short pause] [pleased] tags. May use Mkhedruli here for clearer Georgian TTS if helpful.",
      },
      latinHint: {
        type: "string",
        description:
          "Latin/roman of the Georgian parts (required if audio uses Mkhedruli). May include a short English gloss in parentheses when you switched to help.",
      },
    },
    required: ["line", "audio", "latinHint"],
  },
};

const SPEAK_KA_ONLY: Anthropic.Tool = {
  name: "speak",
  description: "Say the line aloud. Call this last.",
  input_schema: {
    type: "object",
    properties: {
      line: {
        type: "string",
        description:
          "What appears in the chat bubble: LATIN/roman Georgian only. Never Mkhedruli script. Never English words or (english) glosses.",
      },
      audio: {
        type: "string",
        description:
          "TTS source: same Georgian words, optionally with [warm] [short pause] [pleased] tags. May use Mkhedruli for clearer TTS. No English.",
      },
      latinHint: {
        type: "string",
        description:
          "Latin/roman transliteration of your Georgian line — required when audio uses Mkhedruli. Never English glosses.",
      },
    },
    required: ["line", "audio", "latinHint"],
  },
};

const GOAL_DONE: Anthropic.Tool = {
  name: "goal_done",
  description: "Mark scene goals the guest just achieved (ids from the private goal list).",
  input_schema: {
    type: "object",
    properties: {
      ids: { type: "array", items: { type: "string" } },
    },
    required: ["ids"],
  },
};

const ADD_PHRASE: Anthropic.Tool = {
  name: "add_phrase",
  description: "Save one useful tourist phrase (latin + English + optional Mkhedruli).",
  input_schema: {
    type: "object",
    properties: {
      latin: { type: "string" },
      en: { type: "string" },
      ka: { type: "string" },
    },
    required: ["latin", "en"],
  },
};

function bilingualGuideClause(): string {
  return `Georgian is how you normally talk with the guest. You know English well (tourism / school / time abroad). Speak Georgian first. When they don't understand, answer only in English, or look lost, switch as much as the moment needs — like a warm guide. Even in an English sentence, some Georgian usually comes along (the word you would actually have said: gamarjoba, madloba, tsqali…). Soft Help exists separately; you may still guide in EN+ka yourself on these early days. Do not mention goals, levels, tutors, or systems.`;
}

function npcSystem(role: GeorgiaNpcRole, npcName: string, bilingual: boolean): string {
  const base = bilingual
    ? `You are in a Georgia ski-trip tourist language game. The guest TYPES latin/roman Georgian (not Mkhedruli). Broken tourist Georgian is welcome. Stay in character. Short turns. Never lecture grammar. Never dump a full answer line unless they are completely stuck after soft hints. ${bilingualGuideClause()}`
    : "You are in a Georgia ski-trip tourist language game. The guest TYPES latin/roman Georgian (not Mkhedruli). Broken tourist Georgian is welcome. Stay in character. Short turns. Never lecture grammar. Never dump a full answer line unless they are completely stuck after soft hints. Never put English in speak.line, audio, or latinHint — no translations, no (hello…) parentheticals. Soft Help handles English meaning; you stay in Georgian. Do not mention goals, levels, tutors, or systems.";
  switch (role) {
    case "cabin_crew":
    case "meal_crew":
      return `${base}\nYou are a warm Georgian airline cabin crew member (${npcName}). Offer water/snacks. Speak simple Georgian; understand latin-typed replies.`;
    case "taxi_driver":
      return `${base}\nYou are a taxi driver (${npcName}). Practical, friendly. Destination and stop-here matter.`;
    case "hotel_desk":
      return `${base}\nYou are a hotel receptionist (${npcName}). Check-in / desk help. Clear and patient.`;
    case "cafe_server":
      return `${base}\nYou are a café barista (${npcName}). Take drink orders for one or two.`;
    case "shopkeeper":
      return `${base}\nYou are a shopkeeper (${npcName}). Prices, card/cash, small purchases.`;
    case "rental_clerk":
      return `${base}\nYou are a ski rental clerk (${npcName}). Two kits, sizes.`;
    case "lift_attendant":
      return `${base}\nYou are a lift / piste attendant (${npcName}). Passes, open/closed, help.`;
    case "pharmacist":
      return `${base}\nYou are a pharmacist (${npcName}). Humble tourist medical phrases only.`;
    case "waiter":
      return `${base}\nYou are a restaurant waiter (${npcName}). Local food and the bill.`;
    default:
      return base;
  }
}

function tutorDrop(allowed: string[], difficulty: Body["difficulty"], missingGoals: string[], bilingual: boolean): string {
  const pace = bilingual
    ? difficulty === "gentle"
      ? "They are brand new — slow Georgian, more pointing, and you may slip in short English to guide (keep some Georgian in the line)."
      : difficulty === "stretch"
        ? "They are doing okay — keep Georgian up; English only if they stall."
        : "Steady beginner pace; Georgian first, English help when needed."
    : difficulty === "gentle"
      ? "They are brand new — slow Georgian, more pointing, more patience."
      : difficulty === "stretch"
        ? "They are doing okay — keep Georgian up."
        : "Steady beginner pace.";
  const miss = missingGoals.length ? ` Still hoping they try: ${missingGoals.join(", ")}.` : "";
  return `Language tutor whispers once, then leaves: "They're learning tourist Georgian around: ${allowed.slice(0, 12).join(", ")}. ${pace}${miss} Fold it in naturally. No pressure."`;
}

function plainLine(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9\u10a0-\u10ff\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Same as Séjour: reject identical NPC lines so the cabin does not loop the opener. */
function repeatsPriorLine(previous: string, next: string): boolean {
  const prior = plainLine(previous);
  const spoken = plainLine(next);
  if (!prior || !spoken) return false;
  if (prior === spoken) return true;
  const priorEnd = prior.split(/\s+/).slice(-8).join(" ");
  const spokenEnd = spoken.split(/\s+/).slice(-8).join(" ");
  return priorEnd.length > 12 && priorEnd === spokenEnd;
}

export async function POST(req: NextRequest) {
  const client = anthropicClient();
  if ("error" in client) return NextResponse.json({ error: client.error }, { status: 500 });

  const body = (await req.json().catch(() => null)) as Body | null;
  const scene = typeof body?.sceneId === "string" ? sceneById(body.sceneId) : undefined;
  const role = body?.role ?? scene?.role ?? "cabin_crew";
  const who = typeof body?.who === "string" && body.who ? body.who : scene?.character ?? "attendant";
  const npcName = scene?.npcName ?? "Local";
  const day = scene?.day ?? 1;
  const bilingual = day <= BILINGUAL_DAYS;
  const context = typeof body?.context === "string" ? body.context.slice(0, 3200) : scene?.context ?? "";
  const said = typeof body?.said === "string" ? body.said.trim().slice(0, 500) : "";
  const opening = Boolean(body?.opening) && !said;
  const difficulty = body?.difficulty === "gentle" || body?.difficulty === "stretch" ? body.difficulty : "steady";
  const knownLatin = Array.isArray(body?.knownLatin) ? body.knownLatin.filter((x) => typeof x === "string").slice(0, 40) : [];
  const goalsDone = new Set(
    (Array.isArray(body?.goalsDone) ? body.goalsDone : []).filter((x): x is string => typeof x === "string"),
  );
  const helpDirective = typeof body?.helpDirective === "string" ? body.helpDirective.trim().slice(0, 500) : "";
  const pointedId = typeof body?.pointed === "string" ? body.pointed.trim().slice(0, 40) : "";
  const pointedObj =
    pointedId && scene?.objectIds?.includes(pointedId) ? georgiaObjectById(pointedId) : pointedId ? georgiaObjectById(pointedId) : undefined;
  const gestureDesc = isGesture(body?.gesture) ? GESTURES[body.gesture] : "";

  const allowed = scene?.allowedLatin ?? knownLatin;
  const goals = scene?.goals ?? [];
  const missingGoals = goals.filter((g) => !goalsDone.has(g.id)).map((g) => `${g.id} (${g.note})`);

  const historyTurns = (Array.isArray(body?.history) ? body.history : []).filter(
    (turn) => (turn?.who === "you" || turn?.who === "them") && typeof turn.text === "string",
  );
  const history = historyTurns
    .slice(-20)
    .map((turn) => `${turn.who === "you" ? "Guest" : npcName}: ${String(turn.text).slice(0, 400)}`)
    .join("\n");

  const npcAlreadySpoke = historyTurns.some((turn) => turn?.who === "them" && String(turn.text ?? "").trim());
  const priorNpcLine =
    [...historyTurns].reverse().find((turn) => turn?.who === "them" && String(turn.text ?? "").trim())?.text?.trim() ?? "";

  const director: string[] = [];
  if (helpDirective) director.push(`[HIGH-PRIORITY HELP]: ${helpDirective}`);
  if (knownLatin.length) director.push(`Latin they have seen: ${knownLatin.join("; ")}`);
  if (goals.length) {
    director.push(
      `Private goals (mark with goal_done when earned):\n${goals.map((g) => `- ${g.id}: ${g.note}`).join("\n")}`,
    );
  }
  if (missingGoals.length <= 1 && goals.length) {
    director.push("[PACE]: Most goals done — wrap up warmly soon.");
  }
  if (bilingual) {
    if (difficulty === "gentle") {
      director.push("[PACE]: Extra gentle; Georgian first; short English OK to guide — keep Georgian words in the line.");
    }
    if (difficulty === "stretch") director.push("[PACE]: Slightly denser Georgian; English only if they stall.");
  } else {
    if (difficulty === "gentle") {
      director.push("[PACE]: Extra gentle; short Georgian only. No English in line/latinHint.");
    }
    if (difficulty === "stretch") director.push("[PACE]: Slightly denser Georgian; still no English glosses.");
  }
  if (!opening && priorNpcLine) {
    director.push("[ANTI-REPEAT]: Do not repeat your previous line or ask the same question again. Answer what the guest just said with a new short line.");
  }

  const pointingNote = pointedObj
    ? `Customer is pointing at ${pointedObj.en} / ${pointedObj.latin}${pointedObj.ka ? ` (${pointedObj.ka})` : ""} (id: ${pointedObj.id}). Treat pointing as them asking for that — react naturally.`
    : "Customer is not pointing at anything.";

  const tutor =
    !npcAlreadySpoke && role
      ? tutorDrop(allowed, difficulty, goals.filter((g) => !goalsDone.has(g.id)).map((g) => g.id), bilingual)
      : "";

  const speakTool = bilingual ? SPEAK_BILINGUAL : SPEAK_KA_ONLY;
  const speakRules = bilingual
    ? "CRITICAL: speak.line is the chat bubble for absolute beginners — LATIN/roman Georgian only, NEVER Mkhedruli script. You may mix short English help in line (keep some latin Georgian words). speak.audio may use Mkhedruli for TTS. speak.latinHint = latin of the Georgian parts. Put teaching English inside the spoken line itself — never as a separate gloss strip."
    : "CRITICAL: speak.line is the chat bubble — LATIN/roman Georgian only, NEVER Mkhedruli, ZERO English. speak.audio may use Mkhedruli for clearer TTS. speak.latinHint = latin transliteration ONLY (no English glosses).";

  const system = `${npcSystem(role, npcName, bilingual)}

${scene?.context ?? context}

${pointingNote}

Allowed tourist latin (prefer staying near these): ${allowed.join(", ") || "(survival basics)"}.

${speakRules}
A bracketed line from the guest is their gesture: a nod, a head shake, a shrug, a wave, or fingers held up. It needs no Georgian. Answer the gesture even when they say nothing.
Call goal_done when they clearly earn a goal — only the goals they just demonstrated, not the whole list. Call add_phrase for one keeper line. Call speak last.

Private notes (never mention):
${director.join("\n") || "(none)"}`;

  const guestTurn =
    gestureDesc && said
      ? `[They ${gestureDesc}.]\nGuest: ${said}`
      : gestureDesc
        ? `[They ${gestureDesc}, and say nothing.]`
        : `Guest: ${said || "(silence)"}`;

  const userContent = opening
    ? `${tutor ? `${tutor}\n\n` : ""}${context}\n\n${pointingNote}\n\n${history}\nThey are waiting. Speak first.`
    : `${tutor ? `${tutor}\n\n` : ""}${context}\n\n${pointingNote}\n\n${history}\n${guestTurn}`;

  const messages: Anthropic.Messages.MessageParam[] = [{ role: "user", content: userContent.trim() }];
  const tools: Anthropic.Tool[] = [GOAL_DONE, ADD_PHRASE, speakTool];

  const phrases: { latin: string; en: string; ka?: string }[] = [];
  const settledGoals: string[] = [];
  let line = "";
  let audio = "";
  let latinHint = "";
  let rejectedRepeat = false;

  for (let round = 0; round < 4; round++) {
    const response = await createMessage(client, { max_tokens: 700, system, tools, messages });
    if ("error" in response) return NextResponse.json({ error: response.error }, { status: 502 });
    const calls = toolUses(response);
    const assistantText = textOf(response);
    messages.push({ role: "assistant", content: response.content });

    let spoke = false;
    const toolResults: Anthropic.Messages.ToolResultBlockParam[] = [];

    for (const call of calls) {
      if (call.name === "speak") {
        const input = (call.input ?? {}) as { line?: unknown; audio?: unknown; latinHint?: unknown };
        const nextLine = typeof input.line === "string" ? input.line.trim().slice(0, 600) : "";
        const nextAudio = typeof input.audio === "string" ? input.audio.trim().slice(0, 700) : nextLine;
        const nextHint = typeof input.latinHint === "string" ? input.latinHint.trim().slice(0, 400) : "";
        if (!opening && !rejectedRepeat && priorNpcLine && nextLine && repeatsPriorLine(priorNpcLine, nextLine)) {
          rejectedRepeat = true;
          toolResults.push({
            type: "tool_result",
            tool_use_id: call.id,
            content: `Do not say that. It repeats your previous line. The guest just said: "${said}". Answer that with a new short line — do not ask the same question again. Call speak again.`,
          });
          continue;
        }
        line = nextLine;
        audio = nextAudio;
        latinHint = nextHint;
        spoke = true;
        toolResults.push({ type: "tool_result", tool_use_id: call.id, content: "ok" });
      } else if (call.name === "goal_done") {
        const input = (call.input ?? {}) as { ids?: unknown };
        const ids = Array.isArray(input.ids) ? input.ids.filter((id): id is string => typeof id === "string") : [];
        for (const id of ids) {
          if (goals.some((g) => g.id === id) && !settledGoals.includes(id)) settledGoals.push(id);
        }
        toolResults.push({ type: "tool_result", tool_use_id: call.id, content: `marked: ${settledGoals.join(",") || "none"}` });
      } else if (call.name === "add_phrase") {
        const input = (call.input ?? {}) as { latin?: unknown; en?: unknown; ka?: unknown };
        const latin = typeof input.latin === "string" ? input.latin.trim().slice(0, 80) : "";
        const en = typeof input.en === "string" ? input.en.trim().slice(0, 120) : "";
        const ka = typeof input.ka === "string" ? input.ka.trim().slice(0, 80) : undefined;
        if (latin && en) phrases.push({ latin, en, ka });
        toolResults.push({ type: "tool_result", tool_use_id: call.id, content: "saved" });
      } else {
        toolResults.push({ type: "tool_result", tool_use_id: call.id, content: "ignored" });
      }
    }

    if (spoke && line) break;
    if (!calls.length) {
      if (assistantText.trim()) {
        line = assistantText.trim().slice(0, 600);
        audio = line;
      }
      break;
    }
    messages.push({ role: "user", content: toolResults });
  }

  if (!line) return NextResponse.json({ error: "They didn't answer." }, { status: 502 });

  // Keep delivery tags on audio only. Strip English spoilers only on later (non-bilingual) days.
  // Chat bubble must stay latin/roman for beginners — romanizeSpokenLine strips any Mkhedruli that slipped through.
  if (!bilingual) {
    audio = stripEnglishSpoilers(audio);
    line = stripDeliveryTags(stripEnglishSpoilers(line));
    latinHint = stripDeliveryTags(stripEnglishSpoilers(latinHint));
  } else {
    line = stripDeliveryTags(line);
    latinHint = stripDeliveryTags(latinHint);
  }
  line = romanizeSpokenLine(line, latinHint);
  latinHint = romanizeSpokenLine(latinHint || line);

  if (!line) return NextResponse.json({ error: "They didn't answer." }, { status: 502 });

  return NextResponse.json({
    line,
    audio,
    latinHint,
    phrases,
    goalsDone: settledGoals,
    who,
  });
}
