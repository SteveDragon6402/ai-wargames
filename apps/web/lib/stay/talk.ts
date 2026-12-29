import type Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { anthropicClient, createMessage, textOf, toolUses } from "@/lib/anthropic";
import { staySpokenAudio } from "./looks";
import { spellStayMoney } from "./money";
import { guardStayNpcLine, npcRetryHint } from "./npc-language";
import { stayPack } from "./packs";
import { npcBringBackBlock, talkSlotFromRole } from "./repetition";
import type { StayPack, StayPerson, StayPlace, StayTrackId } from "./types";
import { catalogFor, itemById, personById, placeById, sanitizeStaySickLine, stayHostSickLine } from "./world";
import { STAY_MAX_DAY } from "./types";

const SPEAK: Anthropic.Tool = {
  name: "speak",
  description:
    "Say the line aloud. Call this last. For two speakers, call twice with speaker. audio must be the same spoken words as line (the target language, ready for TTS), never a language code, voice tag, or English gloss.",
  input_schema: {
    type: "object",
    properties: {
      line: { type: "string" },
      audio: { type: "string" },
      speaker: { type: "string" },
    },
    required: ["line", "audio"],
  },
};

const ADD_PHRASE: Anthropic.Tool = {
  name: "add_phrase",
  description: "Put one useful target-language phrase into their phrasebook, with the English.",
  input_schema: {
    type: "object",
    properties: { native: { type: "string" }, en: { type: "string" } },
    required: ["native", "en"],
  },
};

const SERVE: Anthropic.Tool = {
  name: "serve",
  description: "Put catalog item ids on the counter or table.",
  input_schema: {
    type: "object",
    properties: { ids: { type: "array", items: { type: "string" } } },
    required: ["ids"],
  },
};

const PUT_BACK: Anthropic.Tool = {
  name: "put_back",
  description: "Take item ids off the counter.",
  input_schema: {
    type: "object",
    properties: { ids: { type: "array", items: { type: "string" } } },
    required: ["ids"],
  },
};

const SET_COUNTER: Anthropic.Tool = {
  name: "set_counter",
  description: "Replace the counter with exact items and quantities.",
  input_schema: {
    type: "object",
    properties: {
      items: {
        type: "array",
        items: {
          type: "object",
          properties: { id: { type: "string" }, qty: { type: "number" } },
        },
      },
    },
    required: ["items"],
  },
};

const BILL: Anthropic.Tool = {
  name: "bill",
  description: "Put the bill on the counter. Spoken prices only, no digits.",
  input_schema: { type: "object", properties: {} },
};

const INVITE: Anthropic.Tool = {
  name: "invite",
  description: "Invite them to cinema, sport, or park if that outing is unlocked.",
  input_schema: {
    type: "object",
    properties: { outing: { type: "string" } },
    required: ["outing"],
  },
};

const NOTE: Anthropic.Tool = {
  name: "note",
  description: "Private teacher jotting, English, one short fact.",
  input_schema: {
    type: "object",
    properties: { text: { type: "string" } },
    required: ["text"],
  },
};

const SETTLED: Anthropic.Tool = {
  name: "settled",
  description: "Mark a grammar handout as given (lesson id).",
  input_schema: {
    type: "object",
    properties: { ids: { type: "array", items: { type: "string" } } },
    required: ["ids"],
  },
};

