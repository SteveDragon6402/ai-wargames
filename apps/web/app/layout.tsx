import type { Metadata, Viewport } from "next";
import { TooltipProvider } from "@/components/ui/tooltip";
import { VisualViewportSync } from "@/components/visual-viewport";
import { cormorant, inter, jetbrains } from "./fonts/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Language Games",
  description: "Le Séjour (French) and Tourist Mode — Georgia — interactive language immersion",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${cormorant.variable} ${jetbrains.variable}`}
    >
      <body>
        <VisualViewportSync />
        <TooltipProvider delayDuration={480}>{children}</TooltipProvider>
      </body>
    </html>
  );
}
