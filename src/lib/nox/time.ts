export const DAY_MIN = 24 * 60;
export const HOUR_PX = 64;

export function pad(n: number): string {
  return String(Math.floor(Math.abs(n))).padStart(2, "0");
}

export function isoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(iso: string, n: number): string {
  const d = parseISODate(iso);
  d.setDate(d.getDate() + n);
  return isoDate(d);
}

export function startOfWeek(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

export function weekDates(anchor: string): string[] {
  const start = startOfWeek(parseISODate(anchor));
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return isoDate(d);
  });
}

export function weekdayMon0(iso: string): number {
  const day = parseISODate(iso).getDay();
  return day === 0 ? 6 : day - 1;
}

export function nowMinutes(d: Date): number {
  return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
}

export function nowSeconds(d: Date): number {
  return d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds();
}

export function fmtMin(mins: number): string {
  const clamped = Math.max(0, Math.min(DAY_MIN, Math.round(mins)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${pad(h)}:${pad(m)}`;
}

export function fmtDur(mins: number): string {
  const m = Math.max(0, Math.round(mins));
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (h && r) return `${h} h ${pad(r)}`;
  if (h) return `${h} h`;
  return `${r} min`;
}

export function fmtRemainClock(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  if (h > 0) return `${h}:${pad(m)}:${pad(r)}`;
  return `${pad(m)}:${pad(r)}`;
}

export function fmtClock(d: Date): { hh: string; mm: string; ss: string } {
  return { hh: pad(d.getHours()), mm: pad(d.getMinutes()), ss: pad(d.getSeconds()) };
}

export function cap(s: string): string {
  if (!s) return s;
  return s.charAt(0).toLocaleUpperCase("fr-FR") + s.slice(1);
}

export function formatLong(iso: string): string {
  const raw = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(parseISODate(iso));
  return cap(raw);
}

export function formatWeekRange(dates: string[]): string {
  if (dates.length < 7) return "";
  const fmt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" });
  return `${fmt.format(parseISODate(dates[0]))} – ${fmt.format(parseISODate(dates[6]))}`;
}

export function formatDayNum(iso: string): string {
  return String(parseISODate(iso).getDate());
}

export const WEEKDAY_SHORT = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"] as const;

export function greeting(hour: number, name: string): string {
  const base =
    hour < 5 ? "La nuit est là" : hour < 12 ? "Bonjour" : hour < 18 ? "Bon après-midi" : hour < 22 ? "Bonsoir" : "La nuit est là";
  const n = name.trim();
  return n ? `${base}, ${n}` : base;
}

export function parseTimeValue(value: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h > 24 || m > 59 || (h === 24 && m !== 0)) return null;
  return h * 60 + m;
}

export function nextQuarter(min: number): number {
  const snapped = Math.ceil(min / 15) * 15;
  return Math.max(0, Math.min(DAY_MIN - 15, snapped));
}

export function inQuiet(nowMin: number, start: number | null, end: number | null): boolean {
  if (start == null || end == null || start === end) return false;
  if (start < end) return nowMin >= start && nowMin < end;
  return nowMin >= start || nowMin < end;
}

export function alertLabel(mins: number): string {
  if (mins === 0) return "à l'heure";
  if (mins % 60 === 0) return mins === 60 ? "1 h avant" : `${mins / 60} h avant`;
  return `${mins} min avant`;
}
