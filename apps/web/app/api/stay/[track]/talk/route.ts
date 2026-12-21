import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/auth/session";
import { stayTrackFromParams } from "@/lib/stay/params";
import { handleStayTalk } from "@/lib/stay/talk";

export const maxDuration = 60;

export async function POST(req: NextRequest, context: { params: Promise<{ track: string }> }) {
  const track = await stayTrackFromParams(context.params);
  if (!track) return NextResponse.json({ error: "Unknown stay track." }, { status: 404 });
  const user = await getUserFromRequest(req);
  if (!user && process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  return handleStayTalk(track, body);
}
