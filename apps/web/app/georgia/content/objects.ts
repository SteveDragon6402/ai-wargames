/** Clickable pointing objects for Georgia scenes (French ShopDay/Bakery pattern). */

export interface GeorgiaPointObject {
  id: string;
  /** Latin cue the student may type / that pointing implies. */
  latin: string;
  /** Mkhedruli label (optional display). */
  ka?: string;
  /** English gloss for aria / pointing banner. */
  en: string;
  /** Image under /georgia/objects/. */
  image: string;
}

export const GEORGIA_OBJECTS: Record<string, GeorgiaPointObject> = {
  tsqali: {
    id: "tsqali",
    latin: "tsqali",
    ka: "წყალი",
    en: "water",
    image: "/georgia/objects/tsqali.jpg",
  },
  sashmeli: {
    id: "sashmeli",
    latin: "sashmeli",
    ka: "საშმელი",
    en: "snack / food",
    image: "/georgia/objects/sashmeli.jpg",
  },
  qava: {
    id: "qava",
    latin: "qava",
    ka: "ყავა",
    en: "coffee",
    image: "/georgia/objects/qava.jpg",
  },
  chai: {
    id: "chai",
    latin: "chai",
    ka: "ჩაი",
    en: "tea",
    image: "/georgia/objects/chai.jpg",
  },
  ghvino: {
    id: "ghvino",
    latin: "ghvino",
    ka: "ღვინო",
    en: "wine",
    image: "/georgia/objects/ghvino.jpg",
  },
  suveniri: {
    id: "suveniri",
    latin: "suveniri",
    ka: "სუვენირი",
    en: "souvenir",
    image: "/georgia/objects/suveniri.jpg",
  },
  gasaghebi: {
    id: "gasaghebi",
    latin: "gasaghebi",
    ka: "გასაღები",
    en: "key",
    image: "/georgia/objects/gasaghebi.jpg",
  },
  komplekti: {
    id: "komplekti",
    latin: "komplekti",
    ka: "კომპლექტი",
    en: "ski kit",
    image: "/georgia/objects/komplekti.jpg",
  },
  skipasi: {
    id: "skipasi",
    latin: "ski pass",
    ka: "სკი პასი",
    en: "ski pass",
    image: "/georgia/objects/skipasi.jpg",
  },
  tsamali: {
    id: "tsamali",
    latin: "tsamali",
    ka: "წამალი",
    en: "medicine",
    image: "/georgia/objects/tsamali.jpg",
  },
};

export function georgiaObjectById(id: string): GeorgiaPointObject | undefined {
  return GEORGIA_OBJECTS[id];
}

export function georgiaObjectsByIds(ids: readonly string[]): GeorgiaPointObject[] {
  return ids.map((id) => GEORGIA_OBJECTS[id]).filter((item): item is GeorgiaPointObject => Boolean(item));
}
