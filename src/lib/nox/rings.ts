import { entriesOn } from "./plan";
import type { Entry, OneOff, Ring, Skip, Subject, Template } from "./types";
import { addDays, fmtMin, isoDate } from "./time";

const WINDOW_MS = 55_000;

export function dueRing(
  templates: Template[],
  oneOffs: OneOff[],
  skips: Skip[],
  subjects: Subject[],
  fired: Record<string, true>,
  holds: Record<string, number>,
  now: Date,
): Ring | null {
  const nowMs = now.getTime();
  for (const [id, hold] of Object.entries(holds)) {
    if (nowMs < hold || nowMs - hold > WINDOW_MS || fired[`hold:${id}:${hold}`]) continue;
    return {
      key: `hold:${id}:${hold}`,
      title: "Rappel",
      detail: "Rappel",
      tone: "device",
      crescendo: false,
      vibrate: true,
      snoozeMin: 5,
      silent: false,
    };
  }
  const today = isoDate(now);
  const abs = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const items = entriesOn(today, templates, oneOffs, skips, subjects, "hide");
  for (const item of items) {
    for (const lead of item.alerts) {
      const fireAbs = (item.startMin - lead) * 60;
      if (fireAbs < 0) continue;
      const delta = abs - fireAbs;
      if (delta < 0 || delta > 50) continue;
      const key = `${item.id}:${lead}`;
      if (fired[key] || (holds[key] != null && holds[key] > nowMs)) continue;
      return {
        key,
        title: item.title,
        detail: lead === 0 ? `Ça commence · ${fmtMin(item.startMin)}` : `Pars maintenant · dans ${lead} min`,
        tone: "device",
        crescendo: lead >= 15,
        vibrate: true,
        snoozeMin: 5,
        silent: false,
      };
    }
  }
  return null;
}

export function dueDigest(
  templates: Template[],
  oneOffs: OneOff[],
  skips: Skip[],
  subjects: Subject[],
  eveMinute: number,
  fired: Record<string, true>,
  now: Date,
): { key: string; title: string; body: string } | null {
  const abs = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const fireAbs = eveMinute * 60;
  const delta = abs - fireAbs;
  if (delta < 0 || delta > 50) return null;
  const tomorrow = addDays(isoDate(now), 1);
  const key = `eve:${tomorrow}`;
  if (fired[key]) return null;
  const items = entriesOn(tomorrow, templates, oneOffs, skips, subjects, "hide").filter((item) => item.eve);
  if (items.length === 0) return null;
  const body = items
    .slice(0, 4)
    .map((item) => `${fmtMin(item.startMin)} ${item.title}`)
    .join(" · ");
  return { key, title: items.length > 1 ? `Demain · ${items.length} choses` : `Demain · ${items[0].title}`, body };
}

export function nextEntry(items: Entry[], minute: number): Entry | undefined {
  return items.find((item) => !item.cancelled && item.endMin > minute);
}
