"use client";

import { useEffect, useState } from "react";
import { hearStay } from "@/lib/stay/hear";
import type { StayPack } from "@/lib/stay/types";

let reviewAsk: ((text: string) => void) | null = null;

export function bindStayReviewAsk(next: ((text: string) => void) | null) {
  reviewAsk = next;
}

interface Pick {
  text: string;
  character: string;
  x: number;
  y: number;
  ask: boolean;
}

export function StaySelectionMenu({
  pack,
  onKeep,
}: {
  pack: StayPack;
  onKeep: (native: string) => void;
}) {
  const [pick, setPick] = useState<Pick | null>(null);

  useEffect(() => {
    function read() {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || !selection.anchorNode || selection.rangeCount === 0) {
        setPick(null);
        return;
      }
      const text = selection.toString().replace(/\s+/g, " ").trim();
      if (text.length < 2 || text.length > 280) {
        setPick(null);
        return;
      }
      const node = selection.anchorNode;
      const el = node instanceof Element ? node : node.parentElement;
      const character = el?.closest("[data-voice]")?.getAttribute("data-voice") ?? pack.hostId;
      const rect = selection.getRangeAt(0).getBoundingClientRect();
      const ask = Boolean(el?.closest("[aria-label='Review']") && reviewAsk);
      setPick({ text, character, x: rect.left + rect.width / 2, y: rect.top - 8, ask });
    }
    document.addEventListener("mouseup", read);
    document.addEventListener("keyup", read);
    return () => {
      document.removeEventListener("mouseup", read);
      document.removeEventListener("keyup", read);
    };
  }, [pack.hostId]);

  if (!pick) return null;
  return (
    <div
      id="stay-selection-menu"
      className="fixed z-[80] flex -translate-x-1/2 -translate-y-full gap-1 rounded-lg bg-[#231b12] p-1 text-sm text-[#fbf7ee] shadow-lg"
      style={{ left: pick.x, top: pick.y }}
    >
      <button
        type="button"
        className="rounded-md px-3 py-1.5 font-semibold"
        onClick={() => void hearStay(pack.id, pick.character, pick.text, pack.stems, pack.chrome.notLanguage)}
      >
        {pack.chrome.hear}
      </button>
      <button
        type="button"
        className="rounded-md px-3 py-1.5 font-semibold"
        onClick={() => {
          onKeep(pick.text);
          window.getSelection()?.removeAllRanges();
          setPick(null);
        }}
      >
        {pack.chrome.keep}
      </button>
      {pick.ask ? (
        <button
          type="button"
          className="rounded-md px-3 py-1.5 font-semibold"
          onClick={() => {
            reviewAsk?.(pick.text);
            window.getSelection()?.removeAllRanges();
            setPick(null);
          }}
        >
          Ask coach
        </button>
      ) : null}
    </div>
  );
}
