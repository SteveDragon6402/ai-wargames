"use client";

import type { GeorgiaLesson } from "../content/lessons";

export function LessonBrief({ lesson, onDone }: { lesson: GeorgiaLesson; onDone: () => void }) {
  return (
    <section className="rounded-2xl border border-[#1c2a24]/15 bg-white/80 p-5 shadow-sm" aria-label="Today's lesson">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#3d6b5a]">Lesson</p>
      <h2 className="mt-2 font-serif text-3xl font-bold text-[#1c2a24]">{lesson.title}</h2>
      <p className="mt-3 text-[15px] leading-relaxed text-[#31443b]">{lesson.teach}</p>
      <ul className="mt-5 space-y-3">
        {lesson.examples.map((ex) => (
          <li key={ex.latin} className="rounded-xl border border-[#1c2a24]/10 bg-[#f4faf6] px-4 py-3">
            <p className="text-[22px] font-semibold text-[#1c2a24]">{ex.ka}</p>
            <p className="mt-0.5 font-mono text-[15px] text-[#3d6b5a]">{ex.latin}</p>
            <p className="text-[14px] text-[#5a7368]">{ex.en}</p>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[13px] text-[#5a7368]">
        Type <strong>latin</strong> in conversations. Mkhedruli shows up in readings and on NPC lines.
      </p>
      <button
        type="button"
        className="mt-6 w-full rounded-xl bg-[#1c2a24] px-5 py-3.5 text-[16px] font-bold text-[#eef6f1]"
        onClick={onDone}
      >
        Learn today&apos;s words →
      </button>
    </section>
  );
}
