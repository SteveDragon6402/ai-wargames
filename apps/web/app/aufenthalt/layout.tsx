import type { Metadata } from "next";
import { caveat, fraunces, lora } from "../fonts/fonts";
import "../epicerie/epicerie.css";
import "../sejour/sejour.css";
import "../stay/stay-scenes.css";

export const metadata: Metadata = {
  title: "Der Aufenthalt",
  description: "Four weeks in Bacharach with Frau Keller.",
};

export default function AufenthaltLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${fraunces.variable} ${lora.variable} ${caveat.variable} ep-page sj-page`}>{children}</div>
  );
}
