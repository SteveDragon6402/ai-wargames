"use client";

import { useEffect } from "react";
import type { AnalyticsEventInput, AnalyticsKind, AnalyticsTrackId } from "@/lib/analytics/types";

const HEARTBEAT_MS = 45_000;

function trackFromPath(pathname: string): AnalyticsTrackId | null {
  if (pathname.startsWith("/sejour") || pathname.startsWith("/course")) return "sejour";
  if (pathname.startsWith("/georgia")) return "georgia";
  if (pathname.startsWith("/deutsch")) return "deutsch";
  if (pathname.startsWith("/espanol")) return "espanol";
  if (pathname.startsWith("/aufenthalt")) return "aufenthalt";
  return null;
}

function trackFromUrl(url: string): AnalyticsTrackId | null {
  if (url.includes("/api/stay/espanol") || url.includes("/api/espanol")) return "espanol";
  if (url.includes("/api/stay/aufenthalt") || url.includes("/api/aufenthalt")) return "aufenthalt";
  if (url.includes("/api/sejour") || url.includes("/api/course")) return "sejour";
  if (url.includes("/api/georgia")) return "georgia";
  if (url.includes("/api/deutsch")) return "deutsch";
  return trackFromPath(typeof location !== "undefined" ? location.pathname : "");
}

function kindFromUrl(url: string): AnalyticsKind | null {
  if (url.includes("/help")) return "help";
  if (url.includes("/coach")) return "coach";
  if (url.includes("/translate")) return "translate";
  if (url.includes("/talk")) return "talk";
  return null;
}

function sessionId(): string {
  try {
    const existing = sessionStorage.getItem("analytics_sid");
    if (existing) return existing;
    const id = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `s_${Date.now()}`;
    sessionStorage.setItem("analytics_sid", id);
    return id;
  } catch {
    return `s_${Date.now()}`;
  }
}

function post(events: AnalyticsEventInput[]) {
  if (!events.length) return;
  void fetch("/api/analytics/event", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ events }),
    keepalive: true,
  }).catch(() => {});
}

export function AnalyticsBeacon() {
  useEffect(() => {
    const sid = sessionId();
    let lastTrack: AnalyticsTrackId | null = trackFromPath(window.location.pathname);
    let lastBeat = Date.now();
    let signedIn = false;

    void fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        signedIn = Boolean(data?.user?.id);
        if (signedIn && lastTrack) {
          post([{ kind: "session_start", track: lastTrack, sessionId: sid }]);
        }
      })
      .catch(() => {});

    const originalFetch = window.fetch.bind(window);
    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const res = await originalFetch(input, init);
      try {
        const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
        if (url.includes("/api/analytics/event") || url.includes("/api/auth/me")) return res;
        const kind = kindFromUrl(url);
        const track = trackFromUrl(url) ?? lastTrack;
        if (kind && track && res.ok && signedIn) {
          post([{ kind, track, sessionId: sid }]);
        }
      } catch {
        /* ignore */
      }
      return res;
    };

    const beat = () => {
      const track = trackFromPath(window.location.pathname);
      if (track && track !== lastTrack && signedIn) {
        if (lastTrack) {
          const seconds = Math.round((Date.now() - lastBeat) / 1000);
          post([{ kind: "session_end", track: lastTrack, sessionId: sid, seconds }]);
        }
        lastTrack = track;
        lastBeat = Date.now();
        post([{ kind: "session_start", track, sessionId: sid }]);
        return;
      }
      if (track && signedIn && document.visibilityState === "visible") {
        const seconds = Math.round((Date.now() - lastBeat) / 1000);
        lastBeat = Date.now();
        lastTrack = track;
        post([{ kind: "session_heartbeat", track, sessionId: sid, seconds }]);
      }
    };

    const timer = window.setInterval(beat, HEARTBEAT_MS);

    const onHide = () => {
      const track = lastTrack ?? trackFromPath(window.location.pathname);
      if (!track || !signedIn) return;
      const seconds = Math.round((Date.now() - lastBeat) / 1000);
      post([{ kind: "session_end", track, sessionId: sid, seconds }]);
    };

    window.addEventListener("pagehide", onHide);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener("pagehide", onHide);
      window.fetch = originalFetch;
    };
  }, []);

  return null;
}
