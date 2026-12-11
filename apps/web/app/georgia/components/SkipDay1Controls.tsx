"use client";

import { useState } from "react";

const CONFIRM =
  "Skip Day 1 and start Day 2? Day 1 will count as done (phrasebook basics and unlocks are added so Day 2 still makes sense). This cannot be undone except by Start over.";

/**
 * Skip Day 1 affordances — hub CTA and compact in-day menu entry.
 * Confirm dialog avoids accidental skips.
 */
export function SkipDay1Button({
  onSkip,
  className,
  busyLabel = "Skipping…",
}: {
  onSkip: () => void | Promise<void>;
  className?: string;
  busyLabel?: string;
}) {
  const [busy, setBusy] = useState(false);

  return (
    <button
      type="button"
      disabled={busy}
      className={className}
      onClick={() => {
        if (!window.confirm(CONFIRM)) return;
        setBusy(true);
        void Promise.resolve(onSkip()).finally(() => setBusy(false));
      }}
    >
      {busy ? busyLabel : "Skip Day 1"}
    </button>
  );
}

/** Compact menu sheet while on Day 1 (phrasebook + skip + hub). */
export function Day1Menu({
  open,
  onClose,
  phraseCount,
  onOpenPhrasebook,
  onHub,
  onSkip,
  showSkip,
}: {
  open: boolean;
  onClose: () => void;
  phraseCount: number;
  onOpenPhrasebook: () => void;
  onHub: () => void;
  onSkip: () => void | Promise<void>;
  showSkip: boolean;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#14241c]/45 px-3 pb-6 pt-16 sm:items-center sm:pb-0"
      role="dialog"
      aria-label="Day menu"
      onClick={onClose}
    >
      <div
        className="ga-sheet w-full max-w-sm rounded-2xl p-4 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3d6b5a]">Menu</p>
          <button
            type="button"
            className="inline-flex min-h-11 items-center px-2 text-[14px] font-semibold text-[#5a7368] underline"
            onClick={onClose}
          >
            Close
          </button>
        </div>
        <div className="mt-3 flex flex-col gap-2">
          <button
            type="button"
            className="ga-button w-full text-left"
            onClick={() => {
              onOpenPhrasebook();
              onClose();
            }}
          >
            Phrasebook ({phraseCount})
          </button>
          <button
            type="button"
            className="ga-button w-full text-left"
            onClick={() => {
              onHub();
              onClose();
            }}
          >
            Back to Day hub
          </button>
          {showSkip ? (
            <SkipDay1Button
              onSkip={async () => {
                await onSkip();
                onClose();
              }}
              className="ga-button w-full text-left font-semibold text-[#3d6b5a]"
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
