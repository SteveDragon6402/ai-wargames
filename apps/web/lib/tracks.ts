/** Parallel learning tracks on the same deploy. Default remains French Le Séjour. */
export const TRACKS = ["sejour", "georgia"] as const;
export type TrackId = (typeof TRACKS)[number];

export const TRACK_META: Record<
  TrackId,
  {
    id: TrackId;
    label: string;
    tagline: string;
    href: string;
    days: number;
  }
> = {
  sejour: {
    id: "sejour",
    label: "Le Séjour",
    tagline: "Four weeks in Saint-Aubin with Madame Rousseau.",
    href: "/home",
    days: 28,
  },
  georgia: {
    id: "georgia",
    label: "Tourist Mode — Georgia",
    tagline: "Fourteen days of beginner Georgian for a ski trip.",
    href: "/georgia",
    days: 14,
  },
};

export function isTrackId(value: unknown): value is TrackId {
  return typeof value === "string" && (TRACKS as readonly string[]).includes(value);
}

export function defaultTrack(): TrackId {
  return "sejour";
}
