import { NextRequest, NextResponse } from "next/server";
import { buildAnalyticsReport } from "@/lib/analytics/summarize";
import { getUserFromRequest } from "@/lib/auth/session";

export async function GET(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  const report = await buildAnalyticsReport();
  return NextResponse.json(report);
}
