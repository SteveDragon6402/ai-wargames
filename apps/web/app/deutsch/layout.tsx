import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Die Querschrift — Deutsch",
  description: "Sieben Tage Volontariat in Leipzig — Investigativ + C2 Deutsch.",
};

export default function DeutschLayout({ children }: { children: React.ReactNode }) {
  return children;
}
