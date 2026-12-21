import { NextRequest, NextResponse } from "next/server";
import { stayTrackFromParams } from "@/lib/stay/params";
import { handleStayVoice } from "@/lib/stay/voice-handler";

export const maxDuration = 30;

export async function POST(req: NextRequest, context: { params: Promise<{ track: string }> }) {
  const track = await stayTrackFromParams(context.params);
  if (!track) return NextResponse.json({ error: "Unknown stay track." }, { status: 404 });
  const body = (await req.json().catch(() => ({}))) as { character?: unknown; text?: unknown };
  return handleStayVoice(track, body);
}
