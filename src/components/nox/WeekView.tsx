import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { assignLanes, entriesOn, weekSpan } from "@/lib/nox/plan";
import { useNox } from "@/lib/nox/store";
import { fmtMin, formatDayNum, formatWeekRange, HOUR_PX, isoDate, nowMinutes, WEEKDAY_SHORT, weekdayMon0, weekDates } from "@/lib/nox/time";
import { btnEmber, iconBtn } from "./classes";
import type { Entry } from "@/lib/nox/types";

export function WeekView({ now }: { now: Date }) {
  const templates = useNox((s) => s.templates);
  const oneOffs = useNox((s) => s.oneOffs);
  const skips = useNox((s) => s.skips);
  const subjects = useNox((s) => s.subjects);
  const anchor = useNox((s) => s.anchor);
  const selected = useNox((s) => s.selected);
  const setSelected = useNox((s) => s.setSelected);
  const shiftWeek = useNox((s) => s.shiftWeek);
  const jumpTo = useNox((s) => s.jumpTo);
  const openEditor = useNox((s) => s.openEditor);
  const setView = useNox((s) => s.setView);
  const today = isoDate(now);
  const dates = weekDates(anchor || today);
  const selectedSafe = dates.includes(selected) ? selected : dates[0];
  const all = dates.flatMap((date) => entriesOn(date, templates, oneOffs, skips, subjects, "hide"));
  const span = weekSpan(all);
  const hours = Math.max(1, Math.round((span.end - span.start) / 60));
  const minute = nowMinutes(now);
  return (
    <div data-testid="week-view" className="mx-auto max-w-6xl">
      <div className="sticky top-0 z-20 -mx-5 bg-void/95 px-5 pb-4 pt-1 backdrop-blur-md md:-mx-8 md:px-8">
        <div className="flex items-center justify-between gap-3">
          <button type="button" className={iconBtn} aria-label="Semaine precedente" onClick={() => shiftWeek(-1)}>
            <ChevronLeft className="size-5" strokeWidth={1.5} />
          </button>
          <div className="min-w-0 text-center">
            <p className="truncate font-serif text-2xl italic md:text-4xl">{formatWeekRange(dates)}</p>
            <p className="mt-1 text-sm text-mist">{all.length} creneau{all.length > 1 ? "x" : ""}</p>
            {!dates.includes(today) ? (
              <button type="button" className="mt-1 text-sm text-ember" onClick={() => jumpTo(today)}>Cette semaine</button>
            ) : null}
          </div>
          <button type="button" className={iconBtn} aria-label="Semaine suivante" onClick={() => shiftWeek(1)}>
            <ChevronRight className="size-5" strokeWidth={1.5} />
          </button>
        </div>
        <div className="mt-4 grid grid-cols-7 gap-1">
          {dates.map((date) => {
            const active = date === selectedSafe;
            const count = all.filter((e) => e.date === date).length;
            return (
              <button key={date} type="button" onClick={() => { setSelected(date); setView("day"); }} className={`flex min-h-16 flex-col items-center justify-center rounded-2xl px-1 py-2 ${active ? "bg-ink ring-1 ring-ember/70" : "ring-1 ring-bone/10"}`}>
                <span className="text-[11px] tracking-wide text-mist uppercase">{WEEKDAY_SHORT[weekdayMon0(date)]}</span>
                <span className={`font-serif text-lg tabular-nums ${date === today ? "text-ember" : ""}`}>{formatDayNum(date)}</span>
                <span className="mt-1 text-[10px] text-mist">{count || "-"}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="mt-2 hidden overflow-x-auto pb-8 md:block">
        <div className="min-w-[720px]">
          <div className="relative mt-2 grid grid-cols-[3.5rem_repeat(7,minmax(0,1fr))] gap-2">
            <div className="relative" style={{ height: hours * HOUR_PX }}>
              {Array.from({ length: hours + 1 }, (_, i) => (
                <div key={i} className="absolute right-1 text-[10px] tabular-nums text-mist" style={{ top: i * HOUR_PX - 6 }}>{fmtMin(span.start + i * 60)}</div>
              ))}
            </div>
            {dates.map((date) => {
              const lanes = assignLanes(all.filter((e) => e.date === date));
              const isToday = date === today;
              return (
                <div key={date} className="relative rounded-2xl bg-ink/60 ring-1 ring-bone/10" style={{ height: hours * HOUR_PX }}>
                  {isToday && minute >= span.start && minute <= span.end ? <div className="now-thread" style={{ top: ((minute - span.start) / 60) * HOUR_PX }} /> : null}
                  {lanes.map(({ entry, lane, lanes: laneCount }) => {
                    const top = ((entry.startMin - span.start) / 60) * HOUR_PX;
                    const height = Math.max(28, ((entry.endMin - entry.startMin) / 60) * HOUR_PX - 4);
                    return (
                      <button key={entry.id} type="button" onClick={() => openEditor({ type: "slot", id: entry.templateId || entry.oneOffId, date: entry.date, kind: entry.kind === "ponctuel" ? "ponctuel" : entry.kind })} className="absolute overflow-hidden rounded-xl px-1.5 py-1 text-left" style={{ top, height, width: `calc(${100 / laneCount}% - 4px)`, left: `calc(${(lane * 100) / laneCount}% + 2px)`, background: `color-mix(in srgb, ${entry.color} 28%, #12110f)`, boxShadow: `inset 3px 0 0 ${entry.color}` }}>
                        <p className="truncate text-[11px] font-medium text-bone">{entry.short}</p>
                        <p className="truncate text-[10px] tabular-nums text-mist">{fmtMin(entry.startMin)}</p>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <MobileDay date={selectedSafe} entries={all.filter((e) => e.date === selectedSafe)} span={span} nowMin={selectedSafe === today ? minute : null} onAdd={() => openEditor({ type: "slot", date: selectedSafe, startMin: 8 * 60, endMin: 9 * 60, kind: "cours" })} onOpen={(entry) => openEditor({ type: "slot", id: entry.templateId || entry.oneOffId, date: entry.date, kind: entry.kind === "ponctuel" ? "ponctuel" : entry.kind })} />
    </div>
  );
}

function MobileDay({ date, entries, span, nowMin, onAdd, onOpen }: { date: string; entries: Entry[]; span: { start: number; end: number }; nowMin: number | null; onAdd: () => void; onOpen: (entry: Entry) => void }) {
  const hours = Math.max(1, Math.round((span.end - span.start) / 60));
  return (
    <div className="md:hidden">
      <div className="mb-4 flex items-end justify-between">
        <h2 className="font-serif text-3xl italic">{WEEKDAY_SHORT[weekdayMon0(date)]}</h2>
        <button type="button" className={btnEmber} onClick={onAdd}>Ajouter</button>
      </div>
      {entries.length === 0 ? (
        <div className="rounded-3xl bg-ink px-5 py-12 text-center ring-1 ring-bone/10"><p className="font-serif text-3xl italic">Journee libre</p></div>
      ) : (
        <div className="relative rounded-3xl bg-ink ring-1 ring-bone/10" style={{ height: hours * HOUR_PX + 16 }}>
          {nowMin != null && nowMin >= span.start && nowMin <= span.end ? <div className="now-thread left-12 right-3" style={{ top: 8 + ((nowMin - span.start) / 60) * HOUR_PX }} /> : null}
          {assignLanes(entries).map(({ entry, lane, lanes }) => (
            <button key={entry.id} type="button" onClick={() => onOpen(entry)} className="absolute overflow-hidden rounded-2xl px-3 py-2 text-left" style={{ top: 8 + ((entry.startMin - span.start) / 60) * HOUR_PX, height: Math.max(36, ((entry.endMin - entry.startMin) / 60) * HOUR_PX - 6), left: `calc(3rem + ${(lane * 100) / lanes}% + 4px)`, width: `calc(${100 / lanes}% - 8px)`, background: `color-mix(in srgb, ${entry.color} 32%, #12110f)`, boxShadow: `inset 3px 0 0 ${entry.color}` }}>
              <p className="truncate text-sm font-medium text-bone">{entry.title}</p>
              <p className="text-xs tabular-nums text-mist">{fmtMin(entry.startMin)} - {fmtMin(entry.endMin)}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
