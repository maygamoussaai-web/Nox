import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { dayRange, filterKind, sumMinutes } from "@/lib/nox/agenda";
import { KINDS, kindMeta } from "@/lib/nox/kinds";
import { useNox } from "@/lib/nox/store";
import type { Block, Kind } from "@/lib/nox/types";
import { fmtDur, fmtMin, formatDayNum, formatWeekRange, HOUR_PX, isoDate, nowMinutes, WEEKDAY_SHORT, weekdayMon0, weekDates } from "@/lib/nox/time";
import { Itinerary } from "./Itinerary";
import { btnEmber, chipOff, chipOn, iconBtn } from "./classes";

export function WeekView({ now }: { now: Date }) {
  const blocks = useNox((s) => s.blocks);
  const anchor = useNox((s) => s.anchor);
  const selected = useNox((s) => s.selected);
  const setSelected = useNox((s) => s.setSelected);
  const shiftWeek = useNox((s) => s.shiftWeek);
  const jumpTo = useNox((s) => s.jumpTo);
  const openComposer = useNox((s) => s.openComposer);
  const [filter, setFilter] = useState<Kind | "all">("all");

  const today = isoDate(now);
  const dates = weekDates(anchor || today);
  const selectedSafe = dates.includes(selected) ? selected : dates[0];
  const inWeek = filterKind(
    blocks.filter((b) => dates.includes(b.date)),
    filter,
  );
  const minute = nowMinutes(now);
  const range = dayRange(inWeek, dates.includes(today) ? minute : undefined);
  const hours = Math.round((range.end - range.start) / 60);
  const total = sumMinutes(inWeek);

  return (
    <div data-testid="week-view">
      <div className="sticky top-0 z-20 -mx-5 bg-void px-5 pt-1 pb-4 md:-mx-8 md:px-8">
        <div className="flex items-center justify-between gap-3">
          <button type="button" className={iconBtn} aria-label="Semaine précédente" onClick={() => shiftWeek(-1)}>
            <ChevronLeft className="size-5" strokeWidth={1.5} />
          </button>
          <div className="min-w-0 text-center">
            <p className="truncate font-serif text-2xl italic md:text-3xl">{formatWeekRange(dates)}</p>
            <p className="mt-1 text-sm text-mist">
              {fmtDur(total)} posées · {inWeek.length} intervalle{inWeek.length > 1 ? "s" : ""}
            </p>
            {!dates.includes(today) ? (
              <button type="button" className="mt-1 text-sm text-ember" onClick={() => jumpTo(today)}>
                Revenir à aujourd'hui
              </button>
            ) : null}
          </div>
          <button type="button" className={iconBtn} aria-label="Semaine suivante" onClick={() => shiftWeek(1)}>
            <ChevronRight className="size-5" strokeWidth={1.5} />
          </button>
        </div>
        <div className="mt-4 hidden justify-end md:flex">
          <button
            type="button"
            className="text-sm text-ember"
            onClick={() => openComposer({ mode: "block", date: selectedSafe, startMin: 9 * 60, endMin: 9 * 60 + 50 })}
          >
            Nouvel intervalle
          </button>
        </div>
        <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
          <button type="button" className={`shrink-0 ${filter === "all" ? chipOn : chipOff}`} onClick={() => setFilter("all")}>
            Tout
          </button>
          {KINDS.map((k) => (
            <button
              key={k.id}
              type="button"
              className={`shrink-0 ${filter === k.id ? chipOn : chipOff}`}
              onClick={() => setFilter(k.id)}
            >
              {k.label}
            </button>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-7 gap-1 md:hidden">
          {dates.map((date) => {
            const active = date === selectedSafe;
            const mins = inWeek.filter((b) => b.date === date).reduce((a, b) => a + (b.endMin - b.startMin), 0);
            return (
              <button
                key={date}
                type="button"
                onClick={() => setSelected(date)}
                className={`flex min-h-16 flex-col items-center justify-center rounded-2xl px-1 py-2 ${
                  active ? "bg-ink ring-1 ring-ember/60" : "ring-1 ring-bone/10"
                }`}
              >
                <span className="text-xs text-mist">{WEEKDAY_SHORT[weekdayMon0(date)]}</span>
                <span className={`font-serif text-lg tabular-nums ${date === today ? "text-ember" : ""}`}>
                  {formatDayNum(date)}
                </span>
                <span className="mt-1 h-1 w-6 rounded-full bg-bone/10">
                  <span
                    className="block h-1 rounded-full bg-ember"
                    style={{ width: `${Math.min(100, (mins / 480) * 100)}%` }}
                  />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="md:hidden">
        <div className="mb-4 flex items-end justify-between gap-3">
          <h2 className="font-serif text-3xl italic">{WEEKDAY_SHORT[weekdayMon0(selectedSafe)]}</h2>
          <button
            type="button"
            className={btnEmber}
            onClick={() => openComposer({ mode: "block", date: selectedSafe, startMin: 9 * 60, endMin: 9 * 60 + 50 })}
          >
            Ajouter
          </button>
        </div>
        <Itinerary
          date={selectedSafe}
          blocks={inWeek.filter((b) => b.date === selectedSafe)}
          now={now}
          onOpen={(id) => openComposer({ mode: "block", id })}
          onGap={(start, end) => openComposer({ mode: "block", date: selectedSafe, startMin: start, endMin: end })}
        />
      </div>

      <div className="hidden md:block">
        <div
          className="grid"
          style={{ gridTemplateColumns: "3.25rem repeat(7, minmax(0, 1fr))" }}
        >
          <div />
          {dates.map((date) => (
            <button
              key={date}
              type="button"
              onClick={() => setSelected(date)}
              className="px-1 pb-3 text-left"
            >
              <span className="block text-xs tracking-widest text-mist uppercase">
                {WEEKDAY_SHORT[weekdayMon0(date)]}
              </span>
              <span className={`font-serif text-2xl tabular-nums ${date === today ? "text-ember" : ""}`}>
                {formatDayNum(date)}
              </span>
            </button>
          ))}
          <div className="relative" style={{ height: hours * HOUR_PX }}>
            {Array.from({ length: hours + 1 }, (_, i) => range.start / 60 + i)
              .filter((hour) => hour <= 24)
              .map((hour) => (
                <span
                  key={hour}
                  className="absolute right-2 -translate-y-1/2 text-xs text-mist tabular-nums"
                  style={{ top: ((hour * 60 - range.start) / 60) * HOUR_PX }}
                >
                  {fmtMin(hour * 60).slice(0, 2)}
                </span>
              ))}
          </div>
          {dates.map((date) => (
            <DayDial
              key={date}
              date={date}
              blocks={inWeek.filter((b) => b.date === date)}
              range={range}
              height={hours * HOUR_PX}
              showNow={date === today}
              nowMin={minute}
              selected={date === selectedSafe}
              onOpen={(id) => openComposer({ mode: "block", id })}
              onCreate={(startMin) => openComposer({ mode: "block", date, startMin })}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function DayDial({
  date,
  blocks,
  range,
  height,
  showNow,
  nowMin,
  selected,
  onOpen,
  onCreate,
}: {
  date: string;
  blocks: Block[];
  range: { start: number; end: number };
  height: number;
  showNow: boolean;
  nowMin: number;
  selected: boolean;
  onOpen: (id: string) => void;
  onCreate: (startMin: number) => void;
}) {
  const span = range.end - range.start;
  return (
    <div
      className={`dial-grid relative ${selected ? "bg-bone/5" : ""}`}
      style={{ height, backgroundSize: `100% ${HOUR_PX}px` }}
      onClick={(event) => {
        if ((event.target as HTMLElement).closest("[data-block]")) return;
        const rect = event.currentTarget.getBoundingClientRect();
        const ratio = (event.clientY - rect.top) / rect.height;
        const raw = range.start + ratio * span;
        const snapped = Math.max(range.start, Math.min(range.end - 15, Math.round(raw / 15) * 15));
        onCreate(snapped);
      }}
      data-date={date}
    >
      {showNow && nowMin >= range.start && nowMin <= range.end ? (
        <div className="now-thread" style={{ top: `${((nowMin - range.start) / span) * 100}%` }}>
          <span className="now-dot glow" />
        </div>
      ) : null}
      {blocks.map((block) => {
        const b0 = Math.max(block.startMin, range.start);
        const b1 = Math.min(block.endMin, range.end);
        if (b1 <= b0) return null;
        const top = ((b0 - range.start) / span) * 100;
        const h = ((b1 - b0) / span) * 100;
        const meta = kindMeta(block.kind);
        return (
          <button
            key={block.id}
            type="button"
            data-block
            onClick={() => onOpen(block.id)}
            className={`absolute inset-x-1 overflow-hidden rounded-xl border-l-2 bg-ink px-2 py-1 text-left ring-1 ring-bone/10 ${meta.rail} ${
              block.done ? "opacity-40" : ""
            }`}
            style={{ top: `${top}%`, height: `max(${h}%, 1.6rem)` }}
          >
            <span className="block truncate text-xs text-mist tabular-nums">{fmtMin(block.startMin)}</span>
            <span className={`block truncate text-sm ${block.done ? "line-through" : ""}`}>{block.title}</span>
          </button>
        );
      })}
    </div>
  );
}
