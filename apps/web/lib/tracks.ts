/** Parallel learning tracks on the same deploy. Menu lands on /home; each track has its own hub. */
export const TRACKS = ["sejour", "georgia", "deutsch", "espanol", "aufenthalt"] as const;
export type TrackId = (typeof TRACKS)[number];

export const TRACK_META: Record<
  TrackId,
  {
    id: TrackId;
    label: string;
    language: string;
    tagline: string;
    href: string;
    days: number;
  }
> = {
  sejour: {
    id: "sejour",
    label: "Le Séjour",
    language: "French",
    tagline: "Four weeks in Saint-Aubin with Madame Rousseau.",
    href: "/course",
    days: 28,
  },
  georgia: {
    id: "georgia",
    label: "Tourist Mode — Georgia",
    language: "Georgian",
    tagline: "Beginner Georgian for a ski trip — short lessons, then real conversations.",
    href: "/georgia",
    days: 18,
  },
  deutsch: {
    id: "deutsch",
    label: "Die Querschrift",
    language: "German",
    tagline: "Seven days at a Leipzig indie weekly — fair-play mystery + C2 desk German.",
    href: "/deutsch",
    days: 7,
  },
  espanol: {
    id: "espanol",
    label: "La Estancia",
    language: "Spanish",
    tagline: "Four weeks in Carmona with Doña Carmen — café, tapas, and the intercambio.",
    href: "/espanol",
    days: 28,
  },
  aufenthalt: {
    id: "aufenthalt",
    label: "Der Aufenthalt",
    language: "Rhine German",
    tagline: "Four weeks in Bacharach with Frau Keller — Bäckerei, Stammtisch, Weinstube. A 28-day stay, not Die Querschrift.",
    href: "/aufenthalt",
    days: 28,
  },
};

export function isTrackId(value: unknown): value is TrackId {
  return typeof value === "string" && (TRACKS as readonly string[]).includes(value);
}

export function defaultTrack(): TrackId {
  return "sejour";
}
