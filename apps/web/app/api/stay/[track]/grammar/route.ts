import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/auth/session";
import { stayCompleteGrammar } from "@/lib/stay/course-api";
import { stayTrackFromParams } from "@/lib/stay/params";

export async function POST(req: NextRequest, context: { params: Promise<{ track: string }> }) {
  const track = await stayTrackFromParams(context.params);
  if (!track) return NextResponse.json({ error: "Unknown stay track." }, { status: 404 });
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as {
    day?: number;
    lessonId?: string;
    answers?: Record<string, string>;
    skip?: boolean;
  };
  return stayCompleteGrammar(track, user.id, body);
}
