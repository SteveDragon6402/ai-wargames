export interface GeorgiaReading {
  id: string;
  title: string;
  /** Short tourist text — Mkhedruli for recognition. */
  bodyKa: string;
  bodyLatin: string;
  glossEn: string;
  promptEn: string;
  /** Learner types latin (or English gloss depending on ask). */
  ask: "latin" | "english";
  expectLatin?: string;
  expectEn?: string;
  acceptLatin?: string[];
}

export const GEORGIA_READINGS: GeorgiaReading[] = [
  {
    id: "airport_signs",
    title: "Airport signs",
    bodyKa: "გამგზავრება · ჩამოსვლა · ტაქსი · სასტუმრო",
    bodyLatin: "gamgzavreba · chamosvla · taksi · sastumro",
    glossEn: "Departures · Arrivals · Taxi · Hotel",
    promptEn: "Which word means taxi? Type the latin.",
    ask: "latin",
    expectLatin: "taksi",
    acceptLatin: ["taxi", "t'aksi"],
  },
  {
    id: "hotel_welcome",
    title: "Hotel welcome notice",
    bodyKa: "მოგესალმებით! საუზმე 08:00–10:00. Wi‑Fi კოდი რეცეფციაზე.",
    bodyLatin: "mogesalmebit! sauzme 08:00–10:00. wifi kodi retseptsiaze.",
    glossEn: "Welcome! Breakfast 08:00–10:00. Wi‑Fi code at reception.",
    promptEn: "When does breakfast end? Type the time (e.g. 10:00).",
    ask: "english",
    expectEn: "10:00",
    acceptLatin: ["10:00", "10", "1000"],
  },
];

export function readingById(id: string): GeorgiaReading | undefined {
  return GEORGIA_READINGS.find((reading) => reading.id === id);
}
