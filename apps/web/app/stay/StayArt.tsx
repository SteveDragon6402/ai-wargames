import type { ReactNode } from "react";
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
  return (
    <div className="stay-art" role="img" aria-label={label} data-scene={sceneKind} data-locale={locale}>
      <SceneSvg locale={locale} kind={sceneKind} town={pack.town} />
      <p className="stay-art__label">{label}</p>
    </div>
  );
}

export function SceneSvg({
  locale,
  kind,
  town,
}: {
  locale: "es" | "de";
  kind: StaySceneKind;
  town: string;
}) {
  const es = locale === "es";
  switch (kind) {
    case "cafe":
      return es ? <CafeCentral /> : <CafeRhine />;
    case "bakery":
      return es ? <Panaderia /> : <Baeckerei />;
    case "grocer":
      return es ? <Ultramarinos /> : <Dorfladen />;
    case "market":
      return es ? <Supermercado /> : <Supermarkt />;
    case "pharmacy":
      return es ? <Farmacia /> : <Apotheke />;
    case "kitchen":
      return es ? <Cocina /> : <Kueche />;
    case "homemeal":
    case "family":
      return es ? <MesaPatio family={kind === "family"} /> : <Abendbrot family={kind === "family"} />;
    case "cinema":
      return es ? <CineCarmona /> : <KinoBacharach />;
    case "sport":
      return es ? <FutbolPitch /> : <FussballPlatz />;
    case "park":
      return es ? <ParqueAlcazar /> : <RheinPark />;
    case "friends":
      return es ? <Intercambio /> : <Stammtisch />;
    case "tapas":
      return <TabernaArcos />;
    case "gasthaus":
      return <GasthausKeller />;
    case "formal":
      return es ? <MesonPatio /> : <Weinstube />;
    case "sick":
      return es ? <SickPatio /> : <KrankZimmer />;
    case "host":
    default:
      return es ? <CasaCarmen town={town} /> : <HausKeller town={town} />;
  }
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

function Svg({ children, night }: { children: ReactNode; night?: boolean }) {
  return (
    <svg viewBox="0 0 800 280" className="stay-art-svg" aria-hidden>
      <rect width="800" height="280" fill={night ? "#120c0a" : "#87b8d4"} />
      {children}
    </svg>
  );
}

function CafeCentral() {
  return (
    <Svg>
      <rect y="150" width="800" height="130" fill="#c45c3a" />
      <rect y="160" width="800" height="12" fill="#ead7b8" />
      <rect x="40" y="40" width="520" height="130" fill="#9a3b2f" />
      <rect x="40" y="28" width="520" height="22" fill="#7a2e22" />
      <polygon points="40,40 300,8 560,40" fill="#7a2e22" />
      <rect x="70" y="70" width="160" height="90" fill="#f2d6a6" />
      <rect x="90" y="88" width="50" height="70" fill="#6b3a24" />
      <rect x="148" y="88" width="50" height="70" fill="#6b3a24" />
      <rect x="250" y="78" width="280" height="22" fill="#ead7b8" />
      <text x="390" y="95" textAnchor="middle" fontFamily="Georgia,serif" fontSize="16" fontWeight="700" fill="#7a2e22">
        CAFÉ CENTRAL
      </text>
      <rect x="70" y="70" width="460" height="18" fill="#c45c3a" />
      <g>
        {Array.from({ length: 14 }, (_, i) => (
          <rect key={i} x={70 + i * 33} y="70" width="16" height="18" fill={i % 2 ? "#ead7b8" : "#7a2e22"} />
        ))}
      </g>
      <circle cx="120" cy="210" r="28" fill="#ead7b8" />
      <circle cx="250" cy="210" r="28" fill="#ead7b8" />
      <rect x="96" y="208" width="48" height="6" fill="#6b3a24" />
      <rect x="226" y="208" width="48" height="6" fill="#6b3a24" />
      <rect x="108" y="188" width="14" height="18" fill="#6b3a24" rx="3" />
      <rect x="238" y="188" width="14" height="18" fill="#f4e2c4" rx="3" />
      <rect x="600" y="90" width="90" height="80" fill="#5a5a5a" rx="6" />
      <rect x="612" y="102" width="66" height="36" fill="#2a2a2a" />
      <circle cx="645" cy="155" r="10" fill="#c4a24a" />
      <circle cx="700" cy="70" r="28" fill="#f4c98a" />
      <ellipse cx="700" cy="120" rx="18" ry="40" fill="#2f6b46" />
    </Svg>
  );
}

function CafeRhine() {
  return (
    <Svg>
      <rect y="160" width="800" height="120" fill="#5a4a3a" />
      <rect x="80" y="36" width="480" height="140" fill="#d7c4a0" />
      <rect x="80" y="36" width="18" height="140" fill="#6b4a32" />
      <rect x="542" y="36" width="18" height="140" fill="#6b4a32" />
      <rect x="200" y="70" width="240" height="70" fill="#8b5a2b" />
      <text x="320" y="112" textAnchor="middle" fontFamily="Georgia,serif" fontSize="18" fill="#fbf7ee">
        KAFFEE
      </text>
      <circle cx="160" cy="210" r="26" fill="#ead7b8" />
      <rect x="148" y="188" width="12" height="16" fill="#3d2a18" rx="2" />
    </Svg>
  );
}

function Baeckerei() {
  return (
    <Svg>
      <rect y="168" width="800" height="112" fill="#8b5a2b" />
      <rect x="30" y="24" width="560" height="160" fill="#e6d4b8" />
      <rect x="30" y="24" width="22" height="160" fill="#6b4a32" />
      <rect x="200" y="24" width="22" height="160" fill="#6b4a32" />
      <rect x="370" y="24" width="22" height="160" fill="#6b4a32" />
      <rect x="568" y="24" width="22" height="160" fill="#6b4a32" />
      <rect x="90" y="70" width="420" height="36" fill="#3d2a18" />
      <text x="300" y="95" textAnchor="middle" fontFamily="Georgia,serif" fontSize="18" fill="#f0d9b0">
        BÄCKEREI AM MARKT
      </text>
      <ellipse cx="140" cy="150" rx="28" ry="16" fill="#c48a4a" />
      <ellipse cx="210" cy="148" rx="22" ry="18" fill="#ead7b8" />
      <path d="M280 158 c12-28 40-28 44 0 c-8-10-20-10-22 4 c-8-12-18-12-22 0" fill="#8b5a2b" />
      <ellipse cx="360" cy="150" rx="30" ry="14" fill="#c48a4a" />
      <ellipse cx="430" cy="148" rx="20" ry="16" fill="#d7c4a0" />
      <rect x="620" y="80" width="120" height="100" fill="#3d2a18" rx="8" />
      <rect x="636" y="96" width="88" height="70" fill="#c45c3a" />
      <circle cx="680" cy="140" r="18" fill="#f2c48f" />
    </Svg>
  );
}

function Panaderia() {
  return (
    <Svg>
      <rect y="170" width="800" height="110" fill="#c45c3a" />
      <rect x="60" y="40" width="500" height="140" fill="#f2d6a6" />
      <text x="310" y="90" textAnchor="middle" fontFamily="Georgia,serif" fontSize="20" fill="#7a2e22">
        PANADERÍA
      </text>
      <ellipse cx="160" cy="150" rx="36" ry="14" fill="#c48a4a" />
      <ellipse cx="240" cy="148" rx="20" ry="16" fill="#ead7b8" />
    </Svg>
  );
}

function Ultramarinos() {
  return (
    <Svg>
      <rect y="175" width="800" height="105" fill="#5c3a22" />
      <rect x="20" y="30" width="760" height="150" fill="#c9a46a" />
      <rect x="20" y="30" width="760" height="40" fill="#7a2e22" />
      <text x="400" y="58" textAnchor="middle" fontFamily="Georgia,serif" fontSize="22" fill="#fbf7ee">
        ULTRAMARINOS TOMÁS
      </text>
      <rect x="50" y="90" width="120" height="70" fill="#8b5a2b" />
      <circle cx="80" cy="118" r="14" fill="#c45c3a" />
      <circle cx="110" cy="122" r="12" fill="#2f6b46" />
      <circle cx="140" cy="116" r="13" fill="#c45c3a" />
      <rect x="200" y="90" width="90" height="70" fill="#3d2a18" />
      <rect x="214" y="102" width="20" height="46" fill="#6b8a3a" />
      <rect x="244" y="108" width="20" height="40" fill="#7a2e22" />
      <rect x="320" y="88" width="140" height="74" fill="#ead7b8" />
      <rect x="336" y="100" width="40" height="50" fill="#9a3b2f" />
      <rect x="390" y="108" width="48" height="42" fill="#d9c4a0" />
      <path d="M520 90 h70 v80 h-20 v-50 h-30 z" fill="#6b1e28" />
      <ellipse cx="555" cy="128" rx="10" ry="22" fill="#8a2a2a" />
      <rect x="620" y="100" width="120" height="60" fill="#4a3020" />
      <text x="680" y="136" textAnchor="middle" fontSize="12" fill="#ead7b8">
        aceite
      </text>
    </Svg>
  );
}

function Dorfladen() {
  return (
    <Svg>
      <rect y="170" width="800" height="110" fill="#4a5a38" />
      <rect x="40" y="28" width="520" height="155" fill="#d7c4a0" />
      <rect x="40" y="28" width="520" height="36" fill="#3d5a3a" />
      <text x="300" y="54" textAnchor="middle" fontFamily="Georgia,serif" fontSize="20" fill="#fbf7ee">
        DORFLADEN
      </text>
      <rect x="70" y="90" width="100" height="70" fill="#c45c3a" />
      <circle cx="95" cy="118" r="16" fill="#c48a4a" />
      <circle cx="130" cy="122" r="14" fill="#8b5a2b" />
      <rect x="200" y="96" width="70" height="64" fill="#ead7b8" />
      <rect x="300" y="100" width="50" height="58" fill="#f4f0e6" />
      <rect x="370" y="92" width="140" height="70" fill="#6b4a32" />
      <text x="440" y="134" textAnchor="middle" fontSize="13" fill="#fbf7ee">
        Milch · Brot
      </text>
      <rect x="600" y="70" width="16" height="110" fill="#3d2a18" />
      <ellipse cx="608" cy="70" rx="40" ry="18" fill="#3d5a3a" />
    </Svg>
  );
}

function Supermercado() {
  return (
    <Svg>
      <rect width="800" height="280" fill="#e8e0d0" />
      <rect y="0" width="800" height="48" fill="#2f5a46" />
      <text x="400" y="32" textAnchor="middle" fontFamily="Georgia,serif" fontSize="20" fill="#fbf7ee">
        SUPERMERCADO · Lácteos · Fruta · Despensa
      </text>
      <rect x="40" y="70" width="28" height="160" fill="#c8c0b0" />
      <rect x="80" y="70" width="200" height="160" fill="#f4f0e6" stroke="#b8b0a0" />
      <rect x="100" y="90" width="50" height="70" fill="#87ceeb" />
      <rect x="160" y="90" width="50" height="70" fill="#f4e2c4" />
      <rect x="100" y="170" width="110" height="40" fill="#ead7b8" />
      <rect x="310" y="70" width="200" height="160" fill="#f4f0e6" stroke="#b8b0a0" />
      <circle cx="360" cy="130" r="22" fill="#c45c3a" />
      <circle cx="410" cy="128" r="20" fill="#f4c98a" />
      <circle cx="455" cy="132" r="18" fill="#2f6b46" />
      <rect x="540" y="70" width="220" height="160" fill="#f4f0e6" stroke="#b8b0a0" />
      <rect x="560" y="90" width="80" height="50" fill="#d9c4a0" />
      <rect x="660" y="90" width="70" height="50" fill="#cfe8d4" />
      <rect x="200" y="220" width="70" height="40" fill="#8aa0b8" rx="6" />
      <circle cx="214" cy="258" r="8" fill="#3d2a18" />
      <circle cx="256" cy="258" r="8" fill="#3d2a18" />
    </Svg>
  );
}

function Supermarkt() {
  return (
    <Svg>
      <rect width="800" height="280" fill="#dce4dc" />
      <rect y="0" width="800" height="48" fill="#3a5a3a" />
      <text x="400" y="32" textAnchor="middle" fontFamily="Georgia,serif" fontSize="20" fill="#fbf7ee">
        SUPERMARKT · Milch · Obst · Trockenware
      </text>
      <rect x="50" y="72" width="210" height="150" fill="#f2f6f2" stroke="#8aa08a" />
      <rect x="70" y="92" width="70" height="60" fill="#cfe8d4" />
      <rect x="160" y="92" width="70" height="60" fill="#f4e2c4" />
      <rect x="290" y="72" width="210" height="150" fill="#f2f6f2" stroke="#8aa08a" />
      <circle cx="350" cy="140" r="24" fill="#c45c3a" />
      <circle cx="410" cy="138" r="22" fill="#c48a4a" />
      <rect x="530" y="72" width="220" height="150" fill="#f2f6f2" stroke="#8aa08a" />
      <rect x="560" y="100" width="160" height="44" fill="#ead7b8" />
      <rect x="180" y="220" width="74" height="42" fill="#6b8aa0" rx="6" />
      <circle cx="196" cy="258" r="8" fill="#3d2a18" />
      <circle cx="238" cy="258" r="8" fill="#3d2a18" />
    </Svg>
  );
}

function Farmacia() {
  return (
    <Svg>
      <rect width="800" height="280" fill="#e8f4ea" />
      <rect y="150" width="800" height="130" fill="#cfe8d4" />
      <rect x="80" y="30" width="420" height="150" fill="#fbf7ee" />
      <rect x="80" y="30" width="420" height="44" fill="#1f7a4d" />
      <text x="290" y="60" textAnchor="middle" fontFamily="Georgia,serif" fontSize="22" fill="#fbf7ee">
        FARMACIA
      </text>
      <rect x="250" y="90" width="28" height="80" fill="#1f7a4d" />
      <rect x="224" y="116" width="80" height="28" fill="#1f7a4d" />
      <rect x="540" y="70" width="200" height="120" fill="#f4f0e6" />
      <rect x="560" y="90" width="40" height="70" fill="#87ceeb" rx="6" />
      <rect x="620" y="100" width="40" height="60" fill="#cfe8d4" rx="6" />
      <rect x="680" y="86" width="40" height="74" fill="#f2c48f" rx="6" />
    </Svg>
  );
}

function Apotheke() {
  return (
    <Svg>
      <rect width="800" height="280" fill="#f8ecec" />
      <rect y="150" width="800" height="130" fill="#e8c8c8" />
      <rect x="70" y="28" width="440" height="150" fill="#fbf7ee" />
      <rect x="70" y="28" width="440" height="44" fill="#8a2a2a" />
      <text x="290" y="58" textAnchor="middle" fontFamily="Georgia,serif" fontSize="22" fill="#fbf7ee">
        APOTHEKE
      </text>
      <circle cx="290" cy="128" r="36" fill="#8a2a2a" />
      <text x="290" y="140" textAnchor="middle" fontFamily="Georgia,serif" fontSize="36" fill="#fbf7ee">
        A
      </text>
      <rect x="540" y="80" width="200" height="110" fill="#f4f0e6" />
      <rect x="560" y="96" width="36" height="70" fill="#e8c8c8" rx="6" />
      <rect x="616" y="104" width="36" height="62" fill="#cfe8d4" rx="6" />
    </Svg>
  );
}

function Cocina() {
  return (
    <Svg>
      <rect width="800" height="280" fill="#ead7b8" />
      <rect y="0" width="800" height="70" fill="#f2d6a6" />
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} x={40 + i * 76} y="12" width="48" height="36" fill="#d9c4a0" stroke="#c45c3a" />
      ))}
      <rect y="200" width="800" height="80" fill="#3d2a18" />
      <rect x="60" y="120" width="280" height="90" fill="#6b4a32" />
      <circle cx="120" cy="158" r="22" fill="#2a2a2a" />
      <circle cx="190" cy="158" r="22" fill="#2a2a2a" />
      <circle cx="120" cy="158" r="8" fill="#c45c3a" />
      <rect x="250" y="132" width="70" height="50" fill="#8b5a2b" />
      <ellipse cx="400" cy="150" rx="28" ry="12" fill="#c45c3a" />
      <rect x="388" y="90" width="24" height="60" fill="#5a5a5a" />
      <rect x="520" y="80" width="90" height="120" fill="#87b8d4" />
      <rect x="640" y="110" width="100" height="90" fill="#7a2e22" />
    </Svg>
  );
}

