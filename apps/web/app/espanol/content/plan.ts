import type { StayDayTemplate } from "@/lib/stay/types";

export const ESPANOL_PLAN: StayDayTemplate[] = [
  {
    day: 1,
    grammarLessonId: "es_d1_saludos_ser",
    unlockedPlaces: ["cafe"],
    vocabDomains: ["greetings"],
    examKind: null,
    errandPlaceId: "cafe",
    hostNote: "Breakfast with Doña Carmen, then Café Central for coffee and a tostada.",
    cook: false
  },
  {
    day: 2,
    grammarLessonId: "es_d2_estar_articulos",
    unlockedPlaces: ["cafe", "tienda"],
    vocabDomains: ["town", "greetings"],
    examKind: null,
    errandPlaceId: "tienda",
    hostNote: "The ultramarinos is open. Oil and tomatoes for tostadas tonight.",
    cook: true
  },
  {
    day: 3,
    grammarLessonId: "es_d3_querer_numeros",
    unlockedPlaces: ["cafe", "tienda", "intercambio"],
    vocabDomains: ["cafe", "town", "greetings"],
    examKind: null,
    errandPlaceId: "intercambio",
    hostNote: "An intercambio on the plaza. Three people, ten minutes each.",
    cook: false
  },
  {
    day: 4,
    grammarLessonId: "es_d4_presente",
    unlockedPlaces: ["cafe", "tienda", "intercambio", "taberna"],
    vocabDomains: ["restaurant", "cafe", "greetings"],
    examKind: null,
    errandPlaceId: "taberna",
    hostNote: "Lunch at Taberna Los Arcos. Tapas, not a three-course meal.",
    cook: false
  },
  {
    day: 5,
    grammarLessonId: "es_d5_tener_hay",
    unlockedPlaces: ["cafe", "tienda", "intercambio", "taberna", "supermercado"],
    vocabDomains: ["food", "restaurant", "greetings"],
    examKind: null,
    errandPlaceId: "supermercado",
    hostNote: "The supermercado for rice, fruit, and something for the house.",
    cook: true
  },
  {
    day: 6,
    grammarLessonId: "es_d6_ir_lugares",
    unlockedPlaces: ["cafe", "tienda", "intercambio", "taberna", "supermercado", "parque"],
    vocabDomains: ["leisure", "food", "greetings"],
    examKind: null,
    errandPlaceId: "parque",
    hostNote: "Walk the park below the Alcázar with Pilar.",
    cook: false
  },
  {
    day: 7,
    grammarLessonId: "es_d7_usted_tu",
    unlockedPlaces: ["cafe", "tienda", "intercambio", "taberna", "supermercado", "parque"],
    vocabDomains: ["self", "leisure", "greetings"],
    examKind: "w1",
    errandPlaceId: "cafe",
    hostNote: "Back to Café Central, then the week paper.",
    cook: false
  },
  {
    day: 8,
    grammarLessonId: "es_d8_pedir_tapas",
    unlockedPlaces: ["cafe", "tienda", "intercambio", "taberna", "supermercado", "parque"],
    vocabDomains: ["restaurant", "self"],
    examKind: null,
    errandPlaceId: "taberna",
    hostNote: "Tapas again. Practise pedir and la cuenta.",
    cook: false
  },
  {
    day: 9,
    grammarLessonId: "es_d9_gustar",
    unlockedPlaces: ["cafe", "tienda", "intercambio", "taberna", "supermercado", "parque"],
    vocabDomains: ["cafe", "restaurant"],
    examKind: null,
    errandPlaceId: "intercambio",
    hostNote: "Intercambio: say what you like with gustar.",
    cook: false
  },
  {
    day: 10,
    grammarLessonId: "es_d10_ir_a_inf",
    unlockedPlaces: ["cafe", "tienda", "intercambio", "taberna", "supermercado", "parque"],
    vocabDomains: ["home", "cafe"],
    examKind: null,
    errandPlaceId: "cafe",
    hostNote: "Merienda after the siesta. Gazpacho into the fridge first.",
    cook: true
  },
  {
    day: 11,
    grammarLessonId: "es_d11_horas",
    unlockedPlaces: ["cafe", "tienda", "intercambio", "taberna", "supermercado", "parque", "cine"],
    vocabDomains: ["leisure", "home"],
    examKind: null,
    errandPlaceId: "cine",
    hostNote: "Evening cine if Lucía invited you; otherwise the plaza clock.",
    cook: false,
    outing: "cine"
  },
  {
    day: 12,
    grammarLessonId: "es_d12_ser_estar",
    unlockedPlaces: ["cafe", "tienda", "intercambio", "taberna", "supermercado", "parque", "cine", "meson"],
    vocabDomains: ["home", "leisure"],
    examKind: null,
    errandPlaceId: "meson",
    hostNote: "Mesón El Patio. Usted, gazpacho, no hurry.",
    cook: false
  },
  {
    day: 13,
    grammarLessonId: "es_d13_comparativos",
    unlockedPlaces: ["cafe", "tienda", "intercambio", "taberna", "supermercado", "parque", "cine", "meson"],
    vocabDomains: ["food", "home"],
    examKind: null,
    errandPlaceId: "tienda",
    hostNote: "Compare prices with Tomás. Más barato, más picante.",
    cook: false
  },
  {
    day: 14,
    grammarLessonId: "es_d14_week2",
    unlockedPlaces: ["cafe", "tienda", "intercambio", "taberna", "supermercado", "parque", "cine", "meson"],
    vocabDomains: ["restaurant", "food"],
    examKind: "w2",
    errandPlaceId: "taberna",
    hostNote: "Week two close at Los Arcos, then the paper.",
    cook: false
  },
  {
    day: 15,
    grammarLessonId: "es_d15_preterito",
    unlockedPlaces: ["cafe", "tienda", "intercambio", "taberna", "supermercado", "parque", "cine", "meson"],
    vocabDomains: ["leisure", "restaurant"],
    examKind: null,
    errandPlaceId: "cine",
    hostNote: "Tell Doña Carmen what you did ayer. Cine with Lucía if invited.",
    cook: false,
    outing: "cine"
  },
  {
    day: 16,
    grammarLessonId: "es_d16_reflexivos",
    unlockedPlaces: ["cafe", "tienda", "intercambio", "taberna", "supermercado", "parque", "cine", "meson"],
    vocabDomains: ["home", "leisure"],
    examKind: null,
    errandPlaceId: "cafe",
    hostNote: "Late breakfast. Talk through getting up.",
    cook: true
  },
  {
    day: 17,
    grammarLessonId: "es_d17_por_para",
    unlockedPlaces: ["cafe", "tienda", "intercambio", "taberna", "supermercado", "parque", "cine", "meson"],
    vocabDomains: ["town", "home"],
    examKind: null,
    errandPlaceId: "parque",
    hostNote: "Walk por la plaza and the park. Gracias por el aceite.",
    cook: false
  },
  {
    day: 18,
    grammarLessonId: "es_d18_familia",
    unlockedPlaces: ["cafe", "tienda", "intercambio", "taberna", "supermercado", "parque", "cine", "meson"],
    vocabDomains: ["self", "town"],
    examKind: null,
    errandPlaceId: "cafe",
    hostNote: "Jorge from Sevilla is at the patio. Family lunch.",
    cook: false
  },
  {
    day: 19,
    grammarLessonId: "es_d19_objetos",
    unlockedPlaces: ["cafe", "tienda", "intercambio", "taberna", "supermercado", "parque", "cine", "meson"],
    vocabDomains: ["restaurant", "self"],
    examKind: null,
    errandPlaceId: "taberna",
    hostNote: "Lo pido yo — objects at the bar.",
    cook: false
  },
  {
    day: 20,
    grammarLessonId: "es_d20_invitaciones",
    unlockedPlaces: ["cafe", "tienda", "intercambio", "taberna", "supermercado", "parque", "cine", "meson", "futbol"],
    vocabDomains: ["leisure", "restaurant"],
    examKind: null,
    errandPlaceId: "intercambio",
    hostNote: "Invites: cine, fútbol, otra vez.",
    cook: false
  },
  {
    day: 21,
    grammarLessonId: "es_d21_week3",
    unlockedPlaces: ["cafe", "tienda", "intercambio", "taberna", "supermercado", "parque", "cine", "meson", "futbol"],
    vocabDomains: ["self", "leisure"],
    examKind: "w3",
    errandPlaceId: "futbol",
    hostNote: "Rafa's pitch if invited; otherwise recap at the plaza.",
    cook: false,
    outing: "futbol"
  },
  {
    day: 22,
    grammarLessonId: "es_d22_salud",
    unlockedPlaces: ["cafe", "tienda", "intercambio", "taberna", "supermercado", "parque", "cine", "meson", "futbol", "farmacia"],
    vocabDomains: ["health", "self"],
    examKind: null,
    errandPlaceId: "farmacia",
    hostNote: "Green-cross pharmacy. Tell Inés the symptom.",
    cook: false
  },
  {
    day: 23,
    grammarLessonId: "es_d23_opiniones",
    unlockedPlaces: ["cafe", "tienda", "intercambio", "taberna", "supermercado", "parque", "cine", "meson", "futbol", "farmacia"],
    vocabDomains: ["leisure", "health"],
    examKind: null,
    errandPlaceId: "meson",
    hostNote: "Opinions at the mesón after the cine.",
    cook: false
  },
  {
    day: 24,
    grammarLessonId: "es_d24_futuro",
    unlockedPlaces: ["cafe", "tienda", "intercambio", "taberna", "supermercado", "parque", "cine", "meson", "futbol", "farmacia"],
    vocabDomains: ["self", "leisure"],
    examKind: null,
    errandPlaceId: "parque",
    hostNote: "Plans on the wall: Jorge to Sevilla, you still here.",
    cook: false
  },
  {
    day: 25,
    grammarLessonId: "es_d25_ayudar",
    unlockedPlaces: ["cafe", "tienda", "intercambio", "taberna", "supermercado", "parque", "cine", "meson", "futbol", "farmacia"],
    vocabDomains: ["health", "self"],
    examKind: null,
    errandPlaceId: "farmacia",
    hostNote: "Doña Carmen is ill. Jarabe from Inés.",
    cook: false
  },
  {
    day: 26,
    grammarLessonId: "es_d26_cocina",
    unlockedPlaces: ["cafe", "tienda", "intercambio", "taberna", "supermercado", "parque", "cine", "meson", "futbol", "farmacia"],
    vocabDomains: ["food", "health"],
    examKind: null,
    errandPlaceId: "tienda",
    hostNote: "Cook: tortilla or gazpacho. Usted in the kitchen.",
    cook: true
  },
  {
    day: 27,
    grammarLessonId: "es_d27_despedida",
    unlockedPlaces: ["cafe", "tienda", "intercambio", "taberna", "supermercado", "parque", "cine", "meson", "futbol", "farmacia"],
    vocabDomains: ["greetings", "food"],
    examKind: null,
    errandPlaceId: "cafe",
    hostNote: "Despedidas at Café Central.",
    cook: false
  },
  {
    day: 28,
    grammarLessonId: "es_d28_week4",
    unlockedPlaces: ["cafe", "tienda", "intercambio", "taberna", "supermercado", "parque", "cine", "meson", "futbol", "farmacia"],
    vocabDomains: ["greetings"],
    examKind: "w4",
    errandPlaceId: "meson",
    hostNote: "Last ración at El Patio, then the final paper.",
    cook: false
  }
];
