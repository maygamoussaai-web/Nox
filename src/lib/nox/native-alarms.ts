import type { Alarm, Block } from "./types";
import { fmtMin, isoDate } from "./time";
import { nextStamp } from "./rings";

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

export function collectAlarms(blocks: Block[], alarms: Alarm[], nowMs: number): NativeAlarm[] {
  const horizon = nowMs + 21 * 24 * 60 * 60 * 1000;
  const out: NativeAlarm[] = [];
  const cursor = new Date(nowMs);
  for (let day = 0; day < 21; day++) {
    const probe = new Date(cursor);
    probe.setDate(cursor.getDate() + day);
    probe.setHours(12, 0, 0, 0);
    for (const alarm of alarms) {
      if (!alarm.enabled) continue;
      const at = nextStamp(alarm, new Date(probe.getFullYear(), probe.getMonth(), probe.getDate(), 0, 0, 0, 0));
      if (at == null || at < nowMs - 15_000 || at > horizon) continue;
      if (isoDate(new Date(at)) !== isoDate(probe) && day > 0) continue;
      if (out.some((item) => item.at === at && item.title === (alarm.label || "Sonnerie"))) continue;
      out.push({
        at,
        title: alarm.label || "Sonnerie",
        body: fmtMin(alarm.minute),
        snoozeMin: alarm.snoozeMin,
        tone: alarm.tone,
        vibrate: alarm.vibrate,
      });
    }
  }
  for (const block of blocks) {
    if (block.done || block.alerts.length === 0) continue;
    const parts = block.date.split("-");
    if (parts.length !== 3) continue;
    const year = Number(parts[0]);
    const month = Number(parts[1]);
    const day = Number(parts[2]);
    if (!year || !month || !day) continue;
    const start = new Date(year, month - 1, day).getTime() + block.startMin * 60_000;
    for (const lead of block.alerts) {
      const at = start - lead * 60_000;
      if (at < nowMs - 15_000 || at > horizon) continue;
      out.push({
        at,
        title: block.title,
        body: lead === 0 ? `Ça commence · ${fmtMin(block.startMin)}` : `Dans ${lead} min · ${fmtMin(block.startMin)}`,
        snoozeMin: 5,
        tone: "device",
        vibrate: true,
      });
    }
  }
  out.sort((a, b) => a.at - b.at);
  return out.slice(0, 64);
}

export function syncNativeAlarms(
  blocks: Block[],
  alarms: Alarm[],
  sound: boolean,
  quietStart: number | null,
  quietEnd: number | null,
): void {
  const native = window.NoxNative;
  if (!native) return;
  native.syncAlarms(
    JSON.stringify({
      sound,
      quietStart,
      quietEnd,
      alarms: collectAlarms(blocks, alarms, Date.now()),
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
