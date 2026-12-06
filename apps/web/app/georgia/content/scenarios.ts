import type { GeorgiaPlaceId } from "../lib/save";

export interface GeorgiaScenario {
  id: string;
  place: GeorgiaPlaceId;
  title: string;
  framing: string;
  /** Director notes for a future talk route; empty = scripted stub. */
  goals: string[];
}

export const GEORGIA_SCENARIOS: GeorgiaScenario[] = [
  {
    id: "flight_tutorial",
    place: "airport",
    title: "Flight tutorial",
    framing: "You are on the flight into Georgia. Learn the first words before the wheels touch down.",
    goals: ["greet", "yes_no", "thanks"],
  },
  {
    id: "taxi_to_hotel",
    place: "taxi",
    title: "Taxi to the hotel",
    framing: "Outside arrivals, tell a driver you need the hotel.",
    goals: ["destination", "please"],
  },
  {
    id: "hotel_checkin",
    place: "hotel",
    title: "Hotel check-in",
    framing: "The couple checks in at the mountain-town hotel desk.",
    goals: ["reservation", "nights", "key"],
  },
];

export function scenarioById(id: string): GeorgiaScenario | undefined {
  return GEORGIA_SCENARIOS.find((scenario) => scenario.id === id);
}
