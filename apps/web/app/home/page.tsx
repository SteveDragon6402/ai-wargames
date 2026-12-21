"use client";

import { useEffect, useState } from "react";
import { GEORGIA_MAX_DAY, parseGeorgiaSave, type GeorgiaSave } from "@/app/georgia/lib/save";
import { DEUTSCH_MAX_DAY, parseDeutschSave, playDay, type DeutschSave } from "@/app/deutsch/lib/save";
import { parseAufenthaltSave } from "@/app/aufenthalt/lib/save";
import { parseEspanolSave } from "@/app/espanol/lib/save";
import { emptyStaySave, playDay as stayPlayDay } from "@/lib/stay/save";
import { statusDetail } from "@/lib/stay/engine";
import { stayPack } from "@/lib/stay/packs";
import type { StaySave, StayTrackId } from "@/lib/stay/types";
import { TRACK_META, type TrackId } from "@/lib/tracks";

interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: "student" | "admin";
}

interface FrenchStatus {
  day: number;
  streak: number;
  /** Mid-day: lesson done, village still open — or weekly exam waiting. */
  canContinue: boolean;
  href: string;
  detail: string;
}

interface GeorgiaStatus {
  day: number;
  completed: number;
  canContinue: boolean;
  continueDay: number | null;
  detail: string;
}

interface DeutschStatus {
  day: number;
  completed: number;
  canContinue: boolean;
  detail: string;
}

interface StayStatus {
  day: number;
  completed: number;
  canContinue: boolean;
  href: string;
  detail: string;
}

type MenuGame = {
  id: TrackId;
  name: string;
  language: string;
  description: string;
  href: string;
  accent: "french" | "georgia" | "deutsch" | "espanol" | "aufenthalt";
};

const MENU_GAMES: MenuGame[] = [
  {
    id: "sejour",
    name: TRACK_META.sejour.label,
    language: TRACK_META.sejour.language,
    description: TRACK_META.sejour.tagline,
    href: TRACK_META.sejour.href,
    accent: "french",
  },
  {
    id: "georgia",
    name: TRACK_META.georgia.label,
    language: TRACK_META.georgia.language,
    description: TRACK_META.georgia.tagline,
    href: TRACK_META.georgia.href,
    accent: "georgia",
  },
  {
    id: "deutsch",
    name: TRACK_META.deutsch.label,
    language: TRACK_META.deutsch.language,
    description: TRACK_META.deutsch.tagline,
    href: TRACK_META.deutsch.href,
    accent: "deutsch",
  },
  {
    id: "espanol",
    name: TRACK_META.espanol.label,
    language: TRACK_META.espanol.language,
    description: TRACK_META.espanol.tagline,
    href: TRACK_META.espanol.href,
    accent: "espanol",
  },
  {
    id: "aufenthalt",
    name: TRACK_META.aufenthalt.label,
    language: TRACK_META.aufenthalt.language,
    description: TRACK_META.aufenthalt.tagline,
    href: TRACK_META.aufenthalt.href,
    accent: "aufenthalt",
  },
];

function frenchFromToday(payload: {
  course?: { streak?: number; currentDay?: number };
  day?: number;
  dayEntry?: {
    grammarDoneAt: string | null;
    sejourDoneAt: string | null;
    examDoneAt: string | null;
  };
} | null): FrenchStatus {
  const day = Math.max(1, Math.min(28, payload?.day ?? payload?.course?.currentDay ?? 1));
  const streak = payload?.course?.streak ?? 0;
  const entry = payload?.dayEntry;
  const grammarDone = Boolean(entry?.grammarDoneAt);
  const villageDone = Boolean(entry?.sejourDoneAt);
  const examToday = day % 7 === 0;
  const examOpen = examToday && grammarDone && villageDone && !entry?.examDoneAt;

  if (examOpen) {
    return {
      day,
      streak,
      canContinue: true,
      href: `/course/exam?kind=w${day / 7}`,
      detail: `Day ${day} · week exam ready`,
    };
  }
  if (grammarDone && !villageDone) {
    return {
      day,
      streak,
      canContinue: true,
      href: "/course",
      detail: `Day ${day} · outing still ahead`,
    };
  }
  return {
    day,
    streak,
    canContinue: false,
    href: "/course",
    detail: streak > 0 ? `Day ${day} · ${streak}-day streak` : `Day ${day} of 28`,
  };
}

