"use client";

import { useEffect, useRef, useState } from "react";
import type { StayHelpOverrides, StayHelpRequest } from "@/lib/stay/help";
import { hearStay, stopStayHearing } from "@/lib/stay/hear";
import { looksTargetLanguage } from "@/lib/stay/looks";
import type { StayPack, StayPerson, StayTurn } from "@/lib/stay/types";
import { StayAvatar } from "./StayArt";
import { StayGesturePad, type StayGestureId } from "./StayGesturePad";
import { StayHelpPanel } from "./StayHelpPanel";

export interface StayTalkAction {
  id: string;
  label: string;
  primary?: boolean;
  onClick: () => void;
}

export interface StayTalkShopEvent {
  served?: string[];
  putBack?: string[];
  counterSet?: { id: string; qty: number }[] | null;
  billed?: boolean;
  invited?: string | null;
  phrases?: { native: string; en: string }[];
  notes?: string[];
  settled?: string[];
}

interface StayConversationProps {
  pack: StayPack;
  people: StayPerson[];
  placeId: string;
  day: number;
  hostNote: string;
  memory: string;
  teacher?: string;
  role?: string;
  context?: string;
  history: StayTurn[];
  onHistory: (next: StayTurn[]) => void;
  onShop?: (event: StayTalkShopEvent) => void;
  speakFirst?: boolean;
  actions?: StayTalkAction[];
  hideText?: boolean;
  shopHelp?: StayHelpRequest;
  onHelpOverrides?: (overrides: StayHelpOverrides) => void;
  onRestart?: (archivedTurns: StayTurn[]) => void;
  actionPrompt?: string;
  blockedEndReason?: string;
}

