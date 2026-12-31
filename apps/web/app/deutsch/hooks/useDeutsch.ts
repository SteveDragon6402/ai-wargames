"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getDayPlan } from "../content/days";
import { evidenceById } from "../content/clues";
import { personById, unlockNotebookName } from "../content/people";
import { reactToDogCommand } from "../lib/dog";
import {
  addFlags,
  ankeCatchupSummary,
  applyAnkeCatchup,
  applyPlayDayUnlocks,
  applyPresentSuccess,
  evaluateLeylaAsk,
  evaluatePresent,
  findEvidence,
  hasFlag,
  investigationEnough,
  noticeMissingTitles,
  openSuspectBoardAfterSteen,
  ownedEvidence,
} from "../lib/mystery";
import { computeStoryUnlocks, localConversationReview } from "../lib/review";
import {
  DEUTSCH_MAX_DAY,
  DEUTSCH_SAVE_KEY,
  emptyDeutschSave,
  parseDeutschSave,
  playDay,
  preferDeutschSave,
  type DeutschInProgress,
  type DeutschSave,
} from "../lib/save";
import type {
  AftermathBeat,
  CityPlaceId,
  DeutschPendingReview,
  EvidenceId,
  OfficeRoomId,
  OpinionScore,
  PersonId,
  PresentRecipeId,
  PublishJudgement,
  SmsMessage,
  SmsThread,
  Textsorte,
} from "../types";

/** Serialize cloud POSTs so an older in-flight save cannot overwrite a newer one (talk-turn race). */
let persistChain: Promise<void> = Promise.resolve();

type TalkBaseline = {
  flags: string[];
  people: string[];
  places: string[];
  notebookUnlocked: boolean;
};

async function persist(
  save: DeutschSave,
  event?: string,
  details?: Record<string, unknown>,
  opts?: { keepalive?: boolean },
) {
  try {
    localStorage.setItem(DEUTSCH_SAVE_KEY, JSON.stringify(save));
  } catch {
    // ignore
  }
  const run = async () => {
    try {
      await fetch("/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ game: "deutsch", save, event, details }),
        keepalive: Boolean(opts?.keepalive),
      });
    } catch {
      // offline ok — localStorage still holds a cache; server is source of truth when signed in
    }
  };
  const next = persistChain.then(run, run);
  persistChain = next.then(
    () => undefined,
    () => undefined,
  );
  return next;
}

function seedDay1Sms(save: DeutschSave): DeutschSave {
  if (save.smsThreads.some((t) => t.id === "tip_d1")) return save;
  const thread: SmsThread = {
    id: "tip_d1",
    titleDe: "Anonymer Tipp",
    unread: true,
    messages: [
      {
        id: "tip_d1_1",
        from: "Unbekannt",
        textDe:
          "Die Querschrift wird übernommen. Käufer unbekannt. Hafenhalle-Akte: Bürgerarchiv, Treppe runter in den Lesesaal (UG) — und euren Mietvertrag.",
        at: new Date().toISOString(),
        day: 1,
      },
    ],
  };
  return {
    ...save,
    smsThreads: [thread, ...save.smsThreads],
    flags: addFlags(save.flags, "unlock_archive"),
    unlockedPlaces: save.unlockedPlaces.includes("archive")
      ? save.unlockedPlaces
      : [...save.unlockedPlaces, "archive"],
  };
}

