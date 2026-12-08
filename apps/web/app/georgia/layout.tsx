import type { ReactNode } from "react";
import { fraunces, lora } from "../fonts/fonts";
import "../epicerie/epicerie.css";
import "./georgia.css";

export default function GeorgiaLayout({ children }: { children: ReactNode }) {
  return <div className={`${fraunces.variable} ${lora.variable} ga-page`}>{children}</div>;
}
