"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  BookOpen,
  Dog,
  Map as MapIcon,
  Phone,
  ClipboardList,
  Users,
  FileSearch,
  LogOut,
  X,
} from "lucide-react";
import { PRESENT_RECIPES, ARCHIVE_INDEX_LINES, ARCHIVE_FILE_PAGES, evidenceById } from "../content/clues";
import { CITY_PLACES, OFFICE_ROOMS } from "../content/places";
import { PEOPLE, personById } from "../content/people";
import { useDeutsch } from "../hooks/useDeutsch";
import type { EvidenceId, PersonId, PresentRecipeId } from "../types";

const SCENE_BG: Record<string, string> = {
  office:
    "radial-gradient(1200px 600px at 20% 0%, rgba(180,140,90,0.35), transparent 55%), linear-gradient(165deg, #2a241c 0%, #4a3c2e 40%, #1a1612 100%)",
  archive:
    "radial-gradient(900px 500px at 70% 10%, rgba(120,140,160,0.3), transparent 50%), linear-gradient(180deg, #1e2430 0%, #3a4558 50%, #12151c 100%)",
  cafe: "linear-gradient(160deg, #3d2a22 0%, #6b4535 45%, #1f1512 100%)",
  library:
    "radial-gradient(800px 400px at 30% 20%, rgba(90,120,90,0.35), transparent), linear-gradient(180deg, #1a2218 0%, #2f3d2c 50%, #0f140e 100%)",
  phone: "linear-gradient(180deg, #1a1a22 0%, #2c2c38 50%, #0e0e14 100%)",
  formal: "linear-gradient(180deg, #222028 0%, #3a3545 50%, #141218 100%)",
};

