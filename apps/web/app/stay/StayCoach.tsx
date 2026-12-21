"use client";

import { useEffect, useState } from "react";
import { stayPack } from "@/lib/stay/packs";
import { loadStayLocal } from "@/lib/stay/save";
import type { StayTrackId } from "@/lib/stay/types";

export function StayCoach({ track }: { track: StayTrackId }) {
  const pack = stayPack(track);
  const [praise, setPraise] = useState("");
  const [correction, setCorrection] = useState("");
  const [reuse, setReuse] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const save = loadStayLocal(track);
    const transcript = Object.values(save?.memories ?? {})
      .flat()
      .slice(-12)
      .map((t) => `${t.who}: ${t.text}`)
      .join("\n");
    fetch(`/api/stay/${track}/coach`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ transcript }),
      signal: AbortSignal.timeout(25000),
    })
      .then((res) => res.json())
      .then((data) => {
        setPraise(String(data?.praise ?? "You showed up in town and used the language."));
        setCorrection(String(data?.correction ?? "Keep the host's form of address."));
        setReuse(String(data?.reuseNative ?? "") + (data?.reuseEn ? ` — ${data.reuseEn}` : ""));
      })
      .catch(() => {
        setPraise("You showed up in town and used the language.");
        setCorrection("Keep the host's form of address.");
      })
      .finally(() => setLoading(false));
  }, [track]);

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#f5efe2] p-6 text-[#231b12]">
      <section className="w-full max-w-md">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#8b5e34]">{pack.chrome.coach}</p>
        <h1 className="mt-3 font-serif text-4xl font-bold">{pack.town}</h1>
        {loading ? <p className="mt-6">{pack.chrome.loading}</p> : (
          <div className="mt-6 space-y-4 text-[17px] leading-relaxed">
            <p>{praise}</p>
            <p>{correction}</p>
            {reuse ? <p className="italic">{reuse}</p> : null}
          </div>
        )}
        <a href={pack.villageHref} className="mt-8 inline-block font-semibold underline">
          Back to town
        </a>
      </section>
    </main>
  );
}