function Kueche() {
  return (
    <Svg>
      <rect width="800" height="280" fill="#d7c4a0" />
      <rect y="200" width="800" height="80" fill="#6b4a32" />
      <rect x="50" y="110" width="300" height="100" fill="#8b5a2b" />
      <circle cx="110" cy="150" r="24" fill="#2a2a2a" />
      <circle cx="180" cy="150" r="24" fill="#2a2a2a" />
      <rect x="240" y="128" width="80" height="54" fill="#3d2a18" />
      <rect x="500" y="70" width="100" height="130" fill="#7aa0c4" />
      <rect x="500" y="70" width="18" height="130" fill="#6b4a32" />
      <rect x="582" y="70" width="18" height="130" fill="#6b4a32" />
    </Svg>
  );
}

function MesaPatio({ family }: { family: boolean }) {
  return (
    <Svg>
      <rect y="0" width="800" height="120" fill="#f4c98a" />
      <rect y="120" width="800" height="160" fill="#7a2e22" />
      <rect x="80" y="70" width="70" height="90" fill="#87b8d4" />
      <rect x="180" y="150" width="440" height="28" fill="#ead7b8" />
      <rect x="200" y="130" width="80" height="50" fill="#fbf7ee" />
      <rect x="320" y="128" width="80" height="52" fill="#fbf7ee" />
      {family ? <rect x="440" y="128" width="80" height="52" fill="#fbf7ee" /> : null}
      <ellipse cx="240" cy="148" rx="16" ry="8" fill="#c45c3a" />
      <ellipse cx="360" cy="148" rx="16" ry="8" fill="#2f6b46" />
      <rect x="520" y="118" width="18" height="40" fill="#c4a24a" />
    </Svg>
  );
}

