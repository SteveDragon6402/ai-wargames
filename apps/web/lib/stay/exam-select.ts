import type { StayExamItem, StayExamKind, StayExamSection, StayPack } from "./types";

const SECTIONS: StayExamSection[] = ["listening", "reading", "language", "writing"];

function weekOf(kind: StayExamKind): number {
  return Number(kind.slice(1));
}

function hash(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h = Math.imul(h ^ value.charCodeAt(i), 16777619);
  }
  return h >>> 0;
}

function stableSort<T extends { id: string }>(items: T[], salt: string): T[] {
  return [...items].sort((a, b) => hash(`${salt}:${a.id}`) - hash(`${salt}:${b.id}`) || a.id.localeCompare(b.id));
}

/**
 * Cumulative weekly paper: about half the items from earlier weeks, half from this week.
 * Week 1 has no earlier bank, so it is this week only.
 * Item ids like es_w1_w4 are not used; week is read from `kind`, then earlier kinds are mixed in.
 */
export function selectExamItems(pack: StayPack, kind: StayExamKind): StayExamItem[] {
  const week = weekOf(kind);
  const current = pack.exam.filter((item) => item.kind === kind);
  if (week <= 1) return current;

  const earlier = pack.exam.filter((item) => weekOf(item.kind) < week);
  const out: StayExamItem[] = [];
  const used = new Set<string>();

  for (const section of SECTIONS) {
    const curSec = current.filter((item) => item.section === section);
    const n = curSec.length;
    if (!n) continue;
    const earlierWanted = Math.round(n / 2);
    const earlierSec = earlier.filter((item) => item.section === section && !used.has(item.id));
    const byWeek = new Map<number, StayExamItem[]>();
    for (const item of earlierSec) {
      const w = weekOf(item.kind);
      const list = byWeek.get(w) ?? [];
      list.push(item);
      byWeek.set(w, list);
    }
    const weeks = [...byWeek.keys()].sort((a, b) => a - b);
    const buckets = weeks.map((w) => stableSort(byWeek.get(w) ?? [], `${pack.id}:${kind}:${section}:w${w}`));
    const pickedEarlier: StayExamItem[] = [];
    let cursor = 0;
    while (pickedEarlier.length < earlierWanted && buckets.some((bucket) => bucket.length)) {
      const bucket = buckets[cursor % buckets.length];
      cursor += 1;
      const next = bucket.shift();
      if (next) pickedEarlier.push(next);
    }
    for (const item of pickedEarlier) used.add(item.id);
    const currentWanted = n - pickedEarlier.length;
    const curPicked = stableSort(
      curSec.filter((item) => !used.has(item.id)),
      `${pack.id}:${kind}:${section}:current`,
    ).slice(0, currentWanted);
    for (const item of curPicked) used.add(item.id);
    out.push(...pickedEarlier, ...curPicked);
  }

  if (out.length < current.length) {
    const filler = stableSort(
      earlier.filter((item) => !used.has(item.id)),
      `${pack.id}:${kind}:fill`,
    );
    for (const item of filler) {
      if (out.length >= current.length) break;
      out.push(item);
      used.add(item.id);
    }
  }

  return out.slice(0, current.length);
}

export function examEarlierShare(items: StayExamItem[], kind: StayExamKind): number {
  if (!items.length) return 0;
  const week = weekOf(kind);
  return items.filter((item) => weekOf(item.kind) < week).length / items.length;
}
