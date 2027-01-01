import type { Entry, OneOff, Skip, Subject, Template } from "./types";
import { weekdayMon0 } from "./time";

export function shortOf(name: string): string {
  const word = name.trim().split(/\s+/)[0] ?? "";
  if (word.length <= 6) return word;
  return word.slice(0, 5);
}

export function subjectOf(subjects: Subject[], id?: string): Subject | undefined {
  if (!id) return undefined;
  return subjects.find((subject) => subject.id === id);
}

export function entriesOn(
  date: string,
  templates: Template[],
  oneOffs: OneOff[],
  skips: Skip[],
  subjects: Subject[],
  cancelled: "hide" | "mark" = "hide",
): Entry[] {
  const weekday = weekdayMon0(date);
  const skipped = new Set(skips.filter((skip) => skip.date === date).map((skip) => skip.templateId));
  const fromTemplates: Entry[] = [];
  for (const template of templates) {
    if (!template.enabled || !template.weekdays.includes(weekday)) continue;
    const isSkipped = skipped.has(template.id);
    if (isSkipped && cancelled === "hide") continue;
    const subject = subjectOf(subjects, template.subjectId);
    const title = template.kind === "cours" ? subject?.name || template.title : template.title;
    fromTemplates.push({
      id: `${template.id}@${date}`,
      source: "template",
      templateId: template.id,
      kind: template.kind,
      title: title || "Sans titre",
      short: subject?.short || shortOf(title || "Cours"),
      color: subject?.color || (template.kind === "cours" ? "#e4a15a" : "#7f97ab"),
      date,
      startMin: template.startMin,
      endMin: template.endMin,
      place: template.place || subject?.room || "",
      note: template.note || subject?.note || "",
      teacher: subject?.teacher || "",
      alerts: template.alerts,
      eve: template.eve,
      subjectId: template.subjectId,
      cancelled: isSkipped,
    });
  }
  const fromOnce: Entry[] = oneOffs
    .filter((item) => item.date === date)
    .map((item) => ({
      id: item.id,
      source: "once" as const,
      oneOffId: item.id,
      kind: "ponctuel" as const,
      title: item.title || "À venir",
      short: shortOf(item.title || "Une fois"),
      color: item.color || "#d8c4a0",
      date,
      startMin: item.startMin,
      endMin: item.endMin,
      place: item.place,
      note: item.note,
      teacher: "",
      alerts: item.alerts,
      eve: item.eve,
      cancelled: false,
    }));
  return [...fromTemplates, ...fromOnce].sort((a, b) => a.startMin - b.startMin || a.endMin - b.endMin);
}

export function weekSpan(entries: Entry[]): { start: number; end: number } {
  let start = 8 * 60;
  let end = 18 * 60;
  for (const entry of entries) {
    if (entry.cancelled) continue;
    start = Math.min(start, Math.floor(entry.startMin / 60) * 60);
    end = Math.max(end, Math.ceil(entry.endMin / 60) * 60);
  }
  if (end <= start) end = start + 60;
  return { start: Math.max(0, start), end: Math.min(24 * 60, end) };
}

export function assignLanes(entries: Entry[]): { entry: Entry; lane: number; lanes: number }[] {
  const sorted = [...entries].sort((a, b) => a.startMin - b.startMin || b.endMin - a.endMin);
  const laneEnds: number[] = [];
  const placed = sorted.map((entry) => {
    let lane = laneEnds.findIndex((end) => end <= entry.startMin);
    if (lane < 0) {
      lane = laneEnds.length;
      laneEnds.push(entry.endMin);
    } else {
      laneEnds[lane] = entry.endMin;
    }
    return { entry, lane };
  });
  const lanes = Math.max(1, laneEnds.length);
  return placed.map((item) => ({ ...item, lanes }));
}
