"use client";

import { hearStay } from "@/lib/stay/hear";
import { playDay } from "@/lib/stay/save";
import type { StayGrammarLesson, StayPack, StaySave } from "@/lib/stay/types";
import { staySkillProfile, STAY_SKILL_INFO, STAY_SKILLS, personById } from "@/lib/stay/world";

export function StayLessons({
  pack,
  save,
  onPracticeLesson,
  onToggleSkip,
  onClose,
}: {
  pack: StayPack;
  save: StaySave;
  onPracticeLesson?: (lesson: StayGrammarLesson) => void;
  onToggleSkip?: (lesson: StayGrammarLesson) => void;
  onClose: () => void;
}) {
  const skipped = new Set(save.lessonsSkipped);
  const gaps = new Set(save.gaps.map((gap) => gap.id));
  const profile = staySkillProfile(save);
  const host = personById(pack, pack.hostId);
  const hostName = host?.name ?? (pack.id === "espanol" ? "Doña Carmen" : "Frau Keller");
  const examLabel = pack.id === "espanol" ? "DELE" : "Goethe";
  const doneCount = pack.grammar.filter((lesson) => Boolean(save.days[String(lesson.day)]?.grammarDoneAt) && !skipped.has(lesson.id)).length;
  const current = playDay(save);
  const recommended =
    pack.grammar.find((lesson) => gaps.has(lesson.id) && !skipped.has(lesson.id) && !save.days[String(lesson.day)]?.grammarDoneAt) ??
    pack.grammar.find((lesson) => !skipped.has(lesson.id) && !save.days[String(lesson.day)]?.grammarDoneAt && lesson.day <= current);

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-black/75 p-3 sm:items-center"
      role="dialog"
      aria-label="Lessons and A1 Progress"
    >
      <div className="sj-sheet max-h-[min(88dvh,88vh)] w-full max-w-2xl overflow-auto rounded-xl pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-serif text-[22px] font-bold sm:text-[26px]">
            A1 {examLabel} Curriculum &amp; Progress
          </h2>
          <button type="button" className="min-h-11 shrink-0 rounded-xl border border-[#3c2d1e]/25 px-3 font-semibold" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="mt-3 rounded-lg bg-white/70 p-3">
          <p className="text-[12px] font-semibold uppercase tracking-wide text-[#8b5e34]">
            Your A1 {examLabel} skills (0–4 scale · 2 = functional)
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {STAY_SKILLS.map((skill) => {
              const avg = profile[skill];
              return (
                <div key={skill} className="rounded border border-black/10 bg-white px-2.5 py-1.5 text-[13px]">
                  <div className="flex items-center justify-between gap-2 font-medium">
                    <span>{STAY_SKILL_INFO[skill].label}</span>
                    <span className="tabular-nums">{typeof avg === "number" ? avg.toFixed(1) : "—"}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <h3 className="mt-4 font-serif text-[22px] font-bold">
          28-day course ({doneCount}/{pack.grammar.length} passed)
        </h3>
        <ul className="mt-2 space-y-3">
          {pack.grammar.map((lesson) => {
            const isSkipped = skipped.has(lesson.id);
            const isDone = Boolean(save.days[String(lesson.day)]?.grammarDoneAt) && !isSkipped;
            const isGap = recommended?.id === lesson.id || gaps.has(lesson.id);
            return (
              <li key={lesson.id} className="rounded-lg border border-black/10 bg-white/85 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-[16px] font-semibold">
                    Week {lesson.week} · Day {lesson.day} · {lesson.title}
                  </h4>
                  <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
                    {isDone ? (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-900">✓ Completed</span>
                    ) : isSkipped ? (
                      <span className="rounded-full bg-stone-200 px-2.5 py-0.5 text-stone-700">Already knew</span>
                    ) : null}
                    {isGap && !isDone ? (
                      <span className="rounded-full bg-amber-200 px-2.5 py-0.5 font-semibold text-amber-950">Recommended next</span>
                    ) : null}
                  </div>
                </div>
                <p className="mt-1 text-[14px] leading-relaxed">{lesson.useItPrompt}</p>
                <div className="mt-2 flex flex-wrap gap-2 text-[13px] text-[#5c4934]">
                  {lesson.examples.map((ex) => (
                    <button
                      key={ex.native}
                      type="button"
                      onClick={() => void hearStay(pack.id, host?.character ?? "host", ex.native, pack.stems, pack.chrome.notLanguage)}
                      className="rounded border border-amber-900/20 bg-amber-50 px-2.5 py-1 text-left hover:bg-amber-100"
                    >
                      🔊 <strong>{ex.native}</strong> — {ex.en}
                    </button>
                  ))}
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-black/10 pt-2">
                  {onPracticeLesson ? (
                    <button
                      type="button"
                      className="min-h-11 rounded-xl bg-[#231b12] px-3 text-[12px] font-bold text-[#fbf7ee]"
                      onClick={() => {
                        onPracticeLesson(lesson);
                        onClose();
                      }}
                    >
                      Practice with {hostName} →
                    </button>
                  ) : null}
                  {onToggleSkip && !isDone ? (
                    <button
                      type="button"
                      className="min-h-11 rounded-xl border border-[#3c2d1e]/25 px-3 text-[12px] font-semibold"
                      onClick={() => onToggleSkip(lesson)}
                    >
                      {isSkipped ? "Keep this lesson" : "I already know this"}
                    </button>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