export function Deutsch() {
  const g = useDeutsch();
  const [talkInput, setTalkInput] = useState("");
  const [dogInput, setDogInput] = useState("");
  const [draft, setDraft] = useState("");
  const [draft2, setDraft2] = useState("");
  const [presentRecipe, setPresentRecipe] = useState<PresentRecipeId>("present_index_mismatch");
  const [presentTarget, setPresentTarget] = useState<PersonId>("clerk");
  const [selectedEvidence, setSelectedEvidence] = useState<EvidenceId[]>([]);

  const place = CITY_PLACES.find((p) => p.id === g.placeId);
  const room = OFFICE_ROOMS.find((r) => r.id === g.officeRoomId);
  const sceneKey =
    g.placeId === "office"
      ? "office"
      : g.placeId === "archive"
        ? "archive"
        : g.placeId === "library"
          ? "library"
          : g.placeId === "cafe"
            ? "cafe"
            : g.placeId === "amt_phone"
              ? "phone"
              : "formal";

  const peopleHere = useMemo(() => {
    if (g.placeId === "office") {
      return (room?.people ?? []).filter((id) => id === "kalle" || g.save.unlockedPeople.includes(id));
    }
    return (place?.people ?? []).filter((id) => g.save.unlockedPeople.includes(id) || id === "clerk" || id === "bibli");
  }, [g.placeId, g.save.unlockedPeople, place?.people, room?.people]);

  if (!g.loaded) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#1a1612] text-[#f3ebe0]">
        <p className="font-serif text-2xl">Die Querschrift lädt…</p>
      </main>
    );
  }

  if (g.phase === "tutorial") {
    return (
      <main className="relative min-h-dvh overflow-hidden text-[#f3ebe0]" style={{ background: SCENE_BG.office }}>
        <div className="relative mx-auto flex min-h-dvh max-w-lg flex-col justify-end px-4 pb-10 pt-16 sm:max-w-xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#c4a574]">Tag 1 · Tutorial</p>
          <h1 className="mt-2 font-serif text-4xl font-bold leading-tight">Die Querschrift</h1>
          <p className="mt-4 text-[16px] leading-relaxed text-[#e8dcc8]/90">
            Du bist Volontär:in in Leipzig-Plagwitz. Büro-Minikarte, Telefon, Archiv, Belege vorlegen, Kalle
            per Tippen begrüßen, Debatte schreiben — und nach jedem Gespräch Review.
          </p>
          <ul className="mt-5 space-y-2 text-[14px] text-[#d9cbb4]">
            <li>· Tipp-SMS lesen → Archiv freischalten</li>
            <li>· Akte blättern (Index 6 vs 4) → dem Clerk vorlegen</li>
            <li>· Leave → Review · Schreiben · Tag beenden</li>
          </ul>
          <button
            type="button"
            onClick={g.finishTutorial}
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
      <main className="flex min-h-dvh flex-col items-center justify-center bg-[#1a1612] px-4 text-center text-[#f3ebe0]">
        <h1 className="font-serif text-4xl font-bold">Woche gedruckt</h1>
        <p className="mt-3 max-w-md text-[#d9cbb4]">
          Die investigativen Fakten stehen. Stance war deine Entscheidung — Rheinaue und Steen nur über
          Belege.
        </p>
        <a href="/home" className="mt-8 min-h-12 rounded-xl bg-[#e8d5b0] px-6 py-3 font-bold text-[#1a1612]">
          Zurück zum Menü
        </a>
      </main>
    );
  }

  if (g.phase === "writing" || g.phase === "eod_feedback") {
    const brief = g.plan.writingBrief;
    return (
      <main className="min-h-dvh bg-[#221c16] px-4 py-8 text-[#f3ebe0]">
        <div className="mx-auto max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#c4a574]">
            Tag {g.day} · Schreiben
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold">{brief.titleDe}</h1>
          <p className="mt-3 whitespace-pre-wrap text-[15px] leading-relaxed text-[#d9cbb4]">{brief.promptDe}</p>
          {g.phase === "writing" ? (
            <>
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={10}
                className="mt-5 w-full rounded-xl border border-[#e8d5b0]/25 bg-[#1a1612] p-4 text-[15px] text-[#f3ebe0]"
                placeholder="Deutsch tippen…"
              />
              {brief.secondaryBrief ? (
                <>
                  <h2 className="mt-6 font-serif text-xl font-bold">{brief.secondaryBrief.titleDe}</h2>
                  <p className="mt-2 text-[14px] text-[#d9cbb4]">{brief.secondaryBrief.promptDe}</p>
                  <textarea
                    value={draft2}
                    onChange={(e) => setDraft2(e.target.value)}
                    rows={12}
                    className="mt-3 w-full rounded-xl border border-[#e8d5b0]/25 bg-[#1a1612] p-4 text-[15px]"
                    placeholder="Investigativ-Draft…"
                  />
                </>
              ) : null}
              <button
                type="button"
                onClick={() => void g.submitWriting(draft, brief.textsorte, draft2 || undefined)}
                className="mt-6 min-h-12 w-full rounded-xl bg-[#e8d5b0] px-5 py-3 font-bold text-[#1a1612]"
              >
                Einreichen
              </button>
            </>
          ) : (
            <>
              <div className="mt-6 rounded-xl border border-[#e8d5b0]/20 bg-[#1a1612]/80 p-5">
                <p className="text-[13px] font-bold uppercase tracking-wide text-[#c4a574]">EOD Feedback</p>
                <p className="mt-2 text-[15px] leading-relaxed">{g.writingFeedback}</p>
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

  if (g.phase === "review" && g.reviewPayload) {
    return (
      <main className="min-h-dvh bg-[#1a1612] px-4 py-10 text-[#f3ebe0]">
        <div className="mx-auto max-w-xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#c4a574]">Review</p>
          <h1 className="mt-2 font-serif text-3xl font-bold">Nach dem Gespräch</h1>
          {g.reviewPayload.storyUnlocks.length ? (
            <ul className="mt-5 space-y-2">
              {g.reviewPayload.storyUnlocks.map((u) => (
                <li key={u} className="rounded-lg border border-[#e8d5b0]/20 bg-[#2a241c] px-3 py-2 text-[14px]">
                  {u}
                </li>
              ))}
            </ul>
          ) : null}
          <p className="mt-5 text-[15px] leading-relaxed text-[#e8dcc8]">
            {stripReviewMarkup(g.reviewPayload.analysis)}
          </p>
          <p className="mt-3 text-[14px] text-[#c4a574]">Tipp: {stripReviewMarkup(g.reviewPayload.tip)}</p>
          <button
            type="button"
            onClick={g.dismissReview}
            className="mt-8 min-h-12 w-full rounded-xl bg-[#e8d5b0] px-5 py-3 font-bold text-[#1a1612]"
          >
            Weiter erkunden
          </button>
        </div>
      </main>
    );
  }

  const inConvo = g.phase === "conversation";

  return (
    <main className="relative min-h-dvh overflow-hidden text-[#f3ebe0]" style={{ background: SCENE_BG[sceneKey] }}>
      {/* HUD */}
      <header className="safe-top relative z-20 flex items-center gap-1.5 px-2 py-2 sm:gap-2 sm:px-5">
        <div className="min-w-0 max-w-[28%] shrink sm:max-w-none sm:flex-1 sm:basis-auto">
          <p className="truncate text-[10px] font-bold uppercase tracking-[0.12em] text-[#c4a574] sm:text-[11px] sm:tracking-[0.16em]">
            <span className="sm:hidden">Tag {g.day}</span>
            <span className="hidden sm:inline">
              Tag {g.day}/{g.maxDay} · {g.plan.titleDe}
            </span>
          </p>
          <p className="truncate text-[12px] text-[#e8dcc8]/90 sm:text-[13px]" title={g.placeId === "office" ? room?.nameDe : place?.nameDe}>
            {g.placeId === "office" ? room?.nameDe : place?.nameDe}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1 overflow-x-auto sm:gap-2">
          <HudBtn icon={<Phone className="h-5 w-5" />} badge={g.unreadSms} onClick={() => g.setSheet("phone")} label="Telefon" />
          <HudBtn icon={<MapIcon className="h-5 w-5" />} onClick={() => !inConvo && g.setSheet("map")} label="Karte" disabled={inConvo} />
          <HudBtn icon={<BookOpen className="h-5 w-5" />} onClick={() => g.setSheet("book")} label="Buch" />
          <HudBtn icon={<ClipboardList className="h-5 w-5" />} onClick={() => g.setSheet("tasks")} label="Tasks" />
          <HudBtn icon={<Users className="h-5 w-5" />} onClick={() => g.setSheet("suspects")} label="Verdacht" />
          <HudBtn icon={<FileSearch className="h-5 w-5" />} onClick={() => g.setSheet("evidence")} label="Belege" />
          <a
            href="/home"
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl bg-black/25 text-[#e8dcc8]"
            aria-label="Menü"
          >
            <LogOut className="h-5 w-5" />
          </a>
        </div>
      </header>

      {/* Scene */}
      <div className="relative z-10 mx-auto flex min-h-[calc(100dvh-3.5rem)] w-full max-w-3xl flex-col px-3 pb-4 sm:px-6">
        {g.phase === "hub" ? (
          <div className="mt-6 rounded-2xl border border-[#e8d5b0]/20 bg-black/35 p-5 backdrop-blur-sm">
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
              onClick={g.enterExplore}
              className="mt-6 min-h-12 w-full rounded-xl bg-[#e8d5b0] px-5 py-3 font-bold text-[#1a1612]"
            >
              In die Redaktion
            </button>
          </div>
        ) : null}

        {g.phase === "explore" || g.phase === "hub" ? (
          <>
            {/* Office mini-map */}
            {g.placeId === "office" && g.phase === "explore" ? (
              <div className="mt-4">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#c4a574]">Büro-Minikarte</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {OFFICE_ROOMS.map((r) => {
                    const locked = !g.save.unlockedOfficeRooms.includes(r.id);
                    const active = g.officeRoomId === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        disabled={locked}
                        onClick={() => g.travelOffice(r.id)}
                        className={`min-h-14 rounded-xl border px-3 py-2 text-left text-[13px] ${
                          active
                            ? "border-[#e8d5b0] bg-[#e8d5b0]/20"
                            : locked
                              ? "border-white/10 bg-black/20 text-white/30"
                              : "border-white/15 bg-black/30 hover:bg-black/45"
                        }`}
                      >
                        {locked ? "???" : r.nameDe}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* Archive flip */}
            {g.placeId === "archive" && g.phase === "explore" ? (
              <ArchivePanel
                flags={g.save.flags}
                onFlip={() => g.doFindEvidence("index_6")}
                onNoticeTitles={g.doNoticeTitles}
                day={g.day}
              />
            ) : null}

            {/* Library research */}
            {g.placeId === "library" && g.phase === "explore" ? (
              <div className="mt-4 rounded-2xl border border-white/15 bg-black/40 p-4">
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

            {/* Desk props for Hafenlicht / WohnGen */}
            {g.placeId === "office" && g.officeRoomId === "open_desk" && g.phase === "explore" ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {g.day >= 2 ? (
                  <button
                    type="button"
                    className="min-h-11 rounded-lg border border-white/20 bg-black/35 px-3 text-[13px]"
                    onClick={() => g.doFindEvidence("hafenlicht_rueckzug")}
                  >
                    Schreibtischchaos durchsuchen
                  </button>
                ) : null}
                {g.day >= 3 ? (
                  <button
                    type="button"
                    className="min-h-11 rounded-lg border border-white/20 bg-black/35 px-3 text-[13px]"
                    onClick={() => g.doFindEvidence("rundbrief_wohn")}
                  >
                    Ankes alte Mappe
                  </button>
                ) : null}
                {g.day >= 4 ? (
                  <button
                    type="button"
                    className="min-h-11 rounded-lg border border-white/20 bg-black/35 px-3 text-[13px]"
                    onClick={g.unlockAnkeElster}
                  >
                    Anke nach Elster-Kontakt fragen
                  </button>
                ) : null}
              </div>
            ) : null}

            {/* Phone place finds */}
            {g.placeId === "amt_phone" && g.phase === "explore" ? (
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="min-h-11 rounded-lg border border-white/20 bg-black/35 px-3 text-[13px]"
                  onClick={() => g.doFindEvidence("tenant_memo_notes")}
                >
                  Mieter-Notizen sichern
                </button>
                <button
                  type="button"
                  className="min-h-11 rounded-lg border border-white/20 bg-black/35 px-3 text-[13px]"
                  onClick={() => g.doFindEvidence("soil_retest")}
                >
                  Retest-Ergebnis abholen
                </button>
                <button
                  type="button"
                  className="min-h-11 rounded-lg border border-white/20 bg-black/35 px-3 text-[13px]"
                  onClick={() => g.doFindEvidence("elster_shortlist")}
                >
                  Elster-Shortlist anfordern
                </button>
              </div>
            ) : null}

            {/* People */}
            {g.phase === "explore" ? (
              <div className="mt-5">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#c4a574]">Personen</p>
                <div className="flex flex-wrap gap-2">
                  {peopleHere.map((id) => {
                    const p = personById(id);
                    if (!p) return null;
                    if (id === "kalle") {
                      return (
                        <span
                          key={id}
                          className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/20 bg-black/35 px-4 text-[14px]"
                        >
                          <Dog className="h-4 w-4" /> Kalle (tippen unten)
                        </span>
                      );
                    }
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => g.startTalk(id)}
                        className="min-h-12 rounded-xl border border-white/20 bg-black/40 px-4 text-[14px] font-semibold hover:bg-black/55"
                      >
                        {p.nameDe}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* Dog interact */}
            {g.placeId === "office" &&
            (g.officeRoomId === "dog_bed" || g.officeRoomId === "courtyard") &&
            g.phase === "explore" ? (
              <div className="mt-4 rounded-2xl border border-white/15 bg-black/40 p-4">
                <p className="font-serif text-lg font-bold">Kalle</p>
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
              <p className="mt-4 rounded-xl border border-[#e8d5b0]/25 bg-black/50 px-3 py-2 text-[14px]">
                {g.lastPresentNote}
              </p>
            ) : null}

            {g.phase === "explore" ? (
              <div className="mt-auto flex flex-col gap-2 pt-8 sm:flex-row">
                <button
                  type="button"
                  onClick={g.goWriting}
                  className="min-h-12 flex-1 rounded-xl bg-[#e8d5b0] px-4 py-3 font-bold text-[#1a1612]"
                >
                  Zum Schreiben
                </button>
              </div>
            ) : null}
          </>
        ) : null}

        {/* Conversation overlay */}
        {inConvo && g.personId ? (
          <div className="mt-3 flex flex-1 flex-col rounded-2xl border border-white/15 bg-black/55 backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div>
                <p className="font-serif text-lg font-bold">{personById(g.personId)?.nameDe}</p>
                <p className="text-[12px] text-[#c4a574]">{personById(g.personId)?.roleDe}</p>
              </div>
              <button
                type="button"
                onClick={() => void g.leaveTalk()}
                className="min-h-11 rounded-xl border border-white/20 px-4 text-[14px] font-semibold"
              >
                Leave
              </button>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4" style={{ maxHeight: "50dvh" }}>
              {g.history.length === 0 ? (
                <p className="text-[14px] text-[#d9cbb4]/80">Du beginnst das Gespräch auf Deutsch…</p>
              ) : null}
              {g.history.map((t, i) => (
                <div
                  key={`${i}-${t.who}`}
                  className={`max-w-[90%] rounded-2xl px-3 py-2 text-[15px] leading-relaxed ${
                    t.who === "you" ? "ml-auto bg-[#e8d5b0] text-[#1a1612]" : "bg-white/10 text-[#f3ebe0]"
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
              <button type="submit" className="min-h-12 rounded-xl bg-[#e8d5b0] px-4 font-bold text-[#1a1612]">
                Senden
              </button>
            </form>
          </div>
        ) : null}
      </div>

      {/* Sheets */}
      {g.sheet !== "none" ? (
        <Sheet onClose={() => g.setSheet("none")} title={sheetTitle(g.sheet)}>
          {g.sheet === "phone" ? (
            <div className="space-y-3">
              {g.save.smsThreads.length === 0 ? <p className="text-[14px]">Keine Nachrichten.</p> : null}
              {g.save.smsThreads.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => g.readSms(t.id)}
                  className="block w-full rounded-xl border border-white/15 bg-black/30 p-3 text-left"
                >
                  <p className="font-semibold">
                    {t.titleDe} {t.unread ? <span className="text-[#e8d5b0]">· neu</span> : null}
                  </p>
                  {t.messages.map((m) => (
                    <p key={m.id} className="mt-1 text-[14px] text-[#d9cbb4]">
                      {m.textDe}
                    </p>
                  ))}
                </button>
              ))}
            </div>
          ) : null}
          {g.sheet === "map" ? (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {CITY_PLACES.map((p) => {
                const locked = p.id !== "office" && !g.save.unlockedPlaces.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={locked}
                    onClick={() => g.travelCity(p.id)}
                    className={`min-h-14 rounded-xl border px-3 py-3 text-left ${
                      locked ? "border-white/10 text-white/30" : "border-white/20 bg-black/35"
                    }`}
                  >
                    <p className="font-semibold">{locked ? "???" : p.nameDe}</p>
                    {!locked ? <p className="text-[12px] text-[#c4a574]">{p.blurbDe}</p> : null}
                  </button>
                );
              })}
            </div>
          ) : null}
          {g.sheet === "book" ? (
            <div className="space-y-2">
              {PEOPLE.filter((p) => p.id !== "kalle").map((p) => {
                const nb = g.save.notebooks[p.id];
                const known = nb?.unlocked;
                return (
                  <div key={p.id} className="rounded-xl border border-white/15 bg-black/30 px-3 py-2">
                    <p className="font-semibold">{known ? p.nameDe : "???"}</p>
                    <p className="text-[12px] text-[#c4a574]">
                      {known ? p.roleDe : "Noch nicht vorgestellt"}
                      {known && nb ? ` · Meinung ${nb.opinion.score}` : ""}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : null}
          {g.sheet === "tasks" ? (
            <div className="space-y-4 text-[14px]">
              <section>
                <h3 className="font-bold text-[#e8d5b0]">Untersuchung</h3>
                <ul className="mt-2 space-y-1">
                  {g.plan.requiredFlags
                    .filter((f) => !f.startsWith("wrote_"))
                    .map((f) => (
                      <li key={f}>
                        {g.save.flags.includes(f) ? "✓" : "○"} {f}
                      </li>
                    ))}
                </ul>
              </section>
              <section>
                <h3 className="font-bold text-[#e8d5b0]">Schreiben</h3>
                <p>{g.plan.writingBrief.titleDe}</p>
              </section>
            </div>
          ) : null}
          {g.sheet === "suspects" ? (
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
          ) : null}
          {g.sheet === "evidence" ? (
            <div className="space-y-4">
              <div>
                <h3 className="font-bold text-[#e8d5b0]">Tray</h3>
                <ul className="mt-2 space-y-1 text-[14px]">
                  {g.evidence.length === 0 ? <li>Noch leer — Akte blättern, Schreibtisch, Bibliothek…</li> : null}
                  {g.evidence.map((id) => (
                    <li key={id}>
                      <button
                        type="button"
                        className={`text-left underline-offset-2 ${selectedEvidence.includes(id) ? "text-[#e8d5b0] underline" : ""}`}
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
                      {p.nameDe}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="mt-3 min-h-12 w-full rounded-xl bg-[#e8d5b0] font-bold text-[#1a1612]"
                  onClick={() => {
                    const recipe = PRESENT_RECIPES.find((r) => r.id === presentRecipe);
                    const ids = selectedEvidence.length
                      ? selectedEvidence
                      : (recipe?.requiredEvidence ?? []);
                    g.doPresent(presentRecipe, ids, presentTarget);
                    g.setSheet("none");
                  }}
                >
                  Vorlegen
                </button>
              </div>
            </div>
          ) : null}
        </Sheet>
      ) : null}
    </main>
  );
}

function HudBtn({
  icon,
  onClick,
  label,
  badge,
  disabled,
}: {
  icon: ReactNode;
  onClick: () => void;
  label: string;
  badge?: number;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-black/30 text-[#e8dcc8] disabled:opacity-40"
    >
      {icon}
      {badge && badge > 0 ? (
        <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#c45c3a] px-1 text-[10px] font-bold">
          {badge}
        </span>
      ) : null}
    </button>
  );
}

function Sheet({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center">
      <div className="max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-white/15 bg-[#1a1612] p-4 text-[#f3ebe0] sm:rounded-2xl">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-serif text-xl font-bold">{title}</h2>
          <button type="button" aria-label="Schließen" onClick={onClose} className="min-h-11 min-w-11">
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Strip accidental XML/tool markup from review coach text. */
function stripReviewMarkup(text: string): string {
  return text
    .replace(/<\/?[a-zA-Z][^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function sheetTitle(sheet: string): string {
  switch (sheet) {
    case "phone":
      return "Telefon";
    case "map":
      return "Stadtkarte";
    case "book":
      return "Besucherbuch";
    case "tasks":
      return "Aufgaben";
    case "suspects":
      return "Verdachtstafel";
    case "evidence":
      return "Belege / Vorlegen";
    default:
      return "";
  }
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
    <div className="mt-4 rounded-2xl border border-white/15 bg-black/40 p-4">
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
            Belege liegen im Tray. Vorlegen an die Archiv-Sachbearbeitung (Evidence-Icon).
          </p>
        </>
      )}
    </div>
  );
}
