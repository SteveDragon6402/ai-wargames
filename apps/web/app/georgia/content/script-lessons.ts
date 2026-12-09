/**
 * Mid-day Mkhedruli sign/script recognition lessons (Day 2+).
 * Whole-word recognition only — chat stays latin.
 */

export interface ScriptSignTarget {
  id: string;
  ka: string;
  latin: string;
  en: string;
}

export interface GeorgiaScriptLesson {
  id: string;
  day: number;
  title: string;
  framing: string;
  /** Optional one visual feature tip (sparse). */
  featureTip?: string;
  targets: ScriptSignTarget[];
  /** When true, lesson is light recycle (repair / recall days). */
  light?: boolean;
}

function t(id: string, ka: string, latin: string, en: string): ScriptSignTarget {
  return { id, ka, latin, en };
}

export const GEORGIA_SCRIPT_LESSONS: GeorgiaScriptLesson[] = [
  {
    id: "script_day2_drinks",
    day: 2,
    title: "Drink labels",
    framing: "Match the Mkhedruli labels you’d see on a meal cart.",
    targets: [
      t("qava", "ყავა", "qava", "coffee"),
      t("chai", "ჩაი", "chai", "tea"),
      t("tsqali", "წყალი", "tsqali", "water"),
      t("ghvino", "ღვინო", "ghvino", "wine"),
    ],
  },
  {
    id: "script_day3_airport",
    day: 3,
    title: "Airport signs",
    framing: "Spot entrance, exit, and passport control — hotel soft.",
    targets: [
      t("shesasvleli", "შესასვლელი", "shesasvleli", "entrance"),
      t("gasasvleli", "გასასვლელი", "gasasvleli", "exit"),
      t("passport", "პასპორტის კონტროლი", "pasportis kontroli", "passport control"),
      t("sastumro", "სასტუმრო", "sastumro", "hotel"),
    ],
  },
  {
    id: "script_day4_hotel",
    day: 4,
    title: "Hotel board",
    framing: "Hotel door and breakfast board words.",
    targets: [
      t("sastumro", "სასტუმრო", "sastumro", "hotel"),
      t("sauzme", "საუზმე", "sauzme", "breakfast"),
    ],
  },
  {
    id: "script_day5_cafe",
    day: 5,
    title: "Café signs",
    framing: "Café and menu — recycle a drink noun.",
    targets: [
      t("kafe", "კაფე", "kafe", "café"),
      t("meniu", "მენიუ", "meniu", "menu"),
      t("qava", "ყავა", "qava", "coffee"),
    ],
  },
  {
    id: "script_day6_light",
    day: 6,
    title: "Door words (light)",
    framing: "Quick recycle — hotel / café doors while repair day is spoken-heavy.",
    light: true,
    targets: [
      t("sastumro", "სასტუმრო", "sastumro", "hotel"),
      t("kafe", "კაფე", "kafe", "café"),
    ],
  },
  {
    id: "script_day7_doors",
    day: 7,
    title: "Open / closed",
    framing: "Shop door signs — open and closed.",
    targets: [
      t("ghiaa", "ღიაა", "ghiaa", "open"),
      t("daketilia", "დაკეტილია", "daketilia", "closed"),
      t("dakhurulia", "დახურულია", "dakhurulia", "closed (alt)"),
    ],
  },
  {
    id: "script_day8_gudauri",
    day: 8,
    title: "Transfer voucher",
    framing: "Gudauri on the voucher; recycle hotel.",
    targets: [
      t("gudauri", "გუდაური", "gudauri", "Gudauri"),
      t("sastumro", "სასტუმრო", "sastumro", "hotel"),
    ],
  },
  {
    id: "script_day9_where",
    day: 9,
    title: "Where is…?",
    framing: "Toilet and café doors; foreshadow the lift word.",
    featureTip: "Many door words end with ი — spot it on ტუალეტი and კაფე.",
    targets: [
      t("tualeti", "ტუალეტი", "tualeti", "toilet"),
      t("kafe", "კაფე", "kafe", "café"),
      t("sabagiro", "საბაგირო", "sabagiro", "lift / cable car"),
    ],
  },
  {
    id: "script_day10_rental",
    day: 10,
    title: "Rental board",
    framing: "Words on the ski rental board.",
    targets: [
      t("komplekti", "კომპლექტი", "komplekti", "set / kit"),
      t("zoma", "ზომა", "zoma", "size"),
      t("dagireba", "დაქირავება", "dagireba", "rental"),
    ],
  },
  {
    id: "script_day11_piste",
    day: 11,
    title: "Lift & piste",
    framing: "Lift, piste, open/closed on the board.",
    targets: [
      t("sabagiro", "საბაგირო", "sabagiro", "lift / cable car"),
      t("trasa", "ტრასა", "trasa", "piste / run"),
      t("ghiaa", "ღიაა", "ghiaa", "open"),
      t("daketilia", "დაკეტილია", "daketilia", "closed"),
    ],
  },
  {
    id: "script_day12_pharmacy",
    day: 12,
    title: "Pharmacy door",
    framing: "The pharmacy door word — aptiaki.",
    targets: [t("aptiaki", "აფთიაქი", "aptiaki", "pharmacy")],
  },
  {
    id: "script_day13_menu",
    day: 13,
    title: "Restaurant menu",
    framing: "Menu header and local dishes / drinks.",
    targets: [
      t("meniu", "მენიუ", "meniu", "menu"),
      t("khachapuri", "ხაჭაპური", "khachapuri", "khachapuri"),
      t("khinkali", "ხინკალი", "khinkali", "khinkali"),
      t("ludi", "ლუდი", "ludi", "beer"),
    ],
  },
  {
    id: "script_day14_light",
    day: 14,
    title: "Exit recycle (light)",
    framing: "Hotel, exit, open/closed — light farewell recycle.",
    light: true,
    targets: [
      t("sastumro", "სასტუმრო", "sastumro", "hotel"),
      t("gasasvleli", "გასასვლელი", "gasasvleli", "exit"),
      t("ghiaa", "ღიაა", "ghiaa", "open"),
    ],
  },
  {
    id: "script_day15_light",
    day: 15,
    title: "Recall drinks & café",
    framing: "Light remix — drinks and café/menu.",
    light: true,
    targets: [
      t("qava", "ყავა", "qava", "coffee"),
      t("kafe", "კაფე", "kafe", "café"),
      t("meniu", "მენიუ", "meniu", "menu"),
    ],
  },
  {
    id: "script_day16_light",
    day: 16,
    title: "Recall hotel & doors",
    framing: "Light remix — hotel and open.",
    light: true,
    targets: [
      t("sastumro", "სასტუმრო", "sastumro", "hotel"),
      t("ghiaa", "ღიაა", "ghiaa", "open"),
      t("daketilia", "დაკეტილია", "daketilia", "closed"),
    ],
  },
  {
    id: "script_day17_light",
    day: 17,
    title: "Recall lift & rental",
    framing: "Light remix — lift, piste, rental board.",
    light: true,
    targets: [
      t("sabagiro", "საბაგირო", "sabagiro", "lift"),
      t("trasa", "ტრასა", "trasa", "piste"),
      t("zoma", "ზომა", "zoma", "size"),
    ],
  },
  {
    id: "script_day18_light",
    day: 18,
    title: "Recall pharmacy & exit",
    framing: "Light remix — pharmacy, menu, exit.",
    light: true,
    targets: [
      t("aptiaki", "აფთიაქი", "aptiaki", "pharmacy"),
      t("meniu", "მენიუ", "meniu", "menu"),
      t("gasasvleli", "გასასვლელი", "gasasvleli", "exit"),
    ],
  },
];

export function scriptLessonById(id: string): GeorgiaScriptLesson | undefined {
  return GEORGIA_SCRIPT_LESSONS.find((l) => l.id === id);
}

export function scriptLessonForDay(day: number): GeorgiaScriptLesson | undefined {
  return GEORGIA_SCRIPT_LESSONS.find((l) => l.day === day);
}

/** Signs taught on or before this day (for flashcard recycle). */
export function scriptTargetsThroughDay(day: number): ScriptSignTarget[] {
  const seen = new Set<string>();
  const out: ScriptSignTarget[] = [];
  for (const lesson of GEORGIA_SCRIPT_LESSONS) {
    if (lesson.day > day) continue;
    for (const target of lesson.targets) {
      if (seen.has(target.id)) continue;
      seen.add(target.id);
      out.push(target);
    }
  }
  return out;
}
