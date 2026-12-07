export interface GeorgiaReading {
  id: string;
  title: string;
  bodyKa: string;
  bodyLatin: string;
  glossEn: string;
  promptEn: string;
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
  {
    id: "breakfast_board",
    title: "Breakfast board",
    bodyKa: "საუზმე · ყავა · ჩაი · პური · კვერცხი",
    bodyLatin: "sauzme · qava · chai · puri · kvertskhi",
    glossEn: "Breakfast · Coffee · Tea · Bread · Egg",
    promptEn: "Type the latin for coffee.",
    ask: "latin",
    expectLatin: "qava",
    acceptLatin: ["kava"],
  },
  {
    id: "cafe_menu",
    title: "Café menu",
    bodyKa: "ყავა 5₾ · ჩაი 3₾ · წყალი 2₾ · ნამცხვარი 6₾",
    bodyLatin: "qava 5 · chai 3 · tsqali 2 · namtskhvari 6",
    glossEn: "Coffee 5 · Tea 3 · Water 2 · Cake 6 (lari)",
    promptEn: "Type latin for water.",
    ask: "latin",
    expectLatin: "tsqali",
    acceptLatin: ["ts'qali"],
  },
  {
    id: "price_tags",
    title: "Stall price tags",
    bodyKa: "წყალი 2₾ · სუვენირი 15₾ · მხოლოდ ბარათი",
    bodyLatin: "tsqali 2 · suveniri 15 · mkholod karti",
    glossEn: "Water 2 · Souvenir 15 · Card only",
    promptEn: "Type latin for souvenir.",
    ask: "latin",
    expectLatin: "suveniri",
  },
  {
    id: "restaurant_menu",
    title: "Restaurant menu section",
    bodyKa: "ხაჭაპური · ხინკალი · ვეგეტარიანული · ანგარიში",
    bodyLatin: "khachapuri · khinkali · vegetarianuli · angarishi",
    glossEn: "Khachapuri · Khinkali · Vegetarian · Bill",
    promptEn: "Type latin for the bill.",
    ask: "latin",
    expectLatin: "angarishi",
  },
  {
    id: "hotel_message",
    title: "Hotel WhatsApp note",
    bodyKa: "გამარჯობა! საუზმე ხვალ 08:00. ნელა მიწერეთ თუ გინდათ.",
    bodyLatin: "gamarjoba! sauzme khval 08:00. nela mitseret tu gindat.",
    glossEn: "Hello! Breakfast tomorrow 08:00. Write slowly if you want.",
    promptEn: "Type latin for slowly.",
    ask: "latin",
    expectLatin: "nela",
  },
  {
    id: "transfer_voucher",
    title: "Transfer voucher",
    bodyKa: "ტრანსფერი · გუდაური · სასტუმრო · ტაქსი",
    bodyLatin: "transferi · gudauri · sastumro · taksi",
    glossEn: "Transfer · Gudauri · Hotel · Taxi",
    promptEn: "Type latin for Gudauri.",
    ask: "latin",
    expectLatin: "gudauri",
  },
  {
    id: "timetable",
    title: "Marshrutka timetable",
    bodyKa: "მარშრუტკა · ბილეთი · მარცხნივ კიოსკი · 09:30",
    bodyLatin: "marshrutka · bilieti · martskhali kioski · 09:30",
    glossEn: "Marshrutka · Ticket · Kiosk on the left · 09:30",
    promptEn: "Type latin for ticket.",
    ask: "latin",
    expectLatin: "bilieti",
  },
  {
    id: "rental_board",
    title: "Rental price board",
    bodyKa: "დაქირავება · ორი კომპლექტი · ზომა · 80₾ / დღე",
    bodyLatin: "dagireba · ori komplekti · zoma · 80 / dghe",
    glossEn: "Rental · Two sets · Size · 80 lari / day",
    promptEn: "Type latin for size.",
    ask: "latin",
    expectLatin: "zoma",
  },
  {
    id: "piste_board",
    title: "Piste board",
    bodyKa: "გახსნილია · დაკეტილია · ელევატორი · დახმარება",
    bodyLatin: "gakhsnilia · daketilia · elevatori · daxmareba",
    glossEn: "Open · Closed · Lift · Help",
    promptEn: "Type latin for help.",
    ask: "latin",
    expectLatin: "daxmareba",
  },
  {
    id: "pharmacy_hours",
    title: "Pharmacy hours",
    bodyKa: "აფთიაქი 09:00–21:00 · წამალი · ექიმი ღამით",
    bodyLatin: "apteka 09:00–21:00 · tsamali · ekimi ghamit",
    glossEn: "Pharmacy 09:00–21:00 · Medicine · Doctor at night",
    promptEn: "Type latin for pharmacy.",
    ask: "latin",
    expectLatin: "apteka",
    acceptLatin: ["ap'teka"],
  },
  {
    id: "village_flyer",
    title: "Village evening flyer",
    bodyKa: "დღეს საღამოს · ხაჭაპური · ლუდი · ცოცხალი მუსიკა",
    bodyLatin: "dghes saghamos · khachapuri · ludi · tsotskhali musika",
    glossEn: "This evening · Khachapuri · Beer · Live music",
    promptEn: "Type latin for beer.",
    ask: "latin",
    expectLatin: "ludi",
  },
  {
    id: "postcard",
    title: "Trip postcard",
    bodyKa: "გამარჯობა მეგობრებო! გუდაური ლამაზია. მადლობა საქართველოს!",
    bodyLatin: "gamarjoba megobrebo! gudauri lamazia. madloba sakartvelos!",
    glossEn: "Hello friends! Gudauri is beautiful. Thanks, Georgia!",
    promptEn: "Type latin for thank you (from the card).",
    ask: "latin",
    expectLatin: "madloba",
  },
];

export function readingById(id: string): GeorgiaReading | undefined {
  return GEORGIA_READINGS.find((reading) => reading.id === id);
}
