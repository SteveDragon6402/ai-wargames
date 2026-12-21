"use client";

const GESTURES = [
  { id: "nod", label: "Nod yes" },
  { id: "shake", label: "Shake head" },
  { id: "shrug", label: "Shrug" },
  { id: "wave", label: "Wave" },
  { id: "one", label: "1" },
  { id: "two", label: "2" },
  { id: "three", label: "3" },
  { id: "four", label: "4" },
  { id: "five", label: "5" },
] as const;

export type StayGestureId = (typeof GESTURES)[number]["id"];

export function StayGesturePad({ disabled, onPick }: { disabled?: boolean; onPick: (id: StayGestureId) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {GESTURES.map((gesture) => (
        <button
          key={gesture.id}
          type="button"
          disabled={disabled}
          className="min-h-10 rounded-lg border border-[#3c2d1e]/20 bg-white px-2 text-sm font-semibold"
          onClick={() => onPick(gesture.id)}
        >
          {gesture.label}
        </button>
      ))}
    </div>
  );
}
