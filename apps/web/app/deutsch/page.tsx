"use client";

import { useEffect, useState } from "react";
import { Deutsch } from "./components/Deutsch";

export default function DeutschPage() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then(async (res) => {
        if (res.status === 401) {
          window.location.href = "/";
          return;
        }
        setReady(true);
      })
      .catch(() => setReady(true));

    void fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ track: "deutsch" }),
    }).catch(() => {});

    try {
      localStorage.setItem("sejour_active_track", "deutsch");
    } catch {
      // ignore
    }
  }, []);

  if (!ready) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#1a1612] text-[#f3ebe0]">
        <p className="font-serif text-2xl">Die Querschrift…</p>
      </main>
    );
  }

  return <Deutsch />;
}