function Abendbrot({ family }: { family: boolean }) {
  return (
    <Svg>
      <rect y="0" width="800" height="120" fill="#e6d4b8" />
      <rect y="120" width="800" height="160" fill="#3d2a18" />
      <rect x="160" y="150" width="480" height="30" fill="#d7c4a0" />
      <rect x="190" y="128" width="90" height="52" fill="#fbf7ee" />
      <rect x="330" y="128" width="90" height="52" fill="#fbf7ee" />
      {family ? <rect x="470" y="128" width="90" height="52" fill="#fbf7ee" /> : null}
      <ellipse cx="235" cy="148" rx="18" ry="8" fill="#c48a4a" />
      <rect x="600" y="40" width="80" height="90" fill="#8b5a2b" />
    </Svg>
  );
}

function CineCarmona() {
  return (
    <Svg night>
      <rect x="60" y="24" width="680" height="170" fill="#3d2018" />
      <rect x="80" y="40" width="640" height="140" fill="#1a1210" />
      <rect x="120" y="58" width="560" height="100" fill="#c45c3a" opacity="0.35" />
      <text x="400" y="116" textAnchor="middle" fontFamily="Georgia,serif" fontSize="22" fill="#f4c98a">
        CINE CARMONA
      </text>
      <rect x="80" y="210" width="70" height="28" fill="#5a2a22" />
      <rect x="170" y="204" width="70" height="34" fill="#5a2a22" />
      <rect x="260" y="210" width="70" height="28" fill="#5a2a22" />
      <rect x="470" y="210" width="70" height="28" fill="#5a2a22" />
      <rect x="560" y="204" width="70" height="34" fill="#5a2a22" />
      <rect x="650" y="210" width="70" height="28" fill="#5a2a22" />
    </Svg>
  );
}

