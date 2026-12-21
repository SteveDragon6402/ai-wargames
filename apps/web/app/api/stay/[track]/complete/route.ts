import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/auth/session";
import { stayCompleteVillage } from "@/lib/stay/course-api";
import { stayTrackFromParams } from "@/lib/stay/params";

export async function POST(req: NextRequest, context: { params: Promise<{ track: string }> }) {
  const track = await stayTrackFromParams(context.params);
  if (!track) return NextResponse.json({ error: "Unknown stay track." }, { status: 404 });
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as { day?: number; playerLines?: string[]; slot?: "c1" | "c2" };
  return stayCompleteVillage(track, user.id, body);
}