export function StayConversation({
  pack,
  people,
  placeId,
  day,
  hostNote,
  memory,
  teacher,
  role,
  context,
  history,
  onHistory,
  onShop,
  speakFirst,
  actions,
  hideText,
  shopHelp,
  onHelpOverrides,
  onRestart,
  actionPrompt,
  blockedEndReason,
}: StayConversationProps) {
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [helpOpen, setHelpOpen] = useState(false);
  const [rescueDirective, setRescueDirective] = useState("");
  const [forceUnlocked, setForceUnlocked] = useState(false);
  const [archivedTurns, setArchivedTurns] = useState<StayTurn[]>([]);
  const [restartedBanner, setRestartedBanner] = useState(false);
  const openedFor = useRef("");
  const talkGen = useRef(0);
  const lead = people[0];
  const visibleActions =
    (actions && actions.length) || !forceUnlocked
      ? actions
      : [{ id: "unlocked-exit", label: "Finish the outing →", primary: true, onClick: () => onHelpOverrides?.({ unlockExit: true }) }];

  useEffect(() => {
    const key = `${placeId}:${lead?.id ?? ""}`;
    if (!speakFirst || history.some((t) => t.who === "them")) return;
    if (openedFor.current === key) return;
    const timer = window.setTimeout(() => {
      if (openedFor.current === key) return;
      openedFor.current = key;
      void send("", true);
    }, 50);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speakFirst, placeId, lead?.id]);

  async function handleRestartInteraction() {
    stopStayHearing();
    talkGen.current += 1;
    const preserved = [...archivedTurns, ...history];
    setArchivedTurns(preserved);
    setRestartedBanner(true);
    onRestart?.(preserved);
    onHistory([]);
    setHelpOpen(false);
    setError("");
    setForceUnlocked(false);
    setRescueDirective("");
    setDraft("");
    openedFor.current = `${placeId}:${lead?.id ?? ""}`;
    if (speakFirst) await send("", true, undefined, []);
  }

  async function send(said: string, opening = false, gesture?: StayGestureId, live?: StayTurn[]) {
    if (busy && live === undefined) return;
    if (!opening && !gesture && !said.trim()) return;
    if (!opening && said && !looksTargetLanguage(said, pack.stems) && !gesture) {
      setError(pack.chrome.notLanguage);
      return;
    }
    const gen = talkGen.current;
    setBusy(true);
    setError("");
    if (!opening) setRestartedBanner(false);
    const source = live ?? history;
    const nextHistory = opening || gesture ? source : [...source, { who: "you" as const, text: said }];
    if (!opening) onHistory(nextHistory);
    try {
      const res = await fetch(`/api/stay/${pack.id}/talk`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          who: lead.id,
          speakers: people.map((p) => p.id),
          placeId,
          day,
          hostNote,
          memory,
          teacher,
          role,
          context: [context, rescueDirective].filter(Boolean).join("\n"),
          history: nextHistory,
          said: gesture ? said : said,
          opening,
          gesture,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        line?: string;
        audio?: string;
        speakerId?: string;
        character?: string;
        turns?: { speakerId: string; line: string; audio: string; character?: string }[];
        phrases?: { native: string; en: string }[];
        notes?: string[];
        served?: string[];
        putBack?: string[];
        counterSet?: { id: string; qty: number }[] | null;
        billed?: boolean;
        invited?: string | null;
        settled?: string[];
        error?: string;
      } | null;
      if (!res.ok) {
        setError(data?.error || "No reply.");
        return;
      }
      const turns = data?.turns?.length
        ? data.turns
        : data?.line
          ? [{ speakerId: data.speakerId ?? lead.id, line: data.line, audio: data.audio || data.line, character: data.character }]
          : [];
      if (!turns.length) {
        setError("No reply.");
        return;
      }
      if (gen !== talkGen.current) return;
      const them: StayTurn[] = turns.map((turn) => ({
        who: "them",
        text: turn.line,
        speakerId: turn.speakerId,
        audio: turn.audio,
      }));
      onHistory([...nextHistory, ...them]);
      onShop?.({
        served: data?.served,
        putBack: data?.putBack,
        counterSet: data?.counterSet,
        billed: data?.billed,
        invited: data?.invited,
        phrases: data?.phrases,
        notes: data?.notes,
        settled: data?.settled,
      });
      for (const turn of turns) {
        const spoken = looksTargetLanguage(turn.audio || "", pack.stems) ? turn.audio || turn.line : turn.line;
        const hearError = await hearStay(pack.id, turn.character || lead.character, spoken, pack.stems, pack.chrome.notLanguage);
        if (hearError) setError(hearError);
      }
    } catch {
      setError("No connection.");
    } finally {
      setBusy(false);
      setDraft("");
    }
  }

  const sceneState: StayHelpRequest = {
    scene: shopHelp?.scene ?? placeId,
    npcName: shopHelp?.npcName ?? lead?.name,
    context,
    history: history.map((turn) => ({ who: turn.who, text: turn.text })),
    counter: shopHelp?.counter,
    basket: shopHelp?.basket,
    catalog: shopHelp?.catalog,
    totalCents: shopHelp?.totalCents ?? 0,
    paidCents: shopHelp?.paidCents ?? 0,
    remainingDueCents: shopHelp?.remainingDueCents ?? 0,
    walletCents: shopHelp?.walletCents,
    canEnd: Boolean(visibleActions?.length),
    blockedReason:
      shopHelp?.blockedReason ??
      (visibleActions?.length ? undefined : "Chat a little more before this outing can count."),
  };

  function speakerOf(turn: StayTurn) {
    return people.find((p) => p.id === turn.speakerId) ?? lead;
  }

  return (
    <section className="sj-sheet stay-talk">
      <div className="stay-talk-header flex items-start gap-3">
        {people.map((person) => (
          <StayAvatar
            key={person.id}
            initials={person.initials}
            hue={person.hue}
            name={person.name}
            portrait={role === "sick" ? person.sickPortrait ?? person.portrait : person.portrait}
          />
        ))}
        <div>
          <p className="stay-talk-kicker">{pack.language}</p>
          <h2 className="stay-talk-name font-serif text-2xl font-bold">{people.map((p) => p.name).join(" · ")}</h2>
        </div>
      </div>
      <div className="stay-talk-history mt-4 max-h-[42vh] min-h-[8rem] space-y-3 overflow-y-auto pb-4">
        {history.map((turn, i) => {
          const speaker = speakerOf(turn);
          return (
            <p
              key={`${turn.who}-${i}`}
              className={turn.who === "you" ? "sj-you" : "sj-line"}
              data-voice={turn.who === "them" ? speaker.character : undefined}
            >
              <span className="stay-talk-speaker">
                {turn.who === "you" ? "You" : speaker.name}
              </span>
              <br />
              {turn.who === "them" && hideText ? "…" : turn.text}
            </p>
          );
        })}
        {busy ? (
          <p className="sj-wait">
            <span className="sj-dots" aria-hidden>
              <i />
              <i />
              <i />
            </span>
            Listening
          </p>
        ) : null}
      </div>
      {restartedBanner ? (
        <div className="mt-3 rounded-lg border border-sky-800/30 bg-sky-50 px-3 py-2 text-[13px] text-sky-950">
          Started this interaction fresh — your earlier lines (
          {archivedTurns.filter((turn) => turn.who === "you").length} turn
          {archivedTurns.filter((turn) => turn.who === "you").length === 1 ? "" : "s"}) are saved and will still be
          graded in your Review!
        </div>
      ) : null}
      {error ? <p className="sj-error">{error}</p> : null}
      {helpOpen ? (
        <div className="mt-3">
          <StayHelpPanel
            pack={pack}
            open={helpOpen}
            onClose={() => setHelpOpen(false)}
            sceneState={sceneState}
            history={history.map((turn) => ({ who: turn.who, text: turn.text }))}
            hearCharacter={lead?.character ?? (pack.id === "espanol" ? "lucia" : "lena")}
            onUsePhrase={(native) => setDraft(native)}
            onInjectDirective={setRescueDirective}
            onApplyOverrides={(overrides) => {
              if (overrides.unlockExit || overrides.markPaid) setForceUnlocked(true);
              onHelpOverrides?.(overrides);
            }}
            onRestartInteraction={() => {
              void handleRestartInteraction();
            }}
          />
        </div>
      ) : null}
      <form
        className="stay-composer mt-4 flex flex-col gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void send(draft.trim());
        }}
      >
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={pack.chrome.composer}
          rows={2}
          className="min-h-16 w-full rounded-xl border border-[#3c2d1e]/20 bg-white/70 p-3 text-base"
        />
        <StayGesturePad disabled={busy} onPick={(id) => void send(draft.trim(), false, id)} />
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={busy} className="min-h-11 rounded-xl bg-[#231b12] px-4 font-bold text-[#fbf7ee]">
            Say
          </button>
          <button
            type="button"
            className="min-h-11 rounded-xl border border-[#3c2d1e]/25 px-4 font-semibold"
            onClick={() => {
              const last = [...history].reverse().find((t) => t.who === "them");
              if (last) {
                const speaker = speakerOf(last);
                const spoken = looksTargetLanguage(last.audio || "", pack.stems) ? last.audio || last.text : last.text;
                void hearStay(pack.id, speaker.character, spoken, pack.stems, pack.chrome.notLanguage).then((hearError) => {
                  if (hearError) setError(hearError);
                });
              }
            }}
          >
            {pack.chrome.hear}
          </button>
          {history.filter((turn) => turn.who === "you").length >= 2 ? (
            <button
              type="button"
              disabled={busy}
              className="min-h-11 rounded-xl border border-[#3c2d1e]/25 px-4 font-semibold"
              title="Start this conversation over fresh (your earlier lines will still be included in Review)"
              onClick={() => void handleRestartInteraction()}
            >
              Restart interaction
            </button>
          ) : null}
          <button
            type="button"
            className="min-h-11 rounded-xl border border-[#3c2d1e]/25 px-4 font-semibold"
            onClick={() => setHelpOpen((open) => !open)}
          >
            Help
          </button>
        </div>
      </form>
      {visibleActions?.length ? (
        <div className="mt-4 flex flex-col gap-2">
          {actionPrompt ? <p className="text-sm font-semibold text-[#6b4226]">{actionPrompt}</p> : null}
          {visibleActions.map((action) => (
            <button
              key={action.id}
              type="button"
              onClick={() => {
                stopStayHearing();
                action.onClick();
              }}
              className={`min-h-11 rounded-xl px-4 font-bold ${
                action.primary ? "bg-[#231b12] text-[#fbf7ee]" : "border border-[#3c2d1e]/25"
              }`}
            >
              {action.label}
            </button>
          ))}
        </div>
      ) : blockedEndReason ? (
        <p className="mt-3 text-sm text-[#8b5e34]">{blockedEndReason}</p>
      ) : null}
    </section>
  );
}
