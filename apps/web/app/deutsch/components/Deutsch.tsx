"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ARCHIVE_UG_PIN,
  CITY_MAP_PINS,
  CITY_MAP_STAIRS,
  DEUTSCH_ASSETS,
  OFFICE_MAP_PINS,
  portraitFor,
  sceneFor,
} from "../content/assets";
import { PRESENT_RECIPES, ARCHIVE_INDEX_LINES, ARCHIVE_FILE_PAGES, evidenceById } from "../content/clues";
import { CITY_PLACES, OFFICE_ROOMS } from "../content/places";
import { PEOPLE, personById } from "../content/people";
import { useDeutsch } from "../hooks/useDeutsch";
import type { EvidenceId, OfficeRoomId, PersonId, PresentRecipeId } from "../types";

/** Portrait ??? OK; room/Hier labels stay descriptive until introduced. */
function personUiLabel(
  id: PersonId,
  notebooks: ReturnType<typeof useDeutsch>["save"]["notebooks"],
): string {
  if (id === "kalle") return "Kalle";
  const p = personById(id);
  if (!p) return "???";
  const known = Boolean(notebooks[id]?.unlocked);
  return known ? p.nameDe : p.seenAsDe;
}

type SheetKind = "none" | "map" | "book" | "tasks" | "suspects" | "evidence";

const FLAG_TASKS: { flag: string; titleDe: string; nextDe: string; dayMin?: number }[] = [
  {
    flag: "tip_read",
    titleDe: "Tipp-SMS lesen",
    nextDe: "Telefon unten rechts öffnen und den anonymen Tipp lesen.",
  },
  {
    flag: "archive_flipped",
    titleDe: "Hafenhalle-Akte blättern",
    nextDe: "Stadtkarte → Treppe → UG Lesesaal. Akte selbst blättern (Index 6 vs Inhalt 4).",
  },
  {
    flag: "clerk_named_steen",
    titleDe: "Clerk unter Druck setzen",
    nextDe: "Belege-Icon → Index 6 vs Inhalt 4 dem Archiv vorlegen — wer hat Seiten entfernt?",
  },
  {
    flag: "suspect_board_open",
    titleDe: "Verdachtstafel öffnen",
    nextDe: "Nach Steen-Gespräch: Verdacht-Icon — vier Kandidaten.",
    dayMin: 2,
  },
  {
    flag: "elim_hafenlicht",
    titleDe: "Hafenlicht streichen",
    nextDe: "Schreibtischchaos durchsuchen → Rückzug an Anke/Jonas vorlegen.",
    dayMin: 2,
  },
  {
    flag: "missing_titles_noticed",
    titleDe: "Fehlende Index-Titel bemerken",
    nextDe: "Archiv: Index-Titel nochmal genau lesen (Boden / Mieterschutz).",
    dayMin: 3,
  },
  {
    flag: "leyla_memos_path",
    titleDe: "Leyla richtig fragen",
    nextDe: "Café: nach den betitelten Vermerken fragen — nicht nach der Verschwörung.",
    dayMin: 3,
  },
  {
    flag: "elim_wohngen",
    titleDe: "WohnGen streichen",
    nextDe: "Ankes Mappe + Umwidmungsblatt → Widerspruch an Anke vorlegen.",
    dayMin: 3,
  },
  {
    flag: "found_tenant_memo",
    titleDe: "Mieter-Memo rekonstruieren",
    nextDe: "Amt-Linie / Mieter:innen — Notizen sichern.",
    dayMin: 4,
  },
  {
    flag: "found_soil_retest",
    titleDe: "Boden-Retest abholen",
    nextDe: "Amt-Linie: Retest-Ergebnis für diese Parzelle.",
    dayMin: 4,
  },
  {
    flag: "elim_elster",
    titleDe: "Elster streichen",
    nextDe: "Anke → Elster-Kontakt; Shortlist sichern und vorlegen.",
    dayMin: 4,
  },
  {
    flag: "confirm_rheinaue",
    titleDe: "Rheinaue bestätigen",
    nextDe: "Stadtbibliothek: Firmenclip + Schwester-Anzeige finden und vorlegen.",
    dayMin: 5,
  },
];

const FLAG_LABELS: Record<string, string> = {
  ...Object.fromEntries(FLAG_TASKS.map((t) => [t.flag, t.titleDe])),
  steen_interviewed: "Steen interviewen",
  confirm_rheinaue: "Rheinaue bestätigen",
  found_tenant_memo: "Mieter-Memo rekonstruieren",
  found_soil_retest: "Boden-Retest abholen",
  mira_greenlight: "Mira-Greenlight",
  published_story: "Story publishen",
  wrote_day_1: "Debatte #1 einreichen",
  wrote_day_2: "Kummerkasten #1 einreichen",
  wrote_day_3: "Bücher-Tipps #1 einreichen",
  wrote_day_4: "Debatte #2 einreichen",
  wrote_day_5: "Kummerkasten #2 einreichen",
  wrote_day_6_book: "Bücher-Tipps #2 einreichen",
  wrote_day_6_draft: "Investigativ-Draft einreichen",
  wrote_day_7: "Investigativ publishen",
};

