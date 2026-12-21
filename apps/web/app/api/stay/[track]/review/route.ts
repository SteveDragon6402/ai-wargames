import { NextRequest, NextResponse } from "next/server";
import { stayTrackFromParams } from "@/lib/stay/params";
import { handleStayReview } from "@/lib/stay/support";

export const maxDuration = 60;

export async function POST(req: NextRequest, context: { params: Promise<{ track: string }> }) {
  const track = await stayTrackFromParams(context.params);
  if (!track) return NextResponse.json({ error: "Unknown stay track." }, { status: 404 });
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  return handleStayReview(track, body);
}
