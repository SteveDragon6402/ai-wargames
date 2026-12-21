import type Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { anthropicClient, createMessage, textOf, toolUses } from "@/lib/anthropic";
import { stayPack } from "./packs";
import type { StayPack, StayPerson, StayPlace, StayTrackId } from "./types";

const SPEAK: Anthropic.Tool = {
  name: "speak",
  description: "Say the line aloud. Call this last.",
  input_schema: {
    type: "object",
    properties: {
      line: { type: "string", description: "What you say, at the length you actually talk." },
      audio: {
        type: "string",
        description: "The same words, with optional [warm] [short pause] [pleased] [amused] delivery tags.",
      },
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

function personById(pack: StayPack, id: string): StayPerson | undefined {
  return pack.people.find((p) => p.id === id);
}

function placeById(pack: StayPack, id: string): StayPlace | undefined {
  return pack.places.find((p) => p.id === id);
}

function npcSystem(pack: StayPack, person: StayPerson, place: StayPlace | undefined, day: number, hostNote: string): string {
  const register = person.formal
    ? pack.id === "espanol"
      ? "Use usted unless they clearly switch to tú."
      : "Use Sie unless they clearly switch to du."
    : pack.id === "espanol"
      ? "You may use tú. Keep it warm, not slangy."
      : "You may use du. Keep it warm, not slangy.";
  const placeLine = place ? `You are at ${place.label} (${place.native}). ${place.hint}` : "You are at the host's house.";
  return `You are ${person.name}. ${person.blurb}
Day ${day} of 7 in ${pack.town}. ${hostNote}
${placeLine}
${pack.npcLanguageRule}
${register}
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
  const day = typeof body.day === "number" && Number.isInteger(body.day) ? Math.max(1, Math.min(7, body.day)) : 1;
  const said = typeof body.said === "string" ? body.said.trim().slice(0, 500) : "";
  const opening = Boolean(body.opening) && !said;
  const hostNote = typeof body.hostNote === "string" ? body.hostNote.slice(0, 400) : "";
  const context = typeof body.context === "string" ? body.context.slice(0, 2000) : "";
  const memory = typeof body.memory === "string" ? body.memory.slice(0, 2000) : "";
  const historyTurns = Array.isArray(body.history)
    ? body.history.filter(
        (turn): turn is { who: string; text: string } =>
          Boolean(turn) &&
          typeof turn === "object" &&
          (turn as { who?: unknown }).who !== undefined &&
          typeof (turn as { text?: unknown }).text === "string",
      )
    : [];
  const history = historyTurns
    .slice(-20)
    .map((turn) => `${turn.who === "you" ? "Guest" : person.name}: ${String(turn.text).slice(0, 400)}`)
    .join("\n");

  const system = `${npcSystem(pack, person, place, day, hostNote)}

Private memory:
${memory || "(none)"}
${context ? `\nScene context:\n${context}` : ""}`;

  const userContent = opening
    ? `${history}\nThey are waiting. Speak first.`
    : `${history}\nGuest: ${said || "(silence)"}`;

  const messages: Anthropic.Messages.MessageParam[] = [{ role: "user", content: userContent.trim() }];
  const tools: Anthropic.Tool[] = [ADD_PHRASE, SPEAK];
  const phrases: { native: string; en: string }[] = [];
  let line = "";
  let audio = "";

  for (let round = 0; round < 4; round++) {
    const response = await createMessage(client, {
      max_tokens: 600,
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
      if (call.name === "speak") {
        const input = (call.input ?? {}) as { line?: unknown; audio?: unknown };
        line = typeof input.line === "string" ? input.line.trim().slice(0, 600) : "";
        audio = typeof input.audio === "string" ? input.audio.trim().slice(0, 700) : line;
        spoke = true;
        toolResults.push({ type: "tool_result", tool_use_id: call.id, content: "ok" });
      } else if (call.name === "add_phrase") {
        const input = (call.input ?? {}) as { native?: unknown; en?: unknown };
        const native = typeof input.native === "string" ? input.native.trim().slice(0, 80) : "";
        const en = typeof input.en === "string" ? input.en.trim().slice(0, 120) : "";
        if (native && en) phrases.push({ native, en });
        toolResults.push({ type: "tool_result", tool_use_id: call.id, content: "saved" });
      } else {
        toolResults.push({ type: "tool_result", tool_use_id: call.id, content: "ignored" });
      }
    }

    if (spoke && line) break;
    if (!calls.length && assistantText) {
      line = assistantText.slice(0, 600);
      audio = line;
      break;
    }
    if (toolResults.length) {
      messages.push({ role: "user", content: toolResults });
    }
  }

  if (!line) {
    line =
      pack.id === "espanol"
        ? "Perdón, ¿puede repetir, por favor?"
        : "Entschuldigung, können Sie das bitte wiederholen?";
    audio = line;
  }

  return NextResponse.json({
    line,
    audio,
    phrases,
    speakerId: person.id,
    character: person.character,
  });
}
