import type { StayPlacementQuestion } from "@/lib/stay/types";

export const AUFENTHALT_PLACEMENT: StayPlacementQuestion[] = [
  {
    id: "de_p1",
    prompt: "How do you greet Otto at the Bäckerei?",
    options: ["Guten Morgen", "Buenos días", "Bonjour", "Hey"],
    answer: "Guten Morgen",
    startDay: 1
  },
  {
    id: "de_p2",
    prompt: "I would like a roll:",
    options: ["Ich möchte ein Brötchen.", "Quisiera una tostada.", "Je voudrais une baguette.", "A latte."],
    answer: "Ich möchte ein Brötchen.",
    startDay: 1
  },
  {
    id: "de_p3",
    prompt: "With Frau Keller you use:",
    options: ["Sie", "du immediately", "tú", "usted"],
    answer: "Sie",
    startDay: 1
  },
  {
    id: "de_p4",
    prompt: "Abendbrot is:",
    options: ["a cold evening plate", "a tapas crawl", "a hot three-course dinner always", "breakfast"],
    answer: "a cold evening plate",
    startDay: 8
  },
  {
    id: "de_p5",
    prompt: "I like Riesling:",
    options: ["Ich mag Riesling.", "Me gusta el tinto.", "J'aime le vin.", "Ich gern Wein."],
    answer: "Ich mag Riesling.",
    startDay: 8
  },
  {
    id: "de_p6",
    prompt: "It's 1:30:",
    options: ["Es ist halb zwei.", "Son las dos y media.", "Il est midi.", "Es ist zwei Uhr."],
    answer: "Es ist halb zwei.",
    startDay: 8
  },
  {
    id: "de_p7",
    prompt: "Yesterday I went to the cinema:",
    options: ["Gestern bin ich ins Kino gegangen.", "Ayer fui al cine.", "Je suis allé.", "Ich gehe ins Kino."],
    answer: "Gestern bin ich ins Kino gegangen.",
    startDay: 15
  },
  {
    id: "de_p8",
    prompt: "Frau Keller's nephew from Mainz is her:",
    options: ["Neffe", "sobrino", "neveu", "Vater"],
    answer: "Neffe",
    startDay: 15
  },
  {
    id: "de_p9",
    prompt: "Do you want to come along to the cinema? (du)",
    options: ["Willst du mit ins Kino?", "¿Quieres ir al cine?", "Tu viens?", "Haben Sie Lust? only"],
    answer: "Willst du mit ins Kino?",
    startDay: 15
  },
  {
    id: "de_p10",
    prompt: "My throat hurts:",
    options: ["Der Hals tut weh.", "Me duele la garganta.", "J'ai mal.", "Ich habe Kaffee."],
    answer: "Der Hals tut weh.",
    startDay: 22
  },
  {
    id: "de_p11",
    prompt: "Kartoffelsuppe is typically:",
    options: ["Mittagessen", "Abendbrot", "a cold gazpacho", "breakfast at the bakery"],
    answer: "Mittagessen",
    startDay: 22
  },
  {
    id: "de_p12",
    prompt: "Can I help you? (Sie)",
    options: ["Kann ich Ihnen helfen?", "¿Le puedo ayudar?", "Je peux?", "Kann ich dir helfen?"],
    answer: "Kann ich Ihnen helfen?",
    startDay: 22
  }
];
