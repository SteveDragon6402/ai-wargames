import type { StaySceneKind, StayTrackId } from "./types";

const SCENE_FILES: Record<StaySceneKind, string> = {
  host: "host.jpg",
  street: "street.jpg",
  cafe: "cafe.jpg",
  bakery: "bakery.jpg",
  grocer: "grocer.jpg",
  market: "market.jpg",
  pharmacy: "pharmacy.jpg",
  kitchen: "kitchen.jpg",
  homemeal: "homemeal.jpg",
  family: "family.jpg",
  cinema: "cinema.jpg",
  sport: "sport.jpg",
  park: "park.jpg",
  friends: "friends.jpg",
  tapas: "tapas.jpg",
  gasthaus: "gasthaus.jpg",
  formal: "formal.jpg",
  sick: "sick.jpg",
};

export function staySceneSrc(track: StayTrackId, kind: StaySceneKind): string {
  return `/${track}/v2/scenes/${SCENE_FILES[kind]}`;
}

export function stayPortraitSrc(track: StayTrackId, personId: string): string {
  return `/${track}/v2/people/${personId}.jpg`;
}

export function staySickPortraitSrc(track: StayTrackId, personId: string): string {
  return `/${track}/v2/people/${personId}-sick.jpg`;
}

export function stayItemSrc(track: StayTrackId, itemId: string): string {
  return `/${track}/v2/items/${itemId}.png`;
}