function KinoBacharach() {
  return (
    <Svg night>
      <rect x="50" y="20" width="700" height="175" fill="#2a2018" />
      <rect x="80" y="40" width="640" height="140" fill="#120c0a" />
      <rect x="130" y="58" width="540" height="100" fill="#8b5a2b" opacity="0.4" />
      <text x="400" y="116" textAnchor="middle" fontFamily="Georgia,serif" fontSize="22" fill="#f0d9b0">
        KINO BACHARACH
      </text>
      <rect x="90" y="208" width="80" height="30" fill="#3d2a18" />
      <rect x="200" y="200" width="80" height="38" fill="#3d2a18" />
      <rect x="520" y="200" width="80" height="38" fill="#3d2a18" />
      <rect x="630" y="208" width="80" height="30" fill="#3d2a18" />
    </Svg>
  );
}

function FutbolPitch() {
  return (
    <Svg>
      <rect y="0" width="800" height="80" fill="#d7c48a" />
      <rect y="80" width="800" height="200" fill="#6b8a3a" />
      <rect x="40" y="100" width="720" height="150" fill="none" stroke="#fbf7ee" strokeWidth="4" />
      <line x1="400" y1="100" x2="400" y2="250" stroke="#fbf7ee" strokeWidth="3" />
      <circle cx="400" cy="175" r="28" fill="none" stroke="#fbf7ee" strokeWidth="3" />
      <rect x="40" y="130" width="50" height="90" fill="none" stroke="#fbf7ee" strokeWidth="3" />
      <rect x="710" y="130" width="50" height="90" fill="none" stroke="#fbf7ee" strokeWidth="3" />
      <circle cx="430" cy="190" r="10" fill="#fbf7ee" />
      <text x="400" y="40" textAnchor="middle" fontFamily="Georgia,serif" fontSize="18" fill="#5c3a22">
        CAMPO DE FÚTBOL
      </text>
    </Svg>
  );
}

