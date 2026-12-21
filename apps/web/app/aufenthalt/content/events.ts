import type { StayEventSpec } from "@/lib/stay/types";

export const AUFENTHALT_EVENTS: StayEventSpec[] = [
  {
    id: "family",
    title: "A visitor at the table",
    subtitle: "Frau Keller's nephew has come down from Mainz for Mittagessen.",
    characterId: "jakob",
    sceneKind: "family",
    minDay: 18,
    intro: "Two voices in the kitchen this morning. A young man from Mainz is already cutting bread.",
  },
  {
    id: "sick",
    title: "The kitchen is quiet",
    subtitle: "A hoarse voice calls from upstairs. She needs the Apotheke.",
    characterId: "keller",
    sceneKind: "sick",
    minDay: 25,
    intro: "The kettle is cold. From upstairs you hear coughing, and Frau Keller asking for the Apotheke, not the Dorfladen.",
  },
];
