/**
 * Mid-day Mkhedruli sign/script recognition lessons (Day 2+).
 * Whole-word recognition only — chat stays latin.
 * C14/C15: Ka→EN matching, why screens + micro-recall, 3-way picks, useful-sign ladder.
 */

export interface ScriptSignTarget {
  id: string;
  ka: string;
  latin: string;
  en: string;
}

export interface ScriptWhyRecall {
  promptEn: string;
  /** Option labels shown as buttons (English or short Ka snippet). */
  options: { id: string; label: string }[];
  correctId: string;
}

export interface ScriptWhyScreen {
  id: string;
  body: string;
  calloutKa?: string;
  calloutNote?: string;
  recall: ScriptWhyRecall;
}

/** Explicit 3-way: which Mkhedruli sign matches the English prompt. */
export interface ScriptThreeWay {
  promptEn: string;
  correctId: string;
  /** Up to 3 ids from targets + distractors. */
  optionIds: string[];
}

export interface GeorgiaScriptLesson {
  id: string;
  day: number;
  title: string;
  framing: string;
  /** Optional one visual feature tip (sparse). */
  featureTip?: string;
  targets: ScriptSignTarget[];
  /** Extra signs for 3-way distractors (not primary teach). */
  distractors?: ScriptSignTarget[];
  /** 1–3 short why screens; each paired with micro-recall. */
  whyScreens?: ScriptWhyScreen[];
  /** At least one 3-way pick; defaults to first target if omitted. */
  threeWay?: ScriptThreeWay;
  /** When true, lesson is light recycle (repair / recall days). */
  light?: boolean;
}

function t(id: string, ka: string, latin: string, en: string): ScriptSignTarget {
  return { id, ka, latin, en };
}

const TUALETI = t("tualeti", "ტუალეტი", "tualeti", "toilet");
const SABAGIRO = t("sabagiro", "საბაგირო", "sabagiro", "lift / cable car");
const APTIAKI = t("aptiaki", "აფთიაქი", "aptiaki", "pharmacy");
const GHIA = t("ghiaa", "ღიაა", "ghiaa", "open");
const DAKETI = t("daketilia", "დაკეტილია", "daketilia", "closed");
const KAFE = t("kafe", "კაფე", "kafe", "café");
const QAVA = t("qava", "ყავა", "qava", "coffee");
const MENIU = t("meniu", "მენიუ", "meniu", "menu");

