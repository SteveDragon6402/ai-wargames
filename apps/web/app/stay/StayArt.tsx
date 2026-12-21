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
  const caption =
    sceneKind === "sick" ? (locale === "es" ? "En cama" : "Im Krankenzimmer") : label;
  return (
    <div className="stay-art" role="img" aria-label={caption} data-scene={sceneKind} data-locale={locale}>
      <SceneSvg locale={locale} kind={sceneKind} town={pack.town} />
      <p className="stay-art__label">{caption}</p>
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
    case "street":
      return es ? <CarmonaCalle town={town} /> : <BacharachGasse town={town} />;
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

function Sign({ x, y, w, text, bg, fg }: { x: number | string; y: number | string; w: number | string; text: string; bg: string; fg: string }) {
  const px = Number(x);
  const py = Number(y);
  const pw = Number(w);
  return (
    <g>
      <rect x={px} y={py} width={pw} height={28} rx={4} fill={bg} />
      <text x={px + pw / 2} y={py + 20} textAnchor="middle" fontFamily="Georgia,serif" fontSize="14" fontWeight="700" fill={fg}>
        {text}
      </text>
    </g>
  );
}

function Person({ x, y, fill, apron }: { x: number | string; y: number | string; fill: string; apron?: string }) {
  const px = Number(x);
  const py = Number(y);
  return (
    <g>
      <circle cx={px} cy={py} r={13} fill="#f4e2c4" />
      <rect x={px - 3} y={py + 12} width={6} height={8} fill="#f4e2c4" />
      <rect x={px - 16} y={py + 18} width={32} height={38} rx={10} fill={fill} />
      {apron ? <path d={`M${px - 10} ${py + 22} h20 v28 h-20 z`} fill={apron} /> : null}
    </g>
  );
}

function CafeTable({ x, y, cups = 2 }: { x: number | string; y: number | string; cups?: number }) {
  const px = Number(x);
  const py = Number(y);
  return (
    <g>
      <ellipse cx={px} cy={py} rx={48} ry={14} fill="#6b3a24" />
      <rect x={px - 6} y={py} width={12} height={36} fill="#4a2818" />
      {Array.from({ length: cups }, (_, i) => (
        <g key={i}>
          <rect x={px - 22 + i * 22} y={py - 16} width={12} height={10} rx={2} fill="#fbf7ee" stroke="#3d2a18" />
          <ellipse cx={px - 16 + i * 22} cy={py - 18} rx={5} ry={2} fill="#6b3a24" />
        </g>
      ))}
      <rect x={px + 10} y={py - 12} width={16} height={8} rx={1} fill="#f4ead6" />
    </g>
  );
}

function Chair({ x, y, fill = "#6b3a24" }: { x: number | string; y: number | string; fill?: string }) {
  const px = Number(x);
  const py = Number(y);
  return (
    <g>
      <rect x={px} y={py} width={22} height={16} rx={3} fill={fill} />
      <rect x={px + 3} y={py + 16} width={5} height={18} fill={fill} />
      <rect x={px + 14} y={py + 16} width={5} height={18} fill={fill} />
    </g>
  );
}

function CafeCentral() {
  return (
    <Svg>
      <rect y="150" width="800" height="130" fill="#c45c3a" />
      <rect y="160" width="800" height="12" fill="#ead7b8" />
      <rect x="36" y="36" width="540" height="140" fill="#9a3b2f" />
      <polygon points="36,36 306,4 576,36" fill="#7a2e22" />
      {Array.from({ length: 16 }, (_, i) => (
        <rect key={i} x={50 + i * 32} y="48" width="16" height="22" fill={i % 2 ? "#ead7b8" : "#7a2e22"} />
      ))}
      <rect x="70" y="78" width="70" height="88" fill="#f2d6a6" />
      <rect x="86" y="96" width="18" height="70" fill="#6b3a24" />
      <rect x="114" y="96" width="18" height="70" fill="#6b3a24" />
      <rect x="160" y="86" width="250" height="80" fill="#f4ead6" />
      <rect x="176" y="102" width="70" height="48" fill="#3d2a18" />
      <circle cx="211" cy="126" r="10" fill="#c4a24a" />
      <rect x="260" y="108" width="54" height="40" fill="#87ceeb" />
      <ellipse cx="360" cy="150" rx="36" ry="12" fill="#c48a4a" />
      <ellipse cx="330" cy="148" rx="14" ry="10" fill="#ead7b8" />
      <Sign x="200" y="58" w="180" text="CAFÉ CENTRAL" bg="#ead7b8" fg="#7a2e22" />
      <CafeTable x="130" y="208" />
      <CafeTable x="280" y="214" cups={1} />
      <Chair x="86" y="198" />
      <Chair x="150" y="198" />
      <Person x="430" y="168" fill="#7a2e22" apron="#fbf7ee" />
      <rect x="600" y="88" width="96" height="86" rx="6" fill="#4a4a4a" />
      <rect x="614" y="102" width="68" height="40" fill="#1a1a1a" />
      <circle cx="648" cy="158" r="11" fill="#c4a24a" />
      <ellipse cx="720" cy="70" rx="22" ry="36" fill="#2f6b46" />
      <rect x="712" y="100" width="16" height="40" fill="#6b4a32" />
    </Svg>
  );
}

function CafeRhine() {
  return (
    <Svg>
      <rect y="168" width="800" height="112" fill="#5a4a3a" />
      <rect x="70" y="28" width="500" height="150" fill="#d7c4a0" />
      <rect x="70" y="28" width="18" height="150" fill="#6b4a32" />
      <rect x="552" y="28" width="18" height="150" fill="#6b4a32" />
      <rect x="88" y="46" width="70" height="90" fill="#7aa0c4" />
      <rect x="200" y="70" width="250" height="36" fill="#8b5a2b" />
      <text x="325" y="94" textAnchor="middle" fontFamily="Georgia,serif" fontSize="18" fill="#fbf7ee">
        KAFFEE · KUCHEN
      </text>
      <ellipse cx="250" cy="140" rx="28" ry="12" fill="#c48a4a" />
      <ellipse cx="310" cy="138" rx="16" ry="14" fill="#f4e2c4" />
      <rect x="360" y="118" width="40" height="28" fill="#6b3a24" rx="4" />
      <CafeTable x="180" y="214" />
      <CafeTable x="340" y="220" cups={1} />
      <Person x="480" y="160" fill="#3d5a3a" apron="#ead7b8" />
      <rect x="620" y="70" width="110" height="90" fill="#3d2a18" rx="6" />
      <rect x="636" y="86" width="78" height="44" fill="#1a1a1a" />
    </Svg>
  );
}

function Baeckerei() {
  return (
    <Svg>
      <rect y="168" width="800" height="112" fill="#8b5a2b" />
      <rect x="28" y="20" width="560" height="168" fill="#e6d4b8" />
      <rect x="28" y="20" width="22" height="168" fill="#6b4a32" />
      <rect x="198" y="20" width="22" height="168" fill="#6b4a32" />
      <rect x="368" y="20" width="22" height="168" fill="#6b4a32" />
      <rect x="566" y="20" width="22" height="168" fill="#6b4a32" />
      <Sign x="210" y="36" w="220" text="BÄCKEREI AM MARKT" bg="#3d2a18" fg="#f0d9b0" />
      <rect x="70" y="80" width="460" height="90" fill="#c4a078" />
      <ellipse cx="120" cy="132" rx="28" ry="16" fill="#c48a4a" />
      <ellipse cx="178" cy="128" rx="18" ry="16" fill="#ead7b8" />
      <path d="M230 142 c10-26 38-26 42 0 c-8-8-18-8-20 4 c-8-10-16-10-22 0" fill="#8b5a2b" />
      <ellipse cx="320" cy="134" rx="30" ry="14" fill="#c48a4a" />
      <ellipse cx="390" cy="130" rx="16" ry="14" fill="#d7c4a0" />
      <rect x="430" y="118" width="70" height="36" rx="8" fill="#f4c98a" />
      <rect x="620" y="70" width="130" height="110" fill="#3d2a18" rx="8" />
      <rect x="638" y="88" width="94" height="74" fill="#c45c3a" />
      <circle cx="685" cy="132" r="16" fill="#f2c48f" />
      <Person x="500" y="168" fill="#8b5a2b" apron="#fbf7ee" />
    </Svg>
  );
}

function Panaderia() {
  return (
    <Svg>
      <rect y="168" width="800" height="112" fill="#c45c3a" />
      <rect x="50" y="32" width="520" height="150" fill="#f2d6a6" />
      <polygon points="50,32 310,6 570,32" fill="#7a2e22" />
      <Sign x="170" y="44" w="200" text="PANADERÍA" bg="#7a2e22" fg="#fbf7ee" />
      <rect x="80" y="90" width="440" height="78" fill="#d9b88a" />
      <ellipse cx="140" cy="140" rx="34" ry="14" fill="#c48a4a" />
      <ellipse cx="220" cy="136" rx="18" ry="16" fill="#ead7b8" />
      <ellipse cx="290" cy="140" rx="26" ry="12" fill="#8b5a2b" />
      <rect x="340" y="118" width="50" height="32" rx="6" fill="#f4c98a" />
      <rect x="410" y="112" width="80" height="44" fill="#6b3a24" />
      <Person x="560" y="168" fill="#9a3b2f" apron="#ead7b8" />
      <rect x="640" y="80" width="110" height="90" fill="#7a2e22" rx="6" />
    </Svg>
  );
}

function Ultramarinos() {
  return (
    <Svg>
      <rect y="175" width="800" height="105" fill="#5c3a22" />
      <rect x="16" y="24" width="768" height="160" fill="#c9a46a" />
      <rect x="16" y="24" width="768" height="40" fill="#7a2e22" />
      <text x="400" y="52" textAnchor="middle" fontFamily="Georgia,serif" fontSize="20" fill="#fbf7ee">
        ULTRAMARINOS TOMÁS
      </text>
      <rect x="40" y="80" width="130" height="84" fill="#8b5a2b" />
      <circle cx="70" cy="112" r="16" fill="#c45c3a" />
      <circle cx="108" cy="118" r="14" fill="#2f6b46" />
      <circle cx="142" cy="110" r="15" fill="#f4c98a" />
      <rect x="190" y="86" width="100" height="78" fill="#3d2a18" />
      <rect x="204" y="100" width="22" height="52" fill="#6b8a3a" />
      <rect x="236" y="108" width="22" height="44" fill="#7a2e22" />
      <rect x="310" y="84" width="150" height="80" fill="#ead7b8" />
      <path d="M330 100 h40 v50 h-12 v-34 h-16 z" fill="#9a3b2f" />
      <rect x="390" y="108" width="48" height="42" fill="#d9c4a0" />
      <path d="M500 78 h28 v90 h-12 v-62 h-16 z" fill="#6b1e28" />
      <ellipse cx="514" cy="150" rx="18" ry="40" fill="#8a2a2a" />
      <rect x="560" y="96" width="90" height="64" fill="#4a3020" />
      <text x="605" y="132" textAnchor="middle" fontSize="12" fill="#ead7b8">
        aceite
      </text>
      <rect x="670" y="100" width="90" height="28" fill="#c4a24a" />
      <Person x="700" y="168" fill="#5c3a22" apron="#fbf7ee" />
    </Svg>
  );
}

function Dorfladen() {
  return (
    <Svg>
      <rect y="170" width="800" height="110" fill="#4a5a38" />
      <rect x="36" y="24" width="530" height="160" fill="#d7c4a0" />
      <rect x="36" y="24" width="530" height="36" fill="#3d5a3a" />
      <text x="300" y="50" textAnchor="middle" fontFamily="Georgia,serif" fontSize="20" fill="#fbf7ee">
        DORFLADEN
      </text>
      <rect x="60" y="80" width="110" height="80" fill="#c45c3a" />
      <circle cx="90" cy="116" r="18" fill="#c48a4a" />
      <circle cx="132" cy="122" r="14" fill="#8b5a2b" />
      <rect x="190" y="90" width="80" height="70" fill="#ead7b8" />
      <rect x="204" y="104" width="22" height="46" fill="#f4f0e6" />
      <rect x="290" y="88" width="70" height="72" fill="#f4f0e6" />
      <rect x="380" y="86" width="150" height="74" fill="#6b4a32" />
      <text x="455" y="128" textAnchor="middle" fontSize="13" fill="#fbf7ee">
        Milch · Brot · Butter
      </text>
      <rect x="600" y="60" width="16" height="120" fill="#3d2a18" />
      <ellipse cx="608" cy="60" rx="44" ry="20" fill="#3d5a3a" />
      <Person x="700" y="168" fill="#3d5a3a" apron="#ead7b8" />
    </Svg>
  );
}

function MarketHall({ title, fridge, fruit }: { title: string; fridge: string; fruit: string }) {
  return (
    <Svg>
      <rect width="800" height="280" fill="#e8e0d0" />
      <rect y="0" width="800" height="48" fill="#2f5a46" />
      <text x="400" y="32" textAnchor="middle" fontFamily="Georgia,serif" fontSize="18" fill="#fbf7ee">
        {title}
      </text>
      <rect x="36" y="64" width="220" height="150" fill="#f4f0e6" stroke="#b8b0a0" />
      <text x="146" y="84" textAnchor="middle" fontSize="12" fill="#2f5a46">
        {fridge}
      </text>
      <rect x="56" y="96" width="70" height="90" fill="#87ceeb" />
      <rect x="140" y="104" width="70" height="82" fill="#cfe8d4" />
      <rect x="280" y="64" width="220" height="150" fill="#f4f0e6" stroke="#b8b0a0" />
      <text x="390" y="84" textAnchor="middle" fontSize="12" fill="#2f5a46">
        {fruit}
      </text>
      <circle cx="340" cy="140" r="22" fill="#c45c3a" />
      <circle cx="392" cy="136" r="20" fill="#f4c98a" />
      <circle cx="444" cy="142" r="18" fill="#2f6b46" />
      <rect x="528" y="64" width="236" height="150" fill="#f4f0e6" stroke="#b8b0a0" />
      <rect x="548" y="96" width="80" height="50" fill="#d9c4a0" />
      <rect x="648" y="96" width="90" height="50" fill="#cfe8d4" />
      <rect x="180" y="214" width="78" height="44" fill="#8aa0b8" rx="8" />
      <circle cx="198" cy="256" r="9" fill="#3d2a18" />
      <circle cx="242" cy="256" r="9" fill="#3d2a18" />
      <rect x="196" y="222" width="46" height="20" fill="#fbf7ee" />
      <Person x="700" y="168" fill="#2f5a46" />
    </Svg>
  );
}

function Supermercado() {
  return <MarketHall title="SUPERMERCADO · Lácteos · Fruta · Despensa" fridge="lácteos" fruit="fruta" />;
}

function Supermarkt() {
  return <MarketHall title="SUPERMARKT · Milch · Obst · Trockenware" fridge="Milch" fruit="Obst" />;
}

function Farmacia() {
  return (
    <Svg>
      <rect width="800" height="280" fill="#e8f4ea" />
      <rect y="150" width="800" height="130" fill="#cfe8d4" />
      <rect x="70" y="24" width="430" height="160" fill="#fbf7ee" />
      <rect x="70" y="24" width="430" height="44" fill="#1f7a4d" />
      <text x="285" y="54" textAnchor="middle" fontFamily="Georgia,serif" fontSize="22" fill="#fbf7ee">
        FARMACIA
      </text>
      <rect x="248" y="88" width="30" height="78" fill="#1f7a4d" />
      <rect x="224" y="112" width="78" height="30" fill="#1f7a4d" />
      <rect x="90" y="88" width="110" height="80" fill="#e8f4ea" stroke="#1f7a4d" />
      <rect x="104" y="102" width="22" height="52" fill="#87ceeb" rx="4" />
      <rect x="136" y="110" width="22" height="44" fill="#cfe8d4" rx="4" />
      <rect x="530" y="64" width="220" height="130" fill="#f4f0e6" />
      <rect x="550" y="84" width="40" height="78" fill="#87ceeb" rx="8" />
      <rect x="606" y="96" width="40" height="66" fill="#cfe8d4" rx="8" />
      <rect x="662" y="80" width="40" height="82" fill="#f2c48f" rx="8" />
      <ellipse cx="570" cy="92" rx="10" ry="6" fill="#1f7a4d" />
      <Person x="460" y="168" fill="#1f7a4d" apron="#fbf7ee" />
    </Svg>
  );
}

function Apotheke() {
  return (
    <Svg>
      <rect width="800" height="280" fill="#f8ecec" />
      <rect y="150" width="800" height="130" fill="#e8c8c8" />
      <rect x="64" y="22" width="450" height="160" fill="#fbf7ee" />
      <rect x="64" y="22" width="450" height="44" fill="#8a2a2a" />
      <text x="289" y="52" textAnchor="middle" fontFamily="Georgia,serif" fontSize="22" fill="#fbf7ee">
        APOTHEKE
      </text>
      <circle cx="290" cy="128" r="38" fill="#8a2a2a" />
      <text x="290" y="142" textAnchor="middle" fontFamily="Georgia,serif" fontSize="36" fill="#fbf7ee">
        A
      </text>
      <rect x="90" y="86" width="100" height="80" fill="#f8ecec" stroke="#8a2a2a" />
      <rect x="104" y="100" width="24" height="52" fill="#e8c8c8" rx="4" />
      <rect x="140" y="108" width="24" height="44" fill="#cfe8d4" rx="4" />
      <rect x="540" y="70" width="210" height="120" fill="#f4f0e6" />
      <rect x="560" y="88" width="36" height="74" fill="#e8c8c8" rx="6" />
      <rect x="616" y="96" width="36" height="66" fill="#cfe8d4" rx="6" />
      <rect x="672" y="84" width="36" height="78" fill="#f2c48f" rx="6" />
      <Person x="470" y="168" fill="#8a2a2a" apron="#fbf7ee" />
    </Svg>
  );
}

function KitchenScene({ tiles, stove }: { tiles: string; stove: string }) {
  return (
    <Svg>
      <rect width="800" height="280" fill={tiles} />
      <rect y="0" width="800" height="64" fill="#f2d6a6" />
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={24 + i * 64} y="10" width="48" height="40" fill="#d9c4a0" stroke="#c45c3a" />
      ))}
      <rect y="196" width="800" height="84" fill="#3d2a18" />
      <rect x="50" y="108" width="300" height="96" fill={stove} />
      <circle cx="110" cy="150" r="24" fill="#2a2a2a" />
      <circle cx="180" cy="150" r="24" fill="#2a2a2a" />
      <circle cx="110" cy="150" r="10" fill="#c45c3a" />
      <ellipse cx="180" cy="138" rx="16" ry="8" fill="#8a8a8a" />
      <rect x="230" y="128" width="90" height="54" fill="#8b5a2b" />
      <rect x="250" y="112" width="50" height="18" fill="#5a5a5a" />
      <ellipse cx="400" cy="148" rx="30" ry="12" fill="#c45c3a" />
      <rect x="388" y="88" width="24" height="60" fill="#5a5a5a" />
      <rect x="520" y="70" width="100" height="130" fill="#87b8d4" />
      <rect x="528" y="80" width="36" height="110" fill="#cfe8d4" />
      <rect x="572" y="90" width="36" height="100" fill="#7aa0c4" />
      <rect x="650" y="100" width="110" height="100" fill="#7a2e22" />
      <ellipse cx="90" cy="118" rx="18" ry="8" fill="#c48a4a" />
      <Person x="760" y="150" fill="#7a2e22" />
    </Svg>
  );
}

