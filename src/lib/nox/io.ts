import { KIND_IDS, type Block, type Kind, type Ritual } from "./types";
import { DAY_MIN } from "./time";

const KIND_SET = new Set<string>(KIND_IDS);

function isKind(value: unknown): value is Kind {
  return typeof value === "string" && KIND_SET.has(value);
}

function alertsOf(value: unknown): number[] {
  if (!Array.isArray(value)) return [];
  const next = value
    .filter((n): n is number => typeof n === "number" && Number.isFinite(n))
    .map((n) => Math.round(n))
    .filter((n) => n >= 0 && n <= 12 * 60);
  return [...new Set(next)].slice(0, 6);
}

function str(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

export function coerceBlock(value: unknown): Block | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Record<string, unknown>;
  const date = str(raw.date, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  if (typeof raw.startMin !== "number" || typeof raw.endMin !== "number") return null;
  const startMin = Math.round(raw.startMin);
  const endMin = Math.round(raw.endMin);
  if (startMin < 0 || endMin > DAY_MIN || endMin <= startMin) return null;
  if (!isKind(raw.kind)) return null;
  const title = str(raw.title, 80);
  if (!title) return null;
  const id = str(raw.id, 80) || crypto.randomUUID();
  const ritualId = str(raw.ritualId, 80);
  return {
    id,
    title,
    note: str(raw.note, 600),
    place: str(raw.place, 80),
    date,
    startMin,
    endMin,
    kind: raw.kind,
    alerts: alertsOf(raw.alerts),
    done: raw.done === true,
    ...(ritualId ? { ritualId } : {}),
  };
}

export function coerceRitual(value: unknown): Ritual | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Record<string, unknown>;
  if (typeof raw.startMin !== "number" || typeof raw.endMin !== "number") return null;
  const startMin = Math.round(raw.startMin);
  const endMin = Math.round(raw.endMin);
  if (startMin < 0 || endMin > DAY_MIN || endMin <= startMin) return null;
  if (!isKind(raw.kind)) return null;
  const title = str(raw.title, 80);
  if (!title) return null;
  if (!Array.isArray(raw.weekdays)) return null;
  const weekdays = [...new Set(raw.weekdays.filter((n): n is number => typeof n === "number" && n >= 0 && n <= 6).map((n) => Math.round(n)))];
  if (weekdays.length === 0) return null;
  return {
    id: str(raw.id, 80) || crypto.randomUUID(),
    title,
    note: str(raw.note, 600),
    place: str(raw.place, 80),
    weekdays,
    startMin,
    endMin,
    kind: raw.kind,
    alerts: alertsOf(raw.alerts),
    enabled: raw.enabled !== false,
  };
}

export type NoxFile = {
  version: 1;
  blocks: Block[];
  rituals: Ritual[];
  displayName?: string;
  sound?: boolean;
  quietStart?: number | null;
  quietEnd?: number | null;
};

export function parseNoxFile(raw: unknown): NoxFile | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Record<string, unknown>;
  const blocks = Array.isArray(data.blocks) ? data.blocks.map(coerceBlock).filter((b): b is Block => b !== null) : [];
  const rituals = Array.isArray(data.rituals) ? data.rituals.map(coerceRitual).filter((r): r is Ritual => r !== null) : [];
  if (blocks.length === 0 && rituals.length === 0) return null;
  const quiet = (value: unknown): number | null | undefined => {
    if (value == null) return null;
    if (typeof value !== "number" || value < 0 || value > DAY_MIN) return undefined;
    return Math.round(value);
  };
  return {
    version: 1,
    blocks,
    rituals,
    displayName: str(data.displayName, 40),
    sound: typeof data.sound === "boolean" ? data.sound : undefined,
    quietStart: quiet(data.quietStart),
    quietEnd: quiet(data.quietEnd),
  };
}
