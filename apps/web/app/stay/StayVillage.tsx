"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { hideStayNpcText } from "@/lib/stay/answers";
import { fundStaySaveForPlace, hostDone as hostSlotDone } from "@/lib/stay/engine";
import { bringBackPhrases, stayDayRepetition, staySlotPlan } from "@/lib/stay/repetition";
import { entryFor } from "@/lib/stay/save";
import type { StayHelpOverrides } from "@/lib/stay/help";
import { eurosInWordsStay, neededForPlace, topUpWallet } from "@/lib/stay/money";
import { stayPack } from "@/lib/stay/packs";
import {
  addStayPhrase,
  emptyStaySave,
  loadStayLocal,
  mergeStaySaves,
  persistStayLocal,
  preferStaySave,
} from "@/lib/stay/save";
import type { StayAddress, StayGrammarLesson, StayPack, StayRecipe, StaySave, StayTrackId, StayTurn, StayVillagePhase } from "@/lib/stay/types";
import { applyGates, catalogFor, eveningDishFor, pendingEvent, personById, placeById, recipeById, recipeTotal, recordAssessment, suggestRecipe } from "@/lib/stay/world";
import { StayArt } from "./StayArt";
import { StayBringBack } from "./StayBringBack";
import { StayConversation, type StayTalkShopEvent } from "./StayConversation";
import { StayHomeMeal } from "./StayHomeMeal";
import { StaySceneReview } from "./StaySceneReview";
import { StayLessons } from "./StayLessons";
import { StayOuting } from "./StayOuting";
import { StayKitchen, StayCounterShop, StayGrocer, StayMarket } from "./StayShopScenes";
import { StayPhrasebook } from "./StayPhrasebook";
import { StaySignUpForm } from "./StaySignUpForm";
import { StaySelectionMenu } from "./StaySelectionMenu";
import { StaySkills } from "./StaySkills";
import { StayWallet } from "./StayWallet";

type Phase = StayVillagePhase;

const HOSTISH_PHASES: StayVillagePhase[] = ["arrival", "morning", "family", "sick"];

function sceneForKind(pack: StayPack, kind: Phase, errandId: string): StayVillagePhase {
  const place = placeById(pack, errandId);
  if (!place) return kind;
  if (place.kind === "cafe") return "cafe";
  if (place.kind === "bakery") return "bakery";
  if (place.kind === "grocer") return "grocer";
  if (place.kind === "market") return "market";
  if (place.kind === "pharmacy") return "pharmacy";
  if (place.kind === "friends") return "friends";
  if (place.kind === "restaurant" || place.kind === "formal") return "restaurant";
  if (place.kind === "park" || place.kind === "cinema" || place.kind === "sport") return "outing";
  return kind;
}

