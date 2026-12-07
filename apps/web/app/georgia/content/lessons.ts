export interface GeorgiaLesson {
  id: string;
  day: number;
  title: string;
  teach: string;
  examples: { ka: string; latin: string; en: string }[];
}

export const GEORGIA_LESSONS: GeorgiaLesson[] = [
  {
    id: "greetings",
    day: 1,
    title: "Hello, please, thank you",
    teach:
      "Start every encounter with gamarjoba. Close with madloba. Ki and ara are yes and no. When you need attention, ukatsravad. If someone speaks too fast: nela, tu sheidzleba (slowly, please). Type latin for now — you’ll recognize Mkhedruli on signs.",
    examples: [
      { ka: "გამარჯობა", latin: "gamarjoba", en: "hello" },
      { ka: "მადლობა", latin: "madloba", en: "thank you" },
      { ka: "უკაცრავად", latin: "ukatsravad", en: "excuse me" },
      { ka: "ნელა, თუ შეიძლება", latin: "nela, tu sheidzleba", en: "slowly, please" },
    ],
  },
  {
    id: "reservation",
    day: 2,
    title: "I have a reservation",
    teach: "At the desk: say you have a reservation, how many people, and thank them for the key.",
    examples: [
      { ka: "რეზერვაცია მაქვს", latin: "rezervatsia makvs", en: "I have a reservation" },
    ],
  },
];

export function lessonById(id: string): GeorgiaLesson | undefined {
  return GEORGIA_LESSONS.find((lesson) => lesson.id === id);
}
