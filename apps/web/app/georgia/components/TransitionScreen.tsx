"use client";

export function TransitionScreen({
  eyebrow,
  title,
  body,
  cta,
  onContinue,
}: {
  eyebrow: string;
  title: string;
  body: string;
  cta: string;
  onContinue: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#14241c] px-6 text-[#eef6f1]"
      role="dialog"
      aria-label={title}
    >
      <div className="w-full max-w-lg text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#8fbfa8]">{eyebrow}</p>
        <h1 className="mt-5 text-balance font-serif text-4xl font-bold leading-tight sm:text-5xl">{title}</h1>
        <p className="mt-5 text-[17px] leading-relaxed text-[#c5d8cc]">{body}</p>
        <button
          type="button"
          onClick={onContinue}
          className="mt-10 w-full rounded-xl bg-[#e8f3ec] px-6 py-4 text-lg font-bold text-[#14241c]"
        >
          {cta}
        </button>
      </div>
    </div>
  );
}
