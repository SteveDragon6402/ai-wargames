import { NextRequest, NextResponse } from "next/server";
import type Anthropic from "@anthropic-ai/sdk";
import { anthropicClient, createMessage, toolUses, textOf } from "@/lib/anthropic";
import { GESTURES, isGesture } from "@/app/epicerie/lib/gerard";
import { menuForPlace, menuItemById } from "@/app/georgia/content/menus";
import { GEORGIA_OBJECTS, georgiaObjectById } from "@/app/georgia/content/objects";
import { sceneById, type GeorgiaNpcRole } from "@/app/georgia/content/scenes";
import {
  inferHandedFromRequest,
  sanitizeHandedObjectId,
} from "@/app/georgia/lib/hand-object";
import {
  romanizeSpokenLine,
  stripDeliveryTags,
  stripEnglishFromSpeech,
  stripEnglishSpoilers,
} from "@/app/georgia/lib/npc-line";
import { taughtLatinForDay, tutorDropsBy } from "@/app/georgia/lib/spoken";

export const maxDuration = 60;

/**
 * Speech pace (French Séjour pattern):
 * - Days 1–3: latin Georgian in the bubble; teach by repeating/pointing — never English glosses.
 * - Day 5+: latin Georgian only (shop/waiter French-only energy). Soft Help / SelectionMenu carry English.
 * Day 4 hotel desk follows Day 5+ (no English in speech).
 */
const EARLY_LATIN_DAYS = 3;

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