function Cocina() {
  return <KitchenScene tiles="#ead7b8" stove="#6b4a32" />;
}

function Kueche() {
  return <KitchenScene tiles="#d7c4a0" stove="#8b5a2b" />;
}

function SetTable({ family, cloth, wall }: { family: boolean; cloth: string; wall: string }) {
  return (
    <Svg>
      <rect y="0" width="800" height="110" fill={wall} />
      <rect y="110" width="800" height="170" fill="#3d2a18" />
      <rect x="70" y="48" width="64" height="80" fill="#87b8d4" />
      <rect x="78" y="56" width="22" height="64" fill="#cfe8d4" />
      <rect x="140" y="148" width="520" height="28" fill={cloth} />
      <rect x="160" y="128" width="90" height="48" fill="#fbf7ee" />
      <rect x="300" y="126" width="90" height="50" fill="#fbf7ee" />
      {family ? <rect x="440" y="128" width="90" height="48" fill="#fbf7ee" /> : null}
      <ellipse cx="205" cy="148" rx="18" ry="8" fill="#c45c3a" />
      <ellipse cx="345" cy="148" rx="16" ry="8" fill="#2f6b46" />
      <rect x="188" y="132" width="12" height="18" fill="#c4a24a" />
      <rect x="328" y="132" width="12" height="18" fill="#c4a24a" />
      <ellipse cx="500" cy="148" rx="14" ry="7" fill="#c48a4a" />
      <Chair x="176" y="176" />
      <Chair x="316" y="176" />
      {family ? <Chair x="456" y="176" /> : null}
      <rect x="620" y="40" width="70" height="90" fill="#8b5a2b" />
      <Person x="700" y="128" fill="#7a2e22" />
      {family ? <Person x="80" y="150" fill="#2f6b46" /> : null}
    </Svg>
  );
}

