"use client";

import { useState } from "react";
import { breakMkhedruli, formatPhonemeCues, type MkhedruliPhoneme } from "../lib/mkhedruli-phonetics";
import { hear, isGeorgiaVoiceMuted } from "../lib/voice";

/**
 * Clickable Mkhedruli letters with latin phonetic cues.
 * Mute env: tiles stay interactive; click soft-no-ops with muted feedback.
 */
export function ScriptLetterTiles({
  ka,
  phonemes: phonemesProp,
  size = "md",
  showCueLine = true,
  label = "Tap a letter to hear it",
}: {
  /** Full Mkhedruli word/phrase — broken into tiles when phonemes omitted. */
  ka?: string;
  phonemes?: MkhedruliPhoneme[];
  size?: "sm" | "md" | "lg";
  /** Show mid-dot latin spell-out under the row. */
  showCueLine?: boolean;
  label?: string;
}) {
  const phonemes = phonemesProp ?? (ka ? breakMkhedruli(ka) : []);
  const muted = isGeorgiaVoiceMuted();
  const [active, setActive] = useState<string | null>(null);
  const [mutedFlash, setMutedFlash] = useState(false);

  if (!phonemes.length) return null;

  const tilePad = size === "lg" ? "min-w-[2.75rem] px-2.5 py-2 text-3xl" : size === "sm" ? "min-w-[2rem] px-1.5 py-1 text-xl" : "min-w-[2.4rem] px-2 py-1.5 text-2xl";
  const cueSize = size === "lg" ? "text-[13px]" : "text-[11px]";

  async function playLetter(p: MkhedruliPhoneme) {
    if (p.spacer || !p.tts) return;
    setActive(p.ka);
    if (muted) {
      setMutedFlash(true);
      window.setTimeout(() => {
        setMutedFlash(false);
        setActive(null);
      }, 700);
      return;
    }
    await hear("tutor", p.tts);
    setActive(null);
  }

  return (
    <div className="mt-4" aria-label="Letter sounds">
      <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#5a7368]">
        {muted ? "Letter sounds · muted" : label}
      </p>
      <div className="mt-2 flex flex-wrap items-end justify-center gap-1.5">
        {phonemes.map((p, i) =>
          p.spacer ? (
            <span key={`sp-${i}`} className="inline-block w-3" aria-hidden />
          ) : (
            <button
              key={`${p.ka}-${i}`}
              type="button"
              onClick={() => void playLetter(p)}
              aria-label={muted ? `${p.ka}, ${p.cue} (voice muted)` : `Hear ${p.ka}, sound ${p.cue}`}
              title={muted ? "Voice muted" : `Hear ${p.cue}`}
              className={`rounded-lg border font-serif leading-none transition ${tilePad} ${
                active === p.ka
                  ? muted
                    ? "border-[#8b3a3a]/35 bg-[#f8eaea] text-[#5a3030]"
                    : "border-[#3d6b5a] bg-[rgba(217,235,224,.85)] text-[#1c2a24]"
                  : muted
                    ? "border-[#1c2a24]/12 bg-[#f3f6f4] text-[#1c2a24]/70 hover:border-[#1c2a24]/25"
                    : "border-[#1c2a24]/15 bg-white text-[#1c2a24] hover:border-[#3d6b5a]/50 hover:bg-[rgba(217,235,224,.35)]"
              }`}
              lang="ka"
            >
              <span className="block">{p.ka}</span>
              <span className={`mt-1 block font-sans font-semibold tracking-wide text-[#3d6b5a] ${cueSize}`}>{p.cue}</span>
            </button>
          ),
        )}
      </div>
      {showCueLine ? (
        <p className="mt-2 text-center font-mono text-[13px] text-[#31443b]">{formatPhonemeCues(phonemes)}</p>
      ) : null}
      {mutedFlash ? (
        <p className="mt-1 text-center text-[12px] text-[#5a7368]" role="status">
          Voice is muted for this session
        </p>
      ) : null}
    </div>
  );
}

/** Compact reveal strip: whole word + phoneme tiles (used after Ka→EN / 3-way). */
export function ScriptWordBreakdown({
  ka,
  latin,
  en,
  showWholeListen = true,
}: {
  ka: string;
  latin: string;
  en?: string;
  showWholeListen?: boolean;
}) {
  const muted = isGeorgiaVoiceMuted();
  const [listening, setListening] = useState(false);

  async function playWord() {
    if (muted) return;
    setListening(true);
    await hear("tutor", ka, latin);
    setListening(false);
  }

  return (
    <div className="mt-3 rounded-lg border border-[#3d6b5a]/20 bg-[rgba(217,235,224,.35)] px-3 py-3">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <p className="font-mono text-[15px] font-semibold text-[#1c2a24]">{latin}</p>
        {en ? <p className="text-[14px] text-[#5a7368]">— {en}</p> : null}
        {showWholeListen ? (
          <button
            type="button"
            className={`rounded-md border px-2.5 py-1 text-[12px] font-semibold ${
              muted
                ? "border-[#1c2a24]/12 text-[#5a7368]/70"
                : "border-[#1c2a24]/20 bg-white text-[#31443b] hover:border-[#3d6b5a]/40"
            }`}
            disabled={listening}
            onClick={() => void playWord()}
            title={muted ? "Voice muted" : "Hear whole word"}
          >
            {muted ? "Listen · muted" : listening ? "…" : "Listen word"}
          </button>
        ) : null}
      </div>
      <ScriptLetterTiles ka={ka} size="sm" label="Spell it out" />
    </div>
  );
}
