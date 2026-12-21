"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { stayPack } from "@/lib/stay/packs";
import { emptyStaySave, parseStaySave, preferStaySave, saveKeyFor } from "@/lib/stay/save";
import { unlockPlaces } from "@/lib/stay/engine";
import type { StaySave, StayTrackId, StayTurn } from "@/lib/stay/types";
import { StayTalk } from "./StayTalk";

export function StayVillage({ track }: { track: StayTrackId }) {
  const pack = stayPack(track);
  const [save, setSave] = useState<StaySave | null>(null);
  const [day, setDay] = useState(1);
  const [phase, setPhase] = useState<"host" | "place">("host");
  const [placeId, setPlaceId] = useState<string | null>(null);
  const [history, setHistory] = useState<StayTurn[]>([]);
  const [error, setError] = useState("");
  const [finishing, setFinishing] = useState(false);

  const persist = useCallback(
    async (next: StaySave, event: string) => {
      setSave(next);
      try {
        localStorage.setItem(saveKeyFor(track), JSON.stringify(next));
      } catch {
        /* ignore */
      }
      await fetch("/api/save", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ game: track, save: next, event }),
      }).catch(() => {});
    },
    [track],
  );

  useEffect(() => {
    let cancelled = false;
    async function load() {
      let local: StaySave | null = null;
      try {
        local = parseStaySave(JSON.parse(localStorage.getItem(saveKeyFor(track)) || "null"), track);
      } catch {
        local = null;
      }
      const res = await fetch(`/api/save?game=${track}`);
      const data = res.ok ? await res.json() : null;
      const cloud = parseStaySave(data?.save ?? data, track);
      const merged = preferStaySave(local, cloud) ?? emptyStaySave(track, pack.places[0].id);
      const todayRes = await fetch(`/api/stay/${track}/today`);
      const today = todayRes.ok ? await todayRes.json() : null;
      if (cancelled) return;
      const play = today?.day ?? Math.min(7, merged.day + 1);
      setDay(play);
      const pending = merged.inProgress;
      if (pending && pending.day === play && (pending.phase === "village_place" || pending.phase === "village_host")) {
        setPhase(pending.phase === "village_place" ? "place" : "host");
        setPlaceId(pending.placeId);
        setHistory(pending.history);
      }
      setSave(merged);
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [pack.places, track]);

  const host = pack.people.find((p) => p.id === pack.hostId)!;
  const place = pack.places.find((p) => p.id === (placeId ?? pack.plan.find((d) => d.day === day)?.errandPlaceId));
  const npc = place ? pack.people.find((p) => p.id === place.npcId) ?? host : host;
  const unlocked = useMemo(() => {
    const fromPlan = unlockPlaces(pack, day);
    const fromSave = save?.unlocked ?? [];
    return [...new Set([...fromPlan, ...fromSave])];
  }, [day, pack, save]);

  function onHistory(next: StayTurn[]) {
    setHistory(next);
    if (!save) return;
    const playerLines = next.filter((t) => t.who === "you").map((t) => t.text);
    const snapshot: StaySave = {
      ...save,
      playerLines: [...save.playerLines, ...playerLines].slice(-40),
      inProgress: {
        day,
        phase: phase === "place" ? "village_place" : "village_host",
        placeId: placeId,
        history: next,
        updatedAt: new Date().toISOString(),
      },
    };
    void persist(snapshot, `${track}_talk`);
  }

  const playerTurns = history.filter((t) => t.who === "you").length;
  const hostNote = pack.plan.find((d) => d.day === day)?.hostNote ?? "";

  if (!save) {
    return (
      <main className="sj-wrap">
        <p className="sj-sheet">{pack.chrome.loading}</p>
      </main>
    );
  }

  return (
    <main className="sj-wrap">
      <p className="mb-3 text-sm font-semibold text-[#fbf7ee]">
        <a href={pack.href} className="underline">
          Hub
        </a>
        {" · "}
        Day {day} of 7 · {pack.town}
      </p>
      {phase === "host" ? (
        <>
          <img src="/sejour/v2/scenes/dining.jpg" alt="" className="sj-photo" />
          <StayTalk
            pack={pack}
            title={host.name}
            portrait={host.portrait}
            character={host.character}
            who={host.id}
            placeId="host"
            day={day}
            hostNote={hostNote}
            memory={(save.memories[host.id] ?? []).map((t) => `${t.who}: ${t.text}`).join("\n")}
            history={history}
            onHistory={onHistory}
            speakFirst
            actions={
              playerTurns >= 2
                ? unlocked
                    .map((id) => pack.places.find((p) => p.id === id))
                    .filter((p): p is NonNullable<typeof p> => Boolean(p))
                    .map((p) => ({
                      id: p.id,
                      label: `Go to ${p.label} →`,
                      primary: p.id === pack.plan.find((d) => d.day === day)?.errandPlaceId,
                      onClick: () => {
                        setSave((cur) =>
                          cur
                            ? {
                                ...cur,
                                memories: { ...cur.memories, [host.id]: history.slice(-40) },
                              }
                            : cur,
                        );
                        setHistory([]);
                        setPlaceId(p.id);
                        setPhase("place");
                      },
                    }))
                : []
            }
          />
        </>
      ) : (
        <>
          <img src={place?.scene ?? "/sejour/places/cafe.jpg"} alt="" className="sj-photo" />
          <StayTalk
            pack={pack}
            title={npc.name}
            portrait={npc.portrait}
            character={npc.character}
            who={npc.id}
            placeId={place?.id ?? "cafe"}
            day={day}
            hostNote={hostNote}
            memory={(save.memories[npc.id] ?? []).map((t) => `${t.who}: ${t.text}`).join("\n")}
            history={history}
            onHistory={onHistory}
            speakFirst
            actions={
              playerTurns >= 2
                ? [
                    {
                      id: "done",
                      label: "Finish the outing →",
                      primary: true,
                      onClick: async () => {
                        setFinishing(true);
                        setError("");
                        const lines = history.filter((t) => t.who === "you").map((t) => t.text);
                        const res = await fetch(`/api/stay/${track}/complete`, {
                          method: "POST",
                          headers: { "content-type": "application/json" },
                          body: JSON.stringify({ day, playerLines: lines }),
                        });
                        const data = await res.json().catch(() => null);
                        if (!res.ok) {
                          setError(data?.error || pack.chrome.villageNeedSpeech);
                          setFinishing(false);
                          return;
                        }
                        if (data?.save) {
                          try {
                            localStorage.setItem(saveKeyFor(track), JSON.stringify(data.save));
                          } catch {
                            /* ignore */
                          }
                        }
                        window.location.href = pack.vocabHref;
                      },
                    },
                  ]
                : []
            }
          />
        </>
      )}
      {error ? <p className="sj-error mt-3">{error}</p> : null}
      {finishing ? <p className="mt-3 text-[#fbf7ee]">Closing the outing…</p> : null}
    </main>
  );
}