function MesaPatio({ family }: { family: boolean }) {
  return <SetTable family={family} cloth="#ead7b8" wall="#f4c98a" />;
}

function Abendbrot({ family }: { family: boolean }) {
  return <SetTable family={family} cloth="#d7c4a0" wall="#e6d4b8" />;
}

function CinemaHall({ title, glow }: { title: string; glow: string }) {
  return (
    <Svg night>
      <rect x="40" y="16" width="720" height="180" fill="#2a1814" />
      <rect x="70" y="32" width="660" height="148" fill="#120c0a" />
      <rect x="110" y="48" width="580" height="108" fill={glow} opacity="0.45" />
      <rect x="150" y="62" width="140" height="80" fill="#f4c98a" opacity="0.35" />
      <circle cx="430" cy="100" r="28" fill="#fbf7ee" opacity="0.2" />
      <text x="400" y="120" textAnchor="middle" fontFamily="Georgia,serif" fontSize="20" fill="#fde68a">
        {title}
      </text>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <g key={i}>
          <rect x={70 + i * 96} y="204" width="70" height={i % 2 ? 36 : 28} fill="#5a2a22" rx="6" />
          <circle cx={105 + i * 96} cy="214" r="8" fill="#f4e2c4" />
        </g>
      ))}
    </Svg>
  );
}