function georgiaFromSave(raw: unknown): GeorgiaStatus {
  const save: GeorgiaSave = parseGeorgiaSave(raw) ?? {
    version: 1,
    day: 0,
    phrases: [],
    mastered: [],
    gaps: [],
    lessonsDone: [],
    scenariosDone: [],
    readingsDone: [],
    unlocked: ["airport"],
    visits: {},
    drill: [],
    tutorialDone: false,
    listeningMode: "auto",
    checkpointsDone: [],
    inProgress: null,
  };
  const pending = save.inProgress;
  const canContinue = Boolean(pending && pending.phase && pending.phase !== "close");
  const playDayNum = canContinue && pending ? pending.day : Math.min(GEORGIA_MAX_DAY, Math.max(1, save.day + 1));
  return {
    day: playDayNum,
    completed: save.day,
    canContinue,
    continueDay: canContinue && pending ? pending.day : null,
    detail: canContinue && pending
      ? `Day ${pending.day} · mid-day save`
      : save.day >= GEORGIA_MAX_DAY
        ? `${GEORGIA_MAX_DAY} days complete`
        : save.day > 0
          ? `${save.day} / ${GEORGIA_MAX_DAY} days · next Day ${playDayNum}`
          : `${GEORGIA_MAX_DAY}-day tourist course`,
  };
}

function deutschFromSave(raw: unknown): DeutschStatus {
  const save: DeutschSave = parseDeutschSave(raw) ?? {
    version: 1,
    day: 0,
    tutorialDone: false,
    mapNavTutorialDone: false,
    flags: [],
    unlockedPlaces: ["office"],
    unlockedOfficeRooms: ["open_desk", "konferenz", "kitchenette", "dog_bed"],
    unlockedPeople: ["mira", "anke", "jonas", "tom", "kalle"],
    notebooks: {},
    suspects: [],
    dogBond: 0,
    smsThreads: [],
    tasksCompleted: [],
    writings: [],
    phrases: [],
    evidenceFailCounts: {},
    leylaAskFails: 0,
    inProgress: null,
  };
  const pending = save.inProgress;
  const canContinue = Boolean(pending && pending.phase && pending.phase !== "close" && pending.phase !== "hub");
  const dayNum = canContinue && pending ? pending.day : playDay(save);
  return {
    day: dayNum,
    completed: save.day,
    canContinue,
    detail: canContinue && pending
      ? `Tag ${pending.day} · zwischengespeichert`
      : save.day >= DEUTSCH_MAX_DAY
        ? `${DEUTSCH_MAX_DAY} Tage fertig`
        : save.day > 0
          ? `${save.day} / ${DEUTSCH_MAX_DAY} · weiter Tag ${dayNum}`
          : `7 Tage · Die Querschrift`,
  };
}

function stayFromSave(track: StayTrackId, raw: unknown): StayStatus {
  const parsed = track === "espanol" ? parseEspanolSave(raw) : parseAufenthaltSave(raw);
  const pack = stayPack(track);
  const save: StaySave = parsed ?? emptyStaySave(track, pack.places[0]?.id ?? "cafe");
  const pending = save.inProgress;
  const canContinue = Boolean(pending && pending.phase && pending.phase !== "close" && pending.phase !== "hub");
  return {
    day: canContinue && pending ? pending.day : stayPlayDay(save),
    completed: save.day,
    canContinue,
    href: pack.href,
    detail: statusDetail(pack, save),
  };
}