function FussballPlatz() {
  return (
    <Svg>
      <rect y="0" width="800" height="70" fill="#b8c4a0" />
      <rect y="70" width="800" height="210" fill="#4a6b3a" />
      <rect x="50" y="90" width="700" height="150" fill="none" stroke="#fbf7ee" strokeWidth="4" />
      <line x1="400" y1="90" x2="400" y2="240" stroke="#fbf7ee" strokeWidth="3" />
      <circle cx="400" cy="165" r="26" fill="none" stroke="#fbf7ee" strokeWidth="3" />
      <circle cx="420" cy="180" r="10" fill="#fbf7ee" />
      <text x="400" y="36" textAnchor="middle" fontFamily="Georgia,serif" fontSize="18" fill="#3d2a18">
        SPORTPLATZ BACHARACH
      </text>
    </Svg>
  );
}

function ParqueAlcazar() {
  return (
    <Svg>
      <rect y="130" width="800" height="150" fill="#2f6b46" />
      <polygon points="80,200 160,70 240,200" fill="#c4b49a" />
      <polygon points="140,200 200,90 260,200" fill="#ead7b8" />
      <rect x="320" y="170" width="160" height="18" fill="#7a4a28" />
      <rect x="336" y="148" width="12" height="24" fill="#5c3a22" />
      <rect x="452" y="148" width="12" height="24" fill="#5c3a22" />
      <circle cx="600" cy="70" r="36" fill="#f4c98a" />
      <ellipse cx="120" cy="150" rx="30" ry="50" fill="#1f5a34" />
      <ellipse cx="700" cy="160" rx="36" ry="56" fill="#1f5a34" />
      <text x="400" y="40" textAnchor="middle" fontFamily="Georgia,serif" fontSize="16" fill="#3d2a18">
        PARQUE DEL ALCÁZAR
      </text>
    </Svg>
  );
}