function CineCarmona() {
  return <CinemaHall title="CINE CARMONA" glow="#c45c3a" />;
}

function KinoBacharach() {
  return <CinemaHall title="KINO BACHARACH" glow="#8b5a2b" />;
}

function Pitch({ title, grass }: { title: string; grass: string }) {
  return (
    <Svg>
      <rect y="0" width="800" height="70" fill="#d7c48a" />
      <rect y="70" width="800" height="210" fill={grass} />
      <rect x="40" y="90" width="720" height="160" fill="none" stroke="#fbf7ee" strokeWidth="4" />
      <line x1="400" y1="90" x2="400" y2="250" stroke="#fbf7ee" strokeWidth="3" />
      <circle cx="400" cy="170" r="28" fill="none" stroke="#fbf7ee" strokeWidth="3" />
      <rect x="40" y="120" width="56" height="100" fill="none" stroke="#fbf7ee" strokeWidth="3" />
      <rect x="704" y="120" width="56" height="100" fill="none" stroke="#fbf7ee" strokeWidth="3" />
      <circle cx="430" cy="186" r="11" fill="#fbf7ee" />
      <circle cx="430" cy="186" r="7" fill="#c45c3a" />
      <Person x="220" y="150" fill="#fbf7ee" />
      <Person x="560" y="150" fill="#231b12" />
      <text x="400" y="40" textAnchor="middle" fontFamily="Georgia,serif" fontSize="18" fill="#5c3a22">
        {title}
      </text>
    </Svg>
  );
}

