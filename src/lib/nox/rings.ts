import type { Entry, OneOff, Ring, Skip, Subject, Template } from "./types";
import { addDays, fmtMin, isoDate } from "./time";
import { entriesOn } from "./plan";

const WINDOW_MS = 55_000;

export function dueRing(
  entries: Entry[],
  fired: Record<string, true>,
  holds: Record<string, number>,
  now: Date,
  sound: boolean,
): Ring | null {
  const nowMs = now.getTime();
  for (const [key, hold] of Object.entries(holds)) {
    if (nowMs < hold || nowMs - hold > WINDOW_MS) continue;
    if (fired[`hold:${key}:${hold}`]) continue;
    return {
      key: `hold:${key}:${hold}`,
      title: "Rappel",
      detail: "Répété",
      tone: "device",
      crescendo: false,
      vibrate: true,
      snoozeMin: 5,
      silent: !sound,
    };
  }

  const today = isoDate(now);
  const abs = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

  for (const entry of entries) {
    if (entry.cancelled || entry.date !== today) continue;
    for (const lead of entry.alerts) {
      const fireAbs = (entry.startMin - lead) * 60;
      if (fireAbs < 0) continue;
      const delta = abs - fireAbs;
      if (delta < 0 || delta > 50) continue;
      const key = `${entry.id}:a${lead}`;
      if (fired[key]) continue;
      if (holds[key] != null && holds[key] > nowMs) continue;
      return {
        key,
        title: entry.title,
        detail:
          lead === 0
            ? `C'est l'heure · ${fmtMin(entry.startMin)}`
            : `Dans ${lead} min · ${fmtMin(entry.startMin)}`,
        tone: "device",
        crescendo: true,
        vibrate: true,
        snoozeMin: 5,
        silent: !sound,
      };
    }
  }

  const tomorrow = addDays(today, 1);
  const eveHour = 20 * 3600;
  const deltaEve = abs - eveHour;
  if (deltaEve >= 0 && deltaEve <= 50) {
    const tomorrowEntries = entries.filter((e) => e.date === tomorrow && !e.cancelled && e.eve);
    if (tomorrowEntries.length) {
      const key = `eve:${tomorrow}`;
      if (!fired[key]) {
        return {
          key,
          title: "Demain",
          detail: `${tomorrowEntries.length} créneau${tomorrowEntries.length > 1 ? "x" : ""}`,
          tone: "device",
          crescendo: false,
          vibrate: true,
          snoozeMin: 10,
          silent: !sound,
        };
      }
    }
  }

  return null;
}

export function collectDayEntries(
  date: string,
  templates: Template[],
  oneOffs: OneOff[],
  skips: Skip[],
  subjects: Subject[],
): Entry[] {
  return entriesOn(date, templates, oneOffs, skips, subjects, "hide");
}
