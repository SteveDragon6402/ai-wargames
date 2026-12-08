/** Mkhedruli chalkboard menus (French La Carte pattern — target script on the board, no English glosses). */

export interface GeorgiaMenuItem {
  id: string;
  /** Mkhedruli line on the board (primary). */
  ka: string;
  /** Latin the guest may type when ordering. */
  latin: string;
  /** Price in lari (display as ₾). */
  price: number;
  kind: "drink" | "food";
}

export interface GeorgiaMenu {
  id: string;
  titleKa: string;
  items: GeorgiaMenuItem[];
}

export const CAFE_MENU: GeorgiaMenu = {
  id: "cafe",
  titleKa: "მენიუ",
  items: [
    { id: "qava", ka: "ყავა", latin: "qava", price: 5, kind: "drink" },
    { id: "chai", ka: "ჩაი", latin: "chai", price: 3, kind: "drink" },
    { id: "tsqali", ka: "წყალი", latin: "tsqali", price: 2, kind: "drink" },
    { id: "namtskhvari", ka: "ნამცხვარი", latin: "namtskhvari", price: 6, kind: "food" },
  ],
};

export const RESTAURANT_MENU: GeorgiaMenu = {
  id: "restaurant",
  titleKa: "მენიუ",
  items: [
    { id: "khachapuri", ka: "ხაჭაპური", latin: "khachapuri", price: 12, kind: "food" },
    { id: "khinkali", ka: "ხინკალი", latin: "khinkali", price: 10, kind: "food" },
    { id: "ghvino", ka: "ღვინო", latin: "ghvino", price: 8, kind: "drink" },
    { id: "angarishi", ka: "ანგარიში", latin: "angarishi", price: 0, kind: "food" },
  ],
};

export function menuForPlace(place: string): GeorgiaMenu | null {
  if (place === "cafe") return CAFE_MENU;
  if (place === "restaurant") return RESTAURANT_MENU;
  return null;
}

export function menuItemById(menu: GeorgiaMenu, id: string): GeorgiaMenuItem | undefined {
  return menu.items.find((item) => item.id === id);
}
