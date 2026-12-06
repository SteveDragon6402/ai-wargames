export interface GeorgiaReading {
  id: string;
  title: string;
  /** Short tourist text — Mkhedruli + gloss. */
  bodyKa: string;
  bodyLatin: string;
  glossEn: string;
  promptEn: string;
}

export const GEORGIA_READINGS: GeorgiaReading[] = [
  {
    id: "airport_signs",
    title: "Airport signs",
    bodyKa: "გამგზავრება · ჩამოსვლა · ტაქსი · სასტუმრო",
    bodyLatin: "gamgzavreba · chamosvla · taksi · sastumro",
    glossEn: "Departures · Arrivals · Taxi · Hotel",
    promptEn: "Which word means taxi?",
  },
  {
    id: "hotel_welcome",
    title: "Hotel welcome notice",
    bodyKa: "მოგესალმებით! საუზმე 08:00–10:00.",
    bodyLatin: "mogesalmebit! sauzme 08:00–10:00.",
    glossEn: "Welcome! Breakfast 08:00–10:00.",
    promptEn: "When is breakfast?",
  },
];

export function readingById(id: string): GeorgiaReading | undefined {
  return GEORGIA_READINGS.find((reading) => reading.id === id);
}