const SPEAK_LATIN: Anthropic.Tool = {
  name: "speak",
  description: "Say the line aloud. Call this last.",
  input_schema: {
    type: "object",
    properties: {
      line: {
        type: "string",
        description:
          "Chat bubble: LATIN/roman Georgian only. Never Mkhedruli. Never English words, never (english) or — english glosses.",
      },
      audio: {
        type: "string",
        description:
          "TTS source: same Georgian words, optional [warm] [short pause] [pleased] tags. May use Mkhedruli for clearer TTS. No English.",
      },
      latinHint: {
        type: "string",
        description: "Latin/roman of the Georgian line only — never English glosses.",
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

const HAND_OBJECT: Anthropic.Tool = {
  name: "hand_object",
  description:
    "Physically hand the guest an object (water, snack, coffee, key…). Puts it on their table — separate from pointing. Call when you give them something.",
  input_schema: {
    type: "object",
    properties: {
      id: {
        type: "string",
        description: "Object id from the scene handable list (e.g. tsqali, sashmeli, qava).",
      },
    },
    required: ["id"],
  },
};

function earlyGuideClause(): string {
  return `Speak simple latin Georgian (roman letters). Absolute beginners cannot read Mkhedruli in chat. Teach by pointing, repeating the Georgian word slowly, or offering a short choice in Georgian — never by putting English in parentheses, after a dash, or as a translation tag. Soft Help and the selection translate menu handle English meaning; you stay in Georgian. Do not mention goals, levels, tutors, or systems.`;
}

function kaOnlyClause(): string {
  return `Speak only latin Georgian in the chat bubble. Never English. Never (hello…) parentheticals or dash glosses. Soft Help handles English meaning. Do not mention goals, levels, tutors, or systems.`;
}

function npcSystem(role: GeorgiaNpcRole, npcName: string, early: boolean): string {
  const base = early
    ? `You are in a Georgia ski-trip tourist language game. The guest TYPES latin/roman Georgian (not Mkhedruli). Broken tourist Georgian is welcome. Stay in character. Short turns. Never lecture grammar. Never dump a full answer line unless they are completely stuck after soft hints. ${earlyGuideClause()}`
    : `You are in a Georgia ski-trip tourist language game. The guest TYPES latin/roman Georgian (not Mkhedruli). Broken tourist Georgian is welcome. Stay in character. Short turns. Never lecture grammar. Never dump a full answer line unless they are completely stuck after soft hints. ${kaOnlyClause()}`;
  switch (role) {
    case "cabin_crew":
    case "meal_crew":
      return `${base}\nYou are a warm Georgian airline cabin crew member (${npcName}). Offer water/snacks. Speak simple Georgian; understand latin-typed replies.`;
    case "taxi_driver":
      return `${base}\nYou are a taxi driver (${npcName}). Practical, friendly. Destination and stop-here matter.`;
    case "hotel_desk":
      return `${base}\nYou are a hotel receptionist (${npcName}). Check-in / desk help. Clear and patient.`;
    case "cafe_server":
      return `${base}\nYou are a café barista (${npcName}). Take drink orders for one or two. The chalkboard menu is in Mkhedruli — guests may point at a line.`;
    case "shopkeeper":
      return `${base}\nYou are a shopkeeper (${npcName}). Prices, card/cash, small purchases.`;
    case "rental_clerk":
      return `${base}\nYou are a ski rental clerk (${npcName}). Two kits, sizes.`;
    case "lift_attendant":
      return `${base}\nYou are a lift / piste attendant (${npcName}). Passes, open/closed, help.`;
    case "pharmacist":
      return `${base}\nYou are a pharmacist (${npcName}). Humble tourist medical phrases only.`;
    case "waiter":
      return `${base}\nYou are a restaurant waiter (${npcName}). Local food and the bill. Menu boards are Mkhedruli.`;
    default:
      return base;
  }
}

function paceAside(difficulty: Body["difficulty"], early: boolean): string {
  if (early) {
    if (difficulty === "gentle") return "[PACE]: Extra gentle; short latin Georgian; teach by pointing/repeating — NEVER English in line/latinHint.";
    if (difficulty === "stretch") return "[PACE]: Slightly denser Georgian; still no English.";
    return "[PACE]: Steady beginner; latin Georgian only, no English glosses.";
  }
  if (difficulty === "gentle") return "[PACE]: Extra gentle; short latin Georgian only. No English in line/latinHint.";
  if (difficulty === "stretch") return "[PACE]: Slightly denser Georgian; still no English glosses.";
  return "[PACE]: Steady; latin Georgian only.";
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
  const early = day <= EARLY_LATIN_DAYS;
  const context = typeof body?.context === "string" ? body.context.slice(0, 3200) : scene?.context ?? "";
  const said = typeof body?.said === "string" ? body.said.trim().slice(0, 500) : "";
  const opening = Boolean(body?.opening) && !said;
  const difficulty = body?.difficulty === "gentle" || body?.difficulty === "stretch" ? body.difficulty : "steady";
  const knownLatin = Array.isArray(body?.knownLatin)
    ? body.knownLatin.filter((x): x is string => typeof x === "string").slice(0, 80)
    : [];
  const goalsDone = new Set(
    (Array.isArray(body?.goalsDone) ? body.goalsDone : []).filter((x): x is string => typeof x === "string"),
  );
  const helpDirective = typeof body?.helpDirective === "string" ? body.helpDirective.trim().slice(0, 500) : "";
  const pointedId = typeof body?.pointed === "string" ? body.pointed.trim().slice(0, 40) : "";
  const pointedObj =
    pointedId && scene?.objectIds?.includes(pointedId) ? georgiaObjectById(pointedId) : pointedId ? georgiaObjectById(pointedId) : undefined;
  const boardMenu = menuForPlace(scene?.place ?? "");
  const pointedMenu = pointedId && boardMenu ? menuItemById(boardMenu, pointedId) : undefined;
  const gestureDesc = isGesture(body?.gesture) ? GESTURES[body.gesture] : "";

  /** Scene preference list + everything already taught (prior days / script → latin). */
  const taught = taughtLatinForDay(day, scene);
  const allowedSeen = new Set<string>();
  const allowed: string[] = [];
  for (const form of [...(scene?.allowedLatin ?? []), ...knownLatin, ...taught]) {
    const key = form.trim().toLowerCase();
    if (!key || allowedSeen.has(key)) continue;
    allowedSeen.add(key);
    allowed.push(form.trim());
    if (allowed.length >= 96) break;
  }
  const scenePrefer = (scene?.allowedLatin ?? []).slice(0, 40).join(", ");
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
  if (helpDirective) director.push(`[HIGH-PRIORITY DIRECTOR OVERRIDE]: ${helpDirective}`);
  if (taught.length) {
    director.push(
      `Already taught (NEVER claim these were not taught / not in the script): ${taught.slice(0, 64).join("; ")}`,
    );
  } else if (knownLatin.length) {
    director.push(`Latin they have seen: ${knownLatin.join("; ")}`);
  }
  if (goals.length) {
    director.push(
      `Private goals (mark with goal_done when earned):\n${goals.map((g) => `- ${g.id}: ${g.note}`).join("\n")}`,
    );
  }
  if (missingGoals.length <= 1 && goals.length) {
    director.push("[PACE]: Most goals done — wrap up warmly soon.");
  }
  director.push(paceAside(difficulty, early));
  if (!opening && priorNpcLine) {
    director.push("[ANTI-REPEAT]: Do not repeat your previous line or ask the same question again. Answer what the guest just said with a new short line.");
  }

  const pointingNote = pointedObj
    ? `Customer is pointing at ${pointedObj.ka || pointedObj.latin} / ${pointedObj.latin} (id: ${pointedObj.id}). Treat pointing as them asking for that — react in Georgian.`
    : pointedMenu
      ? `Customer is pointing at the chalkboard line «${pointedMenu.ka}» (${pointedMenu.latin}, id: ${pointedMenu.id}). Treat pointing as them asking for that — react in Georgian.`
      : "Customer is not pointing at anything.";

  const drillExtra = knownLatin.slice(0, 1).map((latin) => ({ latin }));
  const tutor = !npcAlreadySpoke
    ? tutorDropsBy(day, drillExtra, {
        sceneId: scene?.id,
        goalsDone: Array.from(goalsDone),
      })
    : "";

  const speakRules = early
    ? "CRITICAL: speak.line is the chat bubble — LATIN/roman Georgian only, NEVER Mkhedruli, NEVER English (no parentheticals, no dash glosses). Teach by repeating the Georgian word or offering a Georgian choice. speak.audio may use Mkhedruli for TTS. speak.latinHint = latin only."
    : "CRITICAL: speak.line is the chat bubble — LATIN/roman Georgian only, NEVER Mkhedruli, ZERO English. speak.audio may use Mkhedruli for clearer TTS. speak.latinHint = latin transliteration ONLY (no English glosses).";

  const handableIds = (scene?.objectIds?.length ? scene.objectIds : Object.keys(GEORGIA_OBJECTS)).filter(
    (id) => Boolean(GEORGIA_OBJECTS[id]),
  );
  const handableNote = handableIds.length
    ? `When you physically give them something (water, snack, drink, key…), call hand_object with one of these ids before speak: ${handableIds.join(", ")}. Do not invent ids. Pointing is separate — hand_object is only when you give it to them.`
    : "";

  const system = `${npcSystem(role, npcName, early)}

${scene?.context ?? context}

${pointingNote}

Prefer scene focus latin when offering choices: ${scenePrefer || "(survival basics)"}.
Already-taught tourist latin (accept if the guest uses them — NEVER say these were not taught): ${allowed.join(", ") || "(survival basics)"}.

${speakRules}
A bracketed line from the guest is their gesture: a nod, a head shake, a shrug, a wave, or fingers held up. It needs no Georgian. Answer the gesture even when they say nothing.
Call goal_done when they clearly earn a goal — only the goals they just demonstrated, not the whole list. Call add_phrase for one keeper line. ${handableNote} Call speak last.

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
  const tools: Anthropic.Tool[] = [GOAL_DONE, ADD_PHRASE, HAND_OBJECT, SPEAK_LATIN];

  const phrases: { latin: string; en: string; ka?: string }[] = [];
  const settledGoals: string[] = [];
  const handed: string[] = [];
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
      } else if (call.name === "hand_object") {
        const input = (call.input ?? {}) as { id?: unknown };
        const id = sanitizeHandedObjectId(input.id, handableIds);
        if (id) {
          if (!handed.includes(id)) handed.push(id);
          toolResults.push({ type: "tool_result", tool_use_id: call.id, content: `handed:${id}` });
        } else {
          toolResults.push({
            type: "tool_result",
            tool_use_id: call.id,
            content: `ignored — use one of: ${handableIds.join(", ") || "(none)"}`,
          });
        }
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

  // Always strip English glosses from chat. Day 5+ also drops embedded English clauses.
  // Chat bubble stays latin/roman — romanizeSpokenLine strips any Mkhedruli that slipped through.
  audio = stripEnglishSpoilers(audio);
  if (early) {
    line = stripDeliveryTags(stripEnglishSpoilers(line));
    latinHint = stripDeliveryTags(stripEnglishSpoilers(latinHint));
  } else {
    line = stripDeliveryTags(stripEnglishFromSpeech(line, latinHint));
    latinHint = stripDeliveryTags(stripEnglishFromSpeech(latinHint || line));
  }
  line = romanizeSpokenLine(line, latinHint);
  latinHint = romanizeSpokenLine(latinHint || line);
  // Defense in depth: never leave English parentheticals on the bubble.
  line = stripEnglishSpoilers(line);
  latinHint = stripEnglishSpoilers(latinHint);

  if (!line) return NextResponse.json({ error: "They didn't answer." }, { status: 502 });

  // Day-1 reliability: if guest asked/pointed for a tray item and the model forgot hand_object, credit it.
  if (!opening) {
    for (const id of inferHandedFromRequest({
      role,
      said: said || pointedObj?.latin || "",
      pointedId: pointedId || undefined,
      sceneObjectIds: handableIds,
      alreadyHanded: handed,
    })) {
      if (!handed.includes(id)) handed.push(id);
    }
  }

  return NextResponse.json({
    line,
    audio,
    latinHint,
    phrases,
    goalsDone: settledGoals,
    handed,
    who,
  });
}
