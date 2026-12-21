import type { StayDayTemplate } from "@/lib/stay/types";

export const AUFENTHALT_PLAN: StayDayTemplate[] = [
  {
    day: 1,
    grammarLessonId: "de_d1_gruesse_sein",
    unlockedPlaces: ["baeckerei"],
    vocabDomains: ["greetings"],
    examKind: null,
    errandPlaceId: "baeckerei",
    hostNote: "Breakfast with Frau Keller, then Bäckerei am Markt for a Brötchen.",
    cook: false
  },
  {
    day: 2,
    grammarLessonId: "de_d2_artikel",
    unlockedPlaces: ["baeckerei", "laden"],
    vocabDomains: ["town", "greetings"],
    examKind: null,
    errandPlaceId: "laden",
    hostNote: "The Dorfladen is open. Brot and Butter for Abendbrot.",
    cook: true
  },
  {
    day: 3,
    grammarLessonId: "de_d3_moechten_zahlen",
    unlockedPlaces: ["baeckerei", "laden", "stammtisch"],
    vocabDomains: ["bakery", "town", "greetings"],
    examKind: null,
    errandPlaceId: "stammtisch",
    hostNote: "The Stammtisch in the hall. Three people, ten minutes each.",
    cook: false
  },
  {
    day: 4,
    grammarLessonId: "de_d4_praesens",
    unlockedPlaces: ["baeckerei", "laden", "stammtisch", "gasthaus"],
    vocabDomains: ["restaurant", "bakery", "greetings"],
    examKind: null,
    errandPlaceId: "gasthaus",
    hostNote: "Lunch at Gasthaus zur Linde. One plate, not tapas.",
    cook: false
  },
  {
    day: 5,
    grammarLessonId: "de_d5_haben_esgibt",
    unlockedPlaces: ["baeckerei", "laden", "stammtisch", "gasthaus", "supermarkt"],
    vocabDomains: ["food", "restaurant", "greetings"],
    examKind: null,
    errandPlaceId: "supermarkt",
    hostNote: "The supermarket for potatoes, apples, cream.",
    cook: true
  },
  {
    day: 6,
    grammarLessonId: "de_d6_gehen_orte",
    unlockedPlaces: ["baeckerei", "laden", "stammtisch", "gasthaus", "supermarkt", "park"],
    vocabDomains: ["leisure", "food", "greetings"],
    examKind: null,
    errandPlaceId: "park",
    hostNote: "Walk the park below the castle with Heinz.",
    cook: false
  },
  {
    day: 7,
    grammarLessonId: "de_d7_sie_du",
    unlockedPlaces: ["baeckerei", "laden", "stammtisch", "gasthaus", "supermarkt", "park"],
    vocabDomains: ["self", "leisure", "greetings"],
    examKind: "w1",
    errandPlaceId: "baeckerei",
    hostNote: "Back to the bakery, then the week paper.",
    cook: false
  },
  {
    day: 8,
    grammarLessonId: "de_d8_akkusativ",
    unlockedPlaces: ["baeckerei", "laden", "stammtisch", "gasthaus", "supermarkt", "park"],
    vocabDomains: ["food", "self"],
    examKind: null,
    errandPlaceId: "laden",
    hostNote: "Akkusativ at Helga's counter: den Käse.",
    cook: false
  },
  {
    day: 9,
    grammarLessonId: "de_d9_trennbar",
    unlockedPlaces: ["baeckerei", "laden", "stammtisch", "gasthaus", "supermarkt", "park"],
    vocabDomains: ["town", "food"],
    examKind: null,
    errandPlaceId: "stammtisch",
    hostNote: "Kommt ihr mit? Trennbare Verben at the table.",
    cook: false
  },
  {
    day: 10,
    grammarLessonId: "de_d10_gern",
    unlockedPlaces: ["baeckerei", "laden", "stammtisch", "gasthaus", "supermarkt", "park", "weinstube"],
    vocabDomains: ["food", "town"],
    examKind: null,
    errandPlaceId: "weinstube",
    hostNote: "A Schoppen Riesling with Greta. Sie only.",
    cook: false
  },
  {
    day: 11,
    grammarLessonId: "de_d11_uhrzeit",
    unlockedPlaces: ["baeckerei", "laden", "stammtisch", "gasthaus", "supermarkt", "park", "weinstube", "kino"],
    vocabDomains: ["leisure", "food"],
    examKind: null,
    errandPlaceId: "kino",
    hostNote: "Kino um acht if Lena invited you.",
    cook: false,
    outing: "kino"
  },
  {
    day: 12,
    grammarLessonId: "de_d12_modal",
    unlockedPlaces: ["baeckerei", "laden", "stammtisch", "gasthaus", "supermarkt", "park", "weinstube", "kino"],
    vocabDomains: ["town", "leisure"],
    examKind: null,
    errandPlaceId: "gasthaus",
    hostNote: "Modals at the inn: können, müssen, die Rechnung.",
    cook: false
  },
  {
    day: 13,
    grammarLessonId: "de_d13_komposita",
    unlockedPlaces: ["baeckerei", "laden", "stammtisch", "gasthaus", "supermarkt", "park", "weinstube", "kino"],
    vocabDomains: ["home", "town"],
    examKind: null,
    errandPlaceId: "laden",
    hostNote: "Compounds and Abendbrot shopping.",
    cook: true
  },
  {
    day: 14,
    grammarLessonId: "de_d14_week2",
    unlockedPlaces: ["baeckerei", "laden", "stammtisch", "gasthaus", "supermarkt", "park", "weinstube", "kino"],
    vocabDomains: ["restaurant", "home"],
    examKind: "w2",
    errandPlaceId: "gasthaus",
    hostNote: "Week two close at zur Linde, then the paper.",
    cook: false
  },
  {
    day: 15,
    grammarLessonId: "de_d15_perfekt",
    unlockedPlaces: ["baeckerei", "laden", "stammtisch", "gasthaus", "supermarkt", "park", "weinstube", "kino"],
    vocabDomains: ["leisure", "restaurant"],
    examKind: null,
    errandPlaceId: "kino",
    hostNote: "Tell Frau Keller what you did gestern. Perfekt.",
    cook: false,
    outing: "kino"
  },
  {
    day: 16,
    grammarLessonId: "de_d16_dativ",
    unlockedPlaces: ["baeckerei", "laden", "stammtisch", "gasthaus", "supermarkt", "park", "weinstube", "kino"],
    vocabDomains: ["home", "leisure"],
    examKind: null,
    errandPlaceId: "baeckerei",
    hostNote: "Late rolls. Dative: gibt mir, bei Heinz.",
    cook: true
  },
  {
    day: 17,
    grammarLessonId: "de_d17_weil",
    unlockedPlaces: ["baeckerei", "laden", "stammtisch", "gasthaus", "supermarkt", "park", "weinstube", "kino"],
    vocabDomains: ["town", "home"],
    examKind: null,
    errandPlaceId: "park",
    hostNote: "Sunday may shut the shop. Weil / denn on the walk.",
    cook: false
  },
  {
    day: 18,
    grammarLessonId: "de_d18_familie",
    unlockedPlaces: ["baeckerei", "laden", "stammtisch", "gasthaus", "supermarkt", "park", "weinstube", "kino"],
    vocabDomains: ["self", "town"],
    examKind: null,
    errandPlaceId: "baeckerei",
    hostNote: "Jakob from Mainz is in the kitchen. Family lunch.",
    cook: false
  },
  {
    day: 19,
    grammarLessonId: "de_d19_wortstellung",
    unlockedPlaces: ["baeckerei", "laden", "stammtisch", "gasthaus", "supermarkt", "park", "weinstube", "kino"],
    vocabDomains: ["leisure", "self"],
    examKind: null,
    errandPlaceId: "weinstube",
    hostNote: "Word order and a Schoppen.",
    cook: false
  },
  {
    day: 20,
    grammarLessonId: "de_d20_einladungen",
    unlockedPlaces: ["baeckerei", "laden", "stammtisch", "gasthaus", "supermarkt", "park", "weinstube", "kino", "fussball"],
    vocabDomains: ["leisure"],
    examKind: null,
    errandPlaceId: "stammtisch",
    hostNote: "Invites: Kino, Fußball, heute nicht.",
    cook: false
  },
  {
    day: 21,
    grammarLessonId: "de_d21_week3",
    unlockedPlaces: ["baeckerei", "laden", "stammtisch", "gasthaus", "supermarkt", "park", "weinstube", "kino", "fussball"],
    vocabDomains: ["self", "leisure"],
    examKind: "w3",
    errandPlaceId: "fussball",
    hostNote: "Max's pitch if invited; otherwise the Markt.",
    cook: false,
    outing: "fussball"
  },
  {
    day: 22,
    grammarLessonId: "de_d22_gesundheit",
    unlockedPlaces: ["baeckerei", "laden", "stammtisch", "gasthaus", "supermarkt", "park", "weinstube", "kino", "fussball", "apotheke"],
    vocabDomains: ["health", "self"],
    examKind: null,
    errandPlaceId: "apotheke",
    hostNote: "Red-A pharmacy. Tell Anke the symptom.",
    cook: false
  },
  {
    day: 23,
    grammarLessonId: "de_d23_meinung",
    unlockedPlaces: ["baeckerei", "laden", "stammtisch", "gasthaus", "supermarkt", "park", "weinstube", "kino", "fussball", "apotheke"],
    vocabDomains: ["leisure", "health"],
    examKind: null,
    errandPlaceId: "weinstube",
    hostNote: "Opinions with Greta after the Kino.",
    cook: false
  },
  {
    day: 24,
    grammarLessonId: "de_d24_konjunktiv",
    unlockedPlaces: ["baeckerei", "laden", "stammtisch", "gasthaus", "supermarkt", "park", "weinstube", "kino", "fussball", "apotheke"],
    vocabDomains: ["restaurant", "leisure"],
    examKind: null,
    errandPlaceId: "park",
    hostNote: "Plans: Jakob back to Mainz, hätte gern at the terrace.",
    cook: false
  },
  {
    day: 25,
    grammarLessonId: "de_d25_helfen",
    unlockedPlaces: ["baeckerei", "laden", "stammtisch", "gasthaus", "supermarkt", "park", "weinstube", "kino", "fussball", "apotheke"],
    vocabDomains: ["health", "restaurant"],
    examKind: null,
    errandPlaceId: "apotheke",
    hostNote: "Frau Keller is ill. Hustensaft from Anke.",
    cook: false
  },
  {
    day: 26,
    grammarLessonId: "de_d26_kueche",
    unlockedPlaces: ["baeckerei", "laden", "stammtisch", "gasthaus", "supermarkt", "park", "weinstube", "kino", "fussball", "apotheke"],
    vocabDomains: ["food", "health"],
    examKind: null,
    errandPlaceId: "laden",
    hostNote: "Cook: Kartoffelsuppe or Brotzeit. Sie in the kitchen.",
    cook: true
  },
  {
    day: 27,
    grammarLessonId: "de_d27_abschied",
    unlockedPlaces: ["baeckerei", "laden", "stammtisch", "gasthaus", "supermarkt", "park", "weinstube", "kino", "fussball", "apotheke"],
    vocabDomains: ["greetings", "food"],
    examKind: null,
    errandPlaceId: "baeckerei",
    hostNote: "Abschied at the bakery.",
    cook: false
  },
  {
    day: 28,
    grammarLessonId: "de_d28_week4",
    unlockedPlaces: ["baeckerei", "laden", "stammtisch", "gasthaus", "supermarkt", "park", "weinstube", "kino", "fussball", "apotheke"],
    vocabDomains: ["greetings"],
    examKind: "w4",
    errandPlaceId: "weinstube",
    hostNote: "Last Schoppen at the Weinstube, then the final paper.",
    cook: false
  }
];