function FutbolPitch() {
  return <Pitch title="CAMPO DE FÚTBOL" grass="#6b8a3a" />;
}

function FussballPlatz() {
  return <Pitch title="SPORTPLATZ BACHARACH" grass="#4a6b3a" />;
}

function ParqueAlcazar() {
  return (
    <Svg>
      <rect y="130" width="800" height="150" fill="#2f6b46" />
      <polygon points="70,210 150,64 230,210" fill="#c4b49a" />
      <polygon points="130,210 196,84 250,210" fill="#ead7b8" />
      <rect x="300" y="176" width="180" height="16" fill="#7a4a28" />
      <rect x="316" y="152" width="12" height="26" fill="#5c3a22" />
      <rect x="452" y="152" width="12" height="26" fill="#5c3a22" />
      <circle cx="390" cy="210" r="28" fill="#87b8d4" />
      <circle cx="390" cy="210" r="16" fill="#cfe8d4" />
      <circle cx="620" cy="64" r="36" fill="#f4c98a" />
      <ellipse cx="110" cy="150" rx="32" ry="52" fill="#1f5a34" />
      <rect x="102" y="190" width="16" height="30" fill="#6b4a32" />
      <ellipse cx="700" cy="160" rx="38" ry="58" fill="#1f5a34" />
      <rect x="692" y="205" width="16" height="30" fill="#6b4a32" />
      <text x="400" y="36" textAnchor="middle" fontFamily="Georgia,serif" fontSize="16" fill="#3d2a18">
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
      <polygon points="500,180 620,48 740,180" fill="#5a4a3a" />
      <rect x="180" y="196" width="200" height="16" fill="#3d2a18" />
      <rect x="194" y="174" width="12" height="24" fill="#5a4a3a" />
      <rect x="354" y="174" width="12" height="24" fill="#5a4a3a" />
      <ellipse cx="90" cy="160" rx="28" ry="46" fill="#1f5a34" />
      <path d="M40 150 q80 20 160 0" fill="none" stroke="#fbf7ee" strokeWidth="3" />
      <text x="40" y="40" fontFamily="Georgia,serif" fontSize="16" fill="#fbf7ee">
        RHEINPROMENADE
      </text>
    </Svg>
  );
}

