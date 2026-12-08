"use client";

import { useEffect, useState } from "react";
import type { GeorgiaHelpResponse } from "@/app/api/georgia/help/route";
import { offlineHelp } from "../lib/offline-help";

interface HelpPanelProps {
  open: boolean;
  onClose: () => void;
  sceneId: string;
  npcName: string;
  history: { who: "you" | "them"; text: string }[];
  allowedLatin: string[];
  goalsMissing: string[];
  onUsePhrase?: (latin: string) => void;
  onInjectDirective?: (directive: string) => void;
}

/** French Séjour Rescue Agent pattern — Soft Help with npcPromptInjection into talk. */
export function HelpPanel({
  open,
  onClose,
  sceneId,
  npcName,
  history,
  allowedLatin,
  goalsMissing,
  onUsePhrase,
  onInjectDirective,
}: HelpPanelProps) {
  const [loading, setLoading] = useState(false);
  const [helpCount, setHelpCount] = useState(0);
  const [playerNote, setPlayerNote] = useState("");
  const [result, setResult] = useState<GeorgiaHelpResponse | null>(null);

  async function consult(customNote = "") {
    setLoading(true);
    const nextCount = helpCount + 1;
    setHelpCount(nextCount);
    try {
      const response = await fetch("/api/georgia/help", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sceneId,
          history,
          playerMessage: customNote.trim(),
          helpCount: nextCount,
          allowedLatin,
          goalsMissing,
        }),
      });
      const data = (await response.json()) as GeorgiaHelpResponse;
      setResult(data);
      if (data.npcPromptInjection) onInjectDirective?.(data.npcPromptInjection);
    } catch {
      const fallback = offlineHelp(allowedLatin, nextCount);
      setResult(fallback);
      if (fallback.npcPromptInjection) onInjectDirective?.(fallback.npcPromptInjection);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (open && !result && !loading) void consult("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  return (
    <div role="dialog" aria-label="Soft help" className="ga-help rounded-xl border border-[#1c2a24]/20 bg-[#f4f7f2] p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#1c2a24]/10 pb-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#3d6b5a]">Soft help</p>
          <h3 className="ga-display mt-0.5 text-[1.35rem] text-[#1c2a24]">Stuck with {npcName}?</h3>
        </div>
        <button type="button" className="ga-button text-[13px]" onClick={onClose}>
          Close
        </button>
      </div>

      {loading && !result ? <p className="mt-3 text-[14px] text-[#5a7368]">Listening in…</p> : null}

      {result ? (
        <div className="mt-3 space-y-2 text-[14px] leading-relaxed text-[#31443b]">
          <p>{result.advice}</p>
          {result.phrasesToTry.length ? (
            <ul className="space-y-1.5">
              {result.phrasesToTry.map((p) => (
                <li key={p.latin}>
                  <button
                    type="button"
                    className="ga-button w-full text-left text-[13px]"
                    onClick={() => onUsePhrase?.(p.latin)}
                  >
                    <span className="font-semibold">{p.latin}</span>
                    <span className="mt-0.5 block text-[12px] text-[#5a7368]">{p.en}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[13px] text-[#5a7368]">First help stays meaning-only — try pointing or a gesture.</p>
          )}
        </div>
      ) : null}

      <div className="mt-3 flex flex-wrap gap-2">
        <input
          className="min-w-[12rem] flex-1 rounded-md border border-[#1c2a24]/20 bg-white px-2.5 py-2 text-[14px]"
          placeholder="What are you trying to say?"
          value={playerNote}
          onChange={(e) => setPlayerNote(e.target.value)}
        />
        <button
          type="button"
          className="ga-button ga-button-primary disabled:opacity-50"
          disabled={loading}
          onClick={() => void consult(playerNote)}
        >
          {helpCount === 0 ? "Ask" : "Ask again"}
        </button>
      </div>
    </div>
  );
}
