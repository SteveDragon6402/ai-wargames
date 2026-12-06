export interface GeorgiaLesson {
  id: string;
  day: number;
  title: string;
  teach: string;
  examples: { ka: string; latin: string; en: string }[];
}

/** Micro-lessons keyed by plan lessonId. Bodies expand later. */
export const GEORGIA_LESSONS: GeorgiaLesson[] = [
  {
    id: "greetings",
    day: 1,
    title: "Hello, please, thank you",
    teach: "Start every encounter with gamarjoba. Madloba closes it. Ki and ara are yes and no.",
    examples: [
      { ka: "გამარჯობა", latin: "gamarjoba", en: "hello" },
      { ka: "მადლობა", latin: "madloba", en: "thank you" },
    ],
  },
  {
    id: "reservation",
    day: 2,
    title: "I have a reservation",
    teach: "At the desk: say you have a reservation, how many rooms/nights, and ask for the key.",
    examples: [
      { ka: "რეზერვაცია მაქვს", latin: "rezervatsia makvs", en: "I have a reservation" },
    ],
  },
];

export function lessonById(id: string): GeorgiaLesson | undefined {
  return GEORGIA_LESSONS.find((lesson) => lesson.id === id);
}