export const GEORGIA_SCRIPT_LESSONS: GeorgiaScriptLesson[] = [
  {
    id: "script_day2_drinks",
    day: 2,
    title: "Drink labels",
    framing: "Match the Mkhedruli labels you’d see on a meal cart.",
    whyScreens: [
      {
        id: "d2_one_sound",
        body: "Mkhedruli is roughly one letter, one sound — and there are no capital letters.",
        calloutKa: "ა · ი · უ",
        calloutNote: "Vowel shapes you’ll keep seeing.",
        recall: {
          promptEn: "Does Georgian script use capital letters?",
          options: [
            { id: "no", label: "No — same shapes" },
            { id: "yes", label: "Yes — like English" },
          ],
          correctId: "no",
        },
      },
      {
        id: "d2_familiar",
        body: "Drink words on the cart look like the latin you already say — spot ყავა for qava.",
        calloutKa: "ყავა",
        calloutNote: "coffee",
        recall: {
          promptEn: "Which label is coffee?",
          options: [
            { id: "qava", label: "ყავა" },
            { id: "chai", label: "ჩაი" },
          ],
          correctId: "qava",
        },
      },
    ],
    targets: [
      QAVA,
      t("chai", "ჩაი", "chai", "tea"),
      t("tsqali", "წყალი", "tsqali", "water"),
      t("ghvino", "ღვინო", "ghvino", "wine"),
    ],
    threeWay: {
      promptEn: "Which of these three signs means coffee?",
      correctId: "qava",
      optionIds: ["qava", "chai", "tsqali"],
    },
  },
  {
    id: "script_day3_airport",
    day: 3,
    title: "Airport signs",
    framing: "Spot entrance, exit, and passport control — hotel soft.",
    whyScreens: [
      {
        id: "d3_sound_match",
        body: "Airport door words match the sounds you already say in latin — გასასვლელი ≈ gasasvleli.",
        calloutKa: "გასასვლელი",
        calloutNote: "exit",
        recall: {
          promptEn: "Which sign is exit?",
          options: [
            { id: "exit", label: "გასასვლელი" },
            { id: "enter", label: "შესასვლელი" },
          ],
          correctId: "exit",
        },
      },
    ],
    targets: [
      t("shesasvleli", "შესასვლელი", "shesasvleli", "entrance"),
      t("gasasvleli", "გასასვლელი", "gasasvleli", "exit"),
      t("passport", "პასპორტის კონტროლი", "pasportis kontroli", "passport control"),
      t("sastumro", "სასტუმრო", "sastumro", "hotel"),
    ],
    threeWay: {
      promptEn: "Which of these three signs means exit?",
      correctId: "gasasvleli",
      optionIds: ["gasasvleli", "shesasvleli", "sastumro"],
    },
  },
  {
    id: "script_day4_hotel",
    day: 4,
    title: "Hotel board",
    framing: "Hotel door and breakfast board words.",
    whyScreens: [
      {
        id: "d4_ending",
        body: "Many door and noun words end with soft ი — watch it on სასტუმრო.",
        calloutKa: "სასტუმრო",
        calloutNote: "hotel",
        recall: {
          promptEn: "Which word ends with ი?",
          options: [
            { id: "hotel", label: "სასტუმრო" },
            { id: "open", label: "ღიაა" },
          ],
          correctId: "hotel",
        },
      },
    ],
    distractors: [GHIA],
    targets: [
      t("sastumro", "სასტუმრო", "sastumro", "hotel"),
      t("sauzme", "საუზმე", "sauzme", "breakfast"),
    ],
    threeWay: {
      promptEn: "Which of these three signs means hotel?",
      correctId: "sastumro",
      optionIds: ["sastumro", "sauzme", "ghiaa"],
    },
  },
  {
    id: "script_day5_cafe",
    day: 5,
    title: "Café signs",
    framing: "Café and menu — recycle a drink noun. One unfamiliar door word may appear as a distractor.",
    targets: [KAFE, MENIU, QAVA],
    // C15: toilet foreshadow as distractor only — not a Day 5 teach target.
    distractors: [TUALETI],
    threeWay: {
      promptEn: "Which of these three signs means café?",
      correctId: "kafe",
      optionIds: ["kafe", "meniu", "tualeti"],
    },
  },
  {
    id: "script_day6_light",
    day: 6,
    title: "Door words (light)",
    framing: "Quick recycle — hotel / café doors while repair day is spoken-heavy.",
    light: true,
    whyScreens: [
      {
        id: "d6_recycle",
        body: "Same door shapes as earlier — hotel and café. One tip, then a quick pick.",
        recall: {
          promptEn: "Which sign is hotel?",
          options: [
            { id: "hotel", label: "სასტუმრო" },
            { id: "cafe", label: "კაფე" },
          ],
          correctId: "hotel",
        },
      },
    ],
    targets: [t("sastumro", "სასტუმრო", "sastumro", "hotel"), KAFE],
    distractors: [QAVA],
    threeWay: {
      promptEn: "Which of these three signs means café?",
      correctId: "kafe",
      optionIds: ["kafe", "sastumro", "qava"],
    },
  },
  {
    id: "script_day7_doors",
    day: 7,
    title: "Open / closed",
    framing: "Shop door signs — open and closed.",
    whyScreens: [
      {
        id: "d7_status",
        body: "Door status words are short and useful — ღიაა for open.",
        calloutKa: "ღიაა",
        calloutNote: "open",
        recall: {
          promptEn: "Which sign means open?",
          options: [
            { id: "open", label: "ღიაა" },
            { id: "closed", label: "დაკეტილია" },
          ],
          correctId: "open",
        },
      },
    ],
    targets: [
      GHIA,
      DAKETI,
      t("dakhurulia", "დახურულია", "dakhurulia", "closed (alt)"),
    ],
    threeWay: {
      promptEn: "Which of these three signs means open?",
      correctId: "ghiaa",
      optionIds: ["ghiaa", "daketilia", "dakhurulia"],
    },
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
    distractors: [KAFE],
    threeWay: {
      promptEn: "Which of these three signs means Gudauri?",
      correctId: "gudauri",
      optionIds: ["gudauri", "sastumro", "kafe"],
    },
  },
  {
    id: "script_day9_where",
    day: 9,
    title: "Where is…?",
    framing: "Toilet and café doors; foreshadow the lift word.",
    featureTip: "ტუალეტი looks cognate-ish with toilet / WC — a real door win.",
    whyScreens: [
      {
        id: "d9_toilet",
        body: "Toilet on the door often looks familiar — ტუალეტი. Useful-sign peak today.",
        calloutKa: "ტუალეტი",
        calloutNote: "toilet",
        recall: {
          promptEn: "Which sign is toilet?",
          options: [
            { id: "toilet", label: "ტუალეტი" },
            { id: "cafe", label: "კაფე" },
          ],
          correctId: "toilet",
        },
      },
    ],
    targets: [TUALETI, KAFE, SABAGIRO],
    threeWay: {
      promptEn: "Which of these three signs is toilet?",
      correctId: "tualeti",
      optionIds: ["tualeti", "kafe", "sabagiro"],
    },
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
    threeWay: {
      promptEn: "Which of these three signs means size?",
      correctId: "zoma",
      optionIds: ["zoma", "komplekti", "dagireba"],
    },
  },
  {
    id: "script_day11_piste",
    day: 11,
    title: "Lift & piste",
    framing: "Lift, piste, open/closed on the board.",
    whyScreens: [
      {
        id: "d11_lift",
        body: "On the mountain, საბაგირო is the lift — recycle open/closed beside it.",
        calloutKa: "საბაგირო",
        calloutNote: "lift / cable car",
        recall: {
          promptEn: "Which sign is the lift?",
          options: [
            { id: "lift", label: "საბაგირო" },
            { id: "open", label: "ღიაა" },
          ],
          correctId: "lift",
        },
      },
    ],
    targets: [SABAGIRO, t("trasa", "ტრასა", "trasa", "piste / run"), GHIA, DAKETI],
    threeWay: {
      promptEn: "Which of these three signs means the lift?",
      correctId: "sabagiro",
      optionIds: ["sabagiro", "ghiaa", "daketilia"],
    },
  },
  {
    id: "script_day12_pharmacy",
    day: 12,
    title: "Pharmacy door",
    framing: "The pharmacy door word — aptiaki.",
    whyScreens: [
      {
        id: "d12_pharm",
        body: "აფთიაქი is the pharmacy door — short and worth spotting before you ask.",
        calloutKa: "აფთიაქი",
        calloutNote: "pharmacy",
        recall: {
          promptEn: "Which sign is the pharmacy?",
          options: [
            { id: "pharm", label: "აფთიაქი" },
            { id: "cafe", label: "კაფე" },
          ],
          correctId: "pharm",
        },
      },
    ],
    targets: [APTIAKI],
    distractors: [KAFE, TUALETI],
    threeWay: {
      promptEn: "Which of these three signs means pharmacy?",
      correctId: "aptiaki",
      optionIds: ["aptiaki", "kafe", "tualeti"],
    },
  },
  {
    id: "script_day13_menu",
    day: 13,
    title: "Restaurant menu",
    framing: "Menu header and local dishes / drinks.",
    targets: [
      MENIU,
      t("khachapuri", "ხაჭაპური", "khachapuri", "khachapuri"),
      t("khinkali", "ხინკალი", "khinkali", "khinkali"),
      t("ludi", "ლუდი", "ludi", "beer"),
    ],
    threeWay: {
      promptEn: "Which of these three signs means menu?",
      correctId: "meniu",
      optionIds: ["meniu", "khachapuri", "ludi"],
    },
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
      GHIA,
    ],
    threeWay: {
      promptEn: "Which of these three signs means exit?",
      correctId: "gasasvleli",
      optionIds: ["gasasvleli", "sastumro", "ghiaa"],
    },
  },
  {
    id: "script_day15_light",
    day: 15,
    title: "Recall drinks & café",
    framing: "Light remix — drinks and café/menu.",
    light: true,
    targets: [QAVA, KAFE, MENIU],
    threeWay: {
      promptEn: "Which of these three signs means coffee?",
      correctId: "qava",
      optionIds: ["qava", "kafe", "meniu"],
    },
  },
  {
    id: "script_day16_light",
    day: 16,
    title: "Recall hotel & doors",
    framing: "Light remix — hotel and open.",
    light: true,
    targets: [t("sastumro", "სასტუმრო", "sastumro", "hotel"), GHIA, DAKETI],
    threeWay: {
      promptEn: "Which of these three signs means open?",
      correctId: "ghiaa",
      optionIds: ["ghiaa", "daketilia", "sastumro"],
    },
  },
  {
    id: "script_day17_light",
    day: 17,
    title: "Recall lift & rental",
    framing: "Light remix — lift, piste, rental board.",
    light: true,
    targets: [
      SABAGIRO,
      t("trasa", "ტრასა", "trasa", "piste"),
      t("zoma", "ზომა", "zoma", "size"),
    ],
    threeWay: {
      promptEn: "Which of these three signs means the lift?",
      correctId: "sabagiro",
      optionIds: ["sabagiro", "trasa", "zoma"],
    },
  },
  {
    id: "script_day18_light",
    day: 18,
    title: "Recall pharmacy & exit",
    framing: "Light remix — pharmacy, menu, exit (+ toilet soft).",
    light: true,
    // Soft toilet + pharmacy / exit — keep ≤4 primary targets.
    targets: [APTIAKI, MENIU, t("gasasvleli", "გასასვლელი", "gasasvleli", "exit")],
    distractors: [TUALETI],
    threeWay: {
      promptEn: "Which of these three signs means toilet?",
      correctId: "tualeti",
      optionIds: ["tualeti", "aptiaki", "meniu"],
    },
  },
];

export function scriptLessonById(id: string): GeorgiaScriptLesson | undefined {
  return GEORGIA_SCRIPT_LESSONS.find((l) => l.id === id);
}

export function scriptLessonForDay(day: number): GeorgiaScriptLesson | undefined {
  return GEORGIA_SCRIPT_LESSONS.find((l) => l.day === day);
}

/** All signs known for a lesson (targets + distractors). */
export function scriptLessonPool(lesson: GeorgiaScriptLesson): ScriptSignTarget[] {
  const seen = new Set<string>();
  const out: ScriptSignTarget[] = [];
  for (const target of [...lesson.targets, ...(lesson.distractors ?? [])]) {
    if (seen.has(target.id)) continue;
    seen.add(target.id);
    out.push(target);
  }
  return out;
}

/** Signs taught on or before this day (for flashcard recycle). Distractors excluded until taught as targets. */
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
