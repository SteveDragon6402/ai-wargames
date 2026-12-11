"use client";

import type { ReactNode } from "react";

export function TransitionScreen({
  eyebrow,
  title,
  body,
  cta,
  onContinue,
  footer,
}: {
  eyebrow: string;
  title: string;
  body: string;
  cta: string;
  onContinue: () => void;
  /** Optional secondary actions under the primary CTA (e.g. Skip Day 1). */
  footer?: ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#14241c] px-4 text-[#eef6f1] sm:px-6"
      role="dialog"
      aria-label={title}
    >
      <div className="w-full max-w-lg text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#8fbfa8]">{eyebrow}</p>
        <h1 className="mt-5 text-balance font-serif text-3xl font-bold leading-tight sm:text-5xl">{title}</h1>
        <p className="mt-5 text-[16px] leading-relaxed text-[#c5d8cc] sm:text-[17px]">{body}</p>
        <button
          type="button"
          onClick={onContinue}
          className="mt-10 min-h-12 w-full rounded-xl bg-[#e8f3ec] px-6 py-4 text-lg font-bold text-[#14241c]"
        >
          {cta}
        </button>
        {footer ? <div className="mt-4">{footer}</div> : null}
      </div>
    </div>
  );
}
