"use client";

import { useState } from "react";
import { GesturePad } from "@/app/epicerie/components/GesturePad";
import type { GestureId } from "@/app/epicerie/lib/gerard";

/**
 * Opening tutorial (French arrival pattern compressed): how the game works + a tiny practice.
 * Min practice: one gesture or one typed latin line before continue.
 */
export function Tutorial({
  onDone,
  initialStep = 0,
  onStep,
}: {
  onDone: () => void;
  initialStep?: number;
  onStep?: (step: number) => void;
}) {
  const [step, setStep] = useState(() => Math.max(0, Math.min(2, initialStep)));
  const [typed, setTyped] = useState("");
  const [practiced, setPracticed] = useState(false);
  const [gestureNote, setGestureNote] = useState<string | null>(null);

  function markPractice(label: string) {
    setGestureNote(label);
    setPracticed(true);
  }

  function onGesture(gesture: GestureId) {
    markPractice(`Gesture sent: ${gesture}`);
  }

  const steps = [
    {
      title: "You're a tourist in Georgia",
      body: "Fourteen short days of tourist Georgian, then four recall days. Type latin letters (gamarjoba), not Mkhedruli — signs and café menus stay in Georgian script.",
    },
    {
      title: "Point, gesture, then speak",
      body: "Trays and chalkboards only point — they never auto-order. Use the gesture pad (nod, shake, fingers) or type a short latin line, then Say it. Soft Help is a quiet rescue, not a subtitle under every bubble.",
    },
    {
      title: "Practice once",
      body: "Try a nod, or type gamarjoba below. That's enough to board the trip.",
    },
  ];

  const current = steps[step]!;

  return (
    <section className="ga-sheet rounded-xl p-5" aria-label="Opening tutorial">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#3d6b5a]">
        Tutorial · {step + 1} / {steps.length}
      </p>
      <h2 className="ga-display mt-2 text-[1.85rem] text-[#1c2a24]">{current.title}</h2>
      <p className="mt-3 text-[15px] leading-relaxed text-[#31443b]">{current.body}</p>

      {step === 2 ? (
        <div className="mt-4 space-y-3">
          <GesturePad disabled={false} onPick={onGesture} />
          <label className="sr-only" htmlFor="ga-tutorial-say">
            Practice line
          </label>
          <input
            id="ga-tutorial-say"
            className="w-full rounded-md border border-[#1c2a24]/25 bg-white px-3 py-2.5 text-[16px]"
            placeholder="gamarjoba"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && typed.trim()) {
                e.preventDefault();
                markPractice(typed.trim());
              }
            }}
          />
          <button
            type="button"
            className="ga-button"
            disabled={!typed.trim()}
            onClick={() => markPractice(typed.trim())}
          >
            Say practice line
          </button>
          {gestureNote ? <p className="text-[13px] text-[#3d6b5a]">✓ {gestureNote}</p> : null}
        </div>
      ) : null}

      <div className="mt-6 flex flex-wrap gap-2">
        {step < steps.length - 1 ? (
          <button
            type="button"
            className="ga-button ga-button-primary"
            onClick={() => {
              const next = step + 1;
              setStep(next);
              onStep?.(next);
            }}
          >
            Next →
          </button>
        ) : (
          <button
            type="button"
            className="ga-button ga-button-primary disabled:opacity-50"
            disabled={!practiced}
            onClick={onDone}
          >
            Start Day 1 →
          </button>
        )}
        {step > 0 ? (
          <button
            type="button"
            className="ga-button"
            onClick={() => {
              const next = Math.max(0, step - 1);
              setStep(next);
              onStep?.(next);
            }}
          >
            Back
          </button>
        ) : null}
      </div>
    </section>
  );
}
