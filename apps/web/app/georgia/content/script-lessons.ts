/**
 * Mid-day Mkhedruli sign/script recognition lessons (Day 2+).
 * Letter phonetics + whole-word recognition — chat stays latin.
 * C14/C15: Ka→EN matching, why screens + micro-recall, 3-way picks, useful-sign ladder.
 * Phonetics: clickable letters + phoneme breakdowns on why/reveal (not alphabet course).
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
  /**
   * Hero word for letter tiles / phoneme drill (defaults to calloutKa).
   * Prefer one short tourist word from today's targets.
   */
  breakdownKa?: string;
  /** Latin of breakdownKa — shown after micro-recall when set. */
  breakdownLatin?: string;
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
    framing: "Match the Mkhedruli labels you’d see on a meal cart — letter by letter.",
    whyScreens: [
      {
        id: "d2_one_sound",
        body: "One letter, one sound — no capitals. Tap ა ი უ to hear the vowels you’ll keep seeing.",
        calloutKa: "აიუ",
        calloutNote: "a · i · u — vowel shapes on every drink label.",
        breakdownKa: "აიუ",
        breakdownLatin: "a i u",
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
        body: "Spell ყავა out loud: q/k · a · v · a — same sounds as the latin qava you already say.",
        calloutKa: "ყავა",
        calloutNote: "coffee — tap each letter",
        breakdownKa: "ყავა",
        breakdownLatin: "qava",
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
        body: "Exit is long but phonetic — tap through გასასვლელი and match each latin chunk of gasasvleli.",
        calloutKa: "გასასვლელი",
        calloutNote: "exit — g · a · s · a · s · v · l · e · l · i",
        breakdownKa: "გასასვლელი",
        breakdownLatin: "gasasvleli",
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
        body: "Spell სასტუმრო letter by letter — s · a · s · t' · u · m · r · o — same habit as drink labels.",
        calloutKa: "სასტუმრო",
        calloutNote: "hotel",
        breakdownKa: "სასტუმრო",
        breakdownLatin: "sastumro",
        recall: {
          promptEn: "Which sign is hotel?",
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
    whyScreens: [
      {
        id: "d5_kafe",
        body: "კაფე is almost latin already — k · a · p · e. Tap each letter, then spot it on the board.",
        calloutKa: "კაფე",
        calloutNote: "café",
        breakdownKa: "კაფე",
        breakdownLatin: "kafe",
        recall: {
          promptEn: "Which sign is café?",
          options: [
            { id: "cafe", label: "კაფე" },
            { id: "menu", label: "მენიუ" },
          ],
          correctId: "cafe",
        },
      },
    ],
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
        body: "Same door letters as earlier — tap through სასტუმრო again before the quick pick.",
        calloutKa: "სასტუმრო",
        calloutNote: "hotel — recycle the letter sounds",
        breakdownKa: "სასტუმრო",
        breakdownLatin: "sastumro",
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
    title: "Door recycle (light)",
    framing: "Light remix — café and hotel doors on a reinforce day.",
    light: true,
    whyScreens: [
      {
        id: "d7_ghia",
        body: "Short door status: ღიაა = gh · i · a · a. Tap ღ (gh) — you’ll reuse it on open/closed tomorrow.",
        calloutKa: "ღიაა",
        calloutNote: "open",
        breakdownKa: "ღიაა",
        breakdownLatin: "ghiaa",
        recall: {
          promptEn: "Which sign means open?",
          options: [
            { id: "open", label: "ღიაა" },
            { id: "cafe", label: "კაფე" },
          ],
          correctId: "open",
        },
      },
    ],
    targets: [
      t("sastumro", "სასტუმრო", "sastumro", "hotel"),
      KAFE,
      GHIA,
    ],
    threeWay: {
      promptEn: "Which of these three signs means hotel?",
      correctId: "sastumro",
      optionIds: ["sastumro", "kafe", "ghiaa"],
    },
  },
  {
    id: "script_day8_doors",
    day: 8,
    title: "Open / closed",
    framing: "Shop door signs — open and closed (pay consolidation day — light spoken load).",
    light: true,
    whyScreens: [
      {
        id: "d8_status",
        body: "Door status is short — spell ღიაა letter by letter (gh · i · a · a), then contrast closed.",
        calloutKa: "ღიაა",
        calloutNote: "open",
        breakdownKa: "ღიაა",
        breakdownLatin: "ghiaa",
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
    id: "script_day10_gudauri",
    day: 10,
    title: "Transfer voucher",
    framing: "Gudauri on the voucher; recycle hotel.",
    whyScreens: [
      {
        id: "d9_gudauri",
        body: "Place names are phonetic too — გუდაური = g · u · d · a · u · r · i. Tap through it on the voucher.",
        calloutKa: "გუდაური",
        calloutNote: "Gudauri",
        breakdownKa: "გუდაური",
        breakdownLatin: "gudauri",
        recall: {
          promptEn: "Which sign is Gudauri?",
          options: [
            { id: "gudauri", label: "გუდაური" },
            { id: "hotel", label: "სასტუმრო" },
          ],
          correctId: "gudauri",
        },
      },
    ],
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
    id: "script_day12_where",
    day: 12,
    title: "Where is…?",
    framing: "Toilet and café doors; foreshadow the lift word.",
    featureTip: "ტუალეტი looks cognate-ish with toilet / WC — a real door win.",
    whyScreens: [
      {
        id: "d11_toilet",
        body: "Useful-sign peak: spell ტუალეტი (t' · u · a · l · e · t' · i) — cognate-ish with toilet.",
        calloutKa: "ტუალეტი",
        calloutNote: "toilet",
        breakdownKa: "ტუალეტი",
        breakdownLatin: "tualeti",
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
    id: "script_day11_light",
    day: 11,
    title: "Transit recycle (light)",
    framing: "Light remix — Gudauri and hotel on a reinforce day.",
    light: true,
    whyScreens: [
      {
        id: "d10_gudauri",
        body: "Quick letter recycle — tap გუდაური again before the 3-way pick.",
        calloutKa: "გუდაური",
        calloutNote: "Gudauri",
        breakdownKa: "გუდაური",
        breakdownLatin: "gudauri",
        recall: {
          promptEn: "Which sign is Gudauri?",
          options: [
            { id: "gudauri", label: "გუდაური" },
            { id: "cafe", label: "კაფე" },
          ],
          correctId: "gudauri",
        },
      },
    ],
    targets: [
      t("gudauri", "გუდაური", "gudauri", "Gudauri"),
      t("sastumro", "სასტუმრო", "sastumro", "hotel"),
      KAFE,
    ],
    threeWay: {
      promptEn: "Which of these three signs means Gudauri?",
      correctId: "gudauri",
      optionIds: ["gudauri", "sastumro", "kafe"],
    },
  },
  {
    id: "script_day13_rental_piste",
    day: 13,
    title: "Rental + lift board",
    framing: "Rental board words plus lift / open on the piste board.",
    whyScreens: [
      {
        id: "d12_lift",
        body: "Mountain board: საბაგირო = s · a · b · a · g · i · r · o. Tap through the lift word before open/closed.",
        calloutKa: "საბაგირო",
        calloutNote: "lift / cable car",
        breakdownKa: "საბაგირო",
        breakdownLatin: "sabagiro",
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
    targets: [
      t("komplekti", "კომპლექტი", "komplekti", "set / kit"),
      t("zoma", "ზომა", "zoma", "size"),
      SABAGIRO,
      GHIA,
    ],
    threeWay: {
      promptEn: "Which of these three signs means the lift?",
      correctId: "sabagiro",
      optionIds: ["sabagiro", "zoma", "ghiaa"],
    },
  },

  {
    id: "script_day14_light",
    day: 14,
    title: "Mountain / doors (light)",
    framing: "Consolidation remix — lift / hotel / café before dinner and pharmacy.",
    light: true,
    whyScreens: [
      {
        id: "d13_lift",
        body: "Quick recycle — tap საბაგირო again before the 3-way pick.",
        calloutKa: "საბაგირო",
        calloutNote: "lift",
        breakdownKa: "საბაგირო",
        breakdownLatin: "sabagiro",
        recall: {
          promptEn: "Which sign is the lift?",
          options: [
            { id: "lift", label: "საბაგირო" },
            { id: "hotel", label: "სასტუმრო" },
          ],
          correctId: "lift",
        },
      },
    ],
    targets: [SABAGIRO, t("sastumro", "სასტუმრო", "sastumro", "hotel"), KAFE],
    threeWay: {
      promptEn: "Which of these three signs means the lift?",
      correctId: "sabagiro",
      optionIds: ["sabagiro", "sastumro", "kafe"],
    },
  },
  {
    id: "script_day9_menu",
    day: 9,
    title: "Restaurant menu",
    framing: "Menu header and local dishes / drinks — first dinner teach (before mountain).",
    whyScreens: [
      {
        id: "d14_meniu",
        body: "Menu header is short — მენიუ = m · e · n · i · u. Tap it, then match dishes by the same letter habit.",
        calloutKa: "მენიუ",
        calloutNote: "menu",
        breakdownKa: "მენიუ",
        breakdownLatin: "meniu",
        recall: {
          promptEn: "Which sign means menu?",
          options: [
            { id: "menu", label: "მენიუ" },
            { id: "beer", label: "ლუდი" },
          ],
          correctId: "menu",
        },
      },
    ],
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
    id: "script_day15_pharmacy",
    day: 15,
    title: "Pharmacy door",
    framing: "The pharmacy door word — aptiaki.",
    whyScreens: [
      {
        id: "d15_pharm",
        body: "აფთიაქი looks dense — spell a · p · t · i · a · k · i before you ask for the door.",
        calloutKa: "აფთიაქი",
        calloutNote: "pharmacy",
        breakdownKa: "აფთიაქი",
        breakdownLatin: "aptiaki",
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
    id: "script_day16_light",
    day: 16,
    title: "Menu recycle (light)",
    framing: "Light remix — menu and dishes on a reinforce day.",
    light: true,
    whyScreens: [
      {
        id: "d16_menu",
        body: "Tap მენიუ again — m · e · n · i · u — before dinner remix.",
        calloutKa: "მენიუ",
        calloutNote: "menu",
        breakdownKa: "მენიუ",
        breakdownLatin: "meniu",
        recall: {
          promptEn: "Which sign means menu?",
          options: [
            { id: "menu", label: "მენიუ" },
            { id: "beer", label: "ლუდი" },
          ],
          correctId: "menu",
        },
      },
    ],
    targets: [MENIU, t("khachapuri", "ხაჭაპური", "khachapuri", "khachapuri"), t("ludi", "ლუდი", "ludi", "beer")],
    threeWay: {
      promptEn: "Which of these three signs means menu?",
      correctId: "meniu",
      optionIds: ["meniu", "khachapuri", "ludi"],
    },
  },
  {
    id: "script_day17_light",
    day: 17,
    title: "Where recycle (light)",
    framing: "Light remix — toilet and café doors.",
    light: true,
    whyScreens: [
      {
        id: "d17_toilet",
        body: "Useful-sign recycle — tap ტუალეტი letter by letter again.",
        calloutKa: "ტუალეტი",
        calloutNote: "toilet",
        breakdownKa: "ტუალეტი",
        breakdownLatin: "tualeti",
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
    id: "script_day18_light",
    day: 18,
    title: "Pharmacy recycle (light)",
    framing: "Final light remix — pharmacy door before the last checkpoint.",
    light: true,
    whyScreens: [
      {
        id: "d18_pharm",
        body: "Last door recycle — tap აფთიაქი once more.",
        calloutKa: "აფთიაქი",
        calloutNote: "pharmacy",
        breakdownKa: "აფთიაქი",
        breakdownLatin: "aptiaki",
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
    targets: [APTIAKI, KAFE],
    distractors: [TUALETI],
    threeWay: {
      promptEn: "Which of these three signs means pharmacy?",
      correctId: "aptiaki",
      optionIds: ["aptiaki", "kafe", "tualeti"],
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
