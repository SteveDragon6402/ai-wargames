"use client";

import { useEffect, useRef, useState } from "react";
import { hearStay } from "@/lib/stay/hear";
import { shuffleTiles } from "@/lib/stay/answers";
import { postStayLessonSave, withLessonProgress } from "@/lib/stay/lesson-progress";
import { stayPack } from "@/lib/stay/packs";
import { persistStayLocal } from "@/lib/stay/save";
import { isStayExamKind, type StayExamItem, type StayExamKind, type StaySave, type StayTrackId } from "@/lib/stay/types";

export function StayExam({ track }: { track: StayTrackId }) {
  const pack = stayPack(track);
  const [items, setItems] = useState<StayExamItem[]>([]);
  const [kind, setKind] = useState<StayExamKind>("w1");
  const [day, setDay] = useState(1);
  const [loading, setLoading] = useState(true);
  const [locked, setLocked] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [attempt, setAttempt] = useState<{ scorePercent: number; passed: boolean } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const saveRef = useRef<StaySave | null>(null);
  const persistTimer = useRef<number | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const query = params.get("kind") ? `?kind=${encodeURIComponent(params.get("kind") || "")}` : "";
    fetch(`/api/stay/${track}/exam${query}`)
      .then(async (res) => {
        if (res.status === 401) {
          window.location.href = "/";
          return null;
        }
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          setLocked(data?.error || "This exam is not open.");
          return null;
        }
        return data;
      })
      .then((data) => {
        if (data?.items) setItems(data.items);
        if (isStayExamKind(data?.kind)) setKind(data.kind);
        if (typeof data?.day === "number") setDay(data.day);
        if (data?.save) {
          saveRef.current = data.save as StaySave;
          const pending = (data.save as StaySave).inProgress;
          if (pending?.phase === "exam" && pending.examAnswers) setAnswers(pending.examAnswers);
        }
      })
      .finally(() => setLoading(false));
  }, [track]);

  function persistAnswers(nextAnswers: Record<string, string>) {
    const base = saveRef.current;
    if (!base) return;
    const next = withLessonProgress(base, { day, phase: "exam", examKind: kind, examAnswers: nextAnswers });
    saveRef.current = next;
    if (persistTimer.current) window.clearTimeout(persistTimer.current);
    persistTimer.current = window.setTimeout(() => {
      postStayLessonSave(track, next, `${track}_exam_progress`);
    }, 250) as unknown as number;
  }

  if (loading) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#f5efe2]">
        <p className="font-serif text-2xl">{pack.chrome.loading}</p>
      </main>
    );
  }
  if (locked && !attempt) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#f5efe2] p-6 text-center">
        <div>
          <h1 className="font-serif text-3xl font-bold">Exam closed</h1>
          <p className="mt-2 text-[#6e563a]">{locked}</p>
          <a href={pack.href} className="mt-6 inline-block font-semibold underline">
            Hub
          </a>
        </div>
      </main>
    );
  }

  if (attempt) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#f5efe2] p-6 text-center">
        <div>
          <h1 className="font-serif text-3xl font-bold">
            {attempt.passed ? "Passed" : "Marked"} · {attempt.scorePercent}%
          </h1>
          <a href={pack.href} className="mt-6 inline-block min-h-12 rounded-xl bg-[#231b12] px-6 py-3 font-bold text-[#fbf7ee]">
            Hub
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-dvh bg-[#f5efe2] px-4 py-8 text-[#231b12]">
      <form
        className="mx-auto max-w-lg space-y-6"
        onSubmit={async (e) => {
          e.preventDefault();
          setSubmitting(true);
          const res = await fetch(`/api/stay/${track}/exam`, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ kind, answers }),
          });
          const data = await res.json().catch(() => null);
          setSubmitting(false);
          if (!res.ok) {
            setLocked(data?.error || "This exam is not open.");
            return;
          }
          if (data?.save) persistStayLocal(track, data.save);
          if (data?.attempt) setAttempt(data.attempt);
        }}
      >
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8b5e34]">
          Week {kind.slice(1)} paper · {pack.language}
        </p>
        <h1 className="font-serif text-3xl font-bold">One paper for the days you just lived.</h1>
        {items.map((item, idx) => (
          <fieldset key={item.id} className="rounded-2xl border border-[#3c2d1e]/15 bg-[#fbf7ee] p-4">
            <legend className="font-semibold">
              {idx + 1}. {item.section}
            </legend>
            {item.stimulusNative ? (
              <p className="mt-2 italic">
                {item.stimulusNative}{" "}
                <button
                  type="button"
                  className="underline"
                  onClick={() => void hearStay(track, pack.hostId, item.stimulusNative!, pack.stems, pack.chrome.notLanguage)}
                >
                  {pack.chrome.hear}
                </button>
              </p>
            ) : null}
            <p className="mt-2">{item.prompt}</p>
            {item.options ? (
              <div className="mt-3 grid gap-2">
                {shuffleTiles(item.options, item.id).map((opt) => (
                  <label key={opt} className="flex min-h-11 items-center gap-2">
                    <input
                      type="radio"
                      name={item.id}
                      value={opt}
                      checked={answers[item.id] === opt}
                      onChange={() => {
                        const next = { ...answers, [item.id]: opt };
                        setAnswers(next);
                        persistAnswers(next);
                      }}
                    />
                    {opt}
                  </label>
                ))}
              </div>
            ) : (
              <textarea
                className="mt-3 min-h-24 w-full rounded-xl border border-[#3c2d1e]/20 p-3"
                value={answers[item.id] ?? ""}
                onChange={(e) => {
                  const next = { ...answers, [item.id]: e.target.value };
                  setAnswers(next);
                  persistAnswers(next);
                }}
              />
            )}
          </fieldset>
        ))}
        <button type="submit" disabled={submitting} className="min-h-12 w-full rounded-xl bg-[#231b12] font-bold text-[#fbf7ee]">
          {submitting ? "Marking…" : "Hand in"}
        </button>
      </form>
    </main>
  );
}
