import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/auth/session";
import { isAnalyticsKind, isAnalyticsTrackId, type AnalyticsEventInput } from "@/lib/analytics/types";
import { recordAnalyticsEvents } from "@/lib/db";

export async function POST(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: "Sign in to record analytics." }, { status: 401 });
  }
  const body = (await req.json().catch(() => null)) as { events?: unknown } | null;
  const raw = Array.isArray(body?.events) ? body.events : [];
  const events: AnalyticsEventInput[] = [];
  for (const row of raw.slice(0, 20)) {
    if (!row || typeof row !== "object") continue;
    const item = row as Partial<AnalyticsEventInput>;
    if (!isAnalyticsKind(item.kind) || !isAnalyticsTrackId(item.track)) continue;
    events.push({
      kind: item.kind,
      track: item.track,
      sessionId: typeof item.sessionId === "string" ? item.sessionId : undefined,
      seconds: typeof item.seconds === "number" ? item.seconds : undefined,
      scene: typeof item.scene === "string" ? item.scene : undefined,
      npc: typeof item.npc === "string" ? item.npc : undefined,
      details: item.details && typeof item.details === "object" ? (item.details as Record<string, unknown>) : undefined,
    });
  }
  const recorded = await recordAnalyticsEvents(user.id, events);
  return NextResponse.json({ ok: true, recorded });
}
