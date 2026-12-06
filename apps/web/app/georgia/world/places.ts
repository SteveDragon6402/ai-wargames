import type { GeorgiaPlaceId } from "../lib/save";

export interface GeorgiaPlaceInfo {
  id: GeorgiaPlaceId;
  label: string;
  hint: string;
}

export const GEORGIA_PLACE_INFO: Record<GeorgiaPlaceId, GeorgiaPlaceInfo> = {
  airport: {
    id: "airport",
    label: "Airport",
    hint: "Arrivals hall — first greetings and taxi signs.",
  },
  hotel: {
    id: "hotel",
    label: "Hotel desk",
    hint: "Check-in, keys, wifi, breakfast questions.",
  },
  cafe: {
    id: "cafe",
    label: "Café",
    hint: "Order coffee and water for two.",
  },
  restaurant: {
    id: "restaurant",
    label: "Restaurant",
    hint: "Dinner, dietary needs, the bill.",
  },
  shop: {
    id: "shop",
    label: "Shop",
    hint: "Prices, cash, card, small souvenirs.",
  },
  taxi: {
    id: "taxi",
    label: "Taxi",
    hint: "Destination, stop here, transfer to the mountains.",
  },
  rental: {
    id: "rental",
    label: "Ski rental",
    hint: "Two sets of gear, sizes, hire.",
  },
  slopes: {
    id: "slopes",
    label: "Slopes",
    hint: "Lift pass, open runs, help.",
  },
  pharmacy: {
    id: "pharmacy",
    label: "Pharmacy",
    hint: "Cold, headache, polite requests.",
  },
};