function RheinPark() {
  return (
    <Svg>
      <rect y="0" width="800" height="110" fill="#7aa0c4" />
      <rect y="110" width="800" height="70" fill="#4a7a9a" />
      <rect y="180" width="800" height="100" fill="#3d5a3a" />
      <polygon points="520,180 620,60 720,180" fill="#5a4a3a" />
      <rect x="200" y="190" width="180" height="16" fill="#3d2a18" />
      <rect x="214" y="170" width="12" height="22" fill="#5a4a3a" />
      <rect x="354" y="170" width="12" height="22" fill="#5a4a3a" />
      <text x="220" y="40" fontFamily="Georgia,serif" fontSize="16" fill="#fbf7ee">
        RHEINPROMENADE
      </text>
    </Svg>
  );
}

function Intercambio() {
  return (
    <Svg>
      <rect y="0" width="800" height="150" fill="#f4c98a" />
      <rect y="150" width="800" height="130" fill="#2f6b46" />
      <rect x="80" y="160" width="200" height="28" fill="#7a4a28" rx="4" />
      <rect x="320" y="152" width="200" height="28" fill="#7a4a28" rx="4" />
      <rect x="560" y="70" width="160" height="90" fill="#87b8d4" />
      <circle cx="180" cy="130" r="22" fill="#c45c3a" />
      <circle cx="420" cy="128" r="22" fill="#2f6b46" />
      <circle cx="300" cy="122" r="22" fill="#f4e2c4" />
      <text x="400" y="40" textAnchor="middle" fontFamily="Georgia,serif" fontSize="18" fill="#7a2e22">
        INTERCAMBIO
      </text>
    </Svg>
  );
}

