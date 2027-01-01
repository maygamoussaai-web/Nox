import { Bell, Check, MapPin } from "lucide-react";
import { hasOverlap, itineraryRows } from "@/lib/nox/agenda";
import { kindMeta } from "@/lib/nox/kinds";
import { useNox } from "@/lib/nox/store";
import type { Block } from "@/lib/nox/types";
import { fmtDur, fmtMin, isoDate, nowMinutes } from "@/lib/nox/time";

export function Itinerary({
  date,
  blocks,
  now,
  onOpen,
  onGap,
}: {
  date: string;
  blocks: Block[];
  now: Date;
  onOpen: (id: string) => void;
  onGap: (start: number, end: number) => void;
}) {
  const toggleDone = useNox((s) => s.toggleDone);
  const all = useNox((s) => s.blocks);
  const today = isoDate(now);
  const isToday = date === today;
  const minute = nowMinutes(now);
  const rows = itineraryRows(blocks);
  let nowPlaced = !isToday;

  if (rows.length === 0) {
    return (
      <div className="rounded-3xl bg-ink px-5 py-8 text-center ring-1 ring-bone/10">
        <p className="font-serif text-3xl italic">Journée noire</p>
        <p className="mt-2 text-sm text-mist">Aucun intervalle. La journée est encore entièrement libre.</p>
        <button type="button" onClick={() => onGap(8 * 60, 9 * 60)} className="mt-5 text-sm text-ember">
          Poser le premier
        </button>
      </div>
    );
  }

  return (
    <ol className="relative ml-1 space-y-3 border-l border-bone/15 pl-5">
      {rows.map((row, index) => {
        const showNowBefore =
          !nowPlaced &&
          ((row.type === "block" && minute < row.block.startMin) || (row.type === "gap" && minute < row.start));
        if (showNowBefore) nowPlaced = true;
        return (
          <li key={row.type === "block" ? row.block.id : `gap-${row.start}-${index}`} className="contents">
            {showNowBefore ? <NowMark now={now} /> : null}
            {row.type === "gap" ? (
              <button
                type="button"
                onClick={() => onGap(row.start, row.end)}
                className="flex min-h-11 w-full items-center gap-3 py-1 text-left text-sm text-mist"
              >
                <span className="h-px flex-1 bg-bone/10" />
                <span>
                  {fmtDur(row.end - row.start)} libre · {fmtMin(row.start)}
                </span>
                <span className="h-px flex-1 bg-bone/10" />
              </button>
            ) : (
              <BlockPlate
                block={row.block}
                current={isToday && !row.block.done && minute >= row.block.startMin && minute < row.block.endMin}
                progress={
                  isToday && minute >= row.block.startMin && minute < row.block.endMin
                    ? (minute - row.block.startMin) / (row.block.endMin - row.block.startMin)
                    : 0
                }
                overlap={hasOverlap(row.block, all)}
                onOpen={() => onOpen(row.block.id)}
                onToggle={() => toggleDone(row.block.id)}
              />
            )}
          </li>
        );
      })}
      {!nowPlaced && isToday ? <NowMark now={now} /> : null}
    </ol>
  );
}

function NowMark({ now }: { now: Date }) {
  return (
    <div className="relative py-1">
      <span className="glow absolute -left-5 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ember" />
      <p className="text-xs tracking-widest text-ember uppercase">
        Maintenant · {fmtMin(now.getHours() * 60 + now.getMinutes())}
      </p>
    </div>
  );
}

function BlockPlate({
  block,
  current,
  progress,
  overlap,
  onOpen,
  onToggle,
}: {
  block: Block;
  current: boolean;
  progress: number;
  overlap: boolean;
  onOpen: () => void;
  onToggle: () => void;
}) {
  const meta = kindMeta(block.kind);
  const Icon = meta.icon;
  return (
    <div className="relative">
      <span
        className={`absolute -left-5 top-6 size-1.5 -translate-x-1/2 rounded-full ${current ? "bg-ember" : "bg-bone/40"}`}
      />
      <button
        type="button"
        onClick={onOpen}
        className={`w-full rounded-3xl bg-ink px-4 py-4 pr-14 text-left ring-1 ${
          current ? "ring-ember/50" : "ring-bone/10"
        } ${block.done ? "opacity-50" : ""}`}
      >
        <div className="flex items-baseline justify-between gap-3">
          <p className="font-serif text-2xl tabular-nums">{fmtMin(block.startMin)}</p>
          <p className="text-sm text-mist tabular-nums">
            {fmtMin(block.endMin)} · {fmtDur(block.endMin - block.startMin)}
          </p>
        </div>
        <p className={`mt-1 text-lg leading-snug ${block.done ? "line-through decoration-bone/30" : ""}`}>
          {block.title}
        </p>
        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-mist">
          <span className="inline-flex items-center gap-1">
            <Icon className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
            {meta.label}
          </span>
          {block.place ? (
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
              {block.place}
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1">
            <Bell className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
            {block.alerts.length === 0 ? "sans alerte" : `${block.alerts.length} alerte${block.alerts.length > 1 ? "s" : ""}`}
          </span>
        </p>
        {overlap ? <p className="mt-2 text-xs text-ember">Croise un autre intervalle</p> : null}
        {current ? (
          <div className="mt-4 h-px bg-bone/10">
            <div className="h-px bg-ember" style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
        ) : null}
      </button>
      <button
        type="button"
        aria-label={block.done ? "Marquer à faire" : "Marquer accompli"}
        onClick={onToggle}
        className={`absolute top-3 right-3 inline-flex size-11 items-center justify-center rounded-full ring-1 ring-inset ${
          block.done ? "bg-ember text-void ring-ember" : "text-mist ring-bone/15"
        }`}
      >
        <Check className="size-4" strokeWidth={1.75} />
      </button>
    </div>
  );
}
