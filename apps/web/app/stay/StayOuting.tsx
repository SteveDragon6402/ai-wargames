"use client";

import { useRef, useState } from "react";
import { shuffleTiles } from "@/lib/stay/answers";
import { hearStay, stopStayHearing } from "@/lib/stay/hear";
import type { StayCinemaClip, StayPack, StayPerson, StayTurn } from "@/lib/stay/types";
import { StayArt, SceneSvg } from "./StayArt";
import { StayConversation, type StayTalkAction, type StayTalkShopEvent } from "./StayConversation";

export function StayOuting({
  pack,
  kind,
  friend,
  day,
  hostNote,
  memory,
  teacher,
  history,
  onHistory,
  onShop,
  hideText,
  onDone,
}: {
  pack: StayPack;
  kind: "cinema" | "sport" | "park";
  friend: StayPerson;
  day: number;
  hostNote: string;
  memory: string;
  teacher?: string;
  history: StayTurn[];
  onHistory: (next: StayTurn[]) => void;
  onShop: (event: StayTalkShopEvent) => void;
  hideText?: boolean;
  onDone: () => void;
}) {
  const [stage, setStage] = useState<"form" | "play" | "after">(kind === "sport" ? "form" : "play");
  const [form, setForm] = useState({ nom: "", prenom: "", dispo: "", post: "" });
  const [formError, setFormError] = useState("");
  const [clip, setClip] = useState<StayCinemaClip>(pack.clips[0]);
  const [frameIdx, setFrameIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [showSubs, setShowSubs] = useState(!hideText);
  const [quiz, setQuiz] = useState<string | null>(null);
  const [embed, setEmbed] = useState(clip.youtubeId);
  const runRef = useRef(0);
  const [kicks, setKicks] = useState(0);
  const [caught, setCaught] = useState(0);
  const [target, setTarget] = useState<"left" | "right" | "up">("left");
  const [parkNote, setParkNote] = useState("");

  const es = pack.id === "espanol";
  const hall = es ? "Cine Carmona · Sala 1" : "Kino Bacharach · Saal 1";
  const line = clip.lines[frameIdx] ?? clip.lines[0];

  async function speakLine(next: StayCinemaClip, idx: number) {
    const row = next.lines[idx];
    if (!row) return;
    setFrameIdx(idx);
    const err = await hearStay(pack.id, row.character, row.native, pack.stems, pack.chrome.notLanguage);
    if (err) return err;
    return null;
  }

  async function playScene(from: number) {
    const mine = ++runRef.current;
    setPlaying(true);
    for (let i = from; i < clip.lines.length; i += 1) {
      if (runRef.current !== mine) return;
      await speakLine(clip, i);
      await new Promise((resolve) => setTimeout(resolve, 400));
    }
    if (runRef.current === mine) setPlaying(false);
  }

  function stopPlay() {
    runRef.current += 1;
    setPlaying(false);
    stopStayHearing();
  }

  function kick(dir: "left" | "right" | "up") {
    if (dir === target) {
      setKicks((n) => n + 1);
      setTarget(dir === "left" ? "right" : dir === "right" ? "up" : "left");
    }
  }

  function throwDir(dir: "left" | "right" | "up") {
    if (dir === target) {
      setCaught((n) => n + 1);
      setParkNote(es ? "¡Bien!" : "Gut!");
      setTarget(dir === "left" ? "up" : dir === "up" ? "right" : "left");
    } else {
      setParkNote(es ? "Otra vez." : "Noch einmal.");
    }
  }

  const afterActions: StayTalkAction[] = [
    { id: "done", label: es ? "Terminar la salida →" : "Ausflug beenden →", primary: true, onClick: onDone },
  ];

  if (stage === "form") {
    return (
      <>
        <StayArt pack={pack} sceneKind="sport" label={es ? "Ficha de fútbol" : "Anmeldung Fußball"} />
        <section className="sj-sheet">
          <h2 className="font-serif text-2xl font-bold">{es ? "Boletín del club" : "Vereinsbogen"}</h2>
          <p className="mt-1 text-sm text-[#5c4934]">{es ? "Ayuntamiento de Carmona · Campo municipal" : "Gemeinde Bacharach · Sportplatz"}</p>
          <label className="mt-3 block text-sm font-semibold">
            {es ? "Apellidos" : "Nachname"}
            <input className="mt-1 w-full rounded-lg border px-3 py-2" value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} />
          </label>
          <label className="mt-3 block text-sm font-semibold">
            {es ? "Nombre" : "Vorname"}
            <input className="mt-1 w-full rounded-lg border px-3 py-2" value={form.prenom} onChange={(e) => setForm({ ...form, prenom: e.target.value })} />
          </label>
          <label className="mt-3 block text-sm font-semibold">
            {es ? "Disponibilidad" : "Verfügbarkeit"}
            <input className="mt-1 w-full rounded-lg border px-3 py-2" value={form.dispo} onChange={(e) => setForm({ ...form, dispo: e.target.value })} />
          </label>
          <label className="mt-3 block text-sm font-semibold">
            {es ? "Posición" : "Position"}
            <input className="mt-1 w-full rounded-lg border px-3 py-2" value={form.post} onChange={(e) => setForm({ ...form, post: e.target.value })} />
          </label>
          {formError ? <p className="sj-error mt-2">{formError}</p> : null}
          <button
            type="button"
            className="mt-4 min-h-11 w-full rounded-xl bg-[#231b12] font-bold text-[#fbf7ee]"
            onClick={() => {
              if (!form.nom.trim() || !form.prenom.trim()) {
                setFormError(es ? "Faltan nombre y apellidos." : "Name fehlt.");
                return;
              }
              setStage("play");
            }}
          >
            {es ? "Al campo →" : "Zum Platz →"}
          </button>
        </section>
      </>
    );
  }

  if (stage === "after") {
    return (
      <>
        <StayArt pack={pack} sceneKind={kind === "cinema" ? "cinema" : kind === "sport" ? "sport" : "park"} label={friend.name} />
        <StayConversation
          pack={pack}
          people={[friend]}
          placeId={kind}
          day={day}
          hostNote={hostNote}
          memory={memory}
          teacher={teacher}
          role="friends"
          history={history}
          onHistory={onHistory}
          onShop={onShop}
          speakFirst
          hideText={hideText}
          actions={afterActions}
        />
      </>
    );
  }

  if (kind === "sport") {
    return (
      <>
        <StayArt pack={pack} sceneKind="sport" label={es ? "Campo de fútbol" : "Sportplatz"} />
        <section className="sj-sheet">
          <h2 className="font-serif text-2xl font-bold">{es ? "Tira a puerta" : "Schuss aufs Tor"}</h2>
          <p className="mt-2 text-sm">{es ? `Goles: ${kicks}` : `Tore: ${kicks}`}</p>
          <p className="text-sm text-[#5c4934]">{es ? `El hueco está a la ${target === "up" ? "portería" : target === "left" ? "izquierda" : "derecha"}.` : `Die Lücke ist ${target === "up" ? "oben" : target === "left" ? "links" : "rechts"}.`}</p>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <button type="button" className="min-h-12 rounded-xl bg-[#6b8a3a] font-bold text-[#fbf7ee]" onClick={() => kick("left")}>
              {es ? "Izquierda" : "Links"}
            </button>
            <button type="button" className="min-h-12 rounded-xl bg-[#4a6b3a] font-bold text-[#fbf7ee]" onClick={() => kick("up")}>
              {es ? "Portería" : "Tor"}
            </button>
            <button type="button" className="min-h-12 rounded-xl bg-[#6b8a3a] font-bold text-[#fbf7ee]" onClick={() => kick("right")}>
              {es ? "Derecha" : "Rechts"}
            </button>
          </div>
          {kicks >= 2 ? (
            <button type="button" className="mt-4 min-h-11 w-full rounded-xl bg-[#231b12] font-bold text-[#fbf7ee]" onClick={() => setStage("after")}>
              {es ? "Hablar con el equipo →" : "Mit der Mannschaft sprechen →"}
            </button>
          ) : null}
        </section>
      </>
    );
  }

  if (kind === "park") {
    const left = es ? "A la izquierda" : "Nach links";
    const right = es ? "A la derecha" : "Nach rechts";
    const up = es ? "Adelante" : "Nach vorn";
    return (
      <>
        <StayArt pack={pack} sceneKind="park" label={es ? "Parque del Alcázar" : "Rheinpromenade"} />
        <section className="sj-sheet">
          <h2 className="font-serif text-2xl font-bold">{es ? "La pelota" : "Frisbee"}</h2>
          <p className="mt-2 text-sm">{es ? `Capturas: ${caught}` : `Fänge: ${caught}`}</p>
          <p className="text-sm text-[#8b5e34]">{parkNote}</p>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <button type="button" className="min-h-12 rounded-xl border font-bold" onClick={() => throwDir("left")}>
              {left}
            </button>
            <button type="button" className="min-h-12 rounded-xl border font-bold" onClick={() => throwDir("up")}>
              {up}
            </button>
            <button type="button" className="min-h-12 rounded-xl border font-bold" onClick={() => throwDir("right")}>
              {right}
            </button>
          </div>
          {caught >= 2 ? (
            <button type="button" className="mt-4 min-h-11 w-full rounded-xl bg-[#231b12] font-bold text-[#fbf7ee]" onClick={() => setStage("after")}>
              {es ? "Hablar en el banco →" : "Auf der Bank sprechen →"}
            </button>
          ) : null}
        </section>
      </>
    );
  }

  const ytSearch = `https://www.youtube.com/results?search_query=${encodeURIComponent(clip.youtubeQuery)}`;
  const correct = clip.question.choices.find((c) => c.correct)?.native;
  const quizOk = quiz && quiz === correct;

  return (
    <>
      <StayArt pack={pack} sceneKind="cinema" label={clip.film} />
      <section className="stay-cinema-panel space-y-4">
        <div className="flex flex-wrap gap-2">
          {pack.clips.map((row) => (
            <button
              key={row.id}
              type="button"
              className={`min-h-10 rounded-lg px-3 text-sm font-semibold ${clip.id === row.id ? "bg-amber-400 text-stone-950" : "border border-stone-500"}`}
              onClick={() => {
                stopPlay();
                setClip(row);
                setEmbed(row.youtubeId);
                setFrameIdx(0);
                setQuiz(null);
              }}
            >
              Level {row.level}: {row.film} ({row.year})
            </button>
          ))}
          <button type="button" className="min-h-10 rounded-lg border border-stone-500 px-3 text-sm" onClick={() => setShowSubs((v) => !v)}>
            {showSubs ? "Hide English subtitles" : "Show English subtitles"}
          </button>
        </div>
        <div>
          <h3 className="font-serif text-xl text-amber-200">
            {clip.title} — <em>{clip.film}</em> ({clip.year})
          </h3>
          <p className="text-sm text-stone-300">{clip.context}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {playing ? (
            <button type="button" className="rounded-full bg-rose-500 px-4 py-2 font-semibold" onClick={stopPlay}>
              ⏹ Stop Screening
            </button>
          ) : (
            <button type="button" className="rounded-full bg-amber-400 px-4 py-2 font-semibold text-stone-950" onClick={() => void playScene(0)}>
              ▶️ Play Film Scene
            </button>
          )}
          <a href={ytSearch} target="_blank" rel="noopener noreferrer" className="rounded-full border border-stone-600 px-3 py-2 text-sm text-amber-200">
            🎬 Watch on YouTube ↗
          </a>
        </div>
        {embed.trim() ? (
          <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
            <iframe
              key={embed.trim()}
              src={`https://www.youtube-nocookie.com/embed/${embed.trim()}?rel=0`}
              title={clip.title}
              referrerPolicy="strict-origin-when-cross-origin"
              className="h-full w-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : null}
        <details className="text-xs text-stone-400">
          <summary>Paste a YouTube id</summary>
          <input
            className="mt-1 w-full rounded-lg border border-stone-600 bg-stone-900 px-3 py-2 text-sm"
            value={embed}
            onChange={(e) => setEmbed(e.target.value)}
          />
        </details>
        <div className="overflow-hidden rounded-xl border-2 border-amber-500/30 bg-black">
          <div className="flex justify-between bg-black px-4 py-2 text-[11px] uppercase tracking-[0.2em] text-amber-300/80">
            <span>🎞️ {hall}</span>
            <span>
              Plan {frameIdx + 1} / {clip.lines.length}
            </span>
          </div>
          <div className="stay-shot-stage relative aspect-video w-full overflow-hidden bg-stone-950">
            <SceneSvg locale={pack.languageCode} kind={line.sceneKind} town={pack.town} />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
            <div className="absolute left-4 top-3 rounded-full bg-black/70 px-3 py-1 text-xs text-amber-200">
              {line.emoji} {line.shot}
            </div>
            {playing ? (
              <div className="absolute right-4 top-3 rounded-full bg-amber-400/90 px-3 py-1 text-xs font-bold text-stone-950">
                🔊 Projection…
              </div>
            ) : (
              <button
                type="button"
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-amber-300/80 bg-black/75 px-5 py-3 font-semibold text-amber-200"
                onClick={() => void playScene(frameIdx)}
              >
                ▶️ Play from Shot {frameIdx + 1}
              </button>
            )}
            <div className="absolute inset-x-0 bottom-0 px-6 pb-4 pt-8 text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-amber-300">{line.speaker}</p>
              <p className="mt-0.5 text-lg font-semibold">
                {hideText && !showSubs ? "🎧 [listening mode]" : `« ${line.native} »`}
              </p>
              {showSubs ? <p className="mt-1 text-sm italic text-amber-100/85">{line.en}</p> : null}
            </div>
          </div>
          <div className="flex flex-wrap gap-2 bg-stone-950 px-4 py-2">
            <button type="button" className="rounded border border-stone-700 px-2 py-1 text-xs" disabled={frameIdx === 0} onClick={() => void speakLine(clip, frameIdx - 1)}>
              ⏮ Prev shot
            </button>
            <button type="button" className="rounded border border-amber-500/50 px-3 py-1 text-xs font-semibold text-amber-200" onClick={() => void speakLine(clip, frameIdx)}>
              🔊 Hear this shot
            </button>
            <button
              type="button"
              className="rounded border border-stone-700 px-2 py-1 text-xs"
              disabled={frameIdx >= clip.lines.length - 1}
              onClick={() => void speakLine(clip, frameIdx + 1)}
            >
              Next shot ⏭
            </button>
          </div>
        </div>
        <div>
          <p className="font-semibold text-amber-200">{clip.question.prompt}</p>
          <p className="text-sm text-stone-400">{clip.question.promptEn}</p>
          <div className="mt-2 flex flex-col gap-2">
            {shuffleTiles(
              clip.question.choices.map((choice) => choice.native),
              clip.id,
            ).map((native) => {
              const choice = clip.question.choices.find((row) => row.native === native);
              if (!choice) return null;
              return (
                <button
                  key={choice.native}
                  type="button"
                  className={`min-h-11 rounded-xl border px-3 text-left ${quiz === choice.native ? (choice.correct ? "border-emerald-400 bg-emerald-900/40" : "border-rose-400") : "border-stone-600"}`}
                  onClick={() => setQuiz(choice.native)}
                >
                  {choice.native}
                  {showSubs ? <span className="block text-xs text-stone-400">{choice.en}</span> : null}
                </button>
              );
            })}
          </div>
        </div>
        {quizOk ? (
          <button type="button" className="min-h-11 w-full rounded-xl bg-amber-400 font-bold text-stone-950" onClick={() => setStage("after")}>
            {es ? "Hablar de la película →" : "Über den Film sprechen →"}
          </button>
        ) : null}
      </section>
    </>
  );
}
