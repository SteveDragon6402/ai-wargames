import type { Metadata, Viewport } from "next";
import { AnalyticsBeacon } from "@/components/AnalyticsBeacon";
import { TooltipProvider } from "@/components/ui/tooltip";
import { VisualViewportSync } from "@/components/visual-viewport";
import { cormorant, inter, jetbrains } from "./fonts/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Language Games",
  description:
    "Interactive language immersion: French Le Séjour, Spanish La Estancia, beginner Georgian, Leipzig Die Querschrift, and Rhine German Der Aufenthalt",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
  },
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
        <AnalyticsBeacon />
        <TooltipProvider delayDuration={480}>{children}</TooltipProvider>
      </body>
    </html>
  );
}
