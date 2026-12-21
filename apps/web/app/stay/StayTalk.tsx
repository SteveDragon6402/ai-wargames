"use client";

import { useEffect, useRef, useState } from "react";
import { hearStay, stopStayHearing } from "@/lib/stay/hear";
import { looksTargetLanguage } from "@/lib/stay/looks";
import type { StayPack, StayTurn } from "@/lib/stay/types";

export interface StayTalkAction {
  id: string;
  label: string;
  primary?: boolean;
  onClick: () => void;
}

interface StayTalkProps {
  pack: StayPack;
  title: string;
  portrait: string;
  character: string;
  who: string;
  placeId: string;
  day: number;
  hostNote: string;
  memory: string;
  history: StayTurn[];
  onHistory: (next: StayTurn[]) => void;
  speakFirst?: boolean;
  actions?: StayTalkAction[];
  hideText?: boolean;
}

export function StayTalk({
  pack,
  title,
  portrait,
  character,
  who,
  placeId,
  day,
  hostNote,
  memory,
  history,
  onHistory,
  speakFirst,
  actions,
  hideText,
}: StayTalkProps) {
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [help, setHelp] = useState<{ hintEn: string; tryNative: string } | null>(null);
  const opened = useRef(false);

  useEffect(() => {
    if (!speakFirst || opened.current || history.some((t) => t.who === "them")) return;
    opened.current = true;
    void send("", true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speakFirst]);

  async function send(said: string, opening = false) {
    if (busy) return;
    if (!opening && said && !looksTargetLanguage(said, pack.stems)) {
      setError(pack.chrome.notLanguage);
      return;
    }
    setBusy(true);
    setError("");
    const nextHistory = opening ? history : [...history, { who: "you" as const, text: said }];
    if (!opening) onHistory(nextHistory);
    try {
      const res = await fetch(`/api/stay/${pack.id}/talk`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          who,
          placeId,
          day,
          hostNote,
          memory,
          history: nextHistory,
          said,
          opening,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        line?: string;
        audio?: string;
        speakerId?: string;
        error?: string;
      } | null;
      if (!res.ok) {
        setError(data?.error || "No reply.");
        return;
      }
      const line = data?.line?.trim() || "";
      if (!line) {
        setError("No reply.");
        return;
      }
      const them: StayTurn = { who: "them", text: line, speakerId: data?.speakerId };
      onHistory([...nextHistory, them]);
      void hearStay(pack.id, character, data?.audio || line, pack.stems, pack.chrome.notLanguage);
    } catch {
      setError("No connection.");
    } finally {
      setBusy(false);
      setDraft("");
    }
  }

  async function askHelp() {
    const res = await fetch(`/api/stay/${pack.id}/help`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ stuck: history.slice(-4).map((t) => `${t.who}: ${t.text}`).join("\n") }),
    });
    const data = (await res.json().catch(() => null)) as { hintEn?: string; tryNative?: string } | null;
    if (data?.hintEn) setHelp({ hintEn: data.hintEn, tryNative: data.tryNative ?? "" });
  }

  return (
    <section className="sj-sheet">
      <div className="flex items-start gap-3">
        <img src={portrait} alt="" className="h-16 w-16 rounded-full object-cover" />
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8b5e34]">{pack.language}</p>
          <h2 className="font-serif text-2xl font-bold">{title}</h2>
        </div>
      </div>
      <div className="mt-4 space-y-3">
        {history.map((turn, i) => (
          <p key={`${turn.who}-${i}`} className={turn.who === "you" ? "sj-you" : "sj-line"}>
            <span className="text-[11px] font-bold uppercase tracking-wide text-[#8b5e34]">
              {turn.who === "you" ? "You" : title}
            </span>
            <br />
            {turn.who === "them" && hideText ? "…" : turn.text}
          </p>
        ))}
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
      {error ? <p className="sj-error">{error}</p> : null}
      {help ? (
        <p className="mt-3 rounded-xl border border-[#3c2d1e]/15 bg-[#fbf7ee] p-3 text-sm text-[#5c4934]">
          {help.hintEn}
          {help.tryNative ? <span className="mt-1 block italic">{help.tryNative}</span> : null}
        </p>
      ) : null}
      <form
        className="sj-composer mt-4 flex flex-col gap-2"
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
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={busy} className="min-h-11 rounded-xl bg-[#231b12] px-4 font-bold text-[#fbf7ee]">
            Say
          </button>
          <button
            type="button"
            className="min-h-11 rounded-xl border border-[#3c2d1e]/25 px-4 font-semibold"
            onClick={() => {
              const last = [...history].reverse().find((t) => t.who === "them");
              if (last) void hearStay(pack.id, character, last.text, pack.stems, pack.chrome.notLanguage);
            }}
          >
            {pack.chrome.hear}
          </button>
          <button type="button" className="min-h-11 rounded-xl border border-[#3c2d1e]/25 px-4 font-semibold" onClick={() => void askHelp()}>
            Help
          </button>
        </div>
      </form>
      {actions?.length ? (
        <div className="mt-4 flex flex-col gap-2">
          {actions.map((action) => (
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
      ) : null}
    </section>
  );
}
