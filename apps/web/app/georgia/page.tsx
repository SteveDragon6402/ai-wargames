"use client";

import { useEffect, useState } from "react";
import { Georgia } from "./components/Georgia";

export default function GeorgiaPage() {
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
      body: JSON.stringify({ track: "georgia" }),
    }).catch(() => {});

    try {
      localStorage.setItem("sejour_active_track", "georgia");
    } catch {
      // ignore
    }
  }, []);

  if (!ready) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#eef3f0] text-[#1c2a24]">
        <p className="font-serif text-2xl">Landing in Georgia…</p>
      </main>
    );
  }

  return <Georgia />;
}
