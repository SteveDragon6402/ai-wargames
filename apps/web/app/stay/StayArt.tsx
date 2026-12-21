import { staySceneSrc } from "@/lib/stay/art";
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
  const locale = pack.languageCode;
  const caption =
    sceneKind === "sick" ? (locale === "es" ? "En cama" : "Im Krankenzimmer") : label;
  const src = staySceneSrc(pack.id, sceneKind);
  return (
    <div className="stay-art" role="img" aria-label={caption} data-scene={sceneKind} data-locale={locale}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={caption} className="stay-art-photo" />
      <p className="stay-art__label">{caption}</p>
    </div>
  );
}

export function StayScenePhoto({
  pack,
  sceneKind,
  alt,
  className,
}: {
  pack: StayPack;
  sceneKind: StaySceneKind;
  alt?: string;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={staySceneSrc(pack.id, sceneKind)} alt={alt ?? ""} className={className} />
  );
}

export function StayAvatar({
  initials,
  hue,
  name,
  size = 64,
  portrait,
}: {
  initials: string;
  hue: string;
  name: string;
  size?: number;
  portrait?: string;
}) {
  return (
    <div
      className="stay-avatar"
      title={name}
      aria-hidden
      style={{ width: size, height: size, background: hue, fontSize: size * 0.32 }}
    >
      {portrait ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={portrait} alt="" />
      ) : (
        initials
      )}
    </div>
  );
}
