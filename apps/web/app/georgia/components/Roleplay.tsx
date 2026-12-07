"use client";

import { useEffect, useRef, useState } from "react";
import type { GeorgiaHelpResponse } from "@/app/api/georgia/help/route";
import { sceneObjects, type GeorgiaScene } from "../content/scenes";
import { glossEnForLatin } from "../content/vocab";
import {
  detectGoalsFromLatin,
  goalProgressLabel,
  goalsMissingForHelp,
  mergeGoalIds,
  missForUnmetGoal,
  requiredGoals,
} from "../lib/goals";
import { scrubLatinFromProse } from "../lib/npc-line";
import { hear, stopHearing, talkGeorgia, type GeorgiaTalkTurn } from "../lib/voice";

export interface RoleplayMiss {
  id: string;
  ka: string;
  latin: string;
  en: string;
  note: string;
}

export interface RoleplayResult {
  misses: RoleplayMiss[];
  goalsDone: string[];
  phrases: { ka: string; latin: string; en: string }[];
  history: GeorgiaTalkTurn[];
}

/**
 * Contained AI roleplay — one scene/location with portrait + pointing objects
 * (French Conversation / ShopDay pattern; not multi-place village hop).
 */
export function Roleplay({
  scene,
  knownLatin,
  onDone,
}: {
  scene: GeorgiaScene;
  knownLatin: string[];
  onDone: (result: RoleplayResult) => void;
}) {
  const objects = sceneObjects(scene);
  const [history, setHistory] = useState<GeorgiaTalkTurn[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(scene.speakFirst);
  const [error, setError] = useState<string | null>(null);
  const [goalsDone, setGoalsDone] = useState<string[]>([]);
  const [phrases, setPhrases] = useState<{ ka: string; latin: string; en: string }[]>([]);
  const [pointed, setPointed] = useState<string | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [helpBusy, setHelpBusy] = useState(false);
  const [help, setHelp] = useState<GeorgiaHelpResponse | null>(null);
  const [helpCount, setHelpCount] = useState(0);
  const [helpDirective, setHelpDirective] = useState("");
  const [difficulty, setDifficulty] = useState<"gentle" | "steady" | "stretch">("gentle");
  const [turnCount, setTurnCount] = useState(0);
  const alive = useRef(true);
  const missesRef = useRef<RoleplayMiss[]>([]);
  const pointedObj = pointed ? objects.find((o) => o.id === pointed) : null;

  useEffect(() => {
    alive.current = true;
    if (scene.speakFirst) void openLine();
    return () => {
      alive.current = false;
      stopHearing();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene.id]);

  function bumpDifficulty(nextGoals: string[], guestSaid: string) {
    setTurnCount((n) => n + 1);
    const required = requiredGoals(scene.goals);
    const ratio = required.filter((g) => nextGoals.includes(g.id)).length / Math.max(1, required.length);
    if (ratio >= 0.75 && turnCount >= 2) setDifficulty("stretch");
    else if (guestSaid.trim().length < 3 || helpCount >= 2) setDifficulty("gentle");
    else setDifficulty("steady");
  }

  async function openLine() {
    setBusy(true);
    setError(null);
    const reply = await talkGeorgia({
      sceneId: scene.id,
      role: scene.role,
      who: scene.character,
      history: [],
      said: "",
      context: scene.context,
      opening: true,
      knownLatin,
      goalsDone: [],
      difficulty: "gentle",
      pointed: pointed ?? undefined,
    });
    if (!alive.current) return;
    setBusy(false);
    if (reply.error || !reply.line) {
      setError(reply.error ?? "They didn't answer.");
      return;
    }
    const turn: GeorgiaTalkTurn = { who: "them", text: reply.line, audio: reply.audio, latinHint: reply.latinHint };
    setHistory([turn]);
    void hear(scene.character, reply.audio || reply.line, reply.latinHint);
  }

  async function send() {
    const said = text.trim();
    if ((!said && !pointed) || busy) return;
    setText("");
    setBusy(true);
    setError(null);
    const pointNote = pointedObj ? `[pointing at ${pointedObj.en}]` : "";
    const display = [said, pointNote].filter(Boolean).join(" ");
    const nextHistory: GeorgiaTalkTurn[] = [
      ...history,
      { who: "you", text: display || said, pointed: pointed ?? undefined },
    ];
    setHistory(nextHistory);

    // Credit goals from typed latin + pointed object latin.
    const creditSource = [said, pointedObj?.latin ?? ""].filter(Boolean).join(" ");
    const localGoals = mergeGoalIds(goalsDone, detectGoalsFromLatin(creditSource, scene.goals, goalsDone));
    setGoalsDone(localGoals);

    const reply = await talkGeorgia({
      sceneId: scene.id,
      role: scene.role,
      who: scene.character,
      history: nextHistory,
      said: said || (pointedObj ? pointedObj.latin : ""),
      context: scene.context,
      knownLatin,
      helpDirective: helpDirective || undefined,
      goalsDone: localGoals,
      difficulty,
      pointed: pointed ?? undefined,
    });
    if (!alive.current) return;
    setHelpDirective("");
    setBusy(false);

    if (reply.error || !reply.line) {
      setError(reply.error ?? "They didn't answer.");
      missesRef.current.push({
        id: `stuck-${Date.now()}`,
        ka: "",
        latin: said || pointedObj?.latin || "",
        en: "Could not get a reply — retry later in flashcards.",
        note: "Connection or model miss during roleplay.",
      });
      bumpDifficulty(localGoals, said);
      return;
    }

    const them: GeorgiaTalkTurn = { who: "them", text: reply.line, audio: reply.audio, latinHint: reply.latinHint };
    setHistory([...nextHistory, them]);
    void hear(scene.character, reply.audio || reply.line, reply.latinHint);

    const mergedGoals = mergeGoalIds(localGoals, reply.goalsDone);
    setGoalsDone(mergedGoals);
    bumpDifficulty(mergedGoals, said);

    if (reply.phrases.length) {
      setPhrases((prev) => [
        ...prev,
        ...reply.phrases.map((p) => ({ ka: p.ka ?? "", latin: p.latin, en: p.en })),
      ]);
    }
  }

  function fallbackHelp(count: number): GeorgiaHelpResponse {
    const capped = scene.allowedLatin.slice(0, 2);
    if (count <= 1) {
      return {
        diagnosis: "Could not reach help right now.",
        advice: "Try today's hello or thank-you meaning first — don't paste a full line yet.",
        phrasesToTry: [],
        npcPromptInjection: "Guest asked for soft help. Slow down and accept short broken Georgian.",
      };
    }
    if (count === 2) {
      const starter = capped[0] ? capped[0].split(/\s+/)[0]! : "";
      return {
        diagnosis: "Could not reach help right now.",
        advice: "Stronger nudge: start with one short word from today, then add please/thanks.",
        phrasesToTry: starter
          ? [{ latin: starter, en: glossEnForLatin(starter) ?? "today's word" }]
          : [],
        npcPromptInjection: "Guest needs a stronger hint. Offer a clear choice.",
      };
    }
    return {
      diagnosis: "Could not reach help right now.",
      advice: "Here are short usable lines from today — say one, then listen.",
      phrasesToTry: capped.map((latin) => ({
        latin,
        en: glossEnForLatin(latin) ?? "today's word",
      })),
      npcPromptInjection: "Guest had repeated help. Keep replies gentle.",
    };
  }

  function normalizeHelp(raw: Partial<GeorgiaHelpResponse> | null, count: number): GeorgiaHelpResponse {
    const fallback = fallbackHelp(count);
    const helpPhrases = Array.isArray(raw?.phrasesToTry)
      ? raw!.phrasesToTry!.filter(
          (p): p is { latin: string; en: string; ka?: string } =>
            Boolean(p && typeof p.latin === "string" && typeof p.en === "string"),
        )
      : [];
    const phraseCap = count <= 1 ? 0 : count === 2 ? 1 : 2;
    let diagnosis = typeof raw?.diagnosis === "string" && raw.diagnosis.trim() ? raw.diagnosis : fallback.diagnosis;
    let advice = typeof raw?.advice === "string" && raw.advice.trim() ? raw.advice : fallback.advice;
    if (count <= 1) {
      diagnosis = scrubLatinFromProse(diagnosis, scene.allowedLatin);
      advice = scrubLatinFromProse(advice, scene.allowedLatin);
    }
    return {
      diagnosis,
      advice,
      phrasesToTry: count <= 1 ? [] : helpPhrases.length ? helpPhrases.slice(0, phraseCap) : fallback.phrasesToTry,
      npcPromptInjection:
        typeof raw?.npcPromptInjection === "string" ? raw.npcPromptInjection : fallback.npcPromptInjection,
    };
  }

  async function askHelp() {
    setHelpOpen(true);
    setHelpBusy(true);
    setHelp(null);
    const nextCount = helpCount + 1;
    setHelpCount(nextCount);
    try {
      const response = await fetch("/api/georgia/help", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          sceneId: scene.id,
          history,
          helpCount: nextCount,
          allowedLatin: scene.allowedLatin,
          goalsMissing: goalsMissingForHelp(scene.goals, goalsDone),
        }),
      });
      const data = (await response.json().catch(() => null)) as Partial<GeorgiaHelpResponse> | null;
      const helpPayload = normalizeHelp(data, nextCount);
      setHelp(helpPayload);
      if (helpPayload.npcPromptInjection) setHelpDirective(helpPayload.npcPromptInjection);
      setDifficulty("gentle");
    } catch {
      setHelp(fallbackHelp(nextCount));
    } finally {
      setHelpBusy(false);
    }
  }

  function finish() {
    const missing = requiredGoals(scene.goals).filter((g) => !goalsDone.includes(g.id));
    for (const g of missing) {
      missesRef.current.push(missForUnmetGoal(g));
    }
    onDone({
      misses: missesRef.current,
      goalsDone,
      phrases,
      history,
    });
  }

  const goalProgress = goalProgressLabel(scene.goals, goalsDone);
  const requiredComplete =
    requiredGoals(scene.goals).length > 0 &&
    requiredGoals(scene.goals).every((g) => goalsDone.includes(g.id));

  return (
    <section
      className="rounded-2xl border border-[#1c2a24]/15 bg-white/90 p-5 shadow-sm"
      aria-label={scene.title}
      data-voice={scene.character}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={scene.portrait}
            alt=""
            className="h-16 w-16 shrink-0 rounded-full object-cover object-top shadow-sm ring-1 ring-[#1c2a24]/10"
          />
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#3d6b5a]">{scene.place}</p>
            <h2 className="mt-0.5 font-serif text-2xl font-bold text-[#1c2a24]">{scene.npcName}</h2>
            <p className="mt-1 text-[14px] text-[#5a7368]">{scene.framing}</p>
          </div>
        </div>
        <p className="text-[12px] tabular-nums text-[#5a7368]">{goalProgress}</p>
      </div>

      <div className="mt-4 max-h-[42vh] space-y-3 overflow-y-auto rounded-xl border border-[#1c2a24]/10 bg-[#f4faf6] p-3">
        {history.length === 0 && busy ? <p className="text-[14px] text-[#5a7368]">They&apos;re coming over…</p> : null}
        {history.length === 0 && !busy ? (
          <p className="text-[14px] text-[#5a7368]">Type a line below when you&apos;re ready — broken tourist Georgian is fine.</p>
        ) : null}
        {history.map((turn, i) => (
          <div key={`${turn.who}-${i}`} className={turn.who === "you" ? "text-right" : "text-left"}>
            <div className={`flex items-center gap-2 ${turn.who === "you" ? "justify-end" : "justify-start"}`}>
              {turn.who === "them" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={scene.portrait} alt="" className="h-7 w-7 rounded-full object-cover object-top" />
              ) : null}
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#5a7368]">
                {turn.who === "you" ? "You" : scene.npcName}
              </p>
            </div>
            <p className="mt-0.5 inline-block max-w-full rounded-xl bg-white px-3 py-2 text-left text-[15px] text-[#1c2a24] shadow-sm">
              {turn.text.trim() || "(…)"}
            </p>
            {turn.who === "them" && turn.latinHint ? (
              <p className="mt-1 font-mono text-[12px] text-[#3d6b5a]">{turn.latinHint}</p>
            ) : null}
            {turn.who === "them" ? (
              <button
                type="button"
                className="mt-1 block text-[12px] font-semibold text-[#3d6b5a] underline"
                onClick={() => void hear(scene.character, turn.audio || turn.text, turn.latinHint)}
              >
                Hear again
              </button>
            ) : null}
          </div>
        ))}
      </div>

      {objects.length ? (
        <div className="mt-4">
          <p className="mb-1.5 text-[13px] font-semibold text-[#5a7368]">On the tray (click to point)</p>
          <div className="flex flex-wrap gap-2">
            {objects.map((item) => {
              const active = pointed === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition ${
                    active
                      ? "border-[#1c2a24] bg-[#e8efe9] ring-2 ring-[#3d6b5a]/40"
                      : "border-[#1c2a24]/15 bg-white hover:bg-[#f4faf6]"
                  }`}
                  aria-pressed={active}
                  aria-label={`Point at ${item.en}`}
                  onClick={() => setPointed(active ? null : item.id)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.image} alt="" width={40} height={40} className="h-10 w-10 rounded-lg object-cover" />
                  <span className="text-[13px] font-semibold text-[#1c2a24]">
                    {item.latin}
                    <span className="mt-0.5 block text-[11px] font-medium text-[#5a7368]">{item.en}</span>
                  </span>
                </button>
              );
            })}
          </div>
          {pointedObj ? (
            <p className="mt-2 text-[14px] text-[#31443b]">
              Pointing at <strong>{pointedObj.en}</strong> ({pointedObj.latin}). Ask for it — or just say it.
            </p>
          ) : null}
        </div>
      ) : null}

      {error ? <p className="mt-3 text-[14px] text-amber-950">{error}</p> : null}
      {error && scene.speakFirst && history.length === 0 && !busy ? (
        <button
          type="button"
          className="mt-2 rounded-xl border border-[#1c2a24]/20 bg-white px-4 py-2 text-[14px] font-semibold"
          onClick={() => void openLine()}
        >
          Try opening again
        </button>
      ) : null}

      <form
        className="mt-4 space-y-2"
        onSubmit={(event) => {
          event.preventDefault();
          void send();
        }}
      >
        <label className="block text-[13px] font-semibold text-[#5a7368]" htmlFor="georgia-say">
          Type your line (latin OK — broken Georgian welcome)
        </label>
        <textarea
          id="georgia-say"
          className="min-h-[80px] w-full resize-none rounded-xl border border-[#1c2a24]/25 bg-white px-3.5 py-3 text-[16px]"
          value={text}
          disabled={busy}
          placeholder="e.g. gamarjoba"
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
        />
        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={busy || (!text.trim() && !pointed)}
            className="rounded-xl bg-[#1c2a24] px-4 py-2.5 text-[15px] font-bold text-white disabled:opacity-50"
          >
            Say it
          </button>
          <button
            type="button"
            className="rounded-xl border border-[#1c2a24]/20 bg-white px-4 py-2.5 text-[14px] font-semibold"
            onClick={() => void askHelp()}
          >
            Soft help
          </button>
          <button
            type="button"
            className="rounded-xl border border-[#1c2a24]/20 bg-white px-4 py-2.5 text-[14px] font-semibold"
            onClick={finish}
          >
            {scene.endLabel}
          </button>
        </div>
      </form>

      <ul className="mt-4 flex flex-wrap gap-2">
        {scene.goals.map((g) => {
          const done = goalsDone.includes(g.id);
          const optional = Boolean(g.optional);
          return (
            <li
              key={g.id}
              className={`rounded-full px-2.5 py-1 text-[12px] font-semibold ${
                done
                  ? "bg-emerald-100 text-emerald-950"
                  : optional
                    ? "border border-dashed border-[#1c2a24]/25 bg-transparent text-[#5a7368]"
                    : "bg-[#e8efe9] text-[#5a7368]"
              }`}
            >
              {done ? "✓ " : ""}
              {g.label}
              {optional && !done ? " · optional" : ""}
            </li>
          );
        })}
      </ul>
      {requiredComplete ? (
        <p className="mt-2 text-[13px] text-[#3d6b5a]">Enough for today — leave when ready.</p>
      ) : null}

      {helpOpen ? (
        <div className="mt-4 rounded-xl border border-[#1c2a24]/15 bg-white p-4">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#3d6b5a]">Soft help</p>
            <button type="button" className="text-[13px] font-semibold text-[#5a7368]" onClick={() => setHelpOpen(false)}>
              Close
            </button>
          </div>
          {helpBusy && !help ? <p className="mt-2 text-[14px] text-[#5a7368]">Looking for a soft nudge…</p> : null}
          {help ? (
            <>
              <p className="mt-2 text-[14px] text-[#31443b]">{help.diagnosis}</p>
              <p className="mt-2 text-[14px] text-[#1c2a24]">{help.advice}</p>
              {helpCount >= 2 && (help.phrasesToTry ?? []).length ? (
                <ul className="mt-3 space-y-2">
                  {(help.phrasesToTry ?? []).map((p) => (
                    <li key={p.latin} className="flex flex-wrap items-center gap-2 rounded-lg bg-[#f4faf6] px-3 py-2 text-[14px]">
                      <span className="font-mono font-semibold">{p.latin}</span>
                      <span className="text-[#5a7368]">— {p.en}</span>
                      {helpCount >= 3 ? (
                        <button
                          type="button"
                          className="text-[12px] font-semibold text-[#3d6b5a] underline"
                          onClick={() => setText(p.latin)}
                        >
                          Use
                        </button>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : null}
            </>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
