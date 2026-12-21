"use client";

import { useState } from "react";
import { stayPack } from "@/lib/stay/packs";
import type { StayTrackId } from "@/lib/stay/types";

export function StayTranslate({ track }: { track: StayTrackId }) {
  const pack = stayPack(track);
  const [text, setText] = useState("");
  const [native, setNative] = useState("");
  const [en, setEn] = useState("");
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    const res = await fetch(`/api/stay/${track}/translate`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text }),
    });
    const data = await res.json().catch(() => null);
    setNative(String(data?.native ?? ""));
    setEn(String(data?.en ?? ""));
    setBusy(false);
  }

  return (
    <main className="flex min-h-dvh justify-center bg-[#f5efe2] p-6 text-[#231b12]">
      <section className="w-full max-w-md">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#8b5e34]">{pack.chrome.translate}</p>
        <h1 className="mt-3 font-serif text-4xl font-bold">{pack.language} ⇄ English</h1>
        <textarea
          className="mt-6 min-h-28 w-full rounded-xl border border-[#3c2d1e]/20 p-3"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="A line from town, or English you want to try."
        />
        <button
          type="button"
          disabled={busy || !text.trim()}
          className="mt-3 min-h-11 w-full rounded-xl bg-[#231b12] font-bold text-[#fbf7ee]"
          onClick={() => void run()}
        >
          Gloss
        </button>
        {native || en ? (
          <p className="mt-6 rounded-xl bg-white/70 p-4">
            <span className="block font-semibold">{native}</span>
            <span className="mt-1 block text-[#8b5e34]">{en}</span>
          </p>
        ) : null}
        <a href={pack.villageHref} className="mt-8 inline-block font-semibold underline">
          Back to town
        </a>
      </section>
    </main>
  );
}