export function StayVillage({ track }: { track: StayTrackId }) {
  const pack = stayPack(track);
  const [save, setSave] = useState<StaySave | null>(null);
  const [day, setDay] = useState(1);
  const [phase, setPhaseState] = useState<Phase>("arrival");
  const phaseRef = useRef<Phase>("arrival");
  const setPhase = (next: Phase) => {
    phaseRef.current = next;
    setPhaseState(next);
  };
  const [placeId, setPlaceId] = useState<string | null>(null);
  const [history, setHistory] = useState<StayTurn[]>([]);
  const [recipe, setRecipe] = useState<StayRecipe | null>(null);
  const [cashNote, setCashNote] = useState("");
  const [error, setError] = useState("");
  const [finishing, setFinishing] = useState(false);
  const [handout, setHandout] = useState(false);
  const [bookOpen, setBookOpen] = useState(false);
  const [listenConfirm, setListenConfirm] = useState(false);
  const [lessonsOpen, setLessonsOpen] = useState(false);
  const [practiceNote, setPracticeNote] = useState("");
  const [exitUnlocked, setExitUnlocked] = useState(false);
  const [friendsFormDone, setFriendsFormDone] = useState(false);
  const [friendIndex, setFriendIndex] = useState(0);
  const [sawFamily, setSawFamily] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewLines, setReviewLines] = useState<StayTurn[]>([]);
  const [reviewScene, setReviewScene] = useState("host");
  const [reviewContinue, setReviewContinue] = useState("Continue");
  const [reviewUnlocks, setReviewUnlocks] = useState<string[]>([]);
  const [archivedLines, setArchivedLines] = useState<StayTurn[]>([]);
  const [walkKind, setWalkKind] = useState<Phase>("cafe");
  const [walkCash, setWalkCash] = useState(0);
  const [setupOpen, setSetupOpen] = useState(true);
  const [afterOuting, setAfterOuting] = useState(false);
  const afterReview = useRef<() => void>(() => {});
  const unlockedAtScene = useRef<string[]>([]);
  const saveRef = useRef<StaySave | null>(null);
  const [portalReady, setPortalReady] = useState(false);
  useEffect(() => {
    setPortalReady(true);
  }, []);

    const persist = useCallback(
    async (next: StaySave, event: string) => {
      const isReset = event.endsWith("_reset");
      const base = saveRef.current ?? next;
      const merged = applyGates(isReset ? next : mergeStaySaves(base, next), pack);
      saveRef.current = merged;
      setSave(merged);
      persistStayLocal(track, merged);
      await fetch("/api/save", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ game: track, save: merged, event }),
      }).catch(() => {});
    },
    [pack, track],
  );

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const local = loadStayLocal(track);
        const res = await fetch(`/api/save?game=${track}`);
        const data = res.ok ? await res.json() : null;
        const { parseStaySave } = await import("@/lib/stay/save");
        const cloud = parseStaySave(data?.save ?? data, track);
        const merged = preferStaySave(local, cloud) ?? emptyStaySave(track, pack.places[0].id);
        const todayRes = await fetch(`/api/stay/${track}/today`);
        const today = todayRes.ok ? await todayRes.json().catch(() => null) : null;
        if (cancelled) return;
        if (today && today.placed === false) {
          window.location.replace(pack.placementHref);
          return;
        }
        const play = today?.day ?? Math.min(28, merged.day + 1);
        setDay(play);
        const row = pack.plan.find((plan) => plan.day === play);
        if (row?.cook) {
          const lastCooked = merged.cooked.at(-1);
          setRecipe((lastCooked && recipeById(pack, lastCooked)) || suggestRecipe(pack, merged.cooked));
        }
        const pending = merged.inProgress;
        const entry = (today?.entry as { hostDoneAt?: string | null; villageDoneAt?: string | null } | undefined) ??
          entryFor(merged, play);
        const hostFinished = hostSlotDone(entry);
        let nextSave = applyGates(merged, pack);
        const fundPlace = (placeId: string) => {
          const target = placeById(pack, placeId);
          const dish = row?.cook ? suggestRecipe(pack, nextSave.cooked) : null;
          const total =
            dish && (target?.kind === "grocer" || target?.kind === "market") ? recipeTotal(pack, dish.id) : 0;
          const funded = fundStaySaveForPlace(nextSave, pack, placeId, total);
          if (funded.added) {
            nextSave = funded.save;
            setWalkCash(funded.added);
            setCashNote(`+${Math.round(funded.added / 100)} € from the host`);
          }
          return funded.added;
        };
        if (pending && pending.day === play && pending.villagePhase) {
          setPhase(pending.villagePhase);
          setPlaceId(pending.placeId);
          setHistory(pending.history);
          if (pending.villagePhase === "walk") {
            setWalkKind(sceneForKind(pack, "walk", pending.placeId ?? ""));
          }
          if (pending.villagePhase === "friends" && pending.history.length) setFriendsFormDone(true);
          const midShop =
            pending.counter?.length ||
            (pending.history.length > 0 &&
              (pending.villagePhase === "cafe" ||
                pending.villagePhase === "bakery" ||
                pending.villagePhase === "grocer" ||
                pending.villagePhase === "market" ||
                pending.villagePhase === "pharmacy" ||
                pending.villagePhase === "restaurant"));
          if (midShop) {
            setSetupOpen(false);
          } else if (hostFinished && pending.villagePhase !== "morning" && pending.villagePhase !== "arrival" && pending.villagePhase !== "family" && pending.villagePhase !== "sick") {
            setSetupOpen(true);
          }
          if (pending.placeId && pending.villagePhase !== "morning" && pending.villagePhase !== "arrival" && pending.villagePhase !== "family" && pending.villagePhase !== "kitchen" && pending.villagePhase !== "homemeal") {
            fundPlace(pending.placeId);
          }
        } else if (!hostFinished) {
          const event = staySlotPlan(track, play, "c1").event;
          if (event === "sick") setPhase("sick");
          else if (!merged.address) setPhase("arrival");
          else setPhase("morning");
        } else if (!entry.villageDoneAt) {
          const errand = row?.errandPlaceId ?? pack.morningPlaceId;
          fundPlace(errand);
          setPlaceId(errand);
          setWalkKind(sceneForKind(pack, "walk", errand));
          setPhase("walk");
          setSetupOpen(true);
        } else {
          setAfterOuting(true);
        }
        saveRef.current = nextSave;
        setSave(nextSave);
        if (nextSave.wallet !== merged.wallet) {
          void persist(nextSave, `${track}_cash`);
        }
      } catch {
        if (cancelled) return;
        const fallback = loadStayLocal(track) ?? emptyStaySave(track, pack.places[0].id);
        const gated = applyGates(fallback, pack);
        setDay(Math.min(28, fallback.day + 1));
        saveRef.current = gated;
        setSave(gated);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [pack, track]);

  const tpl = pack.plan.find((row) => row.day === day) ?? pack.plan[0];
  const host = pack.people.find((p) => p.id === pack.hostId)!;
  const place = placeById(pack, placeId ?? tpl.errandPlaceId);
  const lesson = pack.grammar.find((g) => g.id === tpl.grammarLessonId);

  const hideScene =
    phase === "morning" || phase === "arrival"
      ? "host"
      : phase === "family" || phase === "sick" || phase === "friends" || phase === "outing"
        ? phase
        : place?.id ?? phase;
  const hideVisits =
    phase === "family" || phase === "sick" || phase === "friends" || phase === "outing" ? 0 : (save?.visits[place?.id ?? ""] ?? 0);
  const hideText = hideStayNpcText(day, hideScene, save?.listeningMode ?? "auto", hideVisits);

  function absorbShop(event: StayTalkShopEvent) {
    if (!save) return;
    let next = save;
    for (const phrase of event.phrases ?? []) next = addStayPhrase(next, phrase.native, phrase.en, place?.id ?? phase, day);
    if (event.notes?.length) next = { ...next, teacherNotes: [...next.teacherNotes, ...event.notes].slice(-40) };
    if (event.invited) {
      const friend = pack.friendIds[friendIndex] ?? pack.friendIds[0];
      next = { ...next, pendingInvite: { friendId: friend, outing: event.invited }, unlocked: [...new Set([...next.unlocked, event.invited])] };
    }
    const lines = history.filter((t) => t.who === "you").map((t) => t.text);
    next = recordAssessment(next, pack, place?.id ?? "host", day, lines);
    void persist(next, `${track}_talk`);
  }

  function onHistory(nextHist: StayTurn[]) {
    setHistory(nextHist);
    const curr = saveRef.current ?? save;
    if (!curr) return;
    const playerLines = nextHist.filter((t) => t.who === "you").map((t) => t.text);
    void persist(
      {
        ...curr,
        playerLines: [...curr.playerLines, ...playerLines].slice(-40),
        memories: placeId ? { ...curr.memories, [place?.npcId ?? host.id]: nextHist.slice(-40) } : curr.memories,
        inProgress: {
          day,
          phase: HOSTISH_PHASES.includes(phaseRef.current) ? "village_host" : "village_place",
          villagePhase: phaseRef.current,
          placeId,
          history: nextHist,
          counter: curr.inProgress?.counter,
          paidCents: curr.inProgress?.paidCents,
          updatedAt: new Date().toISOString(),
        },
      },
      `${track}_talk`,
    );
  }

  function persistCounter(counter: { id: string; qty: number }[]) {
    const curr = saveRef.current ?? save;
    if (!curr) return;
    void persist(
      {
        ...curr,
        inProgress: {
          day,
          phase: HOSTISH_PHASES.includes(phaseRef.current) ? "village_host" : "village_place",
          villagePhase: phaseRef.current,
          placeId,
          history: curr.inProgress?.history ?? history,
          counter,
          paidCents: curr.inProgress?.paidCents,
          updatedAt: new Date().toISOString(),
        },
      },
      `${track}_counter`,
    );
  }

  function goPlace(id: string, nextPhase?: Phase, viaWalk = true) {
    const target = placeById(pack, id);
    const kind = nextPhase ?? sceneForKind(pack, "walk", id);
    const dish = tpl.cook ? suggestRecipe(pack, save?.cooked ?? []) : recipe;
    if (dish && (target?.kind === "grocer" || target?.kind === "market")) setRecipe(dish);
    const funded = fundStaySaveForPlace(
      save ?? emptyStaySave(track, pack.places[0].id),
      pack,
      id,
      dish && (target?.kind === "grocer" || target?.kind === "market") ? recipeTotal(pack, dish.id) : 0,
    );
    const topped = { wallet: funded.save.wallet, added: funded.added };
    if (topped.added) setCashNote(`+${Math.round(topped.added / 100)} € from the host`);
    setWalkCash(topped.added);
    const enterPhase: Phase = viaWalk ? "walk" : kind;
    if (save) {
      void persist(
        {
          ...save,
          wallet: topped.wallet,
          memories: { ...save.memories, [host.id]: history.slice(-40) },
          inProgress: {
            day,
            phase: "village_place",
            villagePhase: enterPhase,
            placeId: id,
            history: [],
            updatedAt: new Date().toISOString(),
          },
        },
        `${track}_cash`,
      );
    }
    setArchivedLines([]);
    setHistory([]);
    setPlaceId(id);
    setWalkKind(kind);
    setPhase(enterPhase);
    setExitUnlocked(false);
    unlockedAtScene.current = save?.unlocked ?? [];
    if (kind === "friends") {
      setFriendsFormDone(false);
      setFriendIndex(0);
    }
    if (kind === "family") setSawFamily(true);
  }

  function arriveAtDestination() {
    if (save) {
      const funded = placeId ? fundStaySaveForPlace(save, pack, placeId, recipe ? recipeTotal(pack, recipe.id) : 0) : { save, added: 0 };
      if (funded.added) {
        setWalkCash(funded.added);
        setCashNote(`+${Math.round(funded.added / 100)} € from the host`);
      }
      void persist(
        {
          ...funded.save,
          inProgress: {
            day,
            phase: "village_place",
            villagePhase: walkKind,
            placeId,
            history: [],
            updatedAt: new Date().toISOString(),
          },
        },
        `${track}_walk`,
      );
    }
    setPhase(walkKind);
    setSetupOpen(true);
  }

  function applyVillageOverrides(overrides: StayHelpOverrides) {
    if (overrides.unlockExit || overrides.markPaid) setExitUnlocked(true);
    if (overrides.topUpCents && save) {
      void persist({ ...save, wallet: save.wallet + overrides.topUpCents }, `${track}_help_topup`);
    }
  }

  function topUpFromHelp(cents: number) {
    if (!save) return;
    void persist({ ...save, wallet: save.wallet + cents }, `${track}_help_topup`);
  }

  function showReview(scene: string, then: () => void, continueLabel = "Continue", lines?: StayTurn[]) {
    const snapshot = lines ?? [...archivedLines, ...history];
    if (!snapshot.some((turn) => turn.who === "you")) {
      setArchivedLines([]);
      then();
      return;
    }
    const before = new Set(unlockedAtScene.current);
    setReviewUnlocks(
      (save?.unlocked ?? [])
        .filter((id) => !before.has(id) && !id.startsWith("invite") && !id.startsWith("event"))
        .map((id) => placeById(pack, id)?.label)
        .filter((label): label is string => Boolean(label)),
    );
    setReviewLines(snapshot);
    setReviewScene(scene);
    setReviewContinue(continueLabel);
    afterReview.current = () => {
      setArchivedLines([]);
      then();
    };
    setReviewOpen(true);
  }

  const rep = stayDayRepetition(track, day);
  const talkSlot = (): "c1" | "c2" => {
    if (phase === "morning" || phase === "arrival" || phase === "family" || phase === "sick") return "c1";
    if (phase === "kitchen" && rep.c1.cook && !hostSlotDone(entryFor(save ?? emptyStaySave(track, pack.places[0].id), day))) return "c1";
    return "c2";
  };
  const recallPhrases = bringBackPhrases(
    pack,
    staySlotPlan(track, day, talkSlot()).bringBackDays,
    save?.bringBackMisses ?? [],
    4,
  );

  async function completeSlot(slot: "c1" | "c2") {
    if (!save) return;
    setFinishing(true);
    setError("");
    const lines = [...archivedLines, ...history].filter((t) => t.who === "you").map((t) => t.text);
    const res = await fetch(`/api/stay/${track}/complete`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ day, playerLines: [...save.playerLines, ...lines], slot }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      setError(data?.error || pack.chrome.villageNeedSpeech);
      setFinishing(false);
      return;
    }
    if (data?.save) persistStayLocal(track, data.save);
    if (slot === "c1") {
      window.location.href = data?.next?.href ?? pack.grammarHref;
      return;
    }
    setSave(data?.save ?? save);
    setFinishing(false);
    setAfterOuting(true);
    setHistory([]);
    setPhase("morning");
  }

  function goOptionalMeal() {
    if (!recipe) setRecipe(eveningDishFor(pack, null, day));
    setAfterOuting(false);
    setHistory([]);
    setPhase("homemeal");
  }

  const combinedHistory = [...archivedLines, ...history];
  const playerTurns = combinedHistory.filter((t) => t.who === "you").length;
  const friendsCanMove = playerTurns >= 4 || exitUnlocked;
  const canLeaveScene = phase === "friends" ? friendsCanMove : playerTurns >= 2 || exitUnlocked;
  const sickEvent = pack.events.find((event) => event.id === "sick");
  const hostNote =
    phase === "sick"
      ? sickEvent?.intro ?? (pack.id === "espanol" ? "Doña Carmen está en cama. Pide que vayas a la farmacia." : "Frau Keller liegt im Bett. Sie bittet Sie, zur Apotheke zu gehen.")
      : practiceNote || tpl.hostNote;
  const teacher = (save?.teacherNotes ?? []).slice(-6).join("\n");
  const familyEvent = pack.events.find((event) => event.id === "family");
  const inviteFriendId = save?.pendingInvite?.friendId ?? pack.friendIds[0];

  if (!save) {
    return (
      <main className="sj-wrap">
        <p className="sj-sheet">{pack.chrome.loading}</p>
      </main>
    );
  }

  const showSetup =
    setupOpen &&
    recallPhrases.length >= 2 &&
    phase !== "walk" &&
    phase !== "kitchen" &&
    phase !== "arrival" &&
    phase !== "homemeal";
  const hideTalk = afterOuting || showSetup;

  const talkPeople = () => {
    if (phase === "morning" || phase === "homemeal") {
      if (phase === "homemeal" && sawFamily) {
        return [host, personById(pack, pack.familyId)!].filter(Boolean);
      }
      return [host];
    }
    if (phase === "friends") {
      const id = pack.friendIds[friendIndex] ?? pack.friendIds[0];
      const one = personById(pack, id);
      return one ? [one] : pack.people.filter((p) => pack.friendIds.includes(p.id)).slice(0, 1);
    }
    if (phase === "family") return [host, personById(pack, pack.familyId)!].filter(Boolean);
    if (phase === "sick") return [host];
    if (place) {
      const npc = personById(pack, place.npcId) ?? host;
      return [npc];
    }
    return [host];
  };

  const doneAction = canLeaveScene && phase !== "friends"
    ? [
        {
          id: "done",
          label:
            phase === "morning" || phase === "family" || phase === "sick"
              ? "Finish breakfast →"
              : "Finish the outing →",
          primary: true,
          onClick: () => {
            const proceed = () => {
              if (phase === "morning") {
                const planned = staySlotPlan(track, day, "c1");
                if (planned.event === "family" && !sawFamily) {
                  setHistory([]);
                  setSawFamily(true);
                  setPhase("family");
                  return;
                }
                if (planned.event === "sick") {
                  const topped = topUpWallet(save.wallet, neededForPlace("pharmacy"));
                  void persist({ ...save, wallet: topped.wallet }, `${track}_cash`);
                  setHistory([]);
                  setPhase("sick");
                  return;
                }
                if (planned.cook) {
                  const dish = suggestRecipe(pack, save.cooked);
                  setRecipe(dish);
                  setHistory([]);
                  setPhase("kitchen");
                  return;
                }
                void completeSlot("c1");
                return;
              }
              if (phase === "family" || phase === "sick") {
                void completeSlot("c1");
                return;
              }
              if ((phase === "grocer" || phase === "market") && (rep.c2.cook || recipe)) {
                setPhase("kitchen");
                setHistory([]);
                return;
              }
              void completeSlot("c2");
            };
            showReview(phase === "morning" || phase === "family" || phase === "sick" ? "host" : phase, proceed);
          },
        },
      ]
    : [];

  function pay(cents: number, labels?: string[]) {
    if (!save) return false;
    if (save.wallet < cents) {
      setError(pack.id === "espanol" ? "No hay bastante dinero." : "Nicht genug Geld.");
      return false;
    }
    void persist(
      {
        ...save,
        wallet: save.wallet - cents,
        basket: [],
        lastPay: {
          cents,
          labels: labels ?? save.basket.map((row) => `${row.qty}× ${row.id}`),
          placeId: placeId ?? place?.id ?? "",
          at: new Date().toISOString(),
        },
      },
      `${track}_pay`,
    );
    setCashNote("");
    return true;
  }

  return (
    <main className="sj-wrap">
      <StaySelectionMenu
        pack={pack}
        onKeep={(native) => {
          const next = addStayPhrase(save, native, "", phase, day);
          void persist(next, `${track}_phrase`);
        }}
      />
      <header className="mb-3 flex items-center justify-between gap-3 text-[#fbf7ee]">
        <p className="text-sm font-semibold uppercase tracking-[0.18em]">
          {phase === "arrival" ? "Evening" : `Day ${day} of 28`}
        </p>
        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            aria-pressed={hideText}
            title="Host words stay hidden. More of the town hides its words as the weeks go on. Turning this off limits listening progress."
            className="min-h-11 px-1 text-sm font-semibold underline"
            onClick={() => {
              if (hideStayNpcText(day, "host", save.listeningMode) && save.listeningMode !== "off") {
                setListenConfirm(true);
                return;
              }
              const nextMode = save.listeningMode === "off" ? "on" : "off";
              void persist(
                { ...save, listeningMode: nextMode, listening: nextMode !== "off", readText: nextMode === "off" },
                `${track}_listen`,
              );
            }}
          >
            {hideText ? "Listening" : "Reading"}
          </button>
          <details className="relative">
            <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold underline">{pack.chrome.more}</summary>
            <div className="absolute right-0 z-30 mt-2 flex w-[min(14rem,calc(100vw-1.5rem))] flex-col gap-1 rounded-xl bg-[#fbf7ee] p-2 text-[#231b12] shadow-lg">
              <p className="px-2 py-1 text-sm text-[#6e563a]">{pack.town} · {pack.chrome.wallet}</p>
              <button type="button" className="min-h-11 rounded-lg px-2 py-2 text-left text-sm font-semibold hover:bg-black/5" onClick={() => setLessonsOpen(true)}>
                {pack.chrome.lessons}
              </button>
              <button type="button" className="min-h-11 rounded-lg px-2 py-2 text-left text-sm font-semibold hover:bg-black/5" onClick={() => setBookOpen(true)}>
                {pack.chrome.phrasebook} ({save.phrases.length})
              </button>
              <a href={`/${track}/coach`} className="flex min-h-11 items-center rounded-lg px-2 py-2 text-sm font-semibold hover:bg-black/5">
                {pack.chrome.coach}
              </a>
              <a href={`/${track}/review`} className="flex min-h-11 items-center rounded-lg px-2 py-2 text-sm font-semibold hover:bg-black/5">
                {pack.chrome.review}
              </a>
              <a href={`/${track}/translate`} className="flex min-h-11 items-center rounded-lg px-2 py-2 text-sm font-semibold hover:bg-black/5">
                {pack.chrome.translate}
              </a>
              {lesson ? (
                <button type="button" className="min-h-11 rounded-lg px-2 py-2 text-left text-sm font-semibold hover:bg-black/5" onClick={() => setHandout(true)}>
                  Handout
                </button>
              ) : null}
              <a href={pack.href} className="flex min-h-11 items-center rounded-lg px-2 py-2 text-sm font-semibold hover:bg-black/5">
                {pack.chrome.leave}
              </a>
              <button
                type="button"
                className="rounded-lg px-2 py-2 text-left text-sm font-semibold hover:bg-black/5"
                onClick={() => {
                  if (window.confirm("Start the stay over? Your progress and phrasebook will be reset.")) {
                    const fresh = emptyStaySave(track, pack.places[0].id);
                    persistStayLocal(track, fresh);
                    void persist(fresh, `${track}_reset`);
                    window.location.reload();
                  }
                }}
              >
                {pack.chrome.startOver}
              </button>
            </div>
          </details>
        </div>
      </header>
      <StayWallet pack={pack} cents={save.wallet} note={cashNote} lastPay={save.lastPay} />
      <StaySkills save={save} />
      {listenConfirm ? (
        <div className="sj-sheet mb-3">
          <p>Turn listening mode off? NPC text will show again.</p>
          <button
            type="button"
            className="mt-2 min-h-11 rounded-xl bg-[#231b12] px-4 font-bold text-[#fbf7ee]"
            onClick={() => {
              setListenConfirm(false);
              void persist({ ...save, listeningMode: "off", listening: false, readText: true }, `${track}_listen`);
            }}
          >
            Show text
          </button>
          <button type="button" className="mt-2 ml-2 min-h-11 rounded-xl border border-[#3c2d1e]/25 px-4 font-semibold" onClick={() => setListenConfirm(false)}>
            Keep listening
          </button>
        </div>
      ) : null}
      {handout && lesson ? (
        <section className="sj-sheet mb-3">
          <h2 className="font-serif text-2xl font-bold">{lesson.title}</h2>
          {lesson.keyPoints.map((point) => (
            <p key={point.native} className="mt-2 text-sm">
              <span data-voice={host.character}>{point.native}</span>
              <span className="block text-[#8b5e34]">{point.en}</span>
            </p>
          ))}
          <button type="button" className="mt-3 underline" onClick={() => setHandout(false)}>
            Close
          </button>
        </section>
      ) : null}

      {afterOuting ? (
        <section className="sj-sheet">
          <h2 className="font-serif text-3xl font-bold">Outing done</h2>
          <p className="mt-2 text-[#6e563a]">
            Evening meal at home is extra practice. It does not block the day. Cards close the outing.
          </p>
          <button
            type="button"
            className="mt-5 min-h-14 w-full rounded-2xl bg-[#231b12] text-lg font-bold text-[#fbf7ee]"
            onClick={() => {
              window.location.href = pack.vocabHref;
            }}
          >
            {pack.chrome.vocabCta}
          </button>
          <button
            type="button"
            className="mt-3 min-h-14 w-full rounded-2xl border border-[#3c2d1e]/25 font-bold"
            onClick={goOptionalMeal}
          >
            Stay for dinner (optional)
          </button>
        </section>
      ) : null}

      {!afterOuting && setupOpen && recallPhrases.length >= 2 && phase !== "walk" && phase !== "kitchen" && phase !== "arrival" ? (
        <StayBringBack pack={pack} phrases={recallPhrases} onContinue={() => setSetupOpen(false)} />
      ) : null}

      {phase === "arrival" && !afterOuting ? (
        <>
          <StayArt pack={pack} sceneKind="host" label={host.name} />
          <StayConversation
            key="arrival"
            pack={pack}
            people={[host]}
            placeId="host"
            day={day}
            hostNote={
              pack.id === "espanol"
                ? "Primera noche en casa de Doña Carmen en Carmona. Bienvenida, la casa, las normas, las comidas y usted o tú."
                : "Erster Abend im Haus von Frau Keller in Bacharach. Willkommen, das Haus, die Hausregeln, die Mahlzeiten und Sie oder du."
            }
            memory={(save.memories[host.id] ?? []).map((t) => `${t.who}: ${t.text}`).join("\n")}
            teacher={teacher}
            role="arrival"
            context={
              pack.id === "espanol"
                ? `ARRIVAL. First evening at Doña Carmen's house in Carmona. Welcome the guest, show the house, house rules (shoes, quiet hours, keys), meals (desayuno in the morning, cena late), and the local address: usted vs tú. Speak first as host.`
                : `ARRIVAL. First evening at Frau Keller's house in Bacharach. Welcome the guest, show the house, house rules (shoes, quiet hours, keys), meals (Frühstück, Abendbrot), and the local address: Sie vs du. Speak first as host.`
            }
            history={history}
            onHistory={onHistory}
            onShop={absorbShop}
            speakFirst
            hideText={hideText}
            shopHelp={{ walletCents: save.wallet, scene: "arrival", npcName: host.name }}
            onHelpOverrides={applyVillageOverrides}
            onRestart={setArchivedLines}
          />
          <section className="sj-sheet mt-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[13px] text-[#6e563a]">How to address you:</span>
                {(
                  [
                    ["formal", pack.id === "espanol" ? "Usted" : "Sie"],
                    ["familiar", pack.id === "espanol" ? "Tú" : "Du"],
                    ["hello", pack.id === "espanol" ? "Solo hola" : "Nur hallo"],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    className={`min-h-11 rounded-xl px-4 font-semibold ${
                      save.address === value ? "bg-[#231b12] text-[#fbf7ee]" : "border border-[#3c2d1e]/25"
                    }`}
                    onClick={() =>
                      void persist({ ...(saveRef.current ?? save), address: value satisfies StayAddress }, `${track}_address`)
                    }
                  >
                    {label}
                  </button>
                ))}
              </div>
              {playerTurns >= 3 ? (
                <button
                  type="button"
                  className="min-h-11 rounded-xl bg-[#231b12] px-4 font-bold text-[#fbf7ee]"
                  onClick={() => {
                    const curr = saveRef.current ?? save;
                    const nextAddress = curr.address ?? "hello";
                    void persist({ ...curr, address: nextAddress }, `${track}_address`);
                    showReview("host", () => {
                      setHistory([]);
                      setPhase("morning");
                      const latest = saveRef.current ?? curr;
                      if (latest) {
                        void persist(
                          {
                            ...latest,
                            inProgress: {
                              day,
                              phase: "village_host",
                              villagePhase: "morning",
                              placeId: null,
                              history: [],
                              updatedAt: new Date().toISOString(),
                            },
                          },
                          `${track}_morning`,
                        );
                      }
                    });
                  }}
                >
                  Go upstairs to bed →
                </button>
              ) : (
                <span className="rounded-full border border-amber-900/25 bg-amber-50 px-3 py-1.5 text-[13px] font-medium text-amber-950">
                  Chat with {host.name} first ({playerTurns}/3 turns)
                </span>
              )}
            </div>
          </section>
        </>
      ) : null}

      {!hideTalk && phase === "walk" ? (
        <section className="sj-sheet">
          <StayArt pack={pack} sceneKind="street" label={pack.town} />
          <p className="text-[12px] uppercase tracking-wider text-[#8b5e34]">{pack.town}</p>
          <h2 className="ep-display text-[28px]">
            {walkKind === "outing" && save.pendingInvite
              ? `${placeById(pack, placeId ?? "")?.label ?? pack.town} with ${
                  personById(pack, save.pendingInvite.friendId)?.name ?? (pack.id === "espanol" ? "amigos" : "Freunden")
                }`
              : placeById(pack, placeId ?? "")?.label ?? pack.town}
          </h2>
          {walkCash > 0 ? (
            <p className="mt-2 rounded-lg bg-emerald-900/10 px-3 py-2 text-[15px] text-emerald-950">
              {host.name} handed you {eurosInWordsStay(walkCash, pack.languageCode)} for the outing (Wallet:{" "}
              {eurosInWordsStay(save.wallet, pack.languageCode)}).
            </p>
          ) : null}
          <div className="mt-4">
            <button type="button" className="min-h-11 rounded-xl bg-[#231b12] px-4 font-bold text-[#fbf7ee]" onClick={arriveAtDestination}>
              Step inside →
            </button>
          </div>
        </section>
      ) : null}

      {!hideTalk && phase === "outing" ? (
        <StayOuting
          pack={pack}
          kind={place?.kind === "cinema" ? "cinema" : place?.kind === "sport" ? "sport" : "park"}
          friend={personById(pack, place?.npcId ?? pack.friendIds[0]) ?? host}
          day={day}
          hostNote={hostNote}
          memory={(save.memories[place?.npcId ?? host.id] ?? []).map((t) => `${t.who}: ${t.text}`).join("\n")}
          teacher={teacher}
          history={history}
          onHistory={onHistory}
          onShop={absorbShop}
          hideText={hideText}
          onDone={() => showReview("outing", () => void completeSlot("c2"))}
          formProfile={save.formProfile}
          onFormProfile={(values) => void persist({ ...save, formProfile: values }, `${track}_form`)}
          onHelpOverrides={applyVillageOverrides}
          onRestart={setArchivedLines}
          shopHelp={{ walletCents: save.wallet, scene: "outing", npcName: personById(pack, place?.npcId ?? pack.friendIds[0])?.name }}
        />
      ) : null}

      {!hideTalk && phase === "friends" && !friendsFormDone && history.length === 0 ? (
        <>
          <StayArt pack={pack} sceneKind="friends" label={place?.label ?? pack.friendsPlaceId} />
          <StaySignUpForm
            pack={pack}
            kind="friends"
            initialValues={save.formProfile}
            onSubmit={(values) => {
              void persist({ ...save, formProfile: values }, `${track}_form`);
              setFriendsFormDone(true);
            }}
          />
        </>
      ) : null}

      {!hideTalk && (phase === "morning" || phase === "family" || phase === "sick" || (phase === "friends" && (friendsFormDone || history.length > 0))) ? (
        <>
          {phase === "morning" && pendingEvent(save, pack) ? (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-900/25 bg-amber-50/80 p-3.5">
              <div>
                <p className="text-[16px] font-semibold text-amber-950">
                  {(pendingEvent(save, pack) === "sick" ? sickEvent : familyEvent)?.title}
                </p>
                <p className="mt-0.5 text-[14px] text-amber-900/90">
                  {(pendingEvent(save, pack) === "sick" ? sickEvent : familyEvent)?.intro}
                </p>
              </div>
              <button
                type="button"
                className="min-h-11 rounded-xl bg-[#231b12] px-4 font-bold text-[#fbf7ee]"
                onClick={() => {
                  const event = pendingEvent(save, pack);
                  showReview("host", () => {
                    if (event === "family") {
                      setHistory([]);
                      setSawFamily(true);
                      setPhase("family");
                      return;
                    }
                    if (event === "sick") {
                      const topped = topUpWallet(save.wallet, neededForPlace("pharmacy"));
                      void persist({ ...save, wallet: topped.wallet }, `${track}_cash`);
                      setHistory([]);
                      setPhase("sick");
                    }
                  });
                }}
              >
                {pendingEvent(save, pack) === "sick" ? "Go upstairs to check →" : "Join them at the table →"}
              </button>
            </div>
          ) : null}
          <StayArt
            pack={pack}
            sceneKind={
              phase === "morning"
                ? "host"
                : phase === "family"
                  ? "family"
                  : phase === "sick"
                    ? "sick"
                    : "friends"
            }
            label={
              phase === "morning"
                ? host.name
                : phase === "family"
                  ? familyEvent?.title ?? host.name
                  : phase === "sick"
                    ? pack.events.find((event) => event.id === "sick")?.title ??
                      (pack.id === "espanol" ? "En cama" : "Im Krankenzimmer")
                    : phase === "friends"
                      ? place?.label ?? pack.friendsPlaceId
                      : place?.label ?? host.name
            }
          />
          {phase === "friends" ? (
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/80 px-3 py-2">
              <p className="text-[14px] text-[#8b5e34]">
                Table {friendIndex + 1} of {pack.friendIds.length} · from{" "}
                {talkPeople()[0]?.from ?? placeById(pack, talkPeople()[0]?.placeId ?? "")?.label ?? pack.town}
              </p>
              <span className="rounded-full border border-amber-900/25 bg-amber-50 px-3 py-0.5 text-[12px] font-semibold text-amber-950">
                💬 {Math.min(playerTurns, 4)}/4 turns required
              </span>
            </div>
          ) : null}
          <StayConversation
            key={phase === "friends" ? `${pack.friendIds[friendIndex]}-${friendIndex}` : phase}
            pack={pack}
            people={talkPeople()}
            placeId={phase === "morning" ? "host" : place?.id ?? "host"}
            day={day}
            hostNote={hostNote}
            memory={(save.memories[talkPeople()[0].id] ?? []).map((t) => `${t.who}: ${t.text}`).join("\n")}
            teacher={teacher}
            role={phase === "friends" ? "friends" : phase === "sick" ? "sick" : "host"}
            context={
              phase === "friends"
                ? `${pack.id === "espanol" ? "Intercambio" : "Stammtisch"} day ${day}. Table ${friendIndex + 1} of ${pack.friendIds.length}. ${talkPeople()[0]?.blurb ?? ""}`
                : phase === "morning"
                  ? `MORNING. Day ${day}. Breakfast. They address you as ${
                      save.address === "familiar"
                        ? pack.id === "espanol"
                          ? "tú"
                          : "du"
                        : save.address === "hello"
                          ? pack.id === "espanol"
                            ? "solo hola"
                            : "nur Hallo"
                          : pack.id === "espanol"
                            ? "usted"
                            : "Sie"
                    }. ${practiceNote || tpl.hostNote}`
                  : undefined
            }
            history={history}
            onHistory={onHistory}
            onShop={absorbShop}
            onRestart={setArchivedLines}
            speakFirst
            hideText={hideText}
            shopHelp={{ walletCents: save.wallet, scene: phase, npcName: talkPeople()[0]?.name }}
            onHelpOverrides={applyVillageOverrides}
            actionPrompt={
              phase === "friends" && friendsCanMove
                ? friendIndex + 1 < pack.friendIds.length
                  ? pack.id === "espanol"
                    ? "🔔 ¡Suena la campana! Puedes pasar a la siguiente mesa cuando quieras:"
                    : "🔔 Die Glocke läutet! Sie können zur nächsten Person, wenn Sie bereit sind:"
                  : pack.id === "espanol"
                    ? "🔔 ¡Última campana de la noche! Vuelve a casa cuando quieras:"
                    : "🔔 Letzte Glocke des Abends! Gehen Sie nach Hause, wenn Sie bereit sind:"
                : undefined
            }
            blockedEndReason={
              phase === "friends" && !friendsCanMove
                ? `Chat a little more with ${talkPeople()[0]?.name ?? "this villager"} before moving on (${playerTurns}/4 turns completed).`
                : undefined
            }
            actions={
              phase === "morning" && canLeaveScene
                ? doneAction
                : phase === "friends"
                  ? friendsCanMove
                    ? [
                        ...(friendIndex + 1 >= pack.friendIds.length && save.pendingInvite
                          ? (() => {
                              const invite = save.pendingInvite!;
                              const friendName =
                                personById(pack, invite.friendId ?? inviteFriendId)?.name ??
                                (pack.id === "espanol" ? "amigos" : "Freunden");
                              const preferred = placeById(pack, invite.outing);
                              const rest = pack.places.filter(
                                (p) =>
                                  (p.kind === "cinema" || p.kind === "park" || p.kind === "sport") &&
                                  p.id !== preferred?.id,
                              );
                              return [preferred, ...rest]
                                .filter((p): p is NonNullable<typeof p> => Boolean(p))
                                .map((p, i) => ({
                                  id: `invite-${p.id}`,
                                  label:
                                    pack.id === "espanol"
                                      ? `${p.label} con ${friendName} →`
                                      : `${p.label} mit ${friendName} →`,
                                  primary: false,
                                  onClick: () => showReview("friends", () => goPlace(p.id, "outing")),
                                }));
                            })()
                          : []),
                        {
                          id: "next-friend",
                          label:
                            friendIndex + 1 < pack.friendIds.length
                              ? "Move to next person →"
                              : "Finish speed friending →",
                          primary: true,
                          onClick: () => {
                            showReview("friends", () => {
                              if (friendIndex + 1 < pack.friendIds.length) {
                                setFriendIndex((i) => i + 1);
                                setHistory([]);
                                setExitUnlocked(false);
                                return;
                              }
                              void completeSlot("c2");
                            });
                          },
                        },
                      ]
                    : []
                  : doneAction
            }
          />
        </>
      ) : null}

      {!hideTalk && phase === "restaurant" ? (
        <StayCounterShop
          initialCounter={save.inProgress?.counter}
          initialPaidCents={save.inProgress?.paidCents}
          onCounter={persistCounter}
          pack={pack}
          sceneKind={place?.sceneKind ?? (pack.id === "espanol" ? "tapas" : "gasthaus")}
          label={place?.label ?? "Meal"}
          items={catalogFor(pack, "restaurant")}
          people={talkPeople()}
          placeId={place?.id ?? "host"}
          day={day}
          hostNote={hostNote}
          memory={(save.memories[place?.npcId ?? host.id] ?? []).map((t) => `${t.who}: ${t.text}`).join("\n")}
          teacher={teacher}
          role="waiter"
          history={history}
          onHistory={onHistory}
          onShop={absorbShop}
          hideText={hideText}
          wallet={save.wallet}
          cashNote={cashNote}
          onPay={pay}
          actions={doneAction}
          onTopUp={topUpFromHelp}
          onHelpOverrides={applyVillageOverrides}
          onRestart={setArchivedLines}
        />
      ) : null}

      {!hideTalk && (phase === "cafe" || phase === "bakery" || phase === "pharmacy") ? (
        <StayCounterShop
          initialCounter={save.inProgress?.counter}
          initialPaidCents={save.inProgress?.paidCents}
          onCounter={persistCounter}
          pack={pack}
          sceneKind={phase === "cafe" ? "cafe" : phase === "bakery" ? "bakery" : "pharmacy"}
          label={place?.label ?? phase}
          items={catalogFor(pack, phase === "pharmacy" ? "pharmacy" : "morning")}
          people={talkPeople()}
          placeId={place?.id ?? pack.morningPlaceId}
          day={day}
          hostNote={hostNote}
          memory={(save.memories[place?.npcId ?? ""] ?? []).map((t) => `${t.who}: ${t.text}`).join("\n")}
          teacher={teacher}
          role={phase === "pharmacy" ? "pharmacist" : "baker"}
          history={history}
          onHistory={onHistory}
          onShop={absorbShop}
          hideText={hideText}
          wallet={save.wallet}
          cashNote={cashNote}
          onPay={pay}
          actions={doneAction}
          onTopUp={topUpFromHelp}
          onHelpOverrides={applyVillageOverrides}
          onRestart={setArchivedLines}
        />
      ) : null}

      {!hideTalk && phase === "grocer" ? (
        <StayGrocer
          pack={pack}
          sceneKind="grocer"
          label={place?.label ?? "Shop"}
          items={catalogFor(pack, "grocer")}
          people={talkPeople()}
          placeId={place?.id ?? pack.grocerPlaceId}
          day={day}
          hostNote={hostNote}
          memory={(save.memories[place?.npcId ?? ""] ?? []).map((t) => `${t.who}: ${t.text}`).join("\n")}
          teacher={teacher}
          history={history}
          onHistory={onHistory}
          onShop={absorbShop}
          hideText={hideText}
          wallet={save.wallet}
          cashNote={cashNote}
          onPay={pay}
          initialBasket={save.inProgress?.counter?.length ? save.inProgress.counter : save.basket}
          onBasket={(basket) => {
            const curr = saveRef.current ?? save;
            void persist(
              {
                ...curr,
                basket,
                inProgress: {
                  day,
                  phase: "village_place",
                  villagePhase: phaseRef.current,
                  placeId,
                  history: curr.inProgress?.history ?? history,
                  counter: basket,
                  paidCents: curr.inProgress?.paidCents,
                  updatedAt: new Date().toISOString(),
                },
              },
              `${track}_basket`,
            );
          }}
          actions={doneAction}
          onTopUp={topUpFromHelp}
          onHelpOverrides={applyVillageOverrides}
          onRestart={setArchivedLines}
        />
      ) : null}

      {!hideTalk && phase === "market" ? (
        <StayMarket
          pack={pack}
          sceneKind="market"
          label={place?.label ?? "Market"}
          items={catalogFor(pack, "market")}
          people={talkPeople()}
          placeId={place?.id ?? pack.marketPlaceId}
          day={day}
          hostNote={hostNote}
          memory={(save.memories[place?.npcId ?? ""] ?? []).map((t) => `${t.who}: ${t.text}`).join("\n")}
          teacher={teacher}
          history={history}
          onHistory={onHistory}
          onShop={absorbShop}
          hideText={hideText}
          wallet={save.wallet}
          cashNote={cashNote}
          onPay={pay}
          initialBasket={save.inProgress?.counter?.length ? save.inProgress.counter : save.basket}
          onBasket={(basket) => {
            const curr = saveRef.current ?? save;
            void persist(
              {
                ...curr,
                basket,
                inProgress: {
                  day,
                  phase: "village_place",
                  villagePhase: phaseRef.current,
                  placeId,
                  history: curr.inProgress?.history ?? history,
                  counter: basket,
                  paidCents: curr.inProgress?.paidCents,
                  updatedAt: new Date().toISOString(),
                },
              },
              `${track}_basket`,
            );
          }}
          actions={doneAction}
          onTopUp={topUpFromHelp}
          onHelpOverrides={applyVillageOverrides}
          onRestart={setArchivedLines}
        />
      ) : null}

      {!hideTalk && phase === "kitchen" && recipe ? (
        <StayKitchen
          pack={pack}
          recipe={recipe}
          onDone={() => {
            void persist({ ...save, cooked: [...new Set([...save.cooked, recipe.id])] }, `${track}_cook`);
            void completeSlot(rep.c1.cook && !hostSlotDone(entryFor(save, day)) ? "c1" : "c2");
          }}
        />
      ) : null}

      {!hideTalk && phase === "homemeal" ? (
        <StayHomeMeal
          pack={pack}
          day={day}
          dish={eveningDishFor(pack, recipe, day)!}
          people={talkPeople()}
          memory={(save.memories[host.id] ?? []).map((t) => `${t.who}: ${t.text}`).join("\n")}
          teacher={teacher}
          hideText={hideStayNpcText(day, "homemeal", save.listeningMode ?? "auto", save.visits.host ?? 0)}
          history={history}
          onHistory={onHistory}
          onShop={absorbShop}
          onHelpOverrides={applyVillageOverrides}
          onRestart={setArchivedLines}
          onDone={() => showReview("homemeal", () => {
            window.location.href = pack.vocabHref;
          }, "Evening cards")}
        />
      ) : null}

      {bookOpen ? <StayPhrasebook pack={pack} save={save} onClose={() => setBookOpen(false)} /> : null}
      {lessonsOpen ? (
        <StayLessons
          pack={pack}
          save={save}
          onClose={() => setLessonsOpen(false)}
          onPracticeLesson={(row: StayGrammarLesson) => {
            setPracticeNote(row.useItPrompt);
            setHistory([]);
            setPhase("morning");
          }}
          onToggleSkip={async (row: StayGrammarLesson) => {
            const res = await fetch(`/api/stay/${track}/grammar`, {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ day: row.day, lessonId: row.id, skip: true }),
            });
            const data = await res.json().catch(() => null);
            if (data?.save) {
              persistStayLocal(track, data.save);
              setSave(data.save);
            } else {
              const skipped = save.lessonsSkipped.includes(row.id)
                ? save.lessonsSkipped.filter((id) => id !== row.id)
                : [...save.lessonsSkipped, row.id];
              void persist({ ...save, lessonsSkipped: skipped }, `${track}_skip_lesson`);
            }
          }}
        />
      ) : null}
      {portalReady && reviewOpen
        ? createPortal(
            <div className="fixed inset-0 z-[80] overflow-y-auto bg-[#1c140f] p-4" data-stay-review-scroll>
              <div className="mx-auto max-w-2xl pb-16">
                <StaySceneReview
                  key={`${reviewScene}-${reviewLines.length}-${reviewContinue}`}
                  pack={pack}
                  lines={reviewLines}
                  scene={reviewScene}
                  newUnlocks={reviewUnlocks}
                  readingAssist={save.listeningMode === "off" || save.readText}
                  continueLabel={reviewContinue}
                  bringBack={recallPhrases}
                  onBringBack={(result) => {
                    void fetch(`/api/stay/${track}/bringback`, {
                      method: "POST",
                      headers: { "content-type": "application/json" },
                      body: JSON.stringify({
                        missed: result.missed,
                        used: result.used.map((row) => row.native),
                      }),
                    })
                      .then((res) => res.json())
                      .then((data) => {
                        if (data?.save) {
                          persistStayLocal(track, data.save);
                          setSave(data.save);
                        }
                      })
                      .catch(() => {});
                  }}
                  onContinue={() => {
                    setReviewOpen(false);
                    afterReview.current();
                  }}
                  onStudy={({ ratings, practice, phrases }) => {
                    let next = save;
                    if (Object.keys(ratings).length) {
                      next = {
                        ...next,
                        assessments: [...next.assessments, { scene: reviewScene, day, ratings }].slice(-80),
                      };
                    }
                    if (practice.length) {
                      next = {
                        ...next,
                        errors: [
                          ...next.errors,
                          ...practice.map((row, i) => ({
                            id: `rev_${Date.now()}_${i}`,
                            topic: row.topic || "grammar",
                            said: row.said,
                            correct: row.correct,
                            day,
                          })),
                        ].slice(-80),
                      };
                    }
                    for (const phrase of phrases) {
                      if (phrase.native) next = addStayPhrase(next, phrase.native, phrase.en, reviewScene, day);
                    }
                    void persist(next, `${track}_review`);
                  }}
                />
              </div>
            </div>,
            document.body,
          )
        : null}
      {error ? <p className="sj-error mt-3">{error}</p> : null}
      {finishing ? <p className="mt-3 text-[#fbf7ee]">Closing the outing…</p> : null}
    </main>
  );
}