export default function GameSelectPage() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [french, setFrench] = useState<FrenchStatus | null>(null);
  const [georgia, setGeorgia] = useState<GeorgiaStatus | null>(null);
  const [deutsch, setDeutsch] = useState<DeutschStatus | null>(null);
  const [espanol, setEspanol] = useState<StayStatus | null>(null);
  const [aufenthalt, setAufenthalt] = useState<StayStatus | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const meRes = await fetch("/api/auth/me");
        if (meRes.status === 401) {
          window.location.href = "/";
          return;
        }
        const me = meRes.ok ? await meRes.json() : null;
        if (me?.user && !cancelled) setUser(me.user);

        const [todayRes, georgiaRes, deutschRes, espanolRes, aufenthaltRes] = await Promise.all([
          fetch("/api/course/today"),
          fetch("/api/save?game=georgia"),
          fetch("/api/save?game=deutsch"),
          fetch("/api/save?game=espanol"),
          fetch("/api/save?game=aufenthalt"),
        ]);

        if (!cancelled) {
          if (todayRes.ok) {
            setFrench(frenchFromToday(await todayRes.json()));
          } else {
            setFrench(frenchFromToday(null));
          }
          if (georgiaRes.ok) {
            const data = await georgiaRes.json();
            setGeorgia(georgiaFromSave(data?.save ?? data));
          } else {
            setGeorgia(georgiaFromSave(null));
          }
          if (deutschRes.ok) {
            const data = await deutschRes.json();
            setDeutsch(deutschFromSave(data?.save ?? data));
          } else {
            setDeutsch(deutschFromSave(null));
          }
          if (espanolRes.ok) {
            const data = await espanolRes.json();
            setEspanol(stayFromSave("espanol", data?.save ?? data));
          } else {
            setEspanol(stayFromSave("espanol", null));
          }
          if (aufenthaltRes.ok) {
            const data = await aufenthaltRes.json();
            setAufenthalt(stayFromSave("aufenthalt", data?.save ?? data));
          } else {
            setAufenthalt(stayFromSave("aufenthalt", null));
          }
        }
      } catch {
        if (!cancelled) {
          setFrench(frenchFromToday(null));
          setGeorgia(georgiaFromSave(null));
          setDeutsch(deutschFromSave(null));
          setEspanol(stayFromSave("espanol", null));
          setAufenthalt(stayFromSave("aufenthalt", null));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/me", { method: "DELETE" });
    window.location.href = "/";
  }

  if (loading) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#f3eee4] text-[#231b12]">
        <p className="font-serif text-2xl">Choosing a course…</p>
      </main>
    );
  }

  return (
    <main className="relative min-h-dvh overflow-hidden bg-[#f3eee4] text-[#231b12]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(900px 420px at 12% -8%, rgba(139,94,52,0.14), transparent 55%), radial-gradient(700px 380px at 88% 8%, rgba(61,107,90,0.16), transparent 50%), linear-gradient(180deg, #f7f2e8 0%, #efe6d6 48%, #e8dfd0 100%)",
        }}
      />
      <div className="relative mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-4 py-8 sm:px-8 sm:py-14">
        <header className="mb-8 text-center sm:mb-12 sm:text-left">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#7a5a3a]">Language games</p>
          <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight sm:text-5xl">Pick a course</h1>
          <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-[#5c4934]">
            Same account — French immersion, beginner Georgian, Leipzig mystery German, or a 28-day Spanish or Rhine German stay.
          </p>
          {user ? (
            <p className="mt-3 text-[13px] text-[#6e563a]">
              Signed in as {user.name}
              {" · "}
              <button type="button" onClick={handleLogout} className="inline-flex min-h-11 items-center font-semibold underline">
                Sign out
              </button>
              {user.role === "admin" ? (
                <>
                  {" · "}
                  <a href="/admin" className="font-semibold underline">
                    Admin
                  </a>
                  {" · "}
                  <a href="/admin/analytics" className="font-semibold underline">
                    Analytics
                  </a>
                </>
              ) : null}
            </p>
          ) : null}
        </header>

        <ul className="grid flex-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 sm:gap-6">
          {MENU_GAMES.map((game) => {
            const status =
              game.id === "sejour"
                ? french
                : game.id === "georgia"
                  ? georgia
                  : game.id === "deutsch"
                    ? deutsch
                    : game.id === "espanol"
                      ? espanol
                      : aufenthalt;
            const canContinue = Boolean(status?.canContinue);
            const href =
              game.id === "sejour" ? (french?.href ?? game.href) : game.href;
            const cta = canContinue ? "Continue" : "Start";
            const detail = status?.detail ?? "";
            const frenchCard =
              "border-[#3c2d1e]/20 bg-[#fbf7ee] shadow-[0_18px_40px_-28px_rgba(60,45,30,0.55)]";
            const georgiaCard =
              "border-[#1c2a24]/18 bg-[#eef3f0] shadow-[0_18px_40px_-28px_rgba(28,42,36,0.5)]";
            const deutschCard =
              "border-[#2a241c]/20 bg-[#f4efe6] shadow-[0_18px_40px_-28px_rgba(42,36,28,0.55)]";
            const espanolCard =
              "border-[#5a3a24]/20 bg-[#f7f1e6] shadow-[0_18px_40px_-28px_rgba(90,58,36,0.5)]";
            const aufenthaltCard =
              "border-[#3a3228]/20 bg-[#f2ece3] shadow-[0_18px_40px_-28px_rgba(58,50,40,0.5)]";
            const frenchBtn = "bg-[#231b12] text-[#fbf7ee] hover:bg-[#3a2d1f]";
            const georgiaBtn = "bg-[#1c2a24] text-[#eef3f0] hover:bg-[#2a3d34]";
            const deutschBtn = "bg-[#2a241c] text-[#f3ebe0] hover:bg-[#3d3428]";
            const espanolBtn = "bg-[#3a2416] text-[#fbf7ee] hover:bg-[#5a3824]";
            const aufenthaltBtn = "bg-[#2c2620] text-[#f3ebe0] hover:bg-[#403830]";
            const card =
              game.accent === "french"
                ? frenchCard
                : game.accent === "georgia"
                  ? georgiaCard
                  : game.accent === "deutsch"
                    ? deutschCard
                    : game.accent === "espanol"
                      ? espanolCard
                      : aufenthaltCard;
            const btn =
              game.accent === "french"
                ? frenchBtn
                : game.accent === "georgia"
                  ? georgiaBtn
                  : game.accent === "deutsch"
                    ? deutschBtn
                    : game.accent === "espanol"
                      ? espanolBtn
                      : aufenthaltBtn;
            const accentText =
              game.accent === "french"
                ? "text-[#8b5e34]"
                : game.accent === "georgia"
                  ? "text-[#3d6b5a]"
                  : game.accent === "deutsch"
                    ? "text-[#8a6b3e]"
                    : game.accent === "espanol"
                      ? "text-[#9a5a2e]"
                      : "text-[#6d5a3e]";
            const detailText =
              game.accent === "french"
                ? "text-[#6e563a]"
                : game.accent === "georgia"
                  ? "text-[#5a7368]"
                  : game.accent === "deutsch"
                    ? "text-[#6e5a40]"
                    : game.accent === "espanol"
                      ? "text-[#7a5534]"
                      : "text-[#655440]";

            return (
              <li key={game.id} className="flex">
                <article className={`flex w-full flex-col rounded-2xl border-2 p-5 sm:p-7 ${card}`}>
                  <p className={`text-[11px] font-bold uppercase tracking-[0.18em] ${accentText}`}>
                    {game.language}
                  </p>
                  <h2 className="mt-2 font-serif text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
                    {game.name}
                  </h2>
                  <p className="mt-3 flex-1 text-[15px] leading-relaxed text-[#4a3b2a]/90">{game.description}</p>
                  {detail ? <p className={`mt-4 text-[13px] tabular-nums ${detailText}`}>{detail}</p> : null}
                  <a
                    href={href}
                    className={`mt-6 block min-h-12 w-full rounded-xl px-5 py-4 text-center text-lg font-bold transition ${btn}`}
                  >
                    {cta}
                  </a>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
