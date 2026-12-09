"use client";

import { useEffect, useState } from "react";
import { phraseAlreadySaved, type GeorgiaPhrase } from "../lib/save";
import { hear } from "../lib/voice";

let reviewAsk: ((text: string) => void) | null = null;

/** The review registers this so a highlight can be quoted. */
export function bindReviewAsk(next: ((text: string) => void) | null) {
  reviewAsk = next;
}

interface Pick {
  text: string;
  voice: string;
  left: number;
  above: boolean;
  edge: number;
  ask: boolean;
}

function inReview(node: Node): boolean {
  const element = node instanceof Element ? node : node.parentElement;
  return Boolean(element?.closest("[aria-label='Review'], [aria-label='How it went']"));
}

function voiceOf(node: Node): string {
  const element = node instanceof Element ? node : node.parentElement;
  return element?.closest("[data-voice]")?.getAttribute("data-voice") ?? "tutor";
}

function place(text: string, voice: string, rect: DOMRect, ask: boolean): Pick {
  const above = rect.top > 160;
  const width = Math.min(440, window.innerWidth - 16);
  const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
  return { text, voice, left, above, edge: above ? window.innerHeight - rect.top + 8 : rect.bottom + 8, ask };
}

function readPick(): Pick | null | undefined {
  const menu = document.getElementById("ga-selection-menu");
  if (menu?.contains(document.activeElement)) return undefined;
  const active = document.activeElement;
  if (active instanceof HTMLTextAreaElement || active instanceof HTMLInputElement) {
    const text = active.value.slice(active.selectionStart ?? 0, active.selectionEnd ?? 0).replace(/\s+/g, " ").trim();
    if (text.length < 2 || text.length > 280) return null;
    const rect = active.getBoundingClientRect();
    return place(text, voiceOf(active), rect, false);
  }
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed || !selection.anchorNode || selection.rangeCount === 0) return null;
  if (menu?.contains(selection.anchorNode)) return undefined;
  const text = selection.toString().replace(/\s+/g, " ").trim();
  if (text.length < 2 || text.length > 280) return null;
  const rect = selection.getRangeAt(0).getBoundingClientRect();
  if (!rect.width && !rect.height) return null;
  return place(text, voiceOf(selection.anchorNode), rect, inReview(selection.anchorNode));
}

async function translate(text: string): Promise<{ latin: string; en: string; ka?: string } | { error: string }> {
  try {
    const response = await fetch("/api/georgia/translate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text }),
    });
    const data = (await response.json().catch(() => null)) as {
      latin?: string;
      ka?: string;
      en?: string;
      error?: string;
    } | null;
    if (!response.ok || !data?.en || (!data.latin && !data.ka)) {
      return { error: data?.error ?? "The translation didn't come through." };
    }
    return { latin: data.latin || data.ka || "", en: data.en, ka: data.ka };
  } catch {
    return { error: "No connection." };
  }
}

/** Hear, translate, or add a highlight to the phrasebook (French SelectionMenu port). */
export function SelectionMenu({
  phrases = [],
  onAdd,
}: {
  phrases?: GeorgiaPhrase[];
  onAdd?: (latin: string, en: string, ka?: string) => void | Promise<{ added?: boolean } | unknown>;
} = {}) {
  const [pick, setPick] = useState<Pick | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setNote("");
  }, [pick?.text]);

  useEffect(() => {
    let frame = 0;
    const read = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const menu = document.getElementById("ga-selection-menu");
        if (menu?.contains(document.activeElement)) return;
        const next = readPick();
        setPick((current) => (next === undefined ? current : next));
      });
    };
    document.addEventListener("selectionchange", read);
    return () => {
      document.removeEventListener("selectionchange", read);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return pick ? (
    <div
      id="ga-selection-menu"
      role="toolbar"
      aria-label="Highlighted line"
      className="fixed z-50 flex max-w-[90vw] flex-col items-start gap-1"
      style={pick.above ? { bottom: pick.edge, left: pick.left } : { top: pick.edge, left: pick.left }}
      onMouseDown={(event) => event.preventDefault()}
    >
      <div className="rounded-xl border border-[#1c2a24]/15 bg-[#f7fbf8] p-1 shadow-[0_10px_24px_rgb(0_0_0/0.28)]">
        <p className="px-2 pt-1 text-[12px] font-semibold uppercase tracking-wide text-[#5a7368]">This highlight</p>
        <div className="mt-1 flex flex-wrap gap-1">
          <button
            type="button"
            className="rounded-lg bg-[#1c2a24] px-3 py-1.5 text-[13px] font-bold text-white"
            onClick={() => {
              setNote("");
              void hear(pick.voice, pick.text).then((problem) => {
                if (problem) setNote(problem);
              });
            }}
          >
            Hear
          </button>
          <button
            type="button"
            className="rounded-lg border border-[#1c2a24]/20 bg-white px-3 py-1.5 text-[13px] font-semibold"
            onClick={() => {
              if (busy) return;
              setBusy(true);
              setNote("");
              void translate(pick.text).then((result) => {
                setBusy(false);
                if ("error" in result) {
                  setNote(result.error);
                  return;
                }
                const looksEnglish = /^[A-Za-z0-9\s,',.!?;:\-/]+$/.test(pick.text) && !/[\u10A0-\u10FF]/.test(pick.text);
                setNote(
                  looksEnglish
                    ? `Georgian: ${result.latin}${result.ka ? ` · ${result.ka}` : ""}`
                    : `English: ${result.en}`,
                );
              });
            }}
          >
            {busy ? "…" : "Translate"}
          </button>
          {onAdd ? (
            <button
              type="button"
              className="rounded-lg border border-[#1c2a24]/20 bg-white px-3 py-1.5 text-[13px] font-semibold"
              onClick={() => {
                if (busy) return;
                setBusy(true);
                setNote("");
                void translate(pick.text).then(async (result) => {
                  setBusy(false);
                  if ("error" in result) {
                    setNote(result.error);
                    return;
                  }
                  if (!result.latin.trim()) {
                    setNote("Couldn't find latin for that.");
                    return;
                  }
                  if (phraseAlreadySaved(phrases, result.latin)) {
                    setNote("Already in the phrasebook.");
                    return;
                  }
                  const outcome = await onAdd(result.latin, result.en, result.ka);
                  const added =
                    outcome && typeof outcome === "object" && "added" in outcome
                      ? Boolean((outcome as { added?: boolean }).added)
                      : true;
                  setNote(added ? "In the phrasebook." : "Already in the phrasebook.");
                });
              }}
            >
              Add to phrasebook
            </button>
          ) : null}
          {pick.ask && reviewAsk ? (
            <button
              type="button"
              className="rounded-lg bg-[#1c2a24] px-3 py-1.5 text-[13px] font-bold text-white"
              onClick={() => reviewAsk?.(pick.text)}
            >
              Ask about this
            </button>
          ) : null}
        </div>
      </div>
      {note ? (
        <p
          role="status"
          className="max-w-sm rounded-lg border border-[#1c2a24]/10 bg-white px-3 py-2 text-[15px] text-[#1c2a24] shadow-[0_10px_24px_rgb(0_0_0/0.2)]"
        >
          {note}
        </p>
      ) : null}
    </div>
  ) : null;
}