function Stammtisch() {
  return (
    <Svg>
      <rect width="800" height="280" fill="#6b4a32" />
      <rect y="150" width="800" height="130" fill="#2b2118" />
      <rect x="120" y="160" width="560" height="36" fill="#3d2a18" />
      <rect x="140" y="142" width="80" height="24" fill="#8b5a2b" />
      <rect x="280" y="138" width="80" height="28" fill="#8b5a2b" />
      <rect x="430" y="142" width="80" height="24" fill="#8b5a2b" />
      <ellipse cx="200" cy="168" rx="14" ry="8" fill="#c4a24a" />
      <ellipse cx="340" cy="168" rx="14" ry="8" fill="#ead7b8" />
      <text x="400" y="50" textAnchor="middle" fontFamily="Georgia,serif" fontSize="20" fill="#f0d9b0">
        STAMMTISCH
      </text>
    </Svg>
  );
}

function TabernaArcos() {
  return (
    <Svg>
      <rect y="0" width="800" height="110" fill="#9a3b2f" />
      <rect y="110" width="800" height="170" fill="#f2d6a6" />
      <rect x="80" y="150" width="640" height="22" fill="#7a2e22" />
      <circle cx="180" cy="148" r="18" fill="#d9c4a0" />
      <circle cx="260" cy="148" r="18" fill="#c45c3a" />
      <circle cx="340" cy="148" r="18" fill="#2f6b46" />
      <rect x="500" y="120" width="16" height="50" fill="#c4a24a" />
      <text x="400" y="50" textAnchor="middle" fontFamily="Georgia,serif" fontSize="22" fill="#fbf7ee">
        TABERNA LOS ARCOS
      </text>
    </Svg>
  );
}

function GasthausKeller() {
  return (
    <Svg>
      <rect y="0" width="800" height="100" fill="#3a5a3a" />
      <rect y="100" width="800" height="180" fill="#d7c4a0" />
      <rect x="100" y="150" width="520" height="24" fill="#3d2a18" />
      <rect x="620" y="110" width="28" height="80" fill="#c4a24a" rx="4" />
      <text x="400" y="48" textAnchor="middle" fontFamily="Georgia,serif" fontSize="22" fill="#fbf7ee">
        GASTHAUS KELLER
      </text>
    </Svg>
  );
}

