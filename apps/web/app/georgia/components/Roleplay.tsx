"use client";

import { useEffect, useRef, useState } from "react";
import { GesturePad } from "@/app/epicerie/components/GesturePad";
import { GESTURES, type GestureId } from "@/app/epicerie/lib/gerard";
import { menuForPlace } from "../content/menus";
import { sceneObjects, type GeorgiaScene } from "../content/scenes";
import { fadeNote, hideNpcText, type GeorgiaListeningMode } from "../lib/aids";
import { handedObjectsFromIds } from "../lib/hand-object";
import {
  detectGoalsFromLatin,
  goalProgressLabel,
  mergeGoalIds,
  missForUnmetGoal,
  requiredGoals,
  requiredGoalsComplete,
} from "../lib/goals";
import { romanizeSpokenLine, stripEnglishSpoilers } from "../lib/npc-line";
import { hear, stopHearing, talkGeorgia, type GeorgiaTalkTurn } from "../lib/voice";
import { HelpPanel } from "./HelpPanel";

/** Subtle flourish when all required scene aims tick — once per scene. */
function playGoalsComplete() {
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return;
  const ctx = new Ctx();
  const now = ctx.currentTime;
  // Higher triad than flashcard yes — short celebration, not a jingle.
  [659.25, 783.99, 987.77].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    const start = now + i * 0.07;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.055, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.2);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.22);
  });
  window.setTimeout(() => void ctx.close(), 700);
}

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

/** Map French hand gestures → latin cues that earn day goals client-side. */
function latinFromGesture(gesture: GestureId | undefined): string {
  if (!gesture) return "";
  if (gesture === "nod") return "ki";
  if (gesture === "shake") return "ara";
  if (gesture === "one") return "erti";
  if (gesture === "two") return "ori";
  if (gesture === "three") return "sami";
  if (gesture === "wave") return "gamarjoba";
  return "";
}

/**
 * Contained AI roleplay — portrait + trays/menu, chat, GesturePad.
 * Soft Help = Rescue Agent (French HelpPanel) with npcPromptInjection — not under-bubble gloss.
 */