export function Deutsch() {
  const g = useDeutsch();
  const [talkInput, setTalkInput] = useState("");
  const [dogInput, setDogInput] = useState("");
  const [draft, setDraft] = useState("");
  const [draft2, setDraft2] = useState("");
  const draftRef = useRef(draft);
  const draft2Ref = useRef(draft2);
  const draftTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [presentRecipe, setPresentRecipe] = useState<PresentRecipeId>("present_index_mismatch");
  const [presentTarget, setPresentTarget] = useState<PersonId>("clerk");
  const [selectedEvidence, setSelectedEvidence] = useState<EvidenceId[]>([]);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [activeThread, setActiveThread] = useState<string | null>(null);
  const [smsDraft, setSmsDraft] = useState("");
  const [smsBusy, setSmsBusy] = useState(false);
  const [officePlan, setOfficePlan] = useState(true);
  const officePlanRestored = useRef(false);
  const [taskFocus, setTaskFocus] = useState<string | null>(null);
  // Single sheet owner = useDeutsch (HUD Karte / openMapSheet must flip the same state).
  const sheet = g.sheet as SheetKind;
  const setSheet = g.setSheet as (s: SheetKind | ((prev: SheetKind) => SheetKind)) => void;

  draftRef.current = draft;
  draft2Ref.current = draft2;

  useEffect(() => {
    if (!g.loaded || officePlanRestored.current) return;
    if (g.phase !== "explore") return;
    officePlanRestored.current = true;
    setOfficePlan(g.save.inProgress?.officePlan !== false);
  }, [g.loaded, g.phase, g.save.inProgress?.officePlan]);

  const saveWritingDraft = g.saveWritingDraft;
  const writingPhase = g.phase === "writing";

  // Browser back / soft navigation must not skip a pending leave-review.
  useEffect(() => {
    if (g.phase !== "review") return;
    const marker = `${window.location.pathname}${window.location.search}#deutsch-review`;
    try {
      window.history.pushState({ deutschReview: true }, "", marker);
    } catch {
      // ignore
    }
    const onPop = () => {
      try {
        window.history.pushState({ deutschReview: true }, "", marker);
      } catch {
        // ignore
      }
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [g.phase]);

  const flushDraft = useCallback(
    (keepalive = false) => {
      if (draftTimerRef.current) {
        clearTimeout(draftTimerRef.current);
        draftTimerRef.current = null;
      }
      if (!writingPhase) return;
      const text = draftRef.current;
      const text2 = draft2Ref.current;
      if (!text.trim() && !text2.trim()) return;
      saveWritingDraft(text, text2 || undefined, { keepalive });
    },
    [saveWritingDraft, writingPhase],
  );

  const scheduleDraftSave = useCallback(
    (nextDraft: string, nextDraft2: string) => {
      if (draftTimerRef.current) clearTimeout(draftTimerRef.current);
      draftTimerRef.current = setTimeout(() => {
        draftTimerRef.current = null;
        saveWritingDraft(nextDraft, nextDraft2 || undefined);
      }, 450);
    },
    [saveWritingDraft],
  );

  // Writing drafts must not carry from one day's task into the next.
  useEffect(() => {
    setDraft("");
    setDraft2("");
  }, [g.day]);

  // Restore same-day draft after diegetic editor review / server resume.
  useEffect(() => {
    if (g.phase !== "writing") return;
    const snap = g.save.inProgress;
    if (snap?.day === g.day && typeof snap.draftText === "string" && snap.draftText) {
      setDraft(snap.draftText);
      setDraft2(snap.secondaryDraftText ?? "");
    }
  }, [g.phase, g.day, g.save.inProgress]);

  // Flush mid-draft to server before tab close / hide (cookie-clear resume path).
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === "hidden") flushDraft(true);
    };
    const onUnload = () => flushDraft(true);
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", onUnload);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", onUnload);
      if (draftTimerRef.current) clearTimeout(draftTimerRef.current);
    };
  }, [flushDraft]);

  const place = CITY_PLACES.find((p) => p.id === g.placeId);
  const room = OFFICE_ROOMS.find((r) => r.id === g.officeRoomId);
  const bg =
    g.placeId === "office" && officePlan && g.phase === "explore"
      ? DEUTSCH_ASSETS.officeMiniMap
      : sceneFor(g.placeId, g.officeRoomId);

  const peopleHere = useMemo(() => {
    if (g.placeId === "office") {
      if (officePlan) return [];
      return (room?.people ?? []).filter((id) => id === "kalle" || g.save.unlockedPeople.includes(id));
    }
    return (place?.people ?? []).filter(
      (id) => g.save.unlockedPeople.includes(id) || id === "clerk" || id === "bibli",
    );
  }, [g.placeId, g.save.unlockedPeople, officePlan, place?.people, room?.people]);

  const locationBlurb =
    g.placeId === "office"
      ? officePlan
        ? "Büroplan der Querschrift — Räume anklicken."
        : room?.blurbDe
      : place?.blurbDe;

  const locationName =
    g.placeId === "office"
      ? officePlan
        ? "Büroplan"
        : room?.nameDe
      : place?.nameDe;

  if (!g.loaded) {
    return (
      <main className="relative flex min-h-dvh items-center justify-center overflow-hidden text-[#f3ebe0]">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${SCENE_IMAGE_FALLBACK})` }}
        />
        <div className="absolute inset-0 bg-[#1a1612]/70" />
        <p className="relative font-serif text-2xl">Die Querschrift lädt…</p>
      </main>
    );
  }

  if (g.phase === "tutorial") {
    return (
      <main className="relative min-h-dvh overflow-hidden text-[#f3ebe0]">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${sceneFor("office", "open_desk")})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1a1612] via-[#1a1612]/75 to-[#1a1612]/35" />
        <div className="relative mx-auto flex min-h-dvh max-w-lg flex-col justify-end px-4 pb-10 pt-16 sm:max-w-xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#c4a574]">Tag 1 · Tutorial</p>
          <h1 className="mt-2 font-serif text-4xl font-bold leading-tight">Die Querschrift</h1>
          <p className="mt-4 text-[16px] leading-relaxed text-[#e8dcc8]/90">
            Volontär:in in Leipzig-Plagwitz. Erkunde Szenen, tippe Personen an, lies SMS am Telefon unten
            rechts, lege Belege vor — und petze Kalle per Tippen.
          </p>
          <ul className="mt-5 space-y-2 text-[14px] text-[#d9cbb4]">
            <li>· Tipp-SMS → Archiv freischalten</li>
            <li>· Akte blättern (Index 6 vs 4) → Clerk vorlegen</li>
            <li>· Leave → Review · Schreiben · Tag beenden</li>
          </ul>
          <button
            type="button"
            onClick={() => {
              g.finishTutorial();
              setOfficePlan(true);
            }}
            className="mt-8 min-h-12 w-full rounded-xl bg-[#e8d5b0] px-5 py-3 text-lg font-bold text-[#1a1612]"
          >
            Redaktion betreten
          </button>
        </div>
      </main>
    );
  }

  if (g.phase === "close") {
    return (
      <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-4 text-center text-[#f3ebe0]">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${sceneFor("office", "open_desk")})` }}
        />
        <div className="absolute inset-0 bg-[#1a1612]/80" />
        <h1 className="relative font-serif text-4xl font-bold">Woche gedruckt</h1>
        <p className="relative mt-3 max-w-md text-[#d9cbb4]">
          Die investigativen Fakten stehen. Stance war deine Entscheidung — Rheinaue und Steen nur über
          Belege.
        </p>
        <a
          href="/home"
          className="relative mt-8 min-h-12 rounded-xl bg-[#e8d5b0] px-6 py-3 font-bold text-[#1a1612]"
        >
          Zurück zum Menü
        </a>
      </main>
    );
  }

  if (g.phase === "writing" || g.phase === "eod_feedback") {
    const brief = g.plan.writingBrief;
    return (
      <main className="relative min-h-dvh overflow-hidden px-4 py-8 text-[#f3ebe0]">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${sceneFor("office", "own_office")})` }}
        />
        <div className="absolute inset-0 bg-[#1a1612]/88" />
        <div className="relative mx-auto max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#c4a574]">
            Tag {g.day} · Schreiben
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold">{brief.titleDe}</h1>
          <p className="mt-3 whitespace-pre-wrap text-[15px] leading-relaxed text-[#d9cbb4]">{brief.promptDe}</p>
          {g.phase === "writing" ? (
            <>
              <textarea
                value={draft}
                onChange={(e) => {
                  const next = e.target.value;
                  setDraft(next);
                  scheduleDraftSave(next, draft2);
                }}
                onBlur={() => flushDraft(false)}
                rows={10}
                className="mt-5 w-full rounded-xl border border-[#e8d5b0]/25 bg-[#1a1612]/90 p-4 text-[15px] text-[#f3ebe0]"
                placeholder="Deutsch tippen…"
              />
              {brief.secondaryBrief ? (
                <>
                  <h2 className="mt-6 font-serif text-xl font-bold">{brief.secondaryBrief.titleDe}</h2>
                  <p className="mt-2 text-[14px] text-[#d9cbb4]">{brief.secondaryBrief.promptDe}</p>
                  <textarea
                    value={draft2}
                    onChange={(e) => {
                      const next = e.target.value;
                      setDraft2(next);
                      scheduleDraftSave(draft, next);
                    }}
                    onBlur={() => flushDraft(false)}
                    rows={12}
                    className="mt-3 w-full rounded-xl border border-[#e8d5b0]/25 bg-[#1a1612]/90 p-4 text-[15px]"
                    placeholder="Investigativ-Draft…"
                  />
                </>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  flushDraft(false);
                  void g.submitWriting(draft, brief.textsorte, draft2 || undefined);
                }}
                className="mt-6 min-h-12 w-full rounded-xl bg-[#e8d5b0] px-5 py-3 font-bold text-[#1a1612]"
              >
                Einreichen
              </button>
            </>
          ) : (
            <>
              <div className="mt-6 rounded-xl border border-[#e8d5b0]/20 bg-[#1a1612]/90 p-5">
                <p className="text-[13px] font-bold uppercase tracking-wide text-[#c4a574]">
                  Veröffentlicht · Tutor
                </p>
                <p className="mt-2 whitespace-pre-wrap text-[15px] leading-relaxed">{g.writingFeedback}</p>
                {g.save.aftermath && g.save.aftermath.length > 0 && g.day === 7 ? (
                  <div className="mt-4 border-t border-white/10 pt-3">
                    <p className="text-[12px] font-bold uppercase tracking-wide text-[#c4a574]">Nachspiel</p>
                    <ul className="mt-2 space-y-2 text-[14px] text-[#e8dcc8]">
                      {g.save.aftermath.map((b) => (
                        <li key={b.id}>· {b.textDe}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
              <button
                type="button"
                onClick={g.completeDay}
                className="mt-8 min-h-12 w-full rounded-xl bg-[#e8d5b0] px-5 py-3 font-bold text-[#1a1612]"
              >
                Tag {g.day} abschließen
              </button>
            </>
          )}
        </div>
      </main>
    );
  }

  if (g.phase === "review") {
    const payload = g.reviewPayload;
    const ready = Boolean(payload?.ready) && !g.reviewLoading;
    return (
      <main className="relative min-h-dvh overflow-hidden px-4 py-10 text-[#f3ebe0]">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${bg})` }}
        />
        <div className="absolute inset-0 bg-[#1a1612]/92" />
        <div className="relative mx-auto max-h-[92dvh] max-w-xl overflow-y-auto rounded-2xl border border-[#e8d5b0]/20 bg-[#1a1612]/85 p-5 shadow-2xl backdrop-blur-md">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#c4a574]">
            Tutor · Nach dem Gespräch
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold">Review</h1>
          {!ready ? (
            <p className="mt-5 animate-pulse text-[15px] text-[#c4a574]">Tutor schreibt…</p>
          ) : null}
          {payload?.storySummary ? (
            <section className="mt-5">
              <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#c4a574]">
                Was das Gespräch war
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-[#e8dcc8]">
                {stripReviewMarkup(payload.storySummary)}
              </p>
            </section>
          ) : null}
          {payload?.storyUnlocks?.length ? (
            <section className="mt-5">
              <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#c4a574]">
                Freigeschaltet
              </h2>
              <ul className="mt-2 space-y-2">
                {payload.storyUnlocks.map((u) => (
                  <li
                    key={u}
                    className="rounded-lg border border-[#e8d5b0]/20 bg-[#2a241c]/90 px-3 py-2 text-[14px]"
                  >
                    {u}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {payload?.analysis ? (
            <section className="mt-5">
              <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#c4a574]">
                C2-Tutor
              </h2>
              <p className="mt-2 whitespace-pre-wrap text-[15px] leading-relaxed text-[#e8dcc8]">
                {stripReviewMarkup(payload.analysis)}
              </p>
            </section>
          ) : (
            <p className="mt-5 text-[15px] text-[#d9cbb4]">Review wird geladen…</p>
          )}
          {payload?.tip ? (
            <p className="mt-3 text-[14px] text-[#c4a574]">Tipp: {stripReviewMarkup(payload.tip)}</p>
          ) : null}
          <button
            type="button"
            disabled={!ready}
            onClick={g.dismissReview}
            className="mt-8 min-h-12 w-full rounded-xl bg-[#e8d5b0] px-5 py-3 font-bold text-[#1a1612] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {ready ? "Weiter erkunden" : "Bitte warten…"}
          </button>
        </div>
      </main>
    );
  }

  const inConvo = g.phase === "conversation";
  const showSceneChrome = g.phase === "explore" || g.phase === "hub";

  return (
    <main className="relative min-h-dvh overflow-hidden text-[#f3ebe0]">
      {/* Full-bleed scene */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-[background-image] duration-500"
        style={{ backgroundImage: `url(${bg})` }}
        aria-hidden
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#1a1612]/95 via-[#1a1612]/35 to-[#1a1612]/45" />

      {/* Top HUD — titles wrap at word boundaries; never ellipsis-truncate */}
      <header className="safe-top relative z-30 flex items-start justify-between gap-2 px-2 py-2 sm:px-4">
        <div className="min-w-0 flex-1 basis-[min(100%,14.5rem)] rounded-xl bg-[#1a1612]/55 px-2.5 py-2 backdrop-blur-md sm:max-w-md sm:basis-auto sm:px-3">
          <p className="text-[10px] font-bold uppercase leading-snug tracking-[0.08em] text-[#c4a574] sm:text-[11px]">
            Tag {g.day}/{g.maxDay}
            <span className="mt-0.5 block whitespace-normal break-words normal-case tracking-normal text-[11px] font-semibold leading-snug text-[#e8dcc8] sm:text-[12px]">
              {g.plan.titleDe}
            </span>
          </p>
          <p
            className="mt-1 whitespace-normal break-words font-serif text-[12px] font-semibold leading-snug text-[#f3ebe0] [overflow-wrap:anywhere] sm:text-[15px] sm:[overflow-wrap:break-word]"
            title={locationName}
          >
            {locationName}
          </p>
        </div>
        <div className="flex max-w-[52%] shrink-0 flex-wrap items-center justify-end gap-1 sm:max-w-none sm:gap-2">
          <GameIconBtn
            src={DEUTSCH_ASSETS.icons.map}
            label="Karte"
            disabled={inConvo}
            onClick={() => {
              if (inConvo) return;
              if (sheet === "map") setSheet("none");
              else {
                setPhoneOpen(false);
                g.openMapSheet();
              }
            }}
          />
          <button
            type="button"
            aria-label="Hilfe"
            title="Hilfe · Karten-Tutorial"
            disabled={inConvo}
            onClick={() => !inConvo && g.maybeOpenMapTutorial(true)}
            className="relative inline-flex min-h-11 min-w-11 flex-col items-center justify-center rounded-xl border border-[#c4a574]/35 bg-[#1a1612]/65 px-1.5 text-[11px] font-bold text-[#e8d5b0] backdrop-blur-md disabled:opacity-40"
          >
            ?
          </button>
          <GameIconBtn
            src={DEUTSCH_ASSETS.icons.book}
            label="Besucherbuch"
            onClick={() => setSheet(sheet === "book" ? "none" : "book")}
          />
          <GameIconBtn
            src={DEUTSCH_ASSETS.icons.tasks}
            label="Aufgaben"
            onClick={() => setSheet(sheet === "tasks" ? "none" : "tasks")}
          />
          <GameIconBtn
            src={DEUTSCH_ASSETS.icons.suspects}
            label="Verdacht"
            onClick={() => setSheet(sheet === "suspects" ? "none" : "suspects")}
          />
          <GameIconBtn
            src={DEUTSCH_ASSETS.icons.evidence}
            label="Belege"
            onClick={() => setSheet(sheet === "evidence" ? "none" : "evidence")}
          />
          {inConvo ? (
            <button
              type="button"
              aria-label="Leave · Review"
              title="Leave beendet das Gespräch → Review"
              disabled={g.reviewLoading}
              onClick={() => void g.leaveTalk()}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[#c4a574]/40 bg-[#1a1612]/65 text-[11px] font-bold text-[#e8dcc8] backdrop-blur-md disabled:opacity-40"
            >
              Leave
            </button>
          ) : (
            <a
              href="/home"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[#c4a574]/40 bg-[#1a1612]/65 text-[11px] font-bold text-[#e8dcc8] backdrop-blur-md"
              aria-label="Menü"
            >
              Menü
            </a>
          )}
        </div>
      </header>

      {/* VN stage content */}
      <div className="relative z-20 mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-5xl flex-col px-3 pb-28 sm:px-6">
        {g.phase === "hub" ? (
          <div className="mt-6 max-w-xl rounded-2xl border border-[#e8d5b0]/25 bg-[#1a1612]/75 p-5 backdrop-blur-md">
            <h1 className="font-serif text-3xl font-bold">Morgenlage</h1>
            <p className="mt-3 text-[15px] leading-relaxed text-[#e8dcc8]">{g.plan.mysteryBrief}</p>
            <p className="mt-2 text-[13px] text-[#c4a574]">Schreiben heute: {g.plan.writingBrief.titleDe}</p>
            {g.catchupText ? (
              <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-950/40 p-3 text-[14px]">
                <p>{g.catchupText}</p>
                <button
                  type="button"
                  className="mt-2 min-h-11 font-semibold underline"
                  onClick={() => g.applyCatchup()}
                >
                  Mit Anke sprechen (Catch-up)
                </button>
              </div>
            ) : null}
            <button
              type="button"
              onClick={() => {
                g.enterExplore();
                setOfficePlan(true);
              }}
              className="mt-6 min-h-12 w-full rounded-xl bg-[#e8d5b0] px-5 py-3 font-bold text-[#1a1612]"
            >
              In die Redaktion
            </button>
          </div>
        ) : null}

        {g.phase === "explore" ? (
          <>
            {/* Room description strip */}
            <div className="mt-2 max-w-xl rounded-xl border border-white/10 bg-[#1a1612]/55 px-3 py-2 backdrop-blur-sm">
              <p className="text-[14px] leading-relaxed text-[#e8dcc8]">{locationBlurb}</p>
              {peopleHere.length > 0 ? (
                <p className="mt-1 text-[12px] text-[#c4a574]">
                  Hier:{" "}
                  {peopleHere.map((id) => personUiLabel(id, g.save.notebooks)).join(" · ")}
                </p>
              ) : g.placeId === "office" && officePlan ? (
                <p className="mt-1 text-[12px] text-[#c4a574]">Räume freischalten sich mit Vertrauen.</p>
              ) : null}
            </div>

            {/* Illustrated office mini-map as hub */}
            {g.placeId === "office" && officePlan ? (
              <div className="relative mt-4 w-full max-w-3xl overflow-hidden rounded-2xl border border-[#e8d5b0]/30 shadow-[0_0_40px_rgba(0,0,0,0.45)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={DEUTSCH_ASSETS.officeMiniMap}
                  alt="Büroplan Die Querschrift"
                  className="block h-auto w-full"
                />
                {OFFICE_ROOMS.map((r) => {
                  const locked = !g.save.unlockedOfficeRooms.includes(r.id);
                  const pin = OFFICE_MAP_PINS[r.id];
                  return (
                    <button
                      key={r.id}
                      type="button"
                      disabled={locked}
                      onClick={() => {
                        g.travelOffice(r.id);
                        setOfficePlan(false);
                      }}
                      style={{ left: pin.left, top: pin.top }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 min-h-11 min-w-11 rounded-full border-2 px-2 text-[11px] font-bold shadow-lg ${
                        locked
                          ? "border-white/20 bg-black/60 text-white/40 grayscale"
                          : "border-[#e8d5b0] bg-[#c45c3a] text-white hover:scale-105"
                      }`}
                      title={locked ? "Gesperrt" : r.nameDe}
                    >
                      {locked ? "???" : shortRoom(r.id)}
                    </button>
                  );
                })}
              </div>
            ) : null}

            {/* Character sprites on scene */}
            {!officePlan || g.placeId !== "office" ? (
              <div className="mt-6 flex flex-wrap items-end justify-center gap-3 sm:gap-5">
                {peopleHere.map((id, idx) => {
                  const p = personById(id);
                  if (!p) return null;
                  const known = id === "kalle" || g.save.notebooks[id]?.unlocked;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        if (id === "kalle") return;
                        g.startTalk(id);
                      }}
                      className="group flex w-[5.5rem] flex-col items-center sm:w-28"
                      style={{ transform: `translateY(${(idx % 3) * 4}px)` }}
                    >
                      <div className="relative h-28 w-24 overflow-hidden rounded-t-full border-2 border-[#e8d5b0]/70 bg-[#1a1612]/40 shadow-xl transition group-hover:border-[#e8d5b0] sm:h-36 sm:w-28">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={portraitFor(id)}
                          alt={known ? p.nameDe : "???"}
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                      <span className="mt-1 max-w-full truncate rounded-md bg-[#1a1612]/75 px-2 py-0.5 text-center text-[12px] font-semibold backdrop-blur-sm">
                        {known ? p.nameDe : "???"}
                      </span>
                      {id === "kalle" ? (
                        <span className="text-[10px] text-[#c4a574]">unten tippen</span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ) : null}

            {/* Archive / library / desk props */}
            {g.placeId === "archive" ? (
              <ArchivePanel
                flags={g.save.flags}
                onFlip={() => g.doFindEvidence("index_6")}
                onNoticeTitles={g.doNoticeTitles}
                day={g.day}
              />
            ) : null}

            {g.placeId === "library" ? (
              <div className="mt-4 max-w-xl rounded-2xl border border-white/15 bg-[#1a1612]/70 p-4 backdrop-blur-md">
                <h2 className="font-serif text-xl font-bold">Lokalteil / Anzeigen</h2>
                <p className="mt-2 text-[14px] text-[#d9cbb4]">
                  Gebundene Zeitungen. Du blätterst — niemand sagt dir die Pointe.
                </p>
                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    className="min-h-12 flex-1 rounded-xl bg-[#e8d5b0]/90 px-4 py-2 font-semibold text-[#1a1612]"
                    onClick={() => g.doFindEvidence("library_berger_rheinaue")}
                  >
                    Firmenclip suchen
                  </button>
                  <button
                    type="button"
                    className="min-h-12 flex-1 rounded-xl bg-[#e8d5b0]/90 px-4 py-2 font-semibold text-[#1a1612]"
                    onClick={() => g.doFindEvidence("library_sister_notice")}
                  >
                    Gesellschaftsanzeigen
                  </button>
                </div>
              </div>
            ) : null}

            {g.placeId === "office" && !officePlan && g.officeRoomId === "open_desk" ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {g.day >= 2 ? (
                  <ActionChip onClick={() => g.doFindEvidence("hafenlicht_rueckzug")}>
                    Schreibtischchaos durchsuchen
                  </ActionChip>
                ) : null}
                {g.day >= 3 ? (
                  <ActionChip onClick={() => g.doFindEvidence("rundbrief_wohn")}>Ankes alte Mappe</ActionChip>
                ) : null}
                {g.day >= 4 ? (
                  <ActionChip onClick={g.unlockAnkeElster}>Anke nach Elster-Kontakt fragen</ActionChip>
                ) : null}
              </div>
            ) : null}

            {g.placeId === "amt_phone" ? (
              <div className="mt-3 flex flex-wrap gap-2">
                <ActionChip onClick={() => g.doFindEvidence("tenant_memo_notes")}>Mieter-Notizen sichern</ActionChip>
                <ActionChip onClick={() => g.doFindEvidence("soil_retest")}>Retest-Ergebnis abholen</ActionChip>
                <ActionChip onClick={() => g.doFindEvidence("elster_shortlist")}>Elster-Shortlist anfordern</ActionChip>
              </div>
            ) : null}

            {g.placeId === "office" &&
            !officePlan &&
            (g.officeRoomId === "dog_bed" || g.officeRoomId === "courtyard") ? (
              <div className="mt-4 max-w-xl rounded-2xl border border-white/15 bg-[#1a1612]/70 p-4 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={portraitFor("kalle")}
                    alt="Kalle"
                    className="h-16 w-14 rounded-lg object-cover object-top"
                  />
                  <p className="font-serif text-lg font-bold">Kalle</p>
                </div>
                <div className="mt-2 flex gap-2">
                  <input
                    value={dogInput}
                    onChange={(e) => setDogInput(e.target.value)}
                    className="min-h-12 flex-1 rounded-xl border border-white/20 bg-black/40 px-3 text-[15px]"
                    placeholder='z. B. „Kalle, Komm.“'
                  />
                  <button
                    type="button"
                    className="min-h-12 rounded-xl bg-[#e8d5b0] px-4 font-bold text-[#1a1612]"
                    onClick={() => {
                      g.petKalle(dogInput);
                      setDogInput("");
                    }}
                  >
                    Sagen
                  </button>
                </div>
                {g.dogLine ? <p className="mt-2 text-[14px] text-[#d9cbb4]">{g.dogLine}</p> : null}
              </div>
            ) : null}

            {g.lastPresentNote ? (
              <p className="mt-4 max-w-xl rounded-xl border border-[#e8d5b0]/25 bg-[#1a1612]/75 px-3 py-2 text-[14px]">
                {g.lastPresentNote}
              </p>
            ) : null}

            <div className="mt-auto flex flex-col gap-2 pt-8 sm:flex-row sm:items-center">
              {g.placeId === "office" && !officePlan ? (
                <button
                  type="button"
                  onClick={() => {
                    setOfficePlan(true);
                    g.setExploreMap(true);
                  }}
                  className="min-h-12 rounded-xl border border-[#e8d5b0]/40 bg-[#1a1612]/70 px-4 py-3 font-semibold backdrop-blur-md"
                >
                  Zum Büroplan
                </button>
              ) : null}
              <button
                type="button"
                onClick={g.goWriting}
                className="min-h-12 flex-1 rounded-xl bg-[#e8d5b0] px-4 py-3 font-bold text-[#1a1612] sm:max-w-xs"
              >
                Zum Schreiben
              </button>
            </div>
          </>
        ) : null}

        {/* Conversation — large portrait + VN dialogue box */}
        {inConvo && g.personId ? (
          <div className="mt-2 flex flex-1 flex-col">
            <div className="flex flex-1 flex-col items-center justify-end sm:flex-row sm:items-end sm:justify-center sm:gap-6">
              <div className="relative mb-2 h-48 w-36 shrink-0 overflow-hidden rounded-t-3xl border-2 border-[#e8d5b0]/60 shadow-2xl sm:mb-0 sm:h-[min(58dvh,420px)] sm:w-56">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={portraitFor(g.personId)}
                  alt={personById(g.personId)?.nameDe ?? ""}
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="w-full max-w-xl rounded-2xl border border-[#e8d5b0]/35 bg-[#1a1612]/88 shadow-2xl backdrop-blur-md">
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                  <div>
                    <p className="font-serif text-lg font-bold">{personById(g.personId)?.nameDe}</p>
                    <p className="text-[12px] text-[#c4a574]">{personById(g.personId)?.roleDe}</p>
                  </div>
                  <button
                    type="button"
                    disabled={g.reviewLoading}
                    onClick={() => void g.leaveTalk()}
                    className="min-h-11 rounded-xl border border-[#e8d5b0]/50 px-4 text-[14px] font-semibold disabled:opacity-40"
                  >
                    Leave
                  </button>
                </div>
                <div className="max-h-[36dvh] space-y-3 overflow-y-auto px-4 py-4 sm:max-h-[42dvh]">
                  {g.history.length === 0 ? (
                    <p className="text-[14px] text-[#d9cbb4]/80">Du beginnst das Gespräch auf Deutsch…</p>
                  ) : null}
                  {g.history.map((t, i) => (
                    <div
                      key={`${i}-${t.who}`}
                      className={`max-w-[92%] rounded-2xl px-3 py-2 text-[15px] leading-relaxed ${
                        t.who === "you"
                          ? "ml-auto bg-[#e8d5b0] text-[#1a1612]"
                          : "bg-white/10 text-[#f3ebe0]"
                      }`}
                    >
                      {t.text}
                    </div>
                  ))}
                </div>
                <form
                  className="flex gap-2 border-t border-white/10 p-3"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void g.sendTalk(talkInput);
                    setTalkInput("");
                  }}
                >
                  <input
                    value={talkInput}
                    onChange={(e) => setTalkInput(e.target.value)}
                    className="min-h-12 flex-1 rounded-xl border border-white/20 bg-black/40 px-3 text-[15px]"
                    placeholder="Deutsch tippen…"
                  />
                  <button
                    type="submit"
                    className="min-h-12 rounded-xl bg-[#e8d5b0] px-4 font-bold text-[#1a1612]"
                  >
                    Senden
                  </button>
                </form>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* Phone FAB — bottom right, scene still visible around/behind full-screen phone */}
      {showSceneChrome || inConvo ? (
        <button
          type="button"
          aria-label="Telefon"
          onClick={() => setPhoneOpen((v) => !v)}
          className="fixed bottom-4 right-3 z-40 flex min-h-14 min-w-14 items-center justify-center rounded-2xl border-2 border-[#c4a574] bg-[#1a1612]/90 shadow-[0_8px_30px_rgba(0,0,0,0.55)] backdrop-blur-md sm:bottom-6 sm:right-6 sm:min-h-16 sm:min-w-16"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={DEUTSCH_ASSETS.icons.phone} alt="" className="h-10 w-10 sm:h-12 sm:w-12" />
          {g.unreadSms > 0 ? (
            <span className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-[#c45c3a] px-1.5 text-[12px] font-bold text-white">
              {g.unreadSms > 3 ? "3+" : g.unreadSms}
            </span>
          ) : null}
        </button>
      ) : null}

      {/* Full-screen phone UI */}
      {phoneOpen ? (
        <PhoneUI
          threads={g.save.smsThreads}
          activeThread={activeThread}
          setActiveThread={setActiveThread}
          smsDraft={smsDraft}
          setSmsDraft={setSmsDraft}
          smsBusy={smsBusy}
          onRead={(id) => g.readSms(id)}
          onSend={async (threadId, text) => {
            setSmsBusy(true);
            try {
              await g.sendSms(threadId, text);
              setSmsDraft("");
            } finally {
              setSmsBusy(false);
            }
          }}
          onClose={() => setPhoneOpen(false)}
        />
      ) : null}

      {/* Sheets: map / book / tasks / suspects / evidence */}
      {sheet === "map" ? (
        <FullSheet title="Stadtkarte Leipzig" onClose={() => setSheet("none")}>
          <CityMapPanel
            unlocked={g.save.unlockedPlaces}
            current={g.placeId}
            disabled={inConvo}
            highlightStairs={!g.save.mapNavTutorialDone}
            onTravel={(id) => {
              g.travelCity(id);
              setOfficePlan(id === "office");
              setSheet("none");
            }}
          />
        </FullSheet>
      ) : null}

      {g.mapTutorialOpen ? (
        <MapNavTutorial
          replay={g.mapTutorialReplay}
          onClose={g.dismissMapTutorial}
          onOpenMap={() => {
            setPhoneOpen(false);
            g.dismissMapTutorial();
            g.openMapSheet();
          }}
        />
      ) : null}

      {sheet === "book" ? (
        <FullSheet title="Besucherbuch" onClose={() => setSheet("none")}>
          <VisitorBook notebooks={g.save.notebooks} />
        </FullSheet>
      ) : null}

      {sheet === "tasks" ? (
        <FullSheet title="Aufgaben" onClose={() => setSheet("none")}>
          <TaskTracker
            day={g.day}
            flags={g.save.flags}
            writingTitle={g.plan.writingBrief.titleDe}
            suspects={g.save.suspects}
            taskFocus={taskFocus}
            setTaskFocus={setTaskFocus}
            requiredFlags={g.plan.requiredFlags}
          />
        </FullSheet>
      ) : null}

      {sheet === "suspects" ? (
        <FullSheet title="Verdachtstafel" onClose={() => setSheet("none")}>
          <div className="space-y-2">
            {g.save.suspects.map((s) => (
              <div
                key={s.id}
                className={`rounded-xl border border-white/15 bg-black/30 px-3 py-2 ${
                  s.status === "eliminated" ? "opacity-60 line-through" : ""
                } ${s.status === "confirmed" ? "border-[#e8d5b0]" : ""}`}
              >
                <p className="font-semibold">
                  {s.status === "locked" ? "???" : s.displayName}
                  {s.status === "confirmed" ? " · bestätigt" : ""}
                  {s.status === "eliminated" ? " · gestrichen" : ""}
                </p>
                {s.status !== "locked" ? (
                  <p className="text-[13px] text-[#d9cbb4]">{s.evidenceNoteDe || s.blurbDe}</p>
                ) : null}
              </div>
            ))}
          </div>
        </FullSheet>
      ) : null}

      {sheet === "evidence" ? (
        <FullSheet title="Belege / Vorlegen" onClose={() => setSheet("none")}>
          <div className="space-y-4">
            <div>
              <h3 className="font-bold text-[#e8d5b0]">Tray</h3>
              <ul className="mt-2 space-y-1 text-[14px]">
                {g.evidence.length === 0 ? (
                  <li>Noch leer — Akte blättern, Schreibtisch, Bibliothek…</li>
                ) : null}
                {g.evidence.map((id) => (
                  <li key={id}>
                    <button
                      type="button"
                      className={`text-left underline-offset-2 ${
                        selectedEvidence.includes(id) ? "text-[#e8d5b0] underline" : ""
                      }`}
                      onClick={() =>
                        setSelectedEvidence((prev) =>
                          prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
                        )
                      }
                    >
                      {evidenceById(id)?.titleDe ?? id}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-[#e8d5b0]">Vorlegen</h3>
              <select
                className="mt-2 min-h-11 w-full rounded-lg border border-white/20 bg-black/40 px-2"
                value={presentRecipe}
                onChange={(e) => setPresentRecipe(e.target.value as PresentRecipeId)}
              >
                {PRESENT_RECIPES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.labelDe}
                  </option>
                ))}
              </select>
              <select
                className="mt-2 min-h-11 w-full rounded-lg border border-white/20 bg-black/40 px-2"
                value={presentTarget}
                onChange={(e) => setPresentTarget(e.target.value as PersonId)}
              >
                {PEOPLE.filter((p) => p.id !== "kalle").map((p) => (
                  <option key={p.id} value={p.id}>
                    {personUiLabel(p.id, g.save.notebooks)}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="mt-3 min-h-12 w-full rounded-xl bg-[#e8d5b0] font-bold text-[#1a1612]"
                onClick={() => {
                  const recipe = PRESENT_RECIPES.find((r) => r.id === presentRecipe);
                  const ids = selectedEvidence.length ? selectedEvidence : (recipe?.requiredEvidence ?? []);
                  g.doPresent(presentRecipe, ids, presentTarget);
                  setSheet("none");
                }}
              >
                Vorlegen
              </button>
            </div>
          </div>
        </FullSheet>
      ) : null}
    </main>
  );
}

const SCENE_IMAGE_FALLBACK = "/deutsch/scenes/open_desk.jpg";

function humanFlag(flag: string): string {
  return flag
    .replace(/^wrote_/, "Schreiben Tag ")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function shortRoom(id: OfficeRoomId): string {
  switch (id) {
    case "open_desk":
      return "Tisch";
    case "konferenz":
      return "Konf";
    case "layout_bay":
      return "Layout";
    case "kitchenette":
      return "Tee";
    case "dog_bed":
      return "Hund";
    case "supply_closet":
      return "Mat";
    case "own_office":
      return "Büro";
    case "courtyard":
      return "Hof";
    default:
      return "?";
  }
}

function GameIconBtn({
  src,
  label,
  onClick,
  disabled,
}: {
  src: string;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="relative inline-flex min-h-11 min-w-11 flex-col items-center justify-center rounded-xl border border-[#c4a574]/35 bg-[#1a1612]/65 p-1 backdrop-blur-md disabled:opacity-40"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="h-8 w-8" />
      <span className="hidden text-[9px] font-semibold uppercase tracking-wide text-[#c4a574] sm:block">
        {label}
      </span>
    </button>
  );
}

function ActionChip({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-11 rounded-lg border border-[#e8d5b0]/35 bg-[#1a1612]/70 px-3 text-[13px] backdrop-blur-sm"
    >
      {children}
    </button>
  );
}

function FullSheet({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 sm:items-center">
      <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-t-2xl border border-[#e8d5b0]/25 bg-[#1a1612] p-4 text-[#f3ebe0] sm:rounded-2xl">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-serif text-xl font-bold">{title}</h2>
          <button
            type="button"
            aria-label="Schließen"
            onClick={onClose}
            className="min-h-11 min-w-11 rounded-xl border border-white/20 text-[18px]"
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function CityMapPanel({
  unlocked,
  current,
  disabled,
  onTravel,
  highlightStairs,
}: {
  unlocked: string[];
  current: string;
  disabled: boolean;
  onTravel: (id: (typeof CITY_PLACES)[number]["id"]) => void;
  highlightStairs?: boolean;
}) {
  const [floor, setFloor] = useState<"eg" | "ug">("eg");
  const archiveUnlocked = unlocked.includes("archive");

  return (
    <div className="overflow-hidden rounded-xl border border-[#e8d5b0]/30">
      <div className="flex items-center gap-2 border-b border-[#e8d5b0]/15 bg-[#1a1612] px-3 py-2">
        <button
          type="button"
          onClick={() => setFloor("eg")}
          className={`min-h-11 flex-1 rounded-lg border px-2 text-[13px] font-bold ${
            floor === "eg"
              ? "border-[#e8d5b0] bg-[#e8d5b0] text-[#1a1612]"
              : "border-white/20 bg-black/30 text-[#e8dcc8]"
          }`}
        >
          EG · Stadt
        </button>
        <button
          type="button"
          onClick={() => setFloor("ug")}
          className={`min-h-11 flex-1 rounded-lg border px-2 text-[13px] font-bold ${
            floor === "ug"
              ? "border-[#e8d5b0] bg-[#e8d5b0] text-[#1a1612]"
              : "border-white/20 bg-black/30 text-[#e8dcc8]"
          }`}
        >
          UG · Archiv
        </button>
      </div>

      {floor === "eg" ? (
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={DEUTSCH_ASSETS.cityMap} alt="Leipzig Plagwitz Karte EG" className="block h-auto w-full" />
          {CITY_PLACES.filter((p) => p.id !== "archive").map((p) => {
            const locked = p.id !== "office" && !unlocked.includes(p.id);
            const pin = CITY_MAP_PINS[p.id];
            const active = current === p.id;
            return (
              <button
                key={p.id}
                type="button"
                disabled={locked || disabled}
                onClick={() => onTravel(p.id)}
                style={{ left: pin.left, top: pin.top }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 min-h-11 rounded-full border-2 px-2.5 text-[11px] font-bold shadow-lg ${
                  locked
                    ? "min-w-11 border-white/15 bg-black/70 text-white/35 grayscale"
                    : active
                      ? "border-[#e8d5b0] bg-[#e8d5b0] text-[#1a1612]"
                      : "border-[#e8d5b0] bg-[#c45c3a] text-white hover:scale-105"
                }`}
                title={locked ? "???" : p.nameDe}
              >
                {locked ? "?" : cityPinLabel(p.id)}
              </button>
            );
          })}
          {/* Stairs node → UG */}
          <button
            type="button"
            disabled={disabled}
            onClick={() => setFloor("ug")}
            style={{ left: CITY_MAP_STAIRS.left, top: CITY_MAP_STAIRS.top }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 min-h-11 rounded-full border-2 px-2.5 text-[11px] font-bold shadow-lg ${
              highlightStairs || archiveUnlocked
                ? "animate-pulse border-[#e8d5b0] bg-[#2a241c] text-[#e8d5b0]"
                : "border-white/30 bg-black/70 text-[#d9cbb4]"
            }`}
            title="Treppe → Untergeschoss / Archiv"
          >
            ⇩ Treppe
          </button>
          {/* EG archive entrance marker (not travel — stairs required) */}
          {archiveUnlocked ? (
            <span
              style={{ left: CITY_MAP_PINS.archive.left, top: CITY_MAP_PINS.archive.top }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-md border border-dashed border-[#c4a574]/60 bg-black/55 px-2 py-1 text-[10px] font-semibold text-[#c4a574]"
            >
              Eingang
            </span>
          ) : (
            <span
              style={{ left: CITY_MAP_PINS.archive.left, top: CITY_MAP_PINS.archive.top }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 min-h-11 min-w-11 rounded-full border border-white/15 bg-black/70 text-center text-[11px] leading-[2.75rem] text-white/35"
            >
              ?
            </span>
          )}
        </div>
      ) : (
        <div className="relative min-h-[220px] bg-[radial-gradient(ellipse_at_center,#3a3228_0%,#1a1612_70%)] px-4 py-10">
          <p className="text-center text-[12px] font-bold uppercase tracking-[0.16em] text-[#c4a574]">
            Bürgerarchiv · Untergeschoss
          </p>
          <p className="mt-2 text-center text-[13px] text-[#d9cbb4]">
            Lesesaal — Index, Akte, Amtsdeutsch. Zurück: EG oder Treppe hoch.
          </p>
          <button
            type="button"
            disabled={!archiveUnlocked || disabled}
            onClick={() => onTravel("archive")}
            style={{ left: ARCHIVE_UG_PIN.left, top: ARCHIVE_UG_PIN.top }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 min-h-12 rounded-full border-2 px-3 text-[12px] font-bold shadow-lg ${
              !archiveUnlocked
                ? "border-white/15 bg-black/70 text-white/35"
                : current === "archive"
                  ? "border-[#e8d5b0] bg-[#e8d5b0] text-[#1a1612]"
                  : "border-[#e8d5b0] bg-[#c45c3a] text-white hover:scale-105"
            }`}
            title={archiveUnlocked ? "Lesesaal betreten" : "Noch gesperrt"}
          >
            {archiveUnlocked ? "Archiv · Lesesaal" : "???"}
          </button>
          <button
            type="button"
            onClick={() => setFloor("eg")}
            className="absolute bottom-3 left-1/2 min-h-11 -translate-x-1/2 rounded-full border border-[#e8d5b0]/40 bg-[#1a1612]/90 px-4 text-[12px] font-bold text-[#e8d5b0]"
          >
            ⇧ Treppe · EG
          </button>
        </div>
      )}

      <ul className="space-y-1 bg-[#1a1612]/95 px-3 py-2 text-[12px] text-[#d9cbb4]">
        <li className="text-[#c4a574]">
          Route Archiv: EG → Treppe → UG Lesesaal. Gespräche sperren die Karte.
        </li>
        {CITY_PLACES.filter((p) => p.id === "office" || unlocked.includes(p.id)).map((p) => (
          <li key={p.id}>
            <span className="font-semibold text-[#e8d5b0]">{cityPinLabel(p.id)}</span> — {p.nameDe}
            {p.id === "archive" ? " (UG)" : ""}
          </li>
        ))}
      </ul>
    </div>
  );
}

function MapNavTutorial({
  replay,
  onClose,
  onOpenMap,
}: {
  replay: boolean;
  onClose: () => void;
  onOpenMap: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/60 sm:items-center">
      <div className="w-full max-w-md rounded-t-2xl border border-[#e8d5b0]/30 bg-[#1a1612] p-5 text-[#f3ebe0] shadow-2xl sm:rounded-2xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#c4a574]">
          {replay ? "Hilfe · Karte" : "Kurz-Tutorial"}
        </p>
        <h2 className="mt-2 font-serif text-2xl font-bold">Wohin jetzt?</h2>
        <ol className="mt-4 space-y-3 text-[15px] leading-relaxed text-[#e8dcc8]">
          <li>
            <span className="font-semibold text-[#e8d5b0]">1.</span> HUD-Icon{" "}
            <span className="font-semibold">Karte</span> tippen.
          </li>
          <li>
            <span className="font-semibold text-[#e8d5b0]">2.</span> Ziel finden — Archiv liegt im{" "}
            <span className="font-semibold">UG</span>.
          </li>
          <li>
            <span className="font-semibold text-[#e8d5b0]">3.</span> Auf EG die{" "}
            <span className="font-semibold">Treppe</span> tippen, dann Lesesaal.
          </li>
        </ol>
        <p className="mt-3 text-[13px] text-[#c4a574]">Jederzeit erneut: Hilfe «?» in der Leiste.</p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={onOpenMap}
            className="min-h-12 flex-1 rounded-xl bg-[#e8d5b0] px-4 font-bold text-[#1a1612]"
          >
            Karte öffnen
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-12 flex-1 rounded-xl border border-[#e8d5b0]/35 px-4 font-semibold text-[#e8dcc8]"
          >
            Verstanden
          </button>
        </div>
      </div>
    </div>
  );
}

function cityPinLabel(id: (typeof CITY_PLACES)[number]["id"]): string {
  switch (id) {
    case "office":
      return "Büro";
    case "archive":
      return "Archiv";
    case "cafe":
      return "Café";
    case "amt_phone":
      return "Amt";
    case "library":
      return "Biblio";
    case "interview_booth":
      return "Interview";
    default:
      return "?";
  }
}

function VisitorBook({ notebooks }: { notebooks: ReturnType<typeof useDeutsch>["save"]["notebooks"] }) {
  return (
    <div className="rounded-xl border border-[#6b3f2a] bg-gradient-to-br from-[#3d2a1c] to-[#1a1612] p-3 shadow-inner">
      <p className="mb-3 text-center font-serif text-sm italic text-[#c4a574]">
        Besucherbuch der Redaktion — ??? bis vorgestellt
      </p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {PEOPLE.filter((p) => p.id !== "kalle").map((p) => {
          const nb = notebooks[p.id];
          const known = nb?.unlocked;
          return (
            <div
              key={p.id}
              className="overflow-hidden rounded-lg border border-[#e8d5b0]/20 bg-black/30"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={known ? portraitFor(p.id) : DEUTSCH_ASSETS.silhouette}
                alt={known ? p.nameDe : "???"}
                className={`h-32 w-full object-cover object-[center_18%] ${known ? "" : "opacity-80"}`}
              />
              <div className="px-2 py-2">
                <p className="font-semibold text-[13px]">{known ? p.nameDe : "???"}</p>
                <p className="text-[11px] text-[#c4a574]">
                  {known ? p.roleDe : "Noch nicht vorgestellt"}
                  {known && nb ? ` · Meinung ${nb.opinion.score}` : ""}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TaskTracker({
  day,
  flags,
  writingTitle,
  suspects,
  taskFocus,
  setTaskFocus,
  requiredFlags,
}: {
  day: number;
  flags: string[];
  writingTitle: string;
  suspects: ReturnType<typeof useDeutsch>["save"]["suspects"];
  taskFocus: string | null;
  setTaskFocus: (id: string | null) => void;
  requiredFlags: string[];
}) {
  const tasks = FLAG_TASKS.filter((t) => (t.dayMin ?? 1) <= day);
  const focus = tasks.find((t) => t.flag === taskFocus);

  return (
    <div className="space-y-4 text-[14px]">
      <section>
        <h3 className="font-bold text-[#e8d5b0]">Untersuchung</h3>
        <ul className="mt-2 space-y-1">
          {tasks.map((t) => {
            const checked =
              flags.includes(t.flag) ||
              (t.flag === "archive_flipped" && flags.includes("found_index_6"));
            return (
              <li key={t.flag}>
                <button
                  type="button"
                  className="w-full rounded-lg px-2 py-2 text-left hover:bg-white/5"
                  onClick={() => setTaskFocus(taskFocus === t.flag ? null : t.flag)}
                >
                  {checked ? "✓" : "○"} {t.titleDe}
                </button>
              </li>
            );
          })}
          {requiredFlags
            .filter((f) => !f.startsWith("wrote_") && !tasks.some((t) => t.flag === f))
            .map((f) => (
              <li key={f}>
                <button
                  type="button"
                  className="w-full rounded-lg px-2 py-2 text-left hover:bg-white/5"
                  onClick={() => setTaskFocus(taskFocus === f ? null : f)}
                >
                  {flags.includes(f) ? "✓" : "○"} {FLAG_LABELS[f] ?? humanFlag(f)}
                </button>
              </li>
            ))}
        </ul>
        {focus ? (
          <div className="mt-3 rounded-xl border border-[#e8d5b0]/30 bg-black/40 p-3">
            <p className="text-[12px] font-bold uppercase tracking-wide text-[#c4a574]">Nächster Schritt</p>
            <p className="mt-1 text-[14px] text-[#e8dcc8]">{focus.nextDe}</p>
          </div>
        ) : taskFocus && !focus ? (
          <div className="mt-3 rounded-xl border border-[#e8d5b0]/30 bg-black/40 p-3">
            <p className="text-[12px] font-bold uppercase tracking-wide text-[#c4a574]">Nächster Schritt</p>
            <p className="mt-1 text-[14px] text-[#e8dcc8]">
              {FLAG_LABELS[taskFocus] ?? humanFlag(taskFocus)} — Orte, Personen und Belege prüfen.
            </p>
          </div>
        ) : null}
      </section>
      <section>
        <h3 className="font-bold text-[#e8d5b0]">Verdachtstafel</h3>
        <ul className="mt-2 space-y-1">
          {suspects.map((s) => (
            <li key={s.id} className={s.status === "eliminated" ? "line-through opacity-60" : ""}>
              {s.status === "locked" ? "???" : s.displayName}
              {s.status === "confirmed" ? " · bestätigt" : ""}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h3 className="font-bold text-[#e8d5b0]">Schreiben</h3>
        <p>{writingTitle}</p>
      </section>
    </div>
  );
}

function PhoneUI({
  threads,
  activeThread,
  setActiveThread,
  smsDraft,
  setSmsDraft,
  smsBusy,
  onRead,
  onSend,
  onClose,
}: {
  threads: ReturnType<typeof useDeutsch>["save"]["smsThreads"];
  activeThread: string | null;
  setActiveThread: (id: string | null) => void;
  smsDraft: string;
  setSmsDraft: (v: string) => void;
  smsBusy: boolean;
  onRead: (id: string) => void;
  onSend: (threadId: string, text: string) => Promise<void>;
  onClose: () => void;
}) {
  const thread = threads.find((t) => t.id === activeThread);

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4">
      {/* Scene peeks at edges on phone widths via translucent overlay + inset frame */}
      <div className="relative flex h-[min(100dvh,820px)] w-full max-w-[420px] flex-col overflow-hidden rounded-none border-x-0 border-[#2a2118] bg-[#0e0e12] shadow-2xl sm:h-[min(90dvh,780px)] sm:rounded-[2rem] sm:border-[10px]">
        <div className="flex items-center justify-between bg-[#1a1612] px-4 py-3">
          <button
            type="button"
            className="min-h-11 px-2 text-[14px] text-[#c4a574]"
            onClick={() => (thread ? setActiveThread(null) : onClose())}
          >
            {thread ? "←" : "Schließen"}
          </button>
          <p className="font-semibold">{thread ? thread.titleDe : "Telefon"}</p>
          <button type="button" className="min-h-11 px-2 text-[14px]" onClick={onClose} aria-label="Telefon zu">
            ✕
          </button>
        </div>
        {!thread ? (
          <div className="flex-1 overflow-y-auto">
            {threads.length === 0 ? (
              <p className="p-4 text-[14px] text-[#d9cbb4]">Keine Nachrichten.</p>
            ) : null}
            {threads.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  onRead(t.id);
                  setActiveThread(t.id);
                }}
                className="flex w-full items-center gap-3 border-b border-white/10 px-4 py-3 text-left hover:bg-white/5"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#3d3428] text-[14px] font-bold text-[#e8d5b0]">
                  {t.titleDe.slice(0, 1)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">
                    {t.titleDe}
                    {t.unread ? <span className="ml-2 text-[#c45c3a]">●</span> : null}
                  </p>
                  <p className="truncate text-[13px] text-[#d9cbb4]">
                    {t.messages[t.messages.length - 1]?.textDe ?? ""}
                  </p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-2 overflow-y-auto bg-[#12141a] px-3 py-4">
              {thread.messages.map((m) => (
                <div
                  key={m.id}
                  className={`max-w-[85%] rounded-2xl px-3 py-2 text-[14px] leading-relaxed text-[#f3ebe0] ${
                    m.outbound
                      ? "ml-auto rounded-br-sm bg-[#3d5a40]"
                      : "rounded-bl-sm bg-[#2a3344]"
                  }`}
                >
                  <p className="mb-1 text-[11px] font-bold text-[#c4a574]">{m.from}</p>
                  {m.textDe}
                </div>
              ))}
              {smsBusy ? (
                <p className="text-center text-[12px] text-[#c4a574]">Antwort kommt…</p>
              ) : null}
            </div>
            <form
              className="flex gap-2 border-t border-white/10 bg-[#1a1612] p-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (!smsDraft.trim() || smsBusy || !thread) return;
                void onSend(thread.id, smsDraft);
              }}
            >
              <input
                value={smsDraft}
                onChange={(e) => setSmsDraft(e.target.value)}
                disabled={smsBusy}
                className="min-h-11 flex-1 rounded-full border border-white/15 bg-black/40 px-4 text-[14px]"
                placeholder="Antwort tippen…"
              />
              <button
                type="submit"
                disabled={smsBusy || !smsDraft.trim()}
                className="min-h-11 rounded-full bg-[#e8d5b0] px-4 text-[13px] font-bold text-[#1a1612] disabled:opacity-50"
              >
                Senden
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

function stripReviewMarkup(text: string): string {
  return text
    .replace(/<\/?[a-zA-Z][^>]*>/g, " ")
    // Models sometimes dump storyUnlocks as a JSON array into analysis.
    .replace(/\[[\s\S]*?(?:"Name notiert|"Ort |"Person |"Verdachtstafel|"Spur:)[\s\S]*?\]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function ArchivePanel({
  flags,
  onFlip,
  onNoticeTitles,
  day,
}: {
  flags: string[];
  onFlip: () => void;
  onNoticeTitles: () => void;
  day: number;
}) {
  const flipped = flags.includes("archive_flipped") || flags.includes("found_index_6");
  return (
    <div className="mt-4 max-w-xl rounded-2xl border border-white/15 bg-[#1a1612]/75 p-4 backdrop-blur-md">
      <h2 className="font-serif text-xl font-bold">Hafenhalle-Akte</h2>
      {!flipped ? (
        <>
          <p className="mt-2 text-[14px] text-[#d9cbb4]">Blättere die Akte selbst — niemand liest sie dir vor.</p>
          <button
            type="button"
            onClick={onFlip}
            className="mt-3 min-h-12 w-full rounded-xl bg-[#e8d5b0] font-bold text-[#1a1612]"
          >
            Akte blättern
          </button>
        </>
      ) : (
        <>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <p className="text-[12px] font-bold uppercase text-[#c4a574]">Index (6)</p>
              <ol className="mt-1 list-decimal space-y-1 pl-4 text-[13px]">
                {ARCHIVE_INDEX_LINES.map((l) => (
                  <li key={l}>{l.replace(/^\d+\.\s*/, "")}</li>
                ))}
              </ol>
            </div>
            <div>
              <p className="text-[12px] font-bold uppercase text-[#c4a574]">Inhalt (4)</p>
              <ul className="mt-1 space-y-1 text-[13px]">
                {ARCHIVE_FILE_PAGES.map((l) => (
                  <li key={l}>· {l}</li>
                ))}
              </ul>
            </div>
          </div>
          {day >= 3 && !flags.includes("missing_titles_noticed") ? (
            <button
              type="button"
              onClick={onNoticeTitles}
              className="mt-3 min-h-11 w-full rounded-lg border border-white/20 text-[13px]"
            >
              Index-Titel nochmal genau lesen
            </button>
          ) : null}
          {flags.includes("missing_titles_noticed") ? (
            <p className="mt-2 text-[13px] text-[#e8d5b0]">
              Fehlende Titel bemerkt: Bodenbelastung & Mieterschutz — für Leyla relevant.
            </p>
          ) : null}
          <p className="mt-3 text-[13px] text-[#c4a574]">
            Belege liegen im Tray. Vorlegen an die Archiv-Sachbearbeitung (Belege-Icon).
          </p>
        </>
      )}
    </div>
  );
}
