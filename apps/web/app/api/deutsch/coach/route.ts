import { NextResponse } from "next/server";

/** Optional micro-drills parity stub. */
export async function POST() {
  return NextResponse.json({
    drill: {
      promptDe: "Formuliere einen höflichen Widerspruch mit ‚eigentlich‘ und Konjunktiv II.",
      hintDe: "z. B. ‚Eigentlich wäre es sinnvoller, …‘",
    },
  });
}
