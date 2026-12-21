/** Latin-script answer matching for Spanish / German stays (French engine shape). */

export const STAY_GRAMMAR_PASS_PERCENT = 70;

export function normalizeLatinAnswer(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9'\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function latinAnswersMatch(given: string, answer: string, accept: readonly string[] = []): boolean {
  const candidate = normalizeLatinAnswer(given);
  if (!candidate) return false;
  return [answer, ...accept].some((target) => normalizeLatinAnswer(target) === candidate);
}

export function promptWithoutGiveaway(prompt: string, answer: string): string {
  const goal = normalizeLatinAnswer(answer);
  const givesAway = (text: string) => goal.length >= 4 && normalizeLatinAnswer(text).includes(goal);
  if (!givesAway(prompt)) return prompt;
  const stripped = prompt
    .replace(/\bhint:.*$/i, "")
    .replace(/[^.?!]*\bmeans\b[^.?!]*[.?!]?/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  if (stripped.length > 12 && !givesAway(stripped)) return stripped;
  return "";
}

function editDistance(a: string, b: string): number {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const dp = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
  for (let i = 0; i < rows; i++) dp[i][0] = i;
  for (let j = 0; j < cols; j++) dp[0][j] = j;
  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[a.length][b.length];
}

function closeEnough(candidate: string, goal: string): boolean {
  const limit = Math.min(2, Math.max(1, Math.round(goal.length * 0.2)));
  const whole = editDistance(candidate, goal);
  if (whole > 0 && whole <= limit) return true;
  return false;
}

export function latinAnswerIsAlmost(given: string, answer: string, accept: readonly string[] = []): boolean {
  if (latinAnswersMatch(given, answer, accept)) return false;
  const candidate = normalizeLatinAnswer(given);
  if (candidate.length < 3) return false;
  return [answer, ...accept].some((target) => {
    const goal = normalizeLatinAnswer(target);
    return Boolean(goal) && closeEnough(candidate, goal);
  });
}

export function shuffleTiles(words: readonly string[], seed: string): string[] {
  const copy = [...words];
  let n = 2166136261;
  for (const ch of seed) n = Math.imul(n ^ ch.charCodeAt(0), 16777619);
  for (let i = copy.length - 1; i > 0; i--) {
    n = Math.imul(n, 1664525) + 1013904223;
    const j = (n >>> 0) % (i + 1);
    const swap = copy[i];
    copy[i] = copy[j];
    copy[j] = swap;
  }
  const same = copy.every((word, index) => word === words[index]);
  if (same && copy.length > 1) {
    const swap = copy[0];
    copy[0] = copy[1];
    copy[1] = swap;
  }
  return copy;
}

const ARTICLE =
  /^(el|la|los|las|un|una|unos|unas|der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines)\s+/;

export function scoreStayVocabRecall(
  item: { native: string; en: string; article?: string },
  typed: string,
): boolean {
  const given = normalizeLatinAnswer(typed);
  if (!given) return false;
  const glosses = item.en
    .split("/")
    .map((part) => normalizeLatinAnswer(part))
    .filter(Boolean);
  if (glosses.includes(given) || normalizeLatinAnswer(item.en) === given) return false;
  const native = normalizeLatinAnswer(item.native);
  const bare = native.replace(ARTICLE, "").trim();
  const withArticle = item.article ? normalizeLatinAnswer(`${item.article} ${item.native}`) : "";
  return given === native || given === bare || (withArticle !== "" && given === withArticle);
}

export interface StayGrammarScore {
  correct: number;
  total: number;
  scorePercent: number;
  passed: boolean;
  mistakes: { prompt: string; said: string; correct: string }[];
}

export function scoreStayGrammarAnswers(
  exercises: readonly { id: string; prompt: string; answer: string; accept?: string[] }[],
  answers: Record<string, string>,
  passPercent = STAY_GRAMMAR_PASS_PERCENT,
): StayGrammarScore {
  const mistakes: StayGrammarScore["mistakes"] = [];
  let correct = 0;
  for (const exercise of exercises) {
    const said = answers[exercise.id] ?? "";
    if (latinAnswersMatch(said, exercise.answer, exercise.accept ?? [])) {
      correct += 1;
    } else {
      mistakes.push({
        prompt: exercise.prompt,
        said: said.trim().slice(0, 160),
        correct: exercise.answer,
      });
    }
  }
  const total = exercises.length;
  const scorePercent = total > 0 ? Math.round((correct / total) * 100) : 0;
  return { correct, total, scorePercent, passed: scorePercent >= passPercent, mistakes };
}

export function hideStayNpcText(courseDay: number, scene: string, mode: StayListeningModeLike, visits = 0): boolean {
  if (mode === "off") return false;
  if (mode === "on") return true;
  if (
    scene === "homemeal" ||
    scene === "meal" ||
    scene === "kitchen" ||
    scene === "family" ||
    scene === "sick" ||
    scene === "friends" ||
    scene === "outing"
  ) {
    return false;
  }
  if (scene === "host" && courseDay >= 8) return true;
  if (scene !== "host" && visits >= 2) return true;
  return false;
}

type StayListeningModeLike = "auto" | "on" | "off";
