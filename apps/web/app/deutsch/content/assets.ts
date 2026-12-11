import type { CityPlaceId, OfficeRoomId, PersonId } from "../types";

/** Public asset paths for Die Querschrift VN shell. */
export const DEUTSCH_ASSETS = {
  cityMap: "/deutsch/map/leipzig.jpg",
  officeMiniMap: "/deutsch/office/minimap.jpg",
  silhouette: "/deutsch/ui/silhouette.svg",
  icons: {
    phone: "/deutsch/ui/phone.svg",
    map: "/deutsch/ui/map.svg",
    book: "/deutsch/ui/book.svg",
    tasks: "/deutsch/ui/tasks.svg",
    evidence: "/deutsch/ui/evidence.svg",
    suspects: "/deutsch/ui/suspects.svg",
  },
} as const;

export const SCENE_IMAGE: Record<OfficeRoomId | CityPlaceId, string> = {
  open_desk: "/deutsch/scenes/open_desk.jpg",
  konferenz: "/deutsch/scenes/konferenz.jpg",
  layout_bay: "/deutsch/scenes/layout_bay.jpg",
  kitchenette: "/deutsch/scenes/kitchenette.jpg",
  dog_bed: "/deutsch/scenes/dog_bed.jpg",
  supply_closet: "/deutsch/scenes/supply_closet.jpg",
  own_office: "/deutsch/scenes/own_office.jpg",
  courtyard: "/deutsch/scenes/courtyard.jpg",
  office: "/deutsch/scenes/open_desk.jpg",
  archive: "/deutsch/scenes/archive.jpg",
  cafe: "/deutsch/scenes/cafe.jpg",
  amt_phone: "/deutsch/scenes/amt_phone.jpg",
  library: "/deutsch/scenes/library.jpg",
  interview_booth: "/deutsch/scenes/interview_booth.jpg",
};

export const PORTRAIT: Record<PersonId, string> = {
  mira: "/deutsch/people/mira.jpg",
  anke: "/deutsch/people/anke.jpg",
  jonas: "/deutsch/people/jonas.jpg",
  tom: "/deutsch/people/tom.jpg",
  greta: "/deutsch/people/greta.jpg",
  leyla: "/deutsch/people/leyla.jpg",
  steen: "/deutsch/people/steen.jpg",
  clerk: "/deutsch/people/clerk.jpg",
  tenant_a: "/deutsch/people/tenant_a.jpg",
  tenant_b: "/deutsch/people/tenant_b.jpg",
  boden: "/deutsch/people/boden.jpg",
  elster_src: "/deutsch/people/elster_src.jpg",
  dorn: "/deutsch/people/dorn.jpg",
  bibli: "/deutsch/people/bibli.jpg",
  kalle: "/deutsch/people/kalle.jpg",
};

/** Pin positions (%) on the illustrated Leipzig map (EG / street level). */
export const CITY_MAP_PINS: Record<CityPlaceId, { left: string; top: string }> = {
  office: { left: "28%", top: "58%" },
  archive: { left: "62%", top: "42%" },
  cafe: { left: "44%", top: "68%" },
  amt_phone: { left: "72%", top: "55%" },
  library: { left: "52%", top: "28%" },
  interview_booth: { left: "38%", top: "36%" },
};

/** Stairs hotspot on EG — switches to Bürgerarchiv UG floor (offset from Eingang label). */
export const CITY_MAP_STAIRS = { left: "70%", top: "48%" } as const;

/** Archive reading-room pin on UG floor overlay. */
export const ARCHIVE_UG_PIN = { left: "55%", top: "52%" } as const;

/** Hotspot positions (%) on the illustrated office mini-map. */
export const OFFICE_MAP_PINS: Record<OfficeRoomId, { left: string; top: string }> = {
  open_desk: { left: "32%", top: "48%" },
  konferenz: { left: "58%", top: "28%" },
  layout_bay: { left: "72%", top: "52%" },
  kitchenette: { left: "48%", top: "62%" },
  dog_bed: { left: "22%", top: "70%" },
  supply_closet: { left: "78%", top: "34%" },
  own_office: { left: "68%", top: "18%" },
  courtyard: { left: "18%", top: "38%" },
};

export function sceneFor(placeId: CityPlaceId, officeRoomId: OfficeRoomId): string {
  if (placeId === "office") return SCENE_IMAGE[officeRoomId];
  return SCENE_IMAGE[placeId];
}

export function portraitFor(id: PersonId): string {
  return PORTRAIT[id];
}
