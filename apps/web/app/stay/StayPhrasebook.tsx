"use client";

import { hearStay } from "@/lib/stay/hear";
import type { StayPack, StaySave } from "@/lib/stay/types";

export function StayPhrasebook({ pack, save, onClose }: { pack: StayPack; save: StaySave; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-40 grid place-items-end bg-black/40 p-4 sm:place-items-center">
      <section className="sj-sheet max-h-[80vh] w-full max-w-lg overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-bold">{pack.chrome.phrasebook}</h2>
          <button type="button" className="underline" onClick={onClose}>
            Close
          </button>
        </div>
        {save.phrases.length === 0 ? (
          <p className="mt-4 text-sm text-[#5c4934]">Lines you hear in town land here. Highlight a line and keep it, or let people add one.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {save.phrases.map((phrase) => (
              <li key={phrase.id} className="rounded-xl border border-[#3c2d1e]/10 p-3">
                <p data-voice={pack.hostId} className="font-semibold">
                  {phrase.native}
                </p>
                <p className="text-sm text-[#8b5e34]">{phrase.en}</p>
                <button
                  type="button"
                  className="mt-2 text-sm font-semibold underline"
                  onClick={() => void hearStay(pack.id, pack.hostId, phrase.native, pack.stems, pack.chrome.notLanguage)}
                >
                  {pack.chrome.hear}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