function MesonPatio() {
  return (
    <Svg>
      <rect y="0" width="800" height="100" fill="#2f5a46" />
      <rect y="100" width="800" height="180" fill="#ead7b8" />
      <rect x="140" y="160" width="520" height="22" fill="#7a2e22" />
      <rect x="180" y="130" width="70" height="40" fill="#fbf7ee" />
      <rect x="360" y="130" width="70" height="40" fill="#fbf7ee" />
      <text x="400" y="48" textAnchor="middle" fontFamily="Georgia,serif" fontSize="22" fill="#fbf7ee">
        MESÓN EL PATIO
      </text>
    </Svg>
  );
}

function Weinstube() {
  return (
    <Svg>
      <rect y="0" width="800" height="110" fill="#3a4a6a" />
      <rect y="110" width="800" height="10" fill="#c45c3a" />
      <rect y="120" width="800" height="160" fill="#ead7b8" />
      <rect x="680" y="40" width="18" height="120" fill="#6b1e28" rx="6" />
      <ellipse cx="689" cy="40" rx="22" ry="10" fill="#6b1e28" />
      <text x="360" y="50" textAnchor="middle" fontFamily="Georgia,serif" fontSize="22" fill="#fbf7ee">
        WEINSTUBE
      </text>
    </Svg>
  );
}

function CasaCarmen({ town }: { town: string }) {
  return (
    <Svg>
      <rect y="140" width="800" height="140" fill="#9a3b2f" />
      <rect x="120" y="40" width="420" height="140" fill="#f2d6a6" />
      <polygon points="120,40 330,8 540,40" fill="#7a2e22" />
      <rect x="160" y="70" width="70" height="50" fill="#87b8d4" />
      <rect x="300" y="100" width="50" height="80" fill="#6b3a24" />
      <rect x="200" y="168" width="220" height="16" fill="#ead7b8" />
      <circle cx="680" cy="60" r="30" fill="#f4c98a" />
      <text x="330" y="64" textAnchor="middle" fontSize="14" fill="#7a2e22">
        {town}
      </text>
    </Svg>
  );
}

function HausKeller({ town }: { town: string }) {
  return (
    <Svg>
      <rect y="150" width="800" height="130" fill="#5a4a3a" />
      <rect x="140" y="36" width="400" height="150" fill="#e6d4b8" />
      <rect x="140" y="36" width="24" height="150" fill="#8b5a2b" />
      <rect x="320" y="36" width="24" height="150" fill="#8b5a2b" />
      <rect x="516" y="36" width="24" height="150" fill="#8b5a2b" />
      <polygon points="140,36 340,4 540,36" fill="#6b4a32" />
      <rect x="200" y="70" width="70" height="50" fill="#7aa0c4" />
      <rect x="380" y="110" width="48" height="76" fill="#3d2a18" />
      <text x="340" y="64" textAnchor="middle" fontSize="14" fill="#3d2a18">
        {town}
      </text>
    </Svg>
  );
}

function SickPatio() {
  return (
    <Svg>
      <rect width="800" height="280" fill="#ead7b8" />
      <rect x="80" y="90" width="280" height="110" fill="#fbf7ee" rx="8" />
      <rect x="80" y="90" width="280" height="24" fill="#c45c3a" rx="8" />
      <circle cx="500" cy="140" r="40" fill="#f4c98a" />
      <rect x="560" y="120" width="50" height="70" fill="#87ceeb" rx="8" />
      <text x="220" y="160" textAnchor="middle" fontSize="16" fill="#7a2e22">
        cama
      </text>
    </Svg>
  );
}

function KrankZimmer() {
  return (
    <Svg>
      <rect width="800" height="280" fill="#e6d4b8" />
      <rect x="90" y="90" width="300" height="110" fill="#fbf7ee" rx="8" />
      <rect x="90" y="90" width="300" height="24" fill="#6b4a32" rx="8" />
      <rect x="520" y="110" width="60" height="80" fill="#e8c8c8" rx="8" />
      <text x="240" y="160" textAnchor="middle" fontSize="16" fill="#3d2a18">
        Bett
      </text>
    </Svg>
  );
}
