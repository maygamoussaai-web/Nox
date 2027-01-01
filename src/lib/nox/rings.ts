import type { Alarm, Block, Ring, ToneId } from "./types";
import { fmtMin, isoDate, weekdayMon0 } from "./time";

const WINDOW_MS = 55_000;

export function isTone(value: string): value is ToneId {
  return value === "device" || value === "cloche" || value === "pouls" || value === "bois" || value === "brume";
}

export function nextStamp(alarm: Alarm, from: Date): number | null {
  if (!alarm.enabled) return null;
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  for (let day = 0; day < 8; day++) {
    const date = new Date(start);
    date.setDate(start.getDate() + day);
    const iso = isoDate(date);
    if (alarm.weekdays.length > 0 && !alarm.weekdays.includes(weekdayMon0(iso))) continue;
    const at = date.getTime() + alarm.minute * 60_000;
    if (at >= from.getTime() - 5_000) return at;
    if (alarm.weekdays.length === 0) continue;
  }
  return null;
}

export function upcomingAlarms(alarms: Alarm[], from: Date, limit = 3): { alarm: Alarm; at: number }[] {
  return alarms
    .map((alarm) => ({ alarm, at: nextStamp(alarm, from) }))
    .filter((item): item is { alarm: Alarm; at: number } => item.at != null)
    .sort((a, b) => a.at - b.at)
    .slice(0, limit);
}

export function dueRing(
  alarms: Alarm[],
  blocks: Block[],
  fired: Record<string, true>,
  holds: Record<string, number>,
  now: Date,
  quiet: boolean,
): Ring | null {
  const nowMs = now.getTime();
  for (const [id, hold] of Object.entries(holds)) {
    if (nowMs < hold || nowMs - hold > WINDOW_MS) continue;
    const key = `hold:${id}:${hold}`;
    if (fired[key]) continue;
    const alarm = alarms.find((item) => item.id === id);
    if (alarm) {
      return {
        key,
        title: alarm.label || "Sonnerie",
        detail: "Rappel",
        tone: alarm.tone,
        crescendo: false,
        vibrate: alarm.vibrate,
        snoozeMin: alarm.snoozeMin,
        silent: false,
        alarmId: alarm.id,
      };
    }
    const block = blocks.find((item) => id.startsWith(item.id));
    return {
      key,
      title: block?.title || "Sonnerie",
      detail: "Rappel",
      tone: "device",
      crescendo: false,
      vibrate: true,
      snoozeMin: 5,
      silent: quiet,
    };
  }
  for (const alarm of alarms) {
    if (!alarm.enabled) continue;
    const at = nextStamp(alarm, new Date(nowMs - WINDOW_MS));
    if (at == null || nowMs < at || nowMs - at > WINDOW_MS) continue;
    const key = `${alarm.id}:${isoDate(new Date(at))}:${alarm.minute}`;
    if (fired[key]) continue;
    return {
      key,
      title: alarm.label || "Sonnerie",
      detail: fmtMin(alarm.minute),
      tone: alarm.tone,
      crescendo: alarm.crescendo,
      vibrate: alarm.vibrate,
      snoozeMin: alarm.snoozeMin,
      silent: false,
      alarmId: alarm.id,
    };
  }

  const today = isoDate(now);
  const abs = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  for (const block of blocks) {
    if (block.date !== today || block.done) continue;
    for (const lead of block.alerts) {
      const fireAbs = (block.startMin - lead) * 60;
      if (fireAbs < 0) continue;
      const delta = abs - fireAbs;
      if (delta < 0 || delta > 50) continue;
      const key = `${block.id}:${lead}`;
      if (fired[key]) continue;
      if (holds[key] != null && holds[key] > nowMs) continue;
      return {
        key,
        title: block.title,
        detail: lead === 0 ? `Ça commence · ${fmtMin(block.startMin)}` : `Dans ${lead} min · ${fmtMin(block.startMin)}`,
        tone: "device",
        crescendo: true,
        vibrate: true,
        snoozeMin: 5,
        silent: quiet,
      };
    }
  }
  return null;
}
