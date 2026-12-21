"use client";

import { useEffect, useState } from "react";
import { hearStay } from "@/lib/stay/hear";
import type {
  StayHelpOverrides,
  StayHelpRequest,
  StayHelpResponse,
} from "@/lib/stay/help";
import type { StayPack } from "@/lib/stay/types";

export type StaySceneHelpState = StayHelpRequest;

export function StayHelpPanel({
  pack,
  open,
  onClose,
  sceneState,
  history,
  hearCharacter,
  onUsePhrase,
  onInjectDirective,
  onApplyOverrides,
  onRestartInteraction,
}: {
  pack: StayPack;
  open: boolean;
  onClose: () => void;
  sceneState: StaySceneHelpState;
  history: { who: "you" | "them"; text: string }[];
  hearCharacter: string;
  onUsePhrase?: (native: string) => void;
  onInjectDirective?: (directive: string) => void;
  onApplyOverrides?: (overrides: StayHelpOverrides) => void;
  onRestartInteraction?: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [helpCount, setHelpCount] = useState(0);
  const [playerNote, setPlayerNote] = useState("");
  const [result, setResult] = useState<StayHelpResponse | null>(null);
  const [appliedBanner, setAppliedBanner] = useState<string | null>(null);

  async function consultAgent(forceIntervention = false, customNote = "") {
    setLoading(true);
    setAppliedBanner(null);
    const nextCount = helpCount + 1;
    setHelpCount(nextCount);
    try {
      const response = await fetch(`/api/stay/${pack.id}/help`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...sceneState,
          history,
          playerMessage: customNote.trim(),
          helpCount: nextCount,
          forceIntervention,
          language: pack.language,
          town: pack.town,
        }),
      });
      const data = (await response.json()) as StayHelpResponse & { error?: string };
      if (!response.ok) {
        setResult({
          diagnosis: data.error || "Couldn't reach the Rescue Agent.",
          advice: "You can restart this interaction below or unlock the exit directly.",
          phrasesToTry: [
            pack.id === "espanol"
              ? { native: "Perdone, ¿me puede ayudar?", en: "Excuse me, can you help me?" }
              : { native: "Entschuldigung, können Sie mir helfen?", en: "Excuse me, can you help me?" },
          ],
        });
        return;
      }
      setResult(data);
      if (data.npcPromptInjection) onInjectDirective?.(data.npcPromptInjection);
      const overrides =
        data.overrides ??
        (forceIntervention
          ? { unlockExit: true, overrideSummary: "Unlocked the scene exit button so you can continue." }
          : undefined);
      if (overrides) {
        if (forceIntervention && !overrides.unlockExit) overrides.unlockExit = true;
        onApplyOverrides?.(overrides);
        setAppliedBanner(overrides.overrideSummary ?? "Rescue Agent adjusted the scene state for you!");
      }
    } catch {
      setResult({
        diagnosis: "Couldn't reach the Rescue Agent over the network.",
        advice: "You can restart this interaction below or unlock the exit directly.",
        phrasesToTry: [
          pack.id === "espanol"
            ? { native: "Perdone, ¿me puede ayudar?", en: "Excuse me, can you help me?" }
            : { native: "Entschuldigung, können Sie mir helfen?", en: "Excuse me, can you help me?" },
        ],
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (open && !result && !loading) void consultAgent(false, "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  const tryLabel = pack.id === "espanol" ? "Try saying this in Spanish:" : "Try saying this in German:";

  return (
    <div
      role="dialog"
      aria-label="Help & Rescue Agent"
      className="rounded-xl border-2 border-indigo-900/35 bg-[#f7f6fb] p-4 text-[#1e1b2e] shadow-md"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-900/15 pb-2.5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-indigo-900">
            Rescue &amp; Guidance Agent
          </p>
          <h3 className="font-serif text-[21px] leading-tight">
            Need a hand with {sceneState.npcName || "this scene"}?
          </h3>
        </div>
        <button type="button" className="rounded-lg border border-indigo-900/20 px-3 py-1 text-[13px] font-semibold" onClick={onClose}>
          Close ✕
        </button>
      </div>

      {loading ? (
        <p className="mt-3 text-[14px] italic text-indigo-950">
          Inspecting the conversation, counter, and wallet…
        </p>
      ) : result ? (
        <div className="mt-3 space-y-3">
          <div className="rounded-lg border border-indigo-900/15 bg-white p-3">
            <p className="text-[14px] font-semibold text-indigo-950">{result.diagnosis}</p>
            <p className="mt-1 text-[14px] text-stone-800">{result.advice}</p>
          </div>

          {appliedBanner ? (
            <div className="rounded-lg border border-emerald-700/40 bg-emerald-50 px-3 py-2 text-[14px] font-semibold text-emerald-950">
              {appliedBanner}
            </div>
          ) : null}

          {result.phrasesToTry.length > 0 ? (
            <div>
              <p className="text-[12px] font-bold uppercase tracking-wider text-indigo-900">{tryLabel}</p>
              <div className="mt-1.5 space-y-1.5">
                {result.phrasesToTry.map((phrase, idx) => (
                  <div
                    key={`${phrase.native}-${idx}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-indigo-900/15 bg-white px-3 py-2 text-[14px]"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-[#1e1b2e]">« {phrase.native} »</p>
                      <p className="text-[12px] text-stone-600">{phrase.en}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        className="rounded border border-black/15 bg-stone-50 px-2 py-1 text-[12px] font-semibold"
                        onClick={() =>
                          void hearStay(pack.id, hearCharacter, phrase.native, pack.stems, pack.chrome.notLanguage)
                        }
                      >
                        Hear
                      </button>
                      {onUsePhrase ? (
                        <button
                          type="button"
                          className="rounded bg-indigo-900 px-2.5 py-1 text-[12px] font-semibold text-white"
                          onClick={() => {
                            onUsePhrase(phrase.native);
                            onClose();
                          }}
                        >
                          Use phrase
                        </button>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <form
            className="flex flex-wrap gap-2 pt-1"
            onSubmit={(event) => {
              event.preventDefault();
              if (!playerNote.trim()) return;
              const note = playerNote;
              setPlayerNote("");
              void consultAgent(false, note);
            }}
          >
            <input
              type="text"
              value={playerNote}
              onChange={(event) => setPlayerNote(event.target.value)}
              placeholder="Tell the agent what's wrong"
              aria-label="Tell the agent what's wrong"
              className="min-w-0 flex-1 rounded-lg border border-indigo-900/25 bg-white px-3 py-1.5 text-[14px]"
            />
            <button type="submit" disabled={!playerNote.trim() || loading} className="rounded-lg border border-indigo-900/25 px-3 py-1.5 text-[13px] font-semibold">
              Ask Agent
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-indigo-900/15 pt-2.5">
            <span className="text-[12px] text-stone-600">Last resort options if the scene is stuck:</span>
            <div className="flex flex-wrap gap-2">
              {onRestartInteraction ? (
                <button
                  type="button"
                  className="rounded-lg border border-amber-800/35 bg-amber-50 px-3 py-1.5 text-[13px] font-semibold text-amber-950"
                  onClick={() => {
                    onClose();
                    onRestartInteraction();
                  }}
                >
                  Start interaction over (keeps earlier lines for review)
                </button>
              ) : null}
              {onApplyOverrides ? (
                <button
                  type="button"
                  disabled={loading}
                  className="rounded-lg bg-indigo-900 px-3 py-1.5 text-[13px] font-semibold text-white"
                  onClick={() =>
                    void consultAgent(true, playerNote || "Please fix my cart / unlock the scene so I am not stuck.")
                  }
                >
                  Fix my cart / Unlock exit
                </button>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
