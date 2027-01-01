import type { Entry } from "./types";
import { fmtMin } from "./time";

export type NativeAlarm = {
  at: number;
  title: string;
  body: string;
  snoozeMin: number;
  tone: string;
  vibrate: boolean;
};

declare global {
  interface Window {
    __noxBack?: () => boolean;
    NoxNative?: {
      syncAlarms: (json: string) => void;
      requestAlerts: () => void;
      requestExact?: () => void;
      previewAlarm?: () => void;
    };
  }
}

export function isNativeApp(): boolean {
  return typeof window !== "undefined" && typeof window.NoxNative?.syncAlarms === "function";
}

export function collectAlarms(entries: Entry[], nowMs: number): NativeAlarm[] {
  const horizon = nowMs + 14 * 24 * 60 * 60 * 1000;
  const out: NativeAlarm[] = [];
  for (const entry of entries) {
    if (entry.cancelled) continue;
    const parts = entry.date.split("-").map(Number);
    if (parts.length !== 3) continue;
    const [y, m, d] = parts;
    const dayStart = new Date(y, m - 1, d).getTime();
    for (const lead of entry.alerts) {
      const at = dayStart + (entry.startMin - lead) * 60_000;
      if (at < nowMs - 15_000 || at > horizon) continue;
      out.push({
        at,
        title: entry.title,
        body:
          lead === 0
            ? `C'est l'heure · ${fmtMin(entry.startMin)}`
            : `Dans ${lead} min · ${fmtMin(entry.startMin)}`,
        snoozeMin: 5,
        tone: "device",
        vibrate: true,
      });
    }
    if (entry.eve) {
      const eveAt = dayStart - 4 * 60 * 60 * 1000;
      if (eveAt >= nowMs - 15_000 && eveAt <= horizon) {
        out.push({
          at: eveAt,
          title: "Demain",
          body: entry.title,
          snoozeMin: 10,
          tone: "device",
          vibrate: true,
        });
      }
    }
  }
  out.sort((a, b) => a.at - b.at);
  return out.slice(0, 64);
}

export function syncNativeAlarms(entries: Entry[], sound: boolean): void {
  const native = window.NoxNative;
  if (!native) return;
  native.syncAlarms(
    JSON.stringify({
      sound,
      quietStart: null,
      quietEnd: null,
      alarms: collectAlarms(entries, Date.now()),
    }),
  );
}

export function requestNativeAlerts(): void {
  window.NoxNative?.requestAlerts();
}

export function requestNativeExact(): void {
  window.NoxNative?.requestExact?.();
}

export function previewNativeAlarm(): void {
  window.NoxNative?.previewAlarm?.();
}