function npcSystem(pack: StayPack, person: StayPerson, place: StayPlace | undefined, day: number, hostNote: string, role: string): string {
  const register = person.formal
    ? pack.id === "espanol"
      ? "Use usted unless they clearly switch to tú."
      : "Use Sie unless they clearly switch to du."
    : pack.id === "espanol"
      ? "You may use tú. Keep it warm, not slangy."
      : "You may use du. Keep it warm, not slangy.";
  const placeLine = place ? `You are at ${place.label} (${place.native}). ${place.hint}` : "You are at the host's house.";
  const shop = role === "shop" || role === "baker" || role === "pharmacist" || role === "waiter"
    ? `Shop tools: serve, put_back, set_counter, bill. Only catalog ids. Speak prices in words. If they gesture (nod, shake, fingers), treat it as talk.`
    : "";
  const friends = role === "friends" ? "You may invite to cinema, sport, or park with invite if unlocked." : "";
  const sick =
    role === "sick"
      ? `You ARE ${person.name} (${person.id}), the host, in bed at home. You are unwell. You are NOT the guest. You are NOT the pharmacist (${pack.pharmacistId}). Never greet the pharmacist by name. Never ask them for cough syrup as if you were shopping. Speak as the sick host: ask the guest, in ${pack.language}, to fetch medicine from the pharmacy. Short A1. One line. Example: «${stayHostSickLine(pack)}»`
      : "";
  const recall = npcBringBackBlock(pack, day, talkSlotFromRole(role));
  return `You are ${person.name}. ${person.blurb}
Day ${day} of ${STAY_MAX_DAY} in ${pack.town}. ${hostNote}
${placeLine}
${pack.npcLanguageRule}
${register}
${shop}
${friends}
${sick}
${recall}
Messy learner spelling is fine. Do not switch into English unless the host-gloss rule applies.
Call add_phrase for one keeper line if they used something useful. Call speak last.`;
}

