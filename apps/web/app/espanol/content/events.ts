import type { StayEventSpec } from "@/lib/stay/types";

export const ESPANOL_EVENTS: StayEventSpec[] = [
  {
    id: "family",
    title: "A visitor at the table",
    subtitle: "Doña Carmen's nephew has come up from Sevilla for lunch.",
    characterId: "jorge",
    sceneKind: "family",
    minDay: 18,
    intro: "Two voices in the patio this morning. A young man from Sevilla is already pouring oil on a tostada.",
  },
  {
    id: "sick",
    title: "The patio is quiet",
    subtitle: "A hoarse voice calls from upstairs. She needs the pharmacy.",
    characterId: "carmen",
    sceneKind: "sick",
    minDay: 22,
    intro: "The kettle is cold. From upstairs you hear coughing, and Doña Carmen asking for the farmacia, not a supermarket.",
  },
];