export function Roleplay({
  scene,
  knownLatin,
  day,
  placeVisits = 0,
  listeningMode = "auto",
  initialHistory = [],
  initialGoalsDone = [],
  initialPhrases = [],
  onProgress,
  onDone,
}: {
  scene: GeorgiaScene;
  knownLatin: string[];
  day: number;
  placeVisits?: number;
  listeningMode?: GeorgiaListeningMode;
  /** Resume mid-conversation after reload / re-login. */
  initialHistory?: GeorgiaTalkTurn[];
  initialGoalsDone?: string[];
  initialPhrases?: { ka: string; latin: string; en: string }[];
  /** Fired after every turn so the parent can persist server-side. */
  onProgress?: (snapshot: {
    history: GeorgiaTalkTurn[];
    goalsDone: string[];
    phrases: { ka: string; latin: string; en: string }[];
  }) => void;
  onDone: (result: RoleplayResult) => void;
}) {
  const objects = sceneObjects(scene);
  const boardMenu = menuForPlace(scene.place);
  const textHidden = hideNpcText(day, scene.place, listeningMode, placeVisits, Boolean(scene.listenFirst));
  const aidNote = fadeNote(day);
  const resumed = initialHistory.length > 0;
  const [history, setHistory] = useState<GeorgiaTalkTurn[]>(initialHistory);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(scene.speakFirst && !resumed);
  const [error, setError] = useState<string | null>(null);
  const [goalsDone, setGoalsDone] = useState<string[]>(initialGoalsDone);
  const [goalsCueFired, setGoalsCueFired] = useState(
    () => requiredGoalsComplete(scene.goals, initialGoalsDone),
  );
  const [goalsCuePulse, setGoalsCuePulse] = useState(false);
  const [handedIds, setHandedIds] = useState<string[]>([]);
  const [phrases, setPhrases] = useState<{ ka: string; latin: string; en: string }[]>(initialPhrases);
  const [pointed, setPointed] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(Boolean(boardMenu));
  const [difficulty, setDifficulty] = useState<"gentle" | "steady" | "stretch">("gentle");
  const [turnCount, setTurnCount] = useState(() => initialHistory.filter((t) => t.who === "you").length);
  const [helpOpen, setHelpOpen] = useState(false);
  const [helpDirective, setHelpDirective] = useState("");
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const alive = useRef(true);
  const missesRef = useRef<RoleplayMiss[]>([]);
  const chatRef = useRef<HTMLDivElement>(null);
  const onProgressRef = useRef(onProgress);
  onProgressRef.current = onProgress;
  const pointedObj = pointed ? objects.find((o) => o.id === pointed) : null;
  const pointedMenu = pointed && boardMenu ? boardMenu.items.find((item) => item.id === pointed) : null;

  function emitProgress(
    nextHistory: GeorgiaTalkTurn[],
    nextGoals: string[],
    nextPhrases: { ka: string; latin: string; en: string }[],
  ) {
    onProgressRef.current?.({
      history: nextHistory.map((turn) => ({
        who: turn.who,
        text: turn.text,
        pointed: turn.pointed,
        gesture: turn.gesture,
      })),
      goalsDone: nextGoals,
      phrases: nextPhrases,
    });
  }

  useEffect(() => {
    alive.current = true;
    // Only request an opening line for a fresh scene — never re-open when resuming.
    if (scene.speakFirst && !resumed) void openLine();
    return () => {
      alive.current = false;
      stopHearing();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene.id]);

  useEffect(() => {
    const node = chatRef.current;
    if (!node) return;
    node.scrollTop = node.scrollHeight;
  }, [history, busy]);

  function bumpDifficulty(nextGoals: string[], guestSaid: string) {
    setTurnCount((n) => n + 1);
    const required = requiredGoals(scene.goals);
    const ratio = required.filter((g) => nextGoals.includes(g.id)).length / Math.max(1, required.length);
    if (ratio >= 0.75 && turnCount >= 2) setDifficulty("stretch");
    else if (guestSaid.trim().length < 3) setDifficulty("gentle");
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
      helpDirective: helpDirective || undefined,
    });
    if (!alive.current) return;
    setBusy(false);
    if (reply.error || !reply.line) {
      setError(reply.error ?? "They didn't answer.");
      return;
    }
    const spoken = stripEnglishSpoilers(romanizeSpokenLine(reply.line, reply.latinHint));
    const turn: GeorgiaTalkTurn = { who: "them", text: spoken, audio: reply.audio, latinHint: reply.latinHint };
    setHistory([turn]);
    emitProgress([turn], [], phrases);
    void hear(scene.character, reply.audio || spoken, reply.latinHint || spoken);
  }

  async function send(gesture?: GestureId) {
    const said = text.trim();
    if ((!said && !pointed && !gesture) || busy) return;
    const pointedId = pointed;
    const pointedLatin = pointedObj?.latin || pointedMenu?.latin || "";
    setText("");
    setPointed(null); // ShopDay pattern: clear point after send
    setBusy(true);
    setError(null);

    const gestureLabel = gesture ? `[${GESTURES[gesture]}]` : "";
    const pointNote = pointedId ? `[pointing]` : "";
    const display = [gestureLabel, pointNote, said].filter(Boolean).join(" ").trim();
    const nextHistory: GeorgiaTalkTurn[] = [
      ...history,
      {
        who: "you",
        text: display || said || gestureLabel || pointNote,
        pointed: pointedId ?? undefined,
        gesture: gesture,
      },
    ];
    setHistory(nextHistory);

    const creditSource = [said, pointedLatin, latinFromGesture(gesture)].filter(Boolean).join(" ");
    const localGoals = mergeGoalIds(goalsDone, detectGoalsFromLatin(creditSource, scene.goals, goalsDone));
    setGoalsDone(localGoals);

    const directive = helpDirective;
    setHelpDirective(""); // consume injection once (French pattern)

    const reply = await talkGeorgia({
      sceneId: scene.id,
      role: scene.role,
      who: scene.character,
      history: nextHistory,
      said: said || pointedLatin,
      context: scene.context,
      knownLatin,
      goalsDone: localGoals,
      difficulty,
      pointed: pointedId ?? undefined,
      gesture,
      helpDirective: directive || undefined,
    });
    if (!alive.current) return;
    setBusy(false);

    if (reply.error || !reply.line) {
      setError(reply.error ?? "They didn't answer.");
      missesRef.current.push({
        id: `stuck-${Date.now()}`,
        ka: "",
        latin: said || pointedLatin || latinFromGesture(gesture),
        en: "Could not get a reply — retry later in flashcards.",
        note: "Connection or model miss during roleplay.",
      });
      bumpDifficulty(localGoals, said);
      emitProgress(nextHistory, localGoals, phrases);
      return;
    }

    const spoken = stripEnglishSpoilers(romanizeSpokenLine(reply.line, reply.latinHint));
    const them: GeorgiaTalkTurn = { who: "them", text: spoken, audio: reply.audio, latinHint: reply.latinHint };
    const fullHistory = [...nextHistory, them];
    setHistory(fullHistory);
    void hear(scene.character, reply.audio || spoken, reply.latinHint || spoken);

    const mergedGoals = mergeGoalIds(localGoals, reply.goalsDone);
    setGoalsDone(mergedGoals);
    bumpDifficulty(mergedGoals, said);

    if (reply.handed.length) {
      setHandedIds((prev) => mergeGoalIds(prev, reply.handed));
    }

    let nextPhrases = phrases;
    if (reply.phrases.length) {
      nextPhrases = [
        ...phrases,
        ...reply.phrases.map((p) => ({ ka: p.ka ?? "", latin: p.latin, en: p.en })),
      ];
      setPhrases(nextPhrases);
    }
    emitProgress(fullHistory, mergedGoals, nextPhrases);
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
  const requiredComplete = requiredGoalsComplete(scene.goals, goalsDone);
  const missingGoals = requiredGoals(scene.goals)
    .filter((g) => !goalsDone.includes(g.id))
    .map((g) => g.id);

  // Fire celebration once when the last required aim ticks (optional goals ignored).
  useEffect(() => {
    if (!requiredComplete || goalsCueFired) return;
    setGoalsCueFired(true);
    setGoalsCuePulse(true);
    playGoalsComplete();
    const timer = window.setTimeout(() => setGoalsCuePulse(false), 1400);
    return () => window.clearTimeout(timer);
  }, [requiredComplete, goalsCueFired]);

  return (
    <section className="ga-sheet ga-roleplay rounded-xl" aria-label={scene.title} data-voice={scene.character}>
      <div className="ga-roleplay-body">
      <header className="space-y-3 px-3 pb-3 pt-3 sm:px-5 sm:pt-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={scene.portrait}
              alt=""
              className="h-14 w-14 shrink-0 rounded-full object-cover object-top ring-1 ring-[#1c2a24]/12 sm:h-[4.25rem] sm:w-[4.25rem]"
            />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#3d6b5a]">{scene.place}</p>
              <h2 className="ga-display mt-0.5 text-[1.35rem] leading-tight text-[#1c2a24] sm:text-[1.65rem]">{scene.npcName}</h2>
              <p className="mt-1 text-[13px] leading-snug text-[#5a7368] sm:text-[14px]">{scene.framing}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[12px] tabular-nums text-[#5a7368]">{goalProgress}</p>
            <button
              type="button"
              className="mt-1 inline-flex min-h-11 items-center text-[13px] font-semibold text-[#3d6b5a] underline"
              onClick={() => setHelpOpen((v) => !v)}
            >
              {helpOpen ? "Hide help" : "Soft help"}
            </button>
          </div>
        </div>

        {scene.phoneCue ? (
          <p
            className="rounded-lg border border-[#3d6b5a]/35 bg-[rgba(217,235,224,.55)] px-3 py-2 text-[13px] font-semibold tracking-wide text-[#1c2a24]"
            role="status"
          >
            Phone call · Room service
          </p>
        ) : null}

        {aidNote ? <p className="text-[12px] italic text-[#5a7368]">{aidNote}</p> : null}

        {helpOpen ? (
          <HelpPanel
            open={helpOpen}
            onClose={() => setHelpOpen(false)}
            sceneId={scene.id}
            npcName={scene.npcName}
            history={history}
            allowedLatin={knownLatin}
            goalsMissing={missingGoals}
            onUsePhrase={(latin) => setText(latin)}
            onInjectDirective={(directive) => setHelpDirective(directive)}
          />
        ) : null}

        {objects.length || handedIds.length ? (
          <div className="ga-tray-row">
            {objects.length ? (
              <div className="ga-point-tray">
                <p className="mb-1.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#5a7368]">
                  On the tray
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {objects.map((item) => {
                    const active = pointed === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className="ga-object"
                        aria-pressed={active}
                        aria-label={`Point at ${item.ka || item.latin}`}
                        title={item.ka || undefined}
                        onClick={() => setPointed(active ? null : item.id)}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={item.image} alt="" />
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
            {handedIds.length ? (
              <aside className="ga-handed-tray" aria-label="On your table">
                <p className="mb-1.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#3d6b5a]">
                  On your table
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {handedObjectsFromIds(handedIds).map((item) => (
                    <div
                      key={item.id}
                      className="ga-handed-tile"
                      aria-label={item.ka ? `${item.latin} · ${item.ka}` : item.latin}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.image} alt="" />
                      <span className="ga-handed-cue" lang="ka">
                        {item.ka || item.latin}
                      </span>
                    </div>
                  ))}
                </div>
              </aside>
            ) : null}
          </div>
        ) : null}

        {boardMenu ? (
          <div className="ga-menu-wrap">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#5a7368]">Chalkboard</p>
              <button type="button" className="ga-button text-[13px]" onClick={() => setMenuOpen((open) => !open)}>
                {menuOpen ? "Put menu down" : "Open menu"}
              </button>
            </div>
            {menuOpen ? (
              <div className="ga-menu" role="dialog" aria-label={boardMenu.titleKa}>
                <p className="ga-menu-title">{boardMenu.titleKa}</p>
                <ul className="ga-menu-list">
                  {boardMenu.items.map((item) => {
                    const active = pointed === item.id;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          className="ga-menu-line"
                          aria-pressed={active}
                          aria-label={item.ka}
                          onClick={() => setPointed(active ? null : item.id)}
                        >
                          <span className="ga-menu-ka">{item.ka}</span>
                          <span className="ga-menu-price">{item.price === 0 ? "—" : `${item.price}₾`}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <p className="ga-menu-hint">
                  {pointedMenu ? `→ ${pointedMenu.ka}` : "Point at a line, then order in latin Georgian."}
                </p>
              </div>
            ) : null}
          </div>
        ) : null}

        <div className={goalsCuePulse ? "ga-goals-strip ga-goals-complete-pulse" : "ga-goals-strip"}>
          <ul className="flex flex-wrap gap-1.5">
            {scene.goals.map((g) => {
              const done = goalsDone.includes(g.id);
              const optional = Boolean(g.optional);
              return (
                <li
                  key={g.id}
                  className={`rounded-md px-2 py-1 text-[12px] font-semibold ${
                    done
                      ? "bg-[#d9ebe0] text-[#1c3a2c]"
                      : optional
                        ? "border border-dashed border-[#1c2a24]/25 text-[#5a7368]"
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
            <p className="ga-goals-complete-msg" role="status">
              You completed the tasks for this interaction. Feel free to keep chatting. Click continue when
              you&apos;re ready.
            </p>
          ) : null}
        </div>
      </header>

      <div ref={chatRef} className="ga-chat" aria-live="polite">
        {history.length === 0 && busy ? <p className="text-[14px] text-[#5a7368]">They&apos;re coming over…</p> : null}
        {history.length === 0 && !busy ? (
          <p className="text-[14px] text-[#5a7368]">Type below when ready — broken tourist Georgian is fine.</p>
        ) : null}
        <ol className="space-y-3">
          {history.map((turn, i) => {
            const masked = turn.who === "them" && textHidden && !revealed[i];
            return (
              <li key={`${turn.who}-${i}`} className={turn.who === "you" ? "ga-you" : "ga-them"}>
                <div className={`mb-0.5 flex items-center gap-2 ${turn.who === "you" ? "justify-end" : "justify-start"}`}>
                  {turn.who === "them" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={scene.portrait} alt="" className="h-6 w-6 rounded-full object-cover object-top" />
                  ) : null}
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-[#5a7368]">
                    {turn.who === "you" ? "You" : scene.npcName}
                  </span>
                </div>
                <p className="ga-line">{masked ? "·····" : turn.text.trim() || "(…)"}</p>
                {turn.who === "them" ? (
                  <div className="mt-1 flex flex-wrap gap-3">
                    <button
                      type="button"
                      className="inline-flex min-h-11 items-center text-[13px] font-semibold text-[#3d6b5a] underline"
                      onClick={() => void hear(scene.character, turn.audio || turn.text, turn.latinHint)}
                    >
                      Hear again
                    </button>
                    {masked ? (
                      <button
                        type="button"
                        className="inline-flex min-h-11 items-center text-[13px] font-semibold text-[#3d6b5a] underline"
                        onClick={() => setRevealed((prev) => ({ ...prev, [i]: true }))}
                      >
                        Show this line
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
        {busy && history.length > 0 ? <p className="mt-3 text-[13px] text-[#5a7368]">Listening…</p> : null}
      </div>
      </div>

      <footer className="ga-composer space-y-2.5 px-3 py-3 sm:px-5">
        {error ? <p className="text-[14px] text-amber-950">{error}</p> : null}
        {error && scene.speakFirst && history.length === 0 && !busy ? (
          <button type="button" className="ga-button" onClick={() => void openLine()}>
            Try opening again
          </button>
        ) : null}

        <form
          className="space-y-2"
          onSubmit={(event) => {
            event.preventDefault();
            void send();
          }}
        >
          <GesturePad disabled={busy} onPick={(gesture) => void send(gesture)} />
          <label className="sr-only" htmlFor="georgia-say">
            What you say
          </label>
          <textarea
            id="georgia-say"
            className="min-h-[76px] w-full resize-none rounded-md border border-[#1c2a24]/25 bg-white px-3 py-2.5 text-[16px] leading-relaxed"
            value={text}
            disabled={busy}
            placeholder="Speak in latin Georgian…"
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              disabled={busy || (!text.trim() && !pointed)}
              className="ga-button ga-button-primary disabled:opacity-50"
            >
              Say it
            </button>
            <button type="button" className="ga-button" onClick={finish}>
              {scene.endLabel}
            </button>
            {requiredComplete ? (
              <span className="text-[13px] text-[#3d6b5a]">Tasks done — keep chatting, or continue when ready.</span>
            ) : null}
          </div>
        </form>
      </footer>
    </section>
  );
}