function Intercambio() {
  return (
    <Svg>
      <rect y="0" width="800" height="140" fill="#f4c98a" />
      <rect y="140" width="800" height="140" fill="#2f6b46" />
      <rect x="70" y="168" width="220" height="22" fill="#7a4a28" rx="4" />
      <rect x="320" y="160" width="220" height="22" fill="#7a4a28" rx="4" />
      <rect x="560" y="64" width="170" height="96" fill="#87b8d4" />
      <Person x="160" y="118" fill="#c45c3a" />
      <Person x="300" y="110" fill="#f4e2c4" />
      <Person x="430" y="116" fill="#2f6b46" />
      <ellipse cx="180" cy="168" rx="10" ry="6" fill="#c4a24a" />
      <ellipse cx="340" cy="160" rx="10" ry="6" fill="#ead7b8" />
      <text x="400" y="36" textAnchor="middle" fontFamily="Georgia,serif" fontSize="18" fill="#7a2e22">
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
      <rect x="100" y="40" width="80" height="110" fill="#3d2a18" />
      <rect x="620" y="40" width="80" height="110" fill="#3d2a18" />
      <ellipse cx="400" cy="176" rx="220" ry="28" fill="#3d2a18" />
      <rect x="160" y="150" width="80" height="24" fill="#8b5a2b" />
      <rect x="300" y="146" width="80" height="28" fill="#8b5a2b" />
      <rect x="450" y="150" width="80" height="24" fill="#8b5a2b" />
      <Person x="200" y="108" fill="#c45c3a" />
      <Person x="340" y="102" fill="#ead7b8" />
      <Person x="490" y="108" fill="#2f6b46" />
      <ellipse cx="220" cy="172" rx="12" ry="7" fill="#c4a24a" />
      <ellipse cx="360" cy="172" rx="12" ry="7" fill="#ead7b8" />
      <text x="400" y="44" textAnchor="middle" fontFamily="Georgia,serif" fontSize="20" fill="#f0d9b0">
        STAMMTISCH
      </text>
    </Svg>
  );
}

function TabernaArcos() {
  return (
    <Svg>
      <rect y="0" width="800" height="100" fill="#9a3b2f" />
      <rect y="100" width="800" height="180" fill="#f2d6a6" />
      <path d="M80 100 a60 60 0 0 1 120 0" fill="none" stroke="#7a2e22" strokeWidth="10" />
      <path d="M240 100 a60 60 0 0 1 120 0" fill="none" stroke="#7a2e22" strokeWidth="10" />
      <rect x="80" y="168" width="640" height="22" fill="#7a2e22" />
      <circle cx="180" cy="160" r="16" fill="#d9c4a0" />
      <circle cx="260" cy="160" r="16" fill="#c45c3a" />
      <circle cx="340" cy="160" r="16" fill="#2f6b46" />
      <rect x="500" y="128" width="16" height="50" fill="#c4a24a" />
      <ellipse cx="508" cy="126" rx="12" ry="8" fill="#c4a24a" />
      <Person x="620" y="128" fill="#7a2e22" apron="#fbf7ee" />
      <text x="400" y="48" textAnchor="middle" fontFamily="Georgia,serif" fontSize="22" fill="#fbf7ee">
        TABERNA LOS ARCOS
      </text>
    </Svg>
  );
}