export function useDeutsch() {
  const [loaded, setLoaded] = useState(false);
  const [save, setSave] = useState<DeutschSave>(emptyDeutschSave());
  const saveRef = useRef<DeutschSave>(emptyDeutschSave());
  /** Bumped when leaving a talk-review wait so a late review POST cannot clobber explore/writing. */
  const leaveGenerationRef = useRef(0);
  const [phase, setPhase] = useState<DeutschInProgress["phase"]>("hub");
  const [placeId, setPlaceId] = useState<CityPlaceId>("office");
  const [officeRoomId, setOfficeRoomId] = useState<OfficeRoomId>("open_desk");
  const [personId, setPersonId] = useState<PersonId | null>(null);
  const [history, setHistory] = useState<{ who: "you" | "them"; text: string }[]>([]);
  const [lastPresentNote, setLastPresentNote] = useState<string | null>(null);
  const [dogLine, setDogLine] = useState<string | null>(null);
  const [reviewPayload, setReviewPayload] = useState<DeutschPendingReview | null>(null);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [writingFeedback, setWritingFeedback] = useState<string | null>(null);
  const [sheet, setSheet] = useState<"none" | "phone" | "map" | "book" | "tasks" | "suspects" | "evidence">(
    "none",
  );
  /** Overlay: first-time map / stairs tutorial (or Hilfe replay). */
  const [mapTutorialOpen, setMapTutorialOpen] = useState(false);
  const [mapTutorialReplay, setMapTutorialReplay] = useState(false);
  const talkBaselineRef = useRef<TalkBaseline | null>(null);

  const commit = useCallback((next: DeutschSave, event?: string, details?: Record<string, unknown>) => {
    saveRef.current = next;
    setSave(next);
    return persist(next, event, details);
  }, []);

  const day = playDay(save);
  const plan = getDayPlan(day);

  const syncInProgress = useCallback(
    (
      partial: Partial<DeutschInProgress> & { phase: DeutschInProgress["phase"] },
      base?: DeutschSave,
      event = "deutsch_progress",
      opts?: { keepalive?: boolean },
    ) => {
      const cur = base ?? saveRef.current;
      const prev = cur.inProgress;
      const snap: DeutschInProgress = {
        day,
        phase: partial.phase,
        placeId: partial.placeId ?? placeId,
        officeRoomId: partial.officeRoomId ?? officeRoomId,
        personId: partial.personId !== undefined ? partial.personId : personId ?? undefined,
        history: partial.history ?? history,
        draftText: partial.draftText !== undefined ? partial.draftText : prev?.draftText,
        secondaryDraftText:
          partial.secondaryDraftText !== undefined ? partial.secondaryDraftText : prev?.secondaryDraftText,
        writingPass: partial.writingPass !== undefined ? partial.writingPass : prev?.writingPass,
        editorReview: partial.editorReview !== undefined ? partial.editorReview : prev?.editorReview,
        pendingReview:
          partial.pendingReview !== undefined ? partial.pendingReview : prev?.pendingReview,
        officePlan: partial.officePlan !== undefined ? partial.officePlan : prev?.officePlan,
        updatedAt: new Date().toISOString(),
      };
      const next = { ...cur, inProgress: snap };
      saveRef.current = next;
      setSave(next);
      void persist(next, event, { day: snap.day, phase: snap.phase }, opts);
      return next;
    },
    [day, history, officeRoomId, personId, placeId],
  );

  /**
   * Persist mid-writing draft to server (debounced from UI).
   * Uses saveRef so async POSTs never wipe progress (Georgia #22 pattern).
   */
  const saveWritingDraft = useCallback(
    (draftText: string, secondaryDraftText?: string, opts?: { keepalive?: boolean }) => {
      const cur = saveRef.current;
      const snap: DeutschInProgress = {
        day,
        phase: "writing",
        placeId: "office",
        officeRoomId: cur.inProgress?.officeRoomId ?? "konferenz",
        history: [],
        draftText: draftText.slice(0, 12000),
        secondaryDraftText:
          secondaryDraftText !== undefined ? secondaryDraftText.slice(0, 12000) : cur.inProgress?.secondaryDraftText,
        writingPass: cur.inProgress?.writingPass ?? 0,
        editorReview: undefined,
        updatedAt: new Date().toISOString(),
      };
      const next = { ...cur, inProgress: snap };
      saveRef.current = next;
      setSave(next);
      void persist(next, "deutsch_draft", { day, chars: draftText.length }, opts);
      return next;
    },
    [day],
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      let next = emptyDeutschSave();
      let fromServer: DeutschSave | null = null;
      try {
        const res = await fetch("/api/save?game=deutsch");
        if (res.ok) {
          const data = (await res.json()) as { save?: unknown };
          const parsed = parseDeutschSave(data.save);
          if (parsed) {
            fromServer = parsed;
            next = parsed;
          }
        }
      } catch {
        // fall through
      }
      try {
        const raw = localStorage.getItem(DEUTSCH_SAVE_KEY);
        if (raw) {
          const parsed = parseDeutschSave(JSON.parse(raw));
          if (parsed) {
            // Server is source of truth when signed in; preferDeutschSave uses
            // inProgress.updatedAt so a newer cloud mid-draft/talk wins over stale local.
            next = fromServer ? preferDeutschSave(parsed, fromServer) : parsed;
          }
        }
      } catch {
        // ignore
      }
      // Re-cache the chosen save locally so offline continues from the merge result.
      try {
        localStorage.setItem(DEUTSCH_SAVE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      if (!cancelled) {
        if (next.inProgress && next.inProgress.phase !== "hub" && next.inProgress.phase !== "close") {
          // eod_feedback text is ephemeral → explore. Review MUST resume (pendingReview persisted).
          const resumePhase =
            next.inProgress.phase === "eod_feedback"
              ? "explore"
              : next.inProgress.phase === "conversation" && !(next.inProgress.history?.length)
                ? "explore"
                : next.inProgress.phase;
          // Orphaned review without payload → rebuild local tutor so player cannot skip.
          if (resumePhase === "review") {
            const pending = next.inProgress.pendingReview;
            const hist = next.inProgress.history ?? [];
            if (pending && pending.analysis) {
              // Mid-load quit: promote local draft to ready so Continue is not stuck forever.
              const resumed: DeutschPendingReview = pending.ready
                ? pending
                : { ...pending, ready: true };
              setReviewPayload(resumed);
              setReviewLoading(false);
              if (!pending.ready) {
                next = {
                  ...next,
                  inProgress: {
                    ...next.inProgress,
                    pendingReview: resumed,
                    updatedAt: new Date().toISOString(),
                  },
                };
                void persist(next, "deutsch_review_resume_ready");
              }
            } else {
              const local = localConversationReview(
                hist.map((l) => ({ role: l.who === "you" ? "you" : "them", text: l.text })),
                next.inProgress.personId,
                next.inProgress.day,
              );
              const rebuilt: DeutschPendingReview = {
                storySummary: local.storySummary,
                storyUnlocks: [],
                analysis: local.analysis,
                tip: local.tip,
                ready: true,
              };
              setReviewPayload(rebuilt);
              setReviewLoading(false);
              next = {
                ...next,
                inProgress: {
                  ...next.inProgress,
                  pendingReview: rebuilt,
                  updatedAt: new Date().toISOString(),
                },
              };
              void persist(next, "deutsch_review_rebuild");
            }
            if (next.inProgress?.personId) setPersonId(next.inProgress.personId);
          }
          const snap = next.inProgress;
          saveRef.current = next;
          setSave(next);
          setPhase(resumePhase);
          if (snap) {
            setPlaceId(snap.placeId);
            if (snap.officeRoomId) setOfficeRoomId(snap.officeRoomId);
            if (resumePhase === "conversation" && snap.personId) {
              setPersonId(snap.personId);
            }
            setHistory(snap.history ?? []);
          }
        } else if (!next.tutorialDone) {
          saveRef.current = next;
          setSave(next);
          setPhase("tutorial");
        } else {
          saveRef.current = next;
          setSave(next);
          setPhase("hub");
        }
        setLoaded(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const startDay = useCallback(() => {
    let next = saveRef.current;
    if (day === 1) next = seedDay1Sms(next);
    const unlocked = applyPlayDayUnlocks(
      next.flags,
      next.unlockedPlaces,
      next.unlockedPeople,
      day,
    );
    next = {
      ...next,
      flags: unlocked.flags,
      unlockedPlaces: unlocked.unlockedPlaces as CityPlaceId[],
      unlockedPeople: unlocked.unlockedPeople as PersonId[],
    };
    setPhase("hub");
    setPlaceId("office");
    setOfficeRoomId("open_desk");
    setPersonId(null);
    setHistory([]);
    setSheet("none");
    setReviewPayload(null);
    setLastPresentNote(null);
    void commit(
      {
        ...next,
        inProgress: {
          day,
          phase: "hub",
          placeId: "office",
          officeRoomId: "open_desk",
          history: [],
          updatedAt: new Date().toISOString(),
        },
      },
      "deutsch_day_start",
      { day },
    );
  }, [commit, day]);

  /** Leave Morgenlage brief and enter the office / city explore loop. */
  const enterExplore = useCallback(() => {
    // Re-apply day unlocks so D3+ café/library work even if startDay was skipped (resume / old saves).
    const cur = saveRef.current;
    const unlocked = applyPlayDayUnlocks(cur.flags, cur.unlockedPlaces, cur.unlockedPeople, day);
    const next = {
      ...cur,
      flags: unlocked.flags,
      unlockedPlaces: unlocked.unlockedPlaces as CityPlaceId[],
      unlockedPeople: unlocked.unlockedPeople as PersonId[],
    };
    setPhase("explore");
    setPlaceId("office");
    setOfficeRoomId("open_desk");
    setPersonId(null);
    setSheet("none");
    const unlockChanged =
      next.flags.length !== cur.flags.length ||
      next.unlockedPlaces.length !== cur.unlockedPlaces.length ||
      next.unlockedPeople.length !== cur.unlockedPeople.length;
    syncInProgress(
      { phase: "explore", placeId: "office", officeRoomId: "open_desk", history: [], officePlan: true },
      next,
      unlockChanged ? "deutsch_day_unlocks" : "deutsch_progress",
    );
  }, [day, syncInProgress]);

  const finishTutorial = useCallback(() => {
    const next = { ...saveRef.current, tutorialDone: true };
    void commit(next, "deutsch_tutorial_done");
    startDay();
  }, [commit, startDay]);

  const travelOffice = useCallback(
    (room: OfficeRoomId) => {
      if (phase === "conversation") return;
      if (!save.unlockedOfficeRooms.includes(room)) return;
      setOfficeRoomId(room);
      setPlaceId("office");
      setPhase("explore");
      syncInProgress({ phase: "explore", placeId: "office", officeRoomId: room, officePlan: false });
    },
    [phase, save.unlockedOfficeRooms, syncInProgress],
  );

  const travelCity = useCallback(
    (place: CityPlaceId) => {
      if (phase === "conversation") return;
      if (place !== "office" && !save.unlockedPlaces.includes(place)) return;
      setPlaceId(place);
      setPhase("explore");
      setSheet("none");
      syncInProgress({ phase: "explore", placeId: place, officePlan: place === "office" });
    },
    [phase, save.unlockedPlaces, syncInProgress],
  );

  /** First navigation prompt (tip / archive unlock) → short map tutorial once. */
  const maybeOpenMapTutorial = useCallback((force = false) => {
    if (force) {
      setMapTutorialReplay(true);
      setMapTutorialOpen(true);
      return;
    }
    if (saveRef.current.mapNavTutorialDone) return;
    setMapTutorialReplay(false);
    setMapTutorialOpen(true);
  }, []);

  const dismissMapTutorial = useCallback(() => {
    setMapTutorialOpen(false);
    if (!mapTutorialReplay && !saveRef.current.mapNavTutorialDone) {
      void commit({ ...saveRef.current, mapNavTutorialDone: true }, "deutsch_map_tutorial_done");
    }
    setMapTutorialReplay(false);
  }, [commit, mapTutorialReplay]);

  const openMapSheet = useCallback(() => {
    if (phase === "conversation") return;
    setSheet("map");
    // First time player needs city travel (archive unlocked, tutorial not done).
    if (
      !saveRef.current.mapNavTutorialDone &&
      (saveRef.current.unlockedPlaces.includes("archive") || hasFlag(saveRef.current.flags, "tip_read"))
    ) {
      maybeOpenMapTutorial(false);
    }
  }, [maybeOpenMapTutorial, phase]);

  const readSms = useCallback(
    (threadId: string) => {
      const threads = saveRef.current.smsThreads.map((t) =>
        t.id === threadId ? { ...t, unread: false } : t,
      );
      let flags = saveRef.current.flags;
      if (threadId === "tip_d1") {
        flags = addFlags(flags, "tip_read");
        // Tip sends player to archive → fire map tutorial after read.
        if (!saveRef.current.mapNavTutorialDone) {
          queueMicrotask(() => maybeOpenMapTutorial(false));
        }
      }
      void commit({ ...saveRef.current, smsThreads: threads, flags }, "deutsch_sms_read");
    },
    [commit, maybeOpenMapTutorial],
  );

  const sendSms = useCallback(
    async (threadId: string, text: string) => {
      const said = text.trim();
      if (!said) return;
      const cur = saveRef.current;
      const thread = cur.smsThreads.find((t) => t.id === threadId);
      if (!thread) return;

      const outbound: SmsMessage = {
        id: `${threadId}_out_${Date.now()}`,
        from: "Du",
        textDe: said.slice(0, 600),
        at: new Date().toISOString(),
        day,
        outbound: true,
      };
      let threads = cur.smsThreads.map((t) =>
        t.id === threadId ? { ...t, messages: [...t.messages, outbound], unread: false } : t,
      );
      void commit({ ...cur, smsThreads: threads }, "deutsch_sms_send");

      const nb = thread.personId ? cur.notebooks[thread.personId] : undefined;
      let replyText =
        thread.personId === "anke"
          ? "Papiere, keine Theorien. Schreib wenn du was hast."
          : "Mhm. Kurz und auf Deutsch.";
      let replyFrom = thread.titleDe;
      try {
        const res = await fetch("/api/deutsch/sms", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            threadId,
            personId: thread.personId ?? null,
            day,
            flags: cur.flags,
            history: thread.messages.slice(-16).map((m) => ({
              from: m.from,
              textDe: m.textDe,
              outbound: Boolean(m.outbound),
            })),
            said,
            opinionScore: nb?.opinion.score,
            notebookDigest: nb
              ? [...nb.facts, ...nb.observations]
                  .slice(-6)
                  .map((l) => l.textDe)
                  .join(" · ")
              : "",
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as { textDe?: string; from?: string };
          if (data.textDe) replyText = data.textDe;
          if (data.from) replyFrom = data.from;
        }
      } catch {
        // offline reply kept
      }

      const inbound: SmsMessage = {
        id: `${threadId}_in_${Date.now()}`,
        from: replyFrom,
        textDe: replyText.slice(0, 600),
        at: new Date().toISOString(),
        day,
        outbound: false,
      };
      threads = saveRef.current.smsThreads.map((t) =>
        t.id === threadId
          ? {
              ...t,
              messages: [...t.messages, inbound],
              // Badge when a new NPC reply lands (thread stays "fresh").
              unread: true,
            }
          : t,
      );
      void commit({ ...saveRef.current, smsThreads: threads }, "deutsch_sms_reply");
    },
    [commit, day],
  );

  const startTalk = useCallback(
    (pid: PersonId) => {
      if (pid === "kalle") return;
      const person = personById(pid);
      if (!person) return;
      if (!save.unlockedPeople.includes(pid) && person.dayMin > day) return;

      const before = saveRef.current;
      talkBaselineRef.current = {
        flags: [...before.flags],
        people: [...before.unlockedPeople],
        places: [...before.unlockedPlaces],
        notebookUnlocked: Boolean(before.notebooks[pid]?.unlocked),
      };

      let next = before;
      // Unlock visitor book name on first talk
      const nb = next.notebooks[pid];
      if (nb && !nb.unlocked && person) {
        next = {
          ...next,
          notebooks: { ...next.notebooks, [pid]: unlockNotebookName(nb, person) },
          unlockedPeople: [...new Set([...next.unlockedPeople, pid])],
        };
      }
      // Meeting flags
      if (pid === "mira") next = { ...next, flags: addFlags(next.flags, "met_mira") };
      if (pid === "anke") next = { ...next, flags: addFlags(next.flags, "met_anke") };
      if (pid === "jonas") next = { ...next, flags: addFlags(next.flags, "met_jonas") };
      if (pid === "greta") next = { ...next, flags: addFlags(next.flags, "met_greta") };
      if (pid === "steen") {
        const opened = openSuspectBoardAfterSteen(next.flags, next.suspects);
        next = {
          ...next,
          flags: opened.flags,
          suspects: opened.suspects,
        };
      }
      if (pid === "elster_src") {
        next = { ...next, flags: addFlags(next.flags, "talked_elster_src", "unlock_elster_src") };
      }
      if (pid === "boden") {
        next = { ...next, flags: addFlags(next.flags, "talked_boden") };
      }

      setPersonId(pid);
      setHistory([]);
      setPhase("conversation");
      // Single POST: never commit() then syncInProgress() (stale inProgress can win the race).
      syncInProgress(
        { phase: "conversation", personId: pid, history: [] },
        next,
        "deutsch_talk_start",
      );
    },
    [day, save.unlockedPeople, syncInProgress],
  );

  const leaveTalk = useCallback(async () => {
    if (phase === "review" || reviewLoading) return;
    const pid = personId;
    const lines = history;
    const leaveGen = ++leaveGenerationRef.current;
    const baseline = talkBaselineRef.current;
    // Opinion bump on leave (coworkers)
    let next = saveRef.current;
    if (pid && next.notebooks[pid]) {
      const nb = next.notebooks[pid];
      const score = Math.min(3, Math.max(-3, (nb.opinion.score || 0) + 1)) as -3 | -2 | -1 | 0 | 1 | 2 | 3;
      next = {
        ...next,
        notebooks: {
          ...next.notebooks,
          [pid]: {
            ...nb,
            opinion: {
              ...nb.opinion,
              score,
              label: score >= 2 ? "warm" : score >= 1 ? "ally" : "transactional",
              lastUpdatedDay: day,
              lastUpdatedAt: new Date().toISOString(),
            },
          },
        },
      };
    }

    const person = pid ? personById(pid) : undefined;
    const notebooksUnlocked =
      baseline && person && !baseline.notebookUnlocked && next.notebooks[pid ?? ""]?.unlocked
        ? [person.nameDe]
        : [];
    const localUnlocks = computeStoryUnlocks({
      beforeFlags: baseline?.flags ?? [],
      afterFlags: next.flags,
      beforePeople: baseline?.people ?? [],
      afterPeople: next.unlockedPeople,
      beforePlaces: baseline?.places ?? [],
      afterPlaces: next.unlockedPlaces,
      personId: pid,
      notebooksUnlocked,
    });

    // Immediate local tutor so Leave never strands the player on a blank/skipable screen.
    const local = localConversationReview(
      lines.map((l) => ({ role: l.who === "you" ? "you" : "them", text: l.text })),
      pid ?? undefined,
      day,
    );
    const pending: DeutschPendingReview = {
      storySummary: local.storySummary,
      storyUnlocks: localUnlocks,
      analysis: local.analysis,
      tip: local.tip,
      ready: false,
    };

    setPhase("review");
    setReviewLoading(true);
    setReviewPayload(pending);
    // Persist review phase + payload BEFORE the API round-trip so refresh/back cannot skip.
    next = syncInProgress(
      {
        phase: "review",
        history: lines,
        personId: pid ?? undefined,
        pendingReview: pending,
      },
      next,
      "deutsch_leave_review_pending",
    );

    let storyUnlocks = localUnlocks;
    let storySummary = local.storySummary;
    let analysis = local.analysis;
    let tip = local.tip;

    try {
      const res = await fetch("/api/deutsch/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines: lines.map((l) => ({ role: l.who === "you" ? "you" : "them", text: l.text })),
          personId: pid,
          day,
          flags: next.flags,
          storyUnlocks: localUnlocks,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          analysis?: string;
          tip?: string;
          storySummary?: string;
          storyUnlocks?: string[];
        };
        if (data.analysis) analysis = data.analysis;
        if (data.tip) tip = data.tip;
        if (data.storySummary) storySummary = data.storySummary;
        if (data.storyUnlocks?.length) storyUnlocks = data.storyUnlocks;
      }
    } catch {
      // keep local synthesizer — never fall back to empty / skip
    }

    // Player may have dismissed while the review LLM was in flight.
    if (leaveGen !== leaveGenerationRef.current) return;
    const readyPayload: DeutschPendingReview = {
      storySummary,
      storyUnlocks,
      analysis,
      tip,
      ready: true,
    };
    setReviewPayload(readyPayload);
    setReviewLoading(false);
    talkBaselineRef.current = null;
    syncInProgress(
      {
        phase: "review",
        history: lines,
        personId: pid ?? undefined,
        pendingReview: readyPayload,
      },
      saveRef.current,
      "deutsch_leave_review_ready",
    );
  }, [day, history, personId, phase, reviewLoading, syncInProgress]);

  const dismissReview = useCallback(() => {
    // Hard gate: cannot skip while tutor is still loading.
    const pending = reviewPayload ?? saveRef.current.inProgress?.pendingReview;
    if (!pending?.ready || reviewLoading) return;
    leaveGenerationRef.current += 1;

    const editor = saveRef.current.inProgress?.editorReview;
    setReviewPayload(null);
    setReviewLoading(false);
    setPersonId(null);
    setHistory([]);
    if (editor?.returnToWriting) {
      setPhase("writing");
      syncInProgress({
        phase: "writing",
        personId: undefined,
        history: [],
        editorReview: undefined,
        pendingReview: null,
        placeId: "office",
        officeRoomId: "konferenz",
      });
      setPlaceId("office");
      setOfficeRoomId("konferenz");
      return;
    }
    setPhase("explore");
    syncInProgress({
      phase: "explore",
      personId: undefined,
      history: [],
      editorReview: undefined,
      pendingReview: null,
    });
  }, [reviewLoading, reviewPayload, syncInProgress]);

  const sendTalk = useCallback(
    async (text: string) => {
      if (!personId || !text.trim()) return;
      const said = text.trim();
      const youTurn = { who: "you" as const, text: said };
      let nextHistory = [...history, youTurn];
      setHistory(nextHistory);

      let next = saveRef.current;
      // Persist the player turn immediately so a mid-LLM clear/reload keeps history.
      syncInProgress({ phase: "conversation", history: nextHistory }, next, "deutsch_talk_you");

      // Leyla ask-gate (deterministic before LLM)
      if (personId === "leyla") {
        const result = evaluateLeylaAsk(next.flags, day, said);
        if (result.ok) {
          const people = new Set(next.unlockedPeople);
          if (result.flags.includes("unlock_tenants")) {
            people.add("tenant_a");
            people.add("tenant_b");
          }
          if (result.flags.includes("unlock_boden")) people.add("boden");
          next = {
            ...next,
            flags: result.flags,
            leylaAskFails: 0,
            unlockedPeople: [...people],
            unlockedPlaces: [...new Set([...next.unlockedPlaces, "amt_phone" as CityPlaceId])],
          };
          const reply = { who: "them" as const, text: result.replyHintDe };
          nextHistory = [...nextHistory, reply];
          setHistory(nextHistory);
          syncInProgress({ phase: "conversation", history: nextHistory }, next, "deutsch_leyla_ask");
          return;
        }
        const fails = (next.leylaAskFails || 0) + 1;
        next = { ...next, leylaAskFails: fails };
        const hedge =
          fails >= 2 && result.softHintDe
            ? `${result.replyHintDe} (${result.softHintDe})`
            : result.replyHintDe;
        nextHistory = [...nextHistory, { who: "them", text: hedge }];
        setHistory(nextHistory);
        syncInProgress({ phase: "conversation", history: nextHistory }, next, "deutsch_leyla_hedge");
        return;
      }

      // Anke: block Rheinaue early in local fallback; LLM also constrained
      try {
        const res = await fetch("/api/deutsch/talk", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            personId,
            day,
            flags: next.flags,
            history: nextHistory,
            said,
            placeId,
            editorBriefDe: saveRef.current.inProgress?.editorReview?.briefDe,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as { line?: string; flags?: string[] };
          const line =
            data.line ||
            "…";
          // Strip accidental Rheinaue from Anke if not unlocked
          let safe = line;
          if (
            personId === "anke" &&
            !hasFlag(next.flags, "confirm_rheinaue") &&
            /rheinaue/i.test(safe)
          ) {
            safe = "Dazu spekuliere ich nicht. Bring Belege — dann reden wir.";
          }
          nextHistory = [...nextHistory, { who: "them", text: safe }];
          if (Array.isArray(data.flags) && data.flags.length) {
            next = { ...next, flags: addFlags(next.flags, ...data.flags) };
          }
        } else {
          nextHistory = [
            ...nextHistory,
            { who: "them", text: offlineNpcLine(personId, day, next.flags) },
          ];
        }
      } catch {
        nextHistory = [
          ...nextHistory,
          { who: "them", text: offlineNpcLine(personId, day, next.flags) },
        ];
      }

      setHistory(nextHistory);
      syncInProgress({ phase: "conversation", history: nextHistory }, next, "deutsch_talk_turn");
    },
    [day, history, personId, placeId, syncInProgress],
  );

  const doFindEvidence = useCallback(
    (evidenceId: EvidenceId) => {
      const found = findEvidence(saveRef.current.flags, day, evidenceId);
      if (!found) {
        setLastPresentNote("Das findest du hier/jetzt nicht.");
        return;
      }
      const item = evidenceById(evidenceId);
      void commit(
        { ...saveRef.current, flags: found },
        "deutsch_find_evidence",
        { evidenceId },
      );
      setLastPresentNote(item ? `Gefunden: ${item.titleDe}` : "Beleg gefunden.");
    },
    [commit, day],
  );

  const doNoticeTitles = useCallback(() => {
    const nextFlags = noticeMissingTitles(saveRef.current.flags, day);
    if (!nextFlags) {
      setLastPresentNote("Noch nichts Neues an den Titeln — oder schon bemerkt.");
      return;
    }
    void commit({ ...saveRef.current, flags: nextFlags }, "deutsch_notice_titles");
    setLastPresentNote(
      "Du bemerkst: Im Index stehen Titel ohne passende Seiten — Kurzvermerk Bodenbelastung und Vermerk Mieterschutz.",
    );
  }, [commit, day]);

  const doPresent = useCallback(
    (recipeId: PresentRecipeId, evidenceIds: EvidenceId[], targetId: PersonId) => {
      const { outcome, failCounts } = evaluatePresent(
        saveRef.current.flags,
        day,
        { recipeId, evidenceIds, targetId },
        saveRef.current.evidenceFailCounts,
      );
      if (!outcome.ok) {
        void commit({ ...saveRef.current, evidenceFailCounts: failCounts }, "deutsch_present_fail");
        setLastPresentNote(
          outcome.softHintDe ? `${outcome.messageDe} — Hinweis: ${outcome.softHintDe}` : outcome.messageDe,
        );
        return;
      }
      const applied = applyPresentSuccess(saveRef.current.flags, saveRef.current.suspects, day, outcome);
      let next: DeutschSave = {
        ...saveRef.current,
        flags: applied.flags,
        suspects: applied.suspects,
        evidenceFailCounts: failCounts,
      };
      if (outcome.unlockPlaces) {
        next = {
          ...next,
          unlockedPlaces: [
            ...new Set([...next.unlockedPlaces, ...(outcome.unlockPlaces as CityPlaceId[])]),
          ],
        };
      }
      if (outcome.unlockPeople) {
        next = {
          ...next,
          unlockedPeople: [
            ...new Set([...next.unlockedPeople, ...(outcome.unlockPeople as PersonId[])]),
          ],
        };
      }
      // Mira trust → own office after Rheinaue confirm + ethics
      if (hasFlag(next.flags, "confirm_rheinaue")) {
        next = {
          ...next,
          flags: addFlags(next.flags, "unlock_own_office", "mira_ethics"),
          unlockedOfficeRooms: [...new Set([...next.unlockedOfficeRooms, "own_office" as OfficeRoomId])],
        };
      }
      void commit(next, "deutsch_present_ok", { recipeId });
      setLastPresentNote(outcome.successNoteDe);
    },
    [commit, day],
  );

  const petKalle = useCallback(
    (text: string) => {
      const react = reactToDogCommand(text);
      setDogLine(`${react.emote}: ${react.lineDe}`);
      const bond = Math.min(20, saveRef.current.dogBond + react.bondDelta);
      let rooms = saveRef.current.unlockedOfficeRooms;
      let flags = addFlags(saveRef.current.flags, "pet_kalle");
      if (bond >= 3 && !rooms.includes("courtyard")) {
        rooms = [...rooms, "courtyard"];
        flags = addFlags(flags, "unlock_courtyard");
      }
      void commit({ ...saveRef.current, dogBond: bond, unlockedOfficeRooms: rooms, flags }, "deutsch_dog");
    },
    [commit],
  );

  const applyCatchup = useCallback(() => {
    const summary = ankeCatchupSummary(saveRef.current.flags, day);
    if (!summary) return null;
    const flags = applyAnkeCatchup(saveRef.current.flags);
    void commit(
      {
        ...saveRef.current,
        flags,
        unlockedPlaces: [...new Set([...saveRef.current.unlockedPlaces, "archive" as CityPlaceId])],
      },
      "deutsch_anke_catchup",
    );
    return summary;
  }, [commit, day]);

  const unlockAnkeElster = useCallback(() => {
    if (day < 4) return;
    const flags = addFlags(saveRef.current.flags, "unlock_elster_src");
    void commit(
      {
        ...saveRef.current,
        flags,
        unlockedPeople: [...new Set([...saveRef.current.unlockedPeople, "elster_src" as PersonId])],
        unlockedPlaces: [...new Set([...saveRef.current.unlockedPlaces, "amt_phone" as CityPlaceId])],
      },
      "deutsch_unlock_elster",
    );
    setLastPresentNote("Anke gibt dir die Nummer ihrer alten Elster-Quelle.");
  }, [commit, day]);

  const applyOpinionDeltas = useCallback(
    (
      base: DeutschSave,
      deltas: { personId: string; delta: number; noteDe: string }[],
    ): DeutschSave => {
      let notebooks = { ...base.notebooks };
      for (const d of deltas) {
        const nb = notebooks[d.personId];
        if (!nb) continue;
        const score = Math.min(3, Math.max(-3, (nb.opinion.score || 0) + d.delta)) as OpinionScore;
        notebooks = {
          ...notebooks,
          [d.personId]: {
            ...nb,
            opinion: {
              ...nb.opinion,
              score,
              label:
                score >= 2 ? "warm" : score >= 1 ? "ally" : score <= -2 ? "hostile" : score < 0 ? "wary" : "transactional",
              notes: [
                ...nb.opinion.notes,
                {
                  id: `op_${Date.now()}_${d.personId}`,
                  at: new Date().toISOString(),
                  day,
                  source: "writing" as const,
                  textDe: d.noteDe,
                },
              ],
              lastUpdatedDay: day,
              lastUpdatedAt: new Date().toISOString(),
            },
          },
        };
      }
      return { ...base, notebooks };
    },
    [day],
  );

  const submitWriting = useCallback(
    async (text: string, textsorte: Textsorte, secondaryText?: string) => {
      const brief = plan.writingBrief;
      const pass = (saveRef.current.inProgress?.writingPass ?? 0) + 1;
      type ScoreBand = "publish" | "revise";
      let band: ScoreBand = "publish";
      let feedback = "Textsorte getroffen. Register okay für den Desk.";
      let editorId: PersonId = "mira";
      let editorBriefDe = "";
      let editorOpeningDe = "";

      try {
        const res = await fetch("/api/deutsch/writing", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            day,
            textsorte,
            text,
            secondaryText,
            flags: saveRef.current.flags,
            promptDe: brief.promptDe,
            pass,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as {
            scoreBand?: ScoreBand;
            feedbackSummary?: string;
            editorId?: PersonId;
            editorBriefDe?: string;
            editorOpeningDe?: string;
          };
          if (data.scoreBand === "publish" || data.scoreBand === "revise") band = data.scoreBand;
          if (data.feedbackSummary) feedback = data.feedbackSummary;
          if (data.editorId === "mira" || data.editorId === "jonas" || data.editorId === "tom") {
            editorId = data.editorId;
          }
          if (data.editorBriefDe) editorBriefDe = data.editorBriefDe;
          if (data.editorOpeningDe) editorOpeningDe = data.editorOpeningDe;
        }
      } catch {
        if (text.trim().length < brief.minChars) {
          band = "revise";
          feedback = "Zu kurz für die Textsorte — bitte erweitern.";
          editorId = "jonas";
          editorBriefDe = "Zu kurz.";
          editorOpeningDe =
            "Das ist zu dünn für die Spalte. Schreib ordentlich aus — Streitfrage, Stimmen, Schluss.";
        }
      }

      // Diegetic shortfall: editor walks over — no reject banner. Same-day revise.
      if (band === "revise") {
        const opening =
          editorOpeningDe ||
          "Komm kurz rüber. Das Stück ist noch nicht druckreif — ich sag dir warum.";
        const nextHistory = [{ who: "them" as const, text: opening }];
        const editorReview = {
          personId: editorId,
          briefDe: editorBriefDe || feedback.slice(0, 400),
          openingDe: opening,
          returnToWriting: true,
        };
        const before = saveRef.current;
        talkBaselineRef.current = {
          flags: [...before.flags],
          people: [...before.unlockedPeople],
          places: [...before.unlockedPlaces],
          notebookUnlocked: Boolean(before.notebooks[editorId]?.unlocked),
        };
        setPersonId(editorId);
        setHistory(nextHistory);
        setPlaceId("office");
        setOfficeRoomId(editorId === "tom" ? "layout_bay" : editorId === "jonas" ? "open_desk" : "konferenz");
        setPhase("conversation");
        const next = syncInProgress(
          {
            phase: "conversation",
            personId: editorId,
            history: nextHistory,
            writingPass: pass,
            draftText: text,
            secondaryDraftText: secondaryText,
            editorReview,
            placeId: "office",
            officeRoomId: editorId === "tom" ? "layout_bay" : editorId === "jonas" ? "open_desk" : "konferenz",
          },
          saveRef.current,
        );
        // Seed editor notebook unlock if needed
        const person = personById(editorId);
        if (person && next.notebooks[editorId] && !next.notebooks[editorId].unlocked) {
          void commit(
            {
              ...next,
              notebooks: {
                ...next.notebooks,
                [editorId]: unlockNotebookName(next.notebooks[editorId], person),
              },
              unlockedPeople: [...new Set([...next.unlockedPeople, editorId])],
            },
            "deutsch_editor_review",
            { day, pass, editorId },
          );
        } else {
          void commit(next, "deutsch_editor_review", { day, pass, editorId });
        }
        return false;
      }

      // PUBLISH path — day gate is publishing, not mere submit.
      let flags = saveRef.current.flags;
      let judgement: PublishJudgement | undefined;
      let aftermath: AftermathBeat[] = [];
      let nextSave: DeutschSave = { ...saveRef.current };

      if (day === 7 || textsorte === "investigativ_publish") {
        try {
          const gmRes = await fetch("/api/deutsch/gm", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              day,
              text,
              secondaryText,
              flags: nextSave.flags,
              textsorte,
            }),
          });
          if (gmRes.ok) {
            const gm = (await gmRes.json()) as {
              sensationalist?: boolean;
              claimsSupported?: boolean;
              fairToSources?: boolean;
              toneMeasured?: boolean;
              summaryDe?: string;
              consequenceLines?: string[];
              opinionDeltas?: { personId: string; delta: number; noteDe: string }[];
              smsBeats?: {
                threadId: string;
                titleDe: string;
                from: string;
                textDe: string;
                personId?: string;
              }[];
            };
            judgement = {
              sensationalist: Boolean(gm.sensationalist),
              claimsSupported: Boolean(gm.claimsSupported),
              fairToSources: Boolean(gm.fairToSources),
              toneMeasured: Boolean(gm.toneMeasured),
              summaryDe: gm.summaryDe ?? "",
              consequenceLines: gm.consequenceLines ?? [],
            };
            aftermath = (gm.consequenceLines ?? []).map((line, i) => ({
              id: `aftermath_${day}_${i}`,
              kind: judgement!.sensationalist || !judgement!.claimsSupported ? "backlash" : "praise",
              textDe: line,
            }));
            if (Array.isArray(gm.opinionDeltas) && gm.opinionDeltas.length) {
              nextSave = applyOpinionDeltas(nextSave, gm.opinionDeltas);
            }
            if (Array.isArray(gm.smsBeats)) {
              const extra: SmsThread[] = gm.smsBeats.map((b) => ({
                id: b.threadId,
                titleDe: b.titleDe,
                personId: b.personId as PersonId | undefined,
                unread: true,
                messages: [
                  {
                    id: `${b.threadId}_1`,
                    from: b.from,
                    textDe: b.textDe,
                    at: new Date().toISOString(),
                    day,
                  },
                ],
              }));
              const merged = [...extra, ...nextSave.smsThreads.filter((t) => !extra.some((e) => e.id === t.id))];
              nextSave = { ...nextSave, smsThreads: merged };
            }
            if (judgement.summaryDe) {
              feedback = `${feedback}\n\n— Nachspiel —\n${judgement.summaryDe}\n${(judgement.consequenceLines ?? []).join("\n")}`;
            }
          }
        } catch {
          console.warn("[deutsch] gm aftermath failed");
        }
      }

      const writings = [
        ...nextSave.writings.filter((w) => !(w.day === day && w.scoreBand === "revise")),
        {
          day,
          textsorte,
          submittedText: text,
          feedbackSummary: feedback,
          scoreBand: "publish" as const,
          judgement,
        },
      ];
      if (secondaryText && brief.secondaryBrief) {
        writings.push({
          day,
          textsorte: brief.secondaryBrief.textsorte,
          submittedText: secondaryText,
          feedbackSummary: feedback,
          scoreBand: "publish",
        });
      }

      if (day === 1) flags = addFlags(flags, "wrote_day_1");
      if (day === 2) flags = addFlags(flags, "wrote_day_2");
      if (day === 3) flags = addFlags(flags, "wrote_day_3");
      if (day === 4) flags = addFlags(flags, "wrote_day_4");
      if (day === 5) flags = addFlags(flags, "wrote_day_5");
      if (day === 6) flags = addFlags(flags, "wrote_day_6_book", "wrote_day_6_draft", "mira_greenlight");
      if (day === 7) flags = addFlags(flags, "wrote_day_7", "published_story");

      nextSave = {
        ...nextSave,
        flags,
        writings,
        aftermath: aftermath.length ? aftermath : nextSave.aftermath ?? [],
        lastJudgement: judgement ?? nextSave.lastJudgement ?? null,
      };
      setWritingFeedback(feedback);
      setPhase("eod_feedback");
      syncInProgress(
        {
          phase: "eod_feedback",
          writingPass: pass,
          draftText: undefined,
          secondaryDraftText: undefined,
          editorReview: undefined,
        },
        nextSave,
        "deutsch_writing_publish",
      );
      return true;
    },
    [applyOpinionDeltas, day, plan.writingBrief, syncInProgress],
  );

  const completeDay = useCallback(() => {
    // End-day gate is publishing (wrote_* / published_story already set on publish path).
    const writingFlags = plan.requiredFlags.filter((f) => f.startsWith("wrote_"));
    const publishedOk = writingFlags.every((f) => hasFlag(saveRef.current.flags, f));
    if (!publishedOk && day < DEUTSCH_MAX_DAY) {
      setLastPresentNote("Noch nicht veröffentlicht — Desk-Gespräch, dann überarbeiten und publishen.");
      setPhase("writing");
      syncInProgress({ phase: "writing" });
      return;
    }
    if (day === DEUTSCH_MAX_DAY && !hasFlag(saveRef.current.flags, "published_story")) {
      setLastPresentNote("Der Tag endet erst mit Publish.");
      setPhase("writing");
      syncInProgress({ phase: "writing" });
      return;
    }

    const finished = Math.min(DEUTSCH_MAX_DAY, day);
    let next: DeutschSave = {
      ...saveRef.current,
      day: finished,
      inProgress: null,
    };
    if (finished >= DEUTSCH_MAX_DAY) {
      void commit(next, "deutsch_day_complete", { day: finished });
      setPhase("close");
      setWritingFeedback(null);
      return;
    }
    const nextPlay = Math.min(DEUTSCH_MAX_DAY, finished + 1);
    const unlocked = applyPlayDayUnlocks(
      next.flags,
      next.unlockedPlaces,
      next.unlockedPeople,
      nextPlay,
    );
    next = {
      ...next,
      flags: unlocked.flags,
      unlockedPlaces: unlocked.unlockedPlaces as CityPlaceId[],
      unlockedPeople: unlocked.unlockedPeople as PersonId[],
      inProgress: {
        day: nextPlay,
        phase: "hub",
        placeId: "office",
        officeRoomId: "open_desk",
        history: [],
        writingPass: 0,
        draftText: undefined,
        secondaryDraftText: undefined,
        updatedAt: new Date().toISOString(),
      },
    };
    if (nextPlay === 1) next = seedDay1Sms(next);
    void commit(next, "deutsch_day_complete", { day: finished, nextPlay });
    setPhase("hub");
    setWritingFeedback(null);
    setLastPresentNote(null);
    setPlaceId("office");
    setOfficeRoomId("open_desk");
    setPersonId(null);
    setHistory([]);
  }, [commit, day, plan.requiredFlags, syncInProgress]);

  const goWriting = useCallback(() => {
    const writingFlags = plan.requiredFlags.filter((f) => f.startsWith("wrote_"));
    const mysteryOk = investigationEnough(
      save.flags,
      plan.requiredFlags,
      writingFlags[0] ?? "wrote_day_1",
    );
    if (!mysteryOk) {
      setLastPresentNote("Untersuchung noch nicht weit genug — Belege sammeln und vorlegen.");
      return;
    }
    setPhase("writing");
    const prev = saveRef.current.inProgress;
    syncInProgress({
      phase: "writing",
      placeId: "office",
      officeRoomId: "konferenz",
      personId: undefined,
      history: [],
      draftText: prev?.draftText,
      secondaryDraftText: prev?.secondaryDraftText,
      writingPass: prev?.writingPass ?? 0,
    });
  }, [plan.requiredFlags, save.flags, syncInProgress]);

  const evidence = ownedEvidence(save.flags);
  const unreadSms = save.smsThreads.filter((t) => t.unread).length;
  const catchupText = ankeCatchupSummary(save.flags, day);

  return {
    loaded,
    save,
    day,
    plan,
    phase,
    placeId,
    officeRoomId,
    personId,
    history,
    sheet,
    setSheet,
    lastPresentNote,
    dogLine,
    reviewPayload,
    reviewLoading,
    writingFeedback,
    evidence,
    unreadSms,
    catchupText,
    mapTutorialOpen,
    mapTutorialReplay,
    maxDay: DEUTSCH_MAX_DAY,
    startDay,
    enterExplore,
    setExploreMap: (open: boolean) => {
      syncInProgress({ phase: "explore", officePlan: open });
    },
    finishTutorial,
    travelOffice,
    travelCity,
    readSms,
    sendSms,
    startTalk,
    leaveTalk,
    dismissReview,
    sendTalk,
    doFindEvidence,
    doNoticeTitles,
    doPresent,
    petKalle,
    applyCatchup,
    unlockAnkeElster,
    submitWriting,
    completeDay,
    goWriting,
    saveWritingDraft,
    openMapSheet,
    maybeOpenMapTutorial,
    dismissMapTutorial,
  };
}

function offlineNpcLine(personId: PersonId, day: number, flags: string[]): string {
  switch (personId) {
    case "clerk":
      return hasFlag(flags, "clerk_named_steen")
        ? "Die interne Ablage bleibt intern. Herr Steen hat die Entnahme veranlasst."
        : "Die Akte Hafenhalle ist vollständig, wie sie hier vorliegt.";
    case "mira":
      return "Na super. Noch ein Tag ohne Aufmacher. Bring mir etwas, das wir drucken können — ohne Quellen zu verbrennen.";
    case "anke":
      return day >= 2 && !hasFlag(flags, "archive_flipped")
        ? "Du warst noch nicht im Archiv? Karte → Treppe → UG Lesesaal. Schau selbst. Käufer rate ich nicht."
        : "Zeig mir Papiere, keine Theorien.";
    case "jonas":
      return hasFlag(flags, "suspect_board_open")
        ? "Vier Namen an der Wand. Streich nur mit Beleg — sonst bleibt das Wunschdenken."
        : "Alles klar. Hör dich um, aber vorsichtig — und bring mir was Belastbares.";
    case "tom":
      return "Deadline. Kalle nicht mit Layout-Kleber füttern. Sonst: später.";
    case "steen":
      return "Dazu liegt öffentlich alles Nötige vor. Weitere Auskünfte erteile ich nicht.";
    case "bibli":
      return "Lokalteil und Gesellschaftsanzeigen sind im Lesesaal gebunden. Viel Erfolg beim Blättern.";
    case "elster_src":
      return "Intern: Hafenhalle nicht weiterverfolgt. Shortlist kann ich teilen — unsere eigene Ablehnung.";
    case "boden":
      return "Retest nur für die genannte Parzelle. Andere Mandanten kommentiere ich nicht.";
    case "tenant_a":
    case "tenant_b":
      return "Der Mieterschutz-Vermerk? Da stand was von Druck und kurzen Fristen. Genau so erinnern wir uns.";
    default:
      return "Mhm. Erzähl weiter — auf Deutsch, bitte.";
  }
}
