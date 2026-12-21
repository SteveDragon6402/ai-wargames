import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/auth/session";
import { stayVocabGet, stayVocabPost } from "@/lib/stay/course-api";
import { stayTrackFromParams } from "@/lib/stay/params";

export async function GET(req: NextRequest, context: { params: Promise<{ track: string }> }) {
  const track = await stayTrackFromParams(context.params);
  if (!track) return NextResponse.json({ error: "Unknown stay track." }, { status: 404 });
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  return stayVocabGet(track, user.id);
}

export async function POST(req: NextRequest, context: { params: Promise<{ track: string }> }) {
  const track = await stayTrackFromParams(context.params);
  if (!track) return NextResponse.json({ error: "Unknown stay track." }, { status: 404 });
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as {
    answers?: { itemId: string; typed: string }[];
    completeSession?: boolean;
    day?: number;
  };
  return stayVocabPost(track, user.id, user.timezone, body);
}
