"use client";

import { useEffect } from "react";

/**
 * Keeps CSS vars in sync with the visual viewport so sticky chat composers
 * stay above the mobile keyboard (`--keyboard-inset`, `--vv-height`).
 */
export function VisualViewportSync() {
  useEffect(() => {
    const root = document.documentElement;
    const sync = () => {
      const vv = window.visualViewport;
      if (!vv) {
        root.style.setProperty("--vv-height", `${window.innerHeight}px`);
        root.style.setProperty("--keyboard-inset", "0px");
        return;
      }
      const inset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      root.style.setProperty("--vv-height", `${Math.round(vv.height)}px`);
      root.style.setProperty("--vv-offset-top", `${Math.round(vv.offsetTop)}px`);
      root.style.setProperty("--keyboard-inset", `${Math.round(inset)}px`);
    };

    sync();
    const vv = window.visualViewport;
    vv?.addEventListener("resize", sync);
    vv?.addEventListener("scroll", sync);
    window.addEventListener("resize", sync);
    return () => {
      vv?.removeEventListener("resize", sync);
      vv?.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  return null;
}
