import type { Block, Kind, Ritual } from "./types";
import { addDays, DAY_MIN, weekdayMon0 } from "./time";

export function blocksOn(blocks: Block[], date: string): Block[] {
  return blocks.filter((b) => b.date === date).sort((a, b) => a.startMin - b.startMin || a.endMin - b.endMin);
}

export function sumMinutes(blocks: Block[]): number {
  return blocks.reduce((acc, b) => acc + Math.max(0, b.endMin - b.startMin), 0);
}

export function hasOverlap(block: Pick<Block, "id" | "date" | "startMin" | "endMin">, blocks: Block[]): boolean {
  return blocks.some(
    (o) => o.id !== block.id && o.date === block.date && o.startMin < block.endMin && block.startMin < o.endMin,
  );
}

export function classifyDay(blocks: Block[], date: string, nowMin: number, isToday: boolean) {
  const day = blocksOn(blocks, date);
  if (!isToday) return { current: null as Block | null, next: day[0] ?? null, day };
  const current = day.find((b) => !b.done && nowMin >= b.startMin && nowMin < b.endMin) ?? null;
  const next = day.find((b) => !b.done && b.startMin > nowMin) ?? null;
  return { current, next, day };
}

export type ItineraryRow = { type: "gap"; start: number; end: number } | { type: "block"; block: Block };

export function itineraryRows(blocks: Block[]): ItineraryRow[] {
  const sorted = [...blocks].sort((a, b) => a.startMin - b.startMin || a.endMin - b.endMin);
  const rows: ItineraryRow[] = [];
  for (let i = 0; i < sorted.length; i++) {
    const block = sorted[i];
    if (i > 0) {
      const prev = sorted[i - 1];
      if (block.startMin - prev.endMin >= 15) {
        rows.push({ type: "gap", start: prev.endMin, end: block.startMin });
      }
    }
    rows.push({ type: "block", block });
  }
  return rows;
}

export function freeMinutes(blocks: Block[], from: number, until = DAY_MIN): number {
  const startFrom = Math.max(0, from);
  const endAt = Math.max(startFrom, until);
  const intervals = blocks
    .filter((b) => b.endMin > startFrom && b.startMin < endAt)
    .map((b) => [Math.max(b.startMin, startFrom), Math.min(b.endMin, endAt)] as const)
    .sort((a, b) => a[0] - b[0]);
  let covered = 0;
  let cursor = startFrom;
  for (const [s, e] of intervals) {
    const start = Math.max(s, cursor);
    if (e > start) {
      covered += e - start;
      cursor = e;
    }
  }
  return Math.max(0, endAt - startFrom - covered);
}

export function dayRange(blocks: Block[], nowMin?: number): { start: number; end: number } {
  let start = 7 * 60;
  let end = 22 * 60;
  for (const b of blocks) {
    start = Math.min(start, Math.floor(b.startMin / 60) * 60);
    end = Math.max(end, Math.ceil(b.endMin / 60) * 60);
  }
  if (nowMin != null) {
    start = Math.min(start, Math.floor(nowMin / 60) * 60);
    end = Math.max(end, Math.ceil(nowMin / 60) * 60);
  }
  start = Math.max(0, Math.floor(start / 60) * 60);
  end = Math.min(DAY_MIN, Math.ceil(end / 60) * 60);
  if (end < start + 6 * 60) end = Math.min(DAY_MIN, start + 6 * 60);
  if (end <= start) end = Math.min(DAY_MIN, start + 60);
  return { start, end };
}

export function blockFromRitual(ritual: Ritual, date: string): Block {
  return {
    id: crypto.randomUUID(),
    ritualId: ritual.id,
    title: ritual.title,
    note: ritual.note,
    place: ritual.place,
    date,
    startMin: ritual.startMin,
    endMin: ritual.endMin,
    kind: ritual.kind,
    alerts: [...ritual.alerts],
    done: false,
  };
}

export function materialize(rituals: Ritual[], dates: string[], existing: Block[]): { blocks: Block[]; added: number } {
  const blocks = [...existing];
  let added = 0;
  for (const ritual of rituals) {
    if (!ritual.enabled) continue;
    for (const date of dates) {
      if (!ritual.weekdays.includes(weekdayMon0(date))) continue;
      if (blocks.some((b) => b.ritualId === ritual.id && b.date === date)) continue;
      blocks.push(blockFromRitual(ritual, date));
      added += 1;
    }
  }
  return { blocks, added };
}

export function shiftBlocks(blocks: Block[], days: number): Block[] {
  return blocks.map((b) => ({
    ...b,
    id: crypto.randomUUID(),
    date: addDays(b.date, days),
    done: false,
  }));
}

export function mergeBlocks(existing: Block[], incoming: Block[]): { blocks: Block[]; added: number } {
  const blocks = [...existing];
  let added = 0;
  for (const b of incoming) {
    const dup = blocks.some(
      (o) =>
        o.date === b.date &&
        ((b.ritualId && o.ritualId === b.ritualId) || (o.title === b.title && o.startMin === b.startMin)),
    );
    if (dup) continue;
    blocks.push(b);
    added += 1;
  }
  return { blocks, added };
}

export type UpcomingAlert = { block: Block; lead: number; inSec: number };

export function upcomingAlert(blocks: Block[], now: Date, today: string): UpcomingAlert | null {
  const abs = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  let best: UpcomingAlert | null = null;
  for (const block of blocks) {
    if (block.date !== today || block.done) continue;
    for (const lead of block.alerts) {
      const fire = (block.startMin - lead) * 60;
      const delta = fire - abs;
      if (delta < 0) continue;
      if (!best || delta < best.inSec) best = { block, lead, inSec: delta };
    }
  }
  return best;
}

export function nightPhrase(hour: number, current: Block | null, next: Block | null): string {
  if (current) return "Tu es dans l'intervalle.";
  if (!next && hour >= 21) return "La journée se referme.";
  if (!next) return "Plus rien au programme.";
  if (hour < 6) return "Le jour n'a pas encore commencé.";
  return "Intervalle libre.";
}

export function filterKind(blocks: Block[], kind: Kind | "all"): Block[] {
  if (kind === "all") return blocks;
  return blocks.filter((b) => b.kind === kind);
}
