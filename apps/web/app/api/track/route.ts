import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/auth/session";
import { getUserBundle, setActiveTrack } from "@/lib/db";
import { TRACK_META, isTrackId } from "@/lib/tracks";

export async function GET(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const bundle = await getUserBundle(user.id, user.timezone);
  const track = bundle.activeTrack ?? "sejour";
  return NextResponse.json({ track, meta: TRACK_META[track], tracks: TRACK_META });
}

export async function POST(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  let body: { track?: string };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Malformed JSON body" }, { status: 400 });
  }

  if (!isTrackId(body.track)) {
    return NextResponse.json(
      { error: "Invalid track. Expected 'sejour', 'georgia', 'deutsch', 'espanol', or 'aufenthalt'." },
      { status: 400 },
    );
  }

  const track = await setActiveTrack(user.id, body.track);
  return NextResponse.json({ ok: true, track, meta: TRACK_META[track] });
}