function GasthausKeller() {
  return (
    <Svg>
      <rect y="0" width="800" height="96" fill="#3a5a3a" />
      <rect y="96" width="800" height="184" fill="#d7c4a0" />
      <rect x="90" y="160" width="540" height="24" fill="#3d2a18" />
      <rect x="140" y="132" width="80" height="40" fill="#fbf7ee" />
      <ellipse cx="180" cy="148" rx="20" ry="8" fill="#c48a4a" />
      <rect x="620" y="108" width="28" height="90" fill="#c4a24a" rx="4" />
      <ellipse cx="634" cy="108" rx="16" ry="8" fill="#c4a24a" />
      <Person x="700" y="128" fill="#3a5a3a" apron="#ead7b8" />
      <text x="400" y="48" textAnchor="middle" fontFamily="Georgia,serif" fontSize="22" fill="#fbf7ee">
        GASTHAUS ZUR LINDE
      </text>
    </Svg>
  );
}

function MesonPatio() {
  return (
    <Svg>
      <rect y="0" width="800" height="96" fill="#2f5a46" />
      <rect y="96" width="800" height="184" fill="#ead7b8" />
      <rect x="140" y="168" width="520" height="22" fill="#7a2e22" />
      <rect x="180" y="136" width="80" height="44" fill="#fbf7ee" />
      <rect x="360" y="136" width="80" height="44" fill="#fbf7ee" />
      <ellipse cx="220" cy="156" rx="16" ry="7" fill="#c45c3a" />
      <Person x="620" y="128" fill="#2f5a46" />
      <text x="400" y="48" textAnchor="middle" fontFamily="Georgia,serif" fontSize="22" fill="#fbf7ee">
        MESÓN EL PATIO
      </text>
    </Svg>
  );
}

function Weinstube() {
  return (
    <Svg>
      <rect y="0" width="800" height="104" fill="#3a4a6a" />
      <rect y="104" width="800" height="10" fill="#c45c3a" />
      <rect y="114" width="800" height="166" fill="#ead7b8" />
      <rect x="160" y="160" width="420" height="22" fill="#3d2a18" />
      <rect x="680" y="36" width="18" height="130" fill="#6b1e28" rx="6" />
      <ellipse cx="689" cy="36" rx="22" ry="10" fill="#6b1e28" />
      <rect x="200" y="136" width="70" height="36" fill="#fbf7ee" />
      <Person x="620" y="128" fill="#3a4a6a" apron="#fbf7ee" />
      <text x="360" y="50" textAnchor="middle" fontFamily="Georgia,serif" fontSize="22" fill="#fbf7ee">
        WEINSTUBE
      </text>
    </Svg>
  );
}

function CarmonaCalle({ town }: { town: string }) {
  return (
    <Svg>
      <rect y="168" width="800" height="112" fill="#d8c4a4" />
      <rect y="164" width="800" height="8" fill="#c4a882" />
      <rect x="0" y="40" width="210" height="128" fill="#f4ead6" />
      <rect x="0" y="24" width="210" height="18" fill="#c45c3a" />
      <rect x="36" y="64" width="44" height="54" fill="#87b8d4" />
      <rect x="108" y="88" width="36" height="80" fill="#6b3a24" />
      <rect x="230" y="20" width="250" height="148" fill="#fbf7ee" />
      <polygon points="230,20 355,0 480,20" fill="#9a3b2f" />
      <rect x="268" y="52" width="48" height="40" fill="#87b8d4" />
      <rect x="348" y="52" width="48" height="40" fill="#87b8d4" />
      <rect x="328" y="108" width="44" height="60" fill="#7a2e22" />
      <rect x="520" y="48" width="180" height="120" fill="#ead7b8" />
      <rect x="520" y="32" width="180" height="16" fill="#c45c3a" />
      <rect x="548" y="72" width="40" height="40" fill="#87b8d4" />
      <rect x="616" y="96" width="36" height="72" fill="#6b3a24" />
      <ellipse cx="720" cy="150" rx="16" ry="36" fill="#2f6b46" />
      <circle cx="720" cy="118" r="22" fill="#3d8a4a" />
      <circle cx="86" cy="36" r="18" fill="#f4c98a" />
      <text x="400" y="250" textAnchor="middle" fontFamily="Georgia,serif" fontSize="18" fill="#7a2e22">
        {town}
      </text>
    </Svg>
  );
}

