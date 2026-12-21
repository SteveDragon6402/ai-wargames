import type { StayPack, StaySceneKind } from "@/lib/stay/types";

export function StayArt({
  pack,
  sceneKind,
  label,
}: {
  pack: StayPack;
  sceneKind: StaySceneKind;
  label: string;
}) {
  const locale = pack.id === "espanol" ? "es" : "de";
  return (
    <div className={`stay-art stay-art--${locale} stay-art--${sceneKind}`} role="img" aria-label={label}>
      <span className="stay-art__chip" aria-hidden />
      <p className="stay-art__label">{label}</p>
    </div>
  );
}

export function StayAvatar({
  initials,
  hue,
  name,
  size = 64,
}: {
  initials: string;
  hue: string;
  name: string;
  size?: number;
}) {
  return (
    <div
      className="stay-avatar"
      title={name}
      aria-hidden
      style={{ width: size, height: size, background: hue, fontSize: size * 0.32 }}
    >
      {initials}
    </div>
  );
}
