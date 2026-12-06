"use client";

import { useEffect, useState } from "react";
import { getGeorgiaDayPlan } from "./content/plan";
import { TRACK_META } from "@/lib/tracks";

interface MePayload {
  user?: { name: string };
}

export default function GeorgiaHubPage() {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const day = 1;
  const plan = getGeorgiaDayPlan(day);
  const meta = TRACK_META.georgia;

  useEffect(() => {
    fetch("/api/auth/me")
      .then(async (res) => {
        if (res.status === 401) {
          window.location.href = "/";
          return null;
        }
        return res.ok ? ((await res.json()) as MePayload) : null;
      })
      .then((payload) => {
        if (payload?.user?.name) setName(payload.user.name);
      })
      .catch(() => {})
      .finally(() => setLoading(false));

    void fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ track: "georgia" }),
    }).catch(() => {});

    try {
      localStorage.setItem("sejour_active_track", "georgia");
    } catch {
      // ignore
    }
  }, []);

  if (loading) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#eef3f0] text-[#1c2a24]">
        <p className="font-serif text-2xl">Landing in Georgia…</p>
      </main>
    );
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#eef3f0] px-6 text-[#1c2a24]">
      <div className="w-full max-w-md text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#3d6b5a]">
          {meta.label}
        </p>
        <h1 className="mt-4 text-balance font-serif text-4xl font-bold leading-tight sm:text-5xl">
          {plan.title}
        </h1>
        <p className="mt-4 text-[15px] text-[#4a6358]">
          {name ? `Welcome, ${name}. ` : ""}
          Day {day} of {meta.days}. Typing-only beginner Georgian for a ski trip — content scenarios ship next.
        </p>
        <p className="mt-3 text-[14px] text-[#5a7368]">{plan.focusNote}</p>
        <div className="mt-8 rounded-xl border border-[#1c2a24]/15 bg-white/70 p-4 text-left text-[14px] text-[#31443b]">
          <p className="font-semibold">Today&apos;s hooks</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Lesson: {plan.lessonId}</li>
            <li>Scenarios: {plan.scenarioIds.join(", ")}</li>
            <li>Reading: {plan.readingId}</li>
          </ul>
        </div>
        <a
          href="/home"
          className="mt-10 inline-block text-[15px] font-semibold text-[#3d6b5a] underline"
        >
          Back to Le Séjour
        </a>
      </div>
    </main>
  );
}