function BacharachGasse({ town }: { town: string }) {
  return (
    <Svg>
      <rect y="0" width="800" height="120" fill="#6a8aaa" />
      <rect y="168" width="800" height="112" fill="#8a7a68" />
      <rect y="160" width="800" height="10" fill="#6b5a48" />
      <polygon points="640,120 800,88 800,168 640,168" fill="#4a6b8a" />
      <rect x="40" y="36" width="200" height="132" fill="#e6d4b8" />
      <rect x="40" y="36" width="16" height="132" fill="#8b5a2b" />
      <rect x="132" y="36" width="16" height="132" fill="#8b5a2b" />
      <rect x="224" y="36" width="16" height="132" fill="#8b5a2b" />
      <polygon points="40,36 140,8 240,36" fill="#6b1e28" />
      <rect x="72" y="64" width="40" height="36" fill="#7aa0c4" />
      <rect x="160" y="64" width="40" height="36" fill="#7aa0c4" />
      <rect x="112" y="108" width="36" height="60" fill="#3d2a18" />
      <rect x="280" y="48" width="220" height="120" fill="#ead7b8" />
      <rect x="280" y="48" width="16" height="120" fill="#8b5a2b" />
      <rect x="380" y="48" width="16" height="120" fill="#8b5a2b" />
      <rect x="484" y="48" width="16" height="120" fill="#8b5a2b" />
      <polygon points="280,48 390,16 500,48" fill="#5a3a22" />
      <rect x="316" y="76" width="40" height="32" fill="#7aa0c4" />
      <rect x="424" y="76" width="40" height="32" fill="#7aa0c4" />
      <rect x="372" y="112" width="36" height="56" fill="#3d2a18" />
      <ellipse cx="620" cy="132" rx="18" ry="40" fill="#2f6b46" />
      <text x="400" y="250" textAnchor="middle" fontFamily="Georgia,serif" fontSize="18" fill="#3d2a18">
        {town}
      </text>
    </Svg>
  );
}

function CasaCarmen({ town }: { town: string }) {
  return (
    <Svg>
      <rect y="140" width="800" height="140" fill="#9a3b2f" />
      <rect x="110" y="36" width="440" height="150" fill="#f2d6a6" />
      <polygon points="110,36 330,4 550,36" fill="#7a2e22" />
      <rect x="150" y="64" width="70" height="50" fill="#87b8d4" />
      <rect x="164" y="78" width="18" height="36" fill="#cfe8d4" />
      <rect x="300" y="96" width="50" height="90" fill="#6b3a24" />
      <rect x="190" y="170" width="240" height="16" fill="#ead7b8" />
      <circle cx="680" cy="56" r="30" fill="#f4c98a" />
      <ellipse cx="640" cy="120" rx="20" ry="36" fill="#2f6b46" />
      <text x="330" y="60" textAnchor="middle" fontSize="14" fill="#7a2e22">
        {town}
      </text>
    </Svg>
  );
}

function HausKeller({ town }: { town: string }) {
  return (
    <Svg>
      <rect y="150" width="800" height="130" fill="#5a4a3a" />
      <rect x="130" y="32" width="420" height="160" fill="#e6d4b8" />
      <rect x="130" y="32" width="24" height="160" fill="#8b5a2b" />
      <rect x="320" y="32" width="24" height="160" fill="#8b5a2b" />
      <rect x="526" y="32" width="24" height="160" fill="#8b5a2b" />
      <polygon points="130,32 340,2 550,32" fill="#6b4a32" />
      <rect x="190" y="64" width="70" height="50" fill="#7aa0c4" />
      <rect x="380" y="106" width="48" height="86" fill="#3d2a18" />
      <text x="340" y="60" textAnchor="middle" fontSize="14" fill="#3d2a18">
        {town}
      </text>
    </Svg>
  );
}

function SickRoom({ quilt, caption }: { quilt: string; caption: string }) {
  return (
    <Svg>
      <rect width="800" height="280" fill="#ead7b8" />
      <rect x="40" y="36" width="90" height="120" fill="#87b8d4" />
      <rect x="52" y="48" width="28" height="96" fill="#cfe8d4" />
      <path d="M40 36 h90 v16 h-90 z" fill="#fbf7ee" />
      <rect x="160" y="110" width="360" height="110" fill="#fbf7ee" rx="10" />
      <rect x="160" y="110" width="80" height="70" fill="#f4ead6" rx="10" />
      <circle cx="200" cy="128" r="16" fill="#f4e2c4" />
      <rect x="240" y="118" width="260" height="70" fill={quilt} rx="8" />
      <rect x="540" y="150" width="70" height="70" fill="#6b4a32" />
      <ellipse cx="575" cy="148" rx="16" ry="10" fill="#87ceeb" />
      <rect x="650" y="80" width="50" height="80" fill="#cfe8d4" rx="8" />
      <text x="340" y="250" textAnchor="middle" fontSize="14" fill="#5c3a22">
        {caption}
      </text>
    </Svg>
  );
}

function SickPatio() {
  return <SickRoom quilt="#c45c3a" caption="" />;
}

function KrankZimmer() {
  return <SickRoom quilt="#6b4a32" caption="" />;
}
