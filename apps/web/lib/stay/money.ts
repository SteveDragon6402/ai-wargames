/** Prices spoken in the stay language. Digits never reach the learner. */

function underHundredEs(n: number): string {
  const ones = [
    "cero",
    "uno",
    "dos",
    "tres",
    "cuatro",
    "cinco",
    "seis",
    "siete",
    "ocho",
    "nueve",
    "diez",
    "once",
    "doce",
    "trece",
    "catorce",
    "quince",
    "dieciséis",
    "diecisiete",
    "dieciocho",
    "diecinueve",
  ];
  if (n < 20) return ones[n] ?? "cero";
  const tens = ["", "", "veinte", "treinta", "cuarenta", "cincuenta", "sesenta", "setenta", "ochenta", "noventa"];
  const ten = Math.floor(n / 10);
  const unit = n % 10;
  if (unit === 0) return tens[ten] ?? "cero";
  if (ten === 2) return `veinti${unit === 1 ? "ún" : ones[unit]}`;
  return `${tens[ten]} y ${unit === 1 ? "uno" : ones[unit]}`;
}

function spanishNumber(n: number): string {
  const value = Math.max(0, Math.round(n));
  if (value < 100) return underHundredEs(value);
  const hundreds = Math.floor(value / 100);
  const rest = value % 100;
  const heads = ["", "ciento", "doscientos", "trescientos", "cuatrocientos", "quinientos"];
  const head = value === 100 ? "cien" : heads[hundreds] ?? `${underHundredEs(hundreds)} cientos`;
  return rest === 0 ? (value === 100 ? "cien" : head) : `${head} ${underHundredEs(rest)}`;
}

function underHundredDe(n: number): string {
  const ones = ["null", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"];
  if (n < 13) return ones[n] ?? "null";
  if (n < 20) return `${ones[n - 10]}zehn`.replace("einszehn", "elf").replace("zweizehn", "zwölf");
  const tens = ["", "", "zwanzig", "dreißig", "vierzig", "fünfzig", "sechzig", "siebzig", "achtzig", "neunzig"];
  const ten = Math.floor(n / 10);
  const unit = n % 10;
  if (unit === 0) return tens[ten] ?? "null";
  const unitWord = unit === 1 ? "ein" : ones[unit];
  return `${unitWord}und${tens[ten]}`;
}

function germanNumber(n: number): string {
  const value = Math.max(0, Math.round(n));
  if (value < 100) return underHundredDe(value);
  const hundreds = Math.floor(value / 100);
  const rest = value % 100;
  const head = hundreds === 1 ? "hundert" : `${underHundredDe(hundreds)}hundert`;
  return rest === 0 ? head : `${head}${underHundredDe(rest)}`;
}

export function eurosInWordsStay(cents: number, language: "es" | "de"): string {
  const amount = Math.max(0, Math.round(cents));
  const euros = Math.floor(amount / 100);
  const rest = amount % 100;
  if (language === "es") {
    if (euros === 0 && rest === 0) return "cero euros";
    if (euros === 0) return `${spanishNumber(rest)} céntimos`;
    const euroPart = euros === 1 ? "un euro" : `${spanishNumber(euros)} euros`;
    if (rest === 0) return euroPart;
    return `${euroPart} ${spanishNumber(rest)}`;
  }
  if (euros === 0 && rest === 0) return "null Euro";
  if (euros === 0) return `${germanNumber(rest)} Cent`;
  const euroPart = euros === 1 ? "ein Euro" : `${germanNumber(euros)} Euro`;
  if (rest === 0) return euroPart;
  return `${euroPart} ${germanNumber(rest)}`;
}

export function spellStayMoney(line: string, language: "es" | "de"): string {
  const moneyFrom = (euros: string, cents: string) =>
    eurosInWordsStay(Number(euros) * 100 + Number(cents.padEnd(2, "0").slice(0, 2)), language);
  return line
    .replace(/€\s*(\d{1,3})\s*[,.]\s*(\d{1,2})/gi, (_, euros: string, cents: string) => moneyFrom(euros, cents))
    .replace(/(\d{1,3})\s*[,.]\s*(\d{1,2})\s*(?:€|euros?)?/gi, (_, euros: string, cents: string) => moneyFrom(euros, cents))
    .replace(/(\d{1,3})\s*(?:euros?|Euro)(?:\s*(?:y|und)?\s*(\d{1,2}))?/gi, (_, euros: string, cents?: string) =>
      cents ? moneyFrom(euros, cents) : eurosInWordsStay(Number(euros) * 100, language),
    );
}

export function formatEuro(cents: number): string {
  const euros = Math.floor(Math.max(0, cents) / 100);
  const rest = Math.max(0, cents) % 100;
  return `${euros},${String(rest).padStart(2, "0")} €`;
}

export function topUpWallet(current: number, needed: number): { wallet: number; added: number } {
  if (current >= needed) return { wallet: current, added: 0 };
  const added = Math.ceil((needed - current) / 100) * 100;
  return { wallet: current + added, added };
}

export function neededForPlace(kind: string, recipeTotal = 0): number {
  if (kind === "cafe" || kind === "bakery") return 700;
  if (kind === "grocer" || kind === "market") return Math.max(1200, recipeTotal + 400);
  if (kind === "restaurant") return 2800;
  if (kind === "formal") return 4200;
  if (kind === "pharmacy") return 1600;
  if (kind === "cinema" || kind === "sport") return 1200;
  return 800;
}

export function fundStayWallet(wallet: number, placeKind: string, recipeTotal = 0): { wallet: number; added: number } {
  return topUpWallet(wallet, neededForPlace(placeKind, recipeTotal));
}

export function isPaidStayKind(kind: string | undefined): boolean {
  return Boolean(
    kind &&
      ["cafe", "bakery", "grocer", "market", "pharmacy", "restaurant", "formal", "cinema", "sport", "park", "friends"].includes(
        kind,
      ),
  );
}
