import type { StayPlacementQuestion } from "@/lib/stay/types";

export const ESPANOL_PLACEMENT: StayPlacementQuestion[] = [
  {
    id: "es_p1",
    prompt: "How do you greet Pepa at Café Central in the morning?",
    options: ["Buenos días", "Guten Morgen", "Bonjour", "Hey"],
    answer: "Buenos días",
    startDay: 1
  },
  {
    id: "es_p2",
    prompt: "I would like a milky coffee:",
    options: ["Quisiera un café con leche.", "Ich möchte einen Kaffee.", "Je voudrais un café.", "A latte."],
    answer: "Quisiera un café con leche.",
    startDay: 1
  },
  {
    id: "es_p3",
    prompt: "With Doña Carmen you use:",
    options: ["usted", "tú immediately", "du", "vous"],
    answer: "usted",
    startDay: 1
  },
  {
    id: "es_p4",
    prompt: "Tapas are:",
    options: ["shared small plates", "a three-course French lunch", "breakfast rolls", "pharmacy items"],
    answer: "shared small plates",
    startDay: 8
  },
  {
    id: "es_p5",
    prompt: "I like olives:",
    options: ["Me gustan las aceitunas.", "Me gusta las aceitunas.", "Ich mag Oliven.", "J'aime."],
    answer: "Me gustan las aceitunas.",
    startDay: 8
  },
  {
    id: "es_p6",
    prompt: "It's half past two (lunch time in Carmona):",
    options: ["Son las dos y media.", "Es ist halb zwei.", "Il est midi.", "Es la una."],
    answer: "Son las dos y media.",
    startDay: 8
  },
  {
    id: "es_p7",
    prompt: "Yesterday I went to the cinema:",
    options: ["Ayer fui al cine.", "Gestern bin ich ins Kino gegangen.", "Je suis allé.", "Voy al cine."],
    answer: "Ayer fui al cine.",
    startDay: 15
  },
  {
    id: "es_p8",
    prompt: "Doña Carmen's nephew from Sevilla is her:",
    options: ["sobrino", "Neffe", "neveu", "padre"],
    answer: "sobrino",
    startDay: 15
  },
  {
    id: "es_p9",
    prompt: "Do you want to go to the cinema? (tú)",
    options: ["¿Quieres ir al cine?", "Willst du mit ins Kino?", "Tu viens?", "¿Quiere ir? only"],
    answer: "¿Quieres ir al cine?",
    startDay: 15
  },
  {
    id: "es_p10",
    prompt: "My throat hurts:",
    options: ["Me duele la garganta.", "Der Hals tut weh.", "J'ai mal.", "Tengo café."],
    answer: "Me duele la garganta.",
    startDay: 22
  },
  {
    id: "es_p11",
    prompt: "Gazpacho is served:",
    options: ["cold", "piping hot like Kartoffelsuppe", "as a dessert", "only in Germany"],
    answer: "cold",
    startDay: 22
  },
  {
    id: "es_p12",
    prompt: "Can I help you? (usted)",
    options: ["¿Le puedo ayudar?", "Kann ich Ihnen helfen?", "Je peux?", "¿Te ayudo?"],
    answer: "¿Le puedo ayudar?",
    startDay: 22
  }
];