export async function handleStayTalk(track: StayTrackId, body: Record<string, unknown>) {
  const pack = stayPack(track);
  const client = anthropicClient();
  if ("error" in client) return NextResponse.json({ error: client.error }, { status: 503 });

  const who = typeof body.who === "string" ? body.who.trim().slice(0, 32) : pack.hostId;
  const person = personById(pack, who) ?? personById(pack, pack.hostId)!;
  const placeId = typeof body.placeId === "string" ? body.placeId.trim().slice(0, 32) : person.placeId;
  const place = placeById(pack, placeId);
  const day = typeof body.day === "number" && Number.isInteger(body.day) ? Math.max(1, Math.min(STAY_MAX_DAY, body.day)) : 1;
  const said = typeof body.said === "string" ? body.said.trim().slice(0, 500) : "";
  const opening = Boolean(body.opening) && !said;
  const hostNote = typeof body.hostNote === "string" ? body.hostNote.slice(0, 400) : "";
  const context = typeof body.context === "string" ? body.context.slice(0, 2500) : "";
  const memory = typeof body.memory === "string" ? body.memory.slice(0, 2000) : "";
  const teacher = typeof body.teacher === "string" ? body.teacher.slice(0, 1200) : "";
  const gesture = typeof body.gesture === "string" ? body.gesture.slice(0, 40) : "";
  const role = typeof body.role === "string" ? body.role.slice(0, 24) : person.role;
  const speakers = Array.isArray(body.speakers)
    ? body.speakers.filter((id): id is string => typeof id === "string").slice(0, 4)
    : [person.id];
  const validSpeakers = new Set(speakers.filter((id) => pack.people.some((p) => p.id === id)));
  if (!validSpeakers.size) validSpeakers.add(person.id);

  const historyTurns = Array.isArray(body.history)
    ? body.history.filter(
        (turn): turn is { who: string; text: string; speakerId?: string } =>
          Boolean(turn) &&
          typeof turn === "object" &&
          (turn as { who?: unknown }).who !== undefined &&
          typeof (turn as { text?: unknown }).text === "string",
      )
    : [];
  const history = historyTurns
    .slice(-20)
    .map((turn) => {
      const name = turn.who === "you" ? "Guest" : (personById(pack, String(turn.speakerId ?? person.id))?.name ?? person.name);
      return `${name}: ${String(turn.text).slice(0, 400)}`;
    })
    .join("\n");

  const shopList =
    place && (place.kind === "cafe" || place.kind === "bakery" || place.kind === "grocer" || place.kind === "pharmacy" || place.kind === "restaurant" || place.kind === "formal" || place.kind === "market")
      ? catalogFor(
          pack,
          place.kind === "cafe" || place.kind === "bakery"
            ? "morning"
            : place.kind === "grocer"
              ? "grocer"
              : place.kind === "market"
                ? "market"
                : place.kind === "pharmacy"
                  ? "pharmacy"
                  : "restaurant",
        )
          .map((item) => `${item.id}: ${item.native} (${item.en})`)
          .join("; ")
      : "";

  const system = `${npcSystem(pack, person, place, day, hostNote, role)}

Private memory:
${memory || "(none)"}
${teacher ? `\nTeacher notes (do not quote unless asked):\n${teacher}` : ""}
${context ? `\nScene context:\n${context}` : ""}
${shopList ? `\nCatalog ids:\n${shopList}` : ""}
${gesture ? `\nGuest gesture: ${gesture}` : ""}`;

  const openCue =
    role === "sick"
      ? `Speak first as the sick host in bed. Do not address ${pack.pharmacistId}. Guest is at your bedside.`
      : role === "arrival"
        ? pack.id === "espanol"
          ? "Es la primera noche en tu casa de Carmona. Da la bienvenida, enseña la casa, las normas, las comidas y el tratamiento (usted o tú). Habla primero."
          : "Es ist der erste Abend in Ihrem Haus in Bacharach. Begrüßen Sie den Gast, zeigen Sie das Haus, die Hausregeln, die Mahlzeiten und die Anrede (Sie oder du). Sprechen Sie zuerst."
        : pack.id === "espanol"
          ? "Estás esperando. Habla primero."
          : "Sie warten. Sprechen Sie zuerst.";
  const userContent = opening
    ? `${history}\n${openCue}`
    : `${history}\nGuest: ${said || (gesture ? `(${gesture})` : "(silence)")}`;

  const messages: Anthropic.Messages.MessageParam[] = [{ role: "user", content: userContent.trim() }];
  const tools: Anthropic.Tool[] = [ADD_PHRASE, NOTE, SETTLED, SPEAK];
  if (shopList) tools.splice(1, 0, SERVE, PUT_BACK, SET_COUNTER, BILL);
  if (role === "friends" || person.role === "friend") tools.splice(-1, 0, INVITE);

  const phrases: { native: string; en: string }[] = [];
  const notes: string[] = [];
  const served: string[] = [];
  const putBack: string[] = [];
  let counterSet: { id: string; qty: number }[] | null = null;
  let billed = false;
  let invited: string | null = null;
  const settled: string[] = [];
  const spokenTurns: { speakerId: string; line: string; audio: string }[] = [];

  for (let round = 0; round < 5; round++) {
    const response = await createMessage(client, {
      max_tokens: 800,
      system,
      tools,
      messages,
      tool_choice: { type: "any" },
    });
    if ("error" in response) return NextResponse.json({ error: response.error }, { status: 502 });
    const calls = toolUses(response);
    const assistantText = textOf(response);
    messages.push({ role: "assistant", content: response.content });
    const toolResults: Anthropic.Messages.ToolResultBlockParam[] = [];
    let spoke = false;

    for (const call of calls) {
      const input = (call.input ?? {}) as Record<string, unknown>;
      const reply = (content: string) => toolResults.push({ type: "tool_result", tool_use_id: call.id, content });
      if (call.name === "speak") {
        const rawLine = typeof input.line === "string" ? input.line.trim().slice(0, 600) : "";
        const cleaned = sanitizeStaySickLine(pack, role, spellStayMoney(rawLine, pack.languageCode));
        const guarded = guardStayNpcLine(pack, cleaned);
        if (cleaned && !guarded.ok && round < 4) {
          reply(npcRetryHint(pack));
          continue;
        }
        const line = guarded.line || cleaned;
        const audio = staySpokenAudio(
          line,
          typeof input.audio === "string" ? spellStayMoney(input.audio.trim().slice(0, 700), pack.languageCode) : line,
          pack.stems,
        );
        const speakerId =
          role === "sick"
            ? person.id
            : typeof input.speaker === "string" && validSpeakers.has(input.speaker)
              ? input.speaker
              : person.id;
        if (line) {
          spokenTurns.push({ speakerId, line, audio });
          spoke = true;
          reply("Said.");
        } else reply("Say something.");
      } else if (call.name === "add_phrase") {
        const native = typeof input.native === "string" ? input.native.trim().slice(0, 80) : "";
        const en = typeof input.en === "string" ? input.en.trim().slice(0, 120) : "";
        if (native && en) phrases.push({ native, en });
        reply(native ? "In the book." : "Write the line.");
      } else if (call.name === "note") {
        const text = typeof input.text === "string" ? input.text.trim().slice(0, 180) : "";
        if (text) notes.push(text);
        reply("Noted.");
      } else if (call.name === "serve") {
        const ids = Array.isArray(input.ids) ? input.ids.map((id) => String(id)).slice(0, 12) : [];
        served.push(...ids.filter((id) => itemById(pack, id)));
        reply(ids.length ? "On the counter." : "Name ids.");
      } else if (call.name === "put_back") {
        const ids = Array.isArray(input.ids) ? input.ids.map((id) => String(id)).slice(0, 12) : [];
        putBack.push(...ids);
        reply("Put back.");
      } else if (call.name === "set_counter") {
        const rawItems = Array.isArray(input.items) ? input.items : [];
        counterSet = rawItems
          .filter((entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === "object"))
          .map((entry) => ({
            id: String(entry.id ?? ""),
            qty: Math.max(0, Math.min(12, Math.round(Number(entry.qty) || 0))),
          }))
          .filter((entry) => entry.id && itemById(pack, entry.id));
        reply("Counter set.");
      } else if (call.name === "bill") {
        billed = true;
        reply("Bill is out.");
      } else if (call.name === "invite") {
        const outing = String(input.outing ?? "");
        const allowed = pack.places.filter((p) => p.kind === "cinema" || p.kind === "sport" || p.kind === "park").map((p) => p.id);
        if (allowed.includes(outing)) {
          invited = outing;
          reply(`Invited to ${outing}.`);
        } else reply("Not that outing.");
      } else if (call.name === "settled") {
        const ids = Array.isArray(input.ids) ? input.ids.map((id) => String(id)) : [];
        settled.push(...ids.slice(0, 4));
        reply("Handout given.");
      } else {
        reply("ignored");
      }
    }

    if (spoke && spokenTurns.length) break;
    if (!calls.length && assistantText) {
      const cleaned = sanitizeStaySickLine(pack, role, spellStayMoney(assistantText.slice(0, 600), pack.languageCode));
      const guarded = guardStayNpcLine(pack, cleaned);
      if (guarded.ok || round >= 4) {
        const line = guarded.line || cleaned;
        spokenTurns.push({ speakerId: person.id, line, audio: line });
        break;
      }
      messages.push({
        role: "user",
        content: npcRetryHint(pack),
      });
      continue;
    }
    if (toolResults.length) {
      messages.push({ role: "user", content: toolResults });
    }
  }

  if (!spokenTurns.length) {
    const fallback =
      role === "sick"
        ? stayHostSickLine(pack)
        : pack.id === "espanol"
          ? "Perdón, ¿puede repetir, por favor?"
          : "Entschuldigung, können Sie das bitte wiederholen?";
    spokenTurns.push({ speakerId: person.id, line: fallback, audio: fallback });
  }

  const first = spokenTurns[0];
  return NextResponse.json({
    line: first.line,
    audio: first.audio,
    speakerId: first.speakerId,
    character: personById(pack, first.speakerId)?.character ?? person.character,
    turns: spokenTurns.map((turn) => ({
      ...turn,
      character: personById(pack, turn.speakerId)?.character ?? person.character,
    })),
    phrases,
    notes,
    served,
    putBack,
    counterSet,
    billed,
    invited,
    settled,
  });
}
