import type { Metadata } from "next";
import { caveat, fraunces, lora } from "../fonts/fonts";
import "../epicerie/epicerie.css";
import "../sejour/sejour.css";
import "../stay/stay-scenes.css";

export const metadata: Metadata = {
  title: "La Estancia",
  description: "Four weeks in Carmona with Doña Carmen.",
};

export default function EspanolLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${fraunces.variable} ${lora.variable} ${caveat.variable} ep-page sj-page`}>{children}</div>
  );
}
