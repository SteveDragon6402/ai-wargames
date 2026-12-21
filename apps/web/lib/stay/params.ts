import { isStayTrackId, type StayTrackId } from "./types";

export async function stayTrackFromParams(params: Promise<{ track: string }>): Promise<StayTrackId | null> {
  const { track } = await params;
  return isStayTrackId(track) ? track : null;
}
