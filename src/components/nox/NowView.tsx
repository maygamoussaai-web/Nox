import { classifyDay, freeMinutes, nightPhrase, upcomingAlert } from "@/lib/nox/agenda";
import { kindMeta } from "@/lib/nox/kinds";
import { upcomingAlarms } from "@/lib/nox/rings";
import { useNox } from "@/lib/nox/store";
import type { Alarm } from "@/lib/nox/types";
import { addDays, alertLabel, fmtClock, fmtDur, fmtMin, formatLong, greeting, isoDate, nowMinutes } from "@/lib/nox/time";
import { Itinerary } from "./Itinerary";
import { btnEmber, btnGhost } from "./classes";

export function NowView({ now }: { now: Date }) {
  const blocks = useNox((s) => s.blocks);
  const alarms = useNox((s) => s.alarms);
  const name = useNox((s) => s.displayName);
  const openComposer = useNox((s) => s.openComposer);
  const setVeille = useNox((s) => s.setVeille);
  const toggleDone = useNox((s) => s.toggleDone);
  const setView = useNox((s) => s.setView);
  const jumpTo = useNox((s) => s.jumpTo);

  const today = isoDate(now);
  const minute = nowMinutes(now);
  const { current, next, day } = classifyDay(blocks, today, minute, true);
  const tomorrow = addDays(today, 1);
  const dawn = blocks
    .filter((b) => b.date === tomorrow && !b.done)
    .sort((a, b) => a.startMin - b.startMin)[0];
  const clock = fmtClock(now);
  const alert = upcomingAlert(blocks, now, today);
  const free = freeMinutes(
    day.filter((b) => !b.done),
    minute,
    24 * 60,
  );
  const wakeStart = 7 * 60;
  const wakeEnd = 23 * 60;
  const dayProgress =
    minute <= wakeStart ? 0 : minute >= wakeEnd ? 1 : (minute - wakeStart) / (wakeEnd - wakeStart);
  const quarter = Math.ceil(minute / 15) * 15;
  const startPreset = quarter < 24 * 60 ? quarter : null;
  const room = startPreset == null ? 0 : 24 * 60 - startPreset;
  const remaining = day.filter((b) => !b.done && b.endMin > minute);

  return (
    <div data-testid="now-view" className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <section>
        <p className="text-xs tracking-widest text-mist uppercase">{formatLong(today)}</p>
        <h1 className="mt-2 font-serif text-4xl italic md:text-5xl">{greeting(now.getHours(), name)}</h1>
        <p className="mt-6 flex items-end gap-3">
          <span className="relative">
            <span
              className="orbit"
              style={{ animationDelay: `-${now.getSeconds() + now.getMilliseconds() / 1000}s` }}
              aria-hidden="true"
            />
            <span className="font-serif text-7xl leading-none tabular-nums md:text-8xl">
              {clock.hh}:{clock.mm}
            </span>
          </span>
          <span className="mb-2 font-serif text-3xl text-mist tabular-nums">{clock.ss}</span>
        </p>
        <p className="mt-3 text-mist">{nightPhrase(now.getHours(), current, next)}</p>
        <div className="mt-5 h-px bg-bone/10" aria-hidden="true">
          <div className="h-px bg-ember" style={{ width: `${Math.round(dayProgress * 100)}%` }} />
        </div>
        <p className="mt-2 text-sm text-mist">
          {free > 0 ? `${fmtDur(free)} encore libres avant minuit` : "Plus une minute libre avant minuit"}
        </p>

        <div className="mt-8">
          {current ? (
            <article className="rounded-3xl bg-ink p-5 ring-1 ring-ember/40">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs tracking-widest text-ember uppercase">En cours</p>
                <p className="text-sm text-mist tabular-nums">
                  {fmtMin(current.startMin)} – {fmtMin(current.endMin)}
                </p>
              </div>
              <h2 className="mt-3 font-serif text-4xl italic">{current.title}</h2>
              <p className="mt-2 text-sm text-mist">
                {kindMeta(current.kind).label}
                {current.place ? ` · ${current.place}` : ""}
              </p>
              {current.note ? <p className="mt-3 text-sm leading-relaxed text-bone/90">{current.note}</p> : null}
              <p className="mt-6 font-serif text-3xl tabular-nums">
                reste {fmtDur(current.endMin - minute)}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <button type="button" className={btnEmber} onClick={() => setVeille(current.id)}>
                  Entrer en veille
                </button>
                <button type="button" className={btnGhost} onClick={() => toggleDone(current.id)}>
                  Clore
                </button>
                <button
                  type="button"
                  className={btnGhost}
                  onClick={() => openComposer({ mode: "block", id: current.id })}
                >
                  Modifier
                </button>
              </div>
            </article>
          ) : (
            <article className="rounded-3xl border border-dashed border-bone/20 px-5 py-6">
              <p className="text-xs tracking-widest text-mist uppercase">Libre</p>
              <h2 className="mt-2 font-serif text-4xl italic">
                {next ? fmtDur(next.startMin - minute) : "La nuit est ouverte"}
              </h2>
              <p className="mt-2 text-sm text-mist">
                {next ? `avant ${next.title}, à ${fmtMin(next.startMin)}` : "Rien ne retient plus la journée."}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {[25, 50, 90].map((dur) => {
                  if (startPreset == null || room < dur) return null;
                  const end = startPreset + dur;
                  return (
                    <button
                      key={dur}
                      type="button"
                      className={btnGhost}
                      onClick={() => openComposer({ mode: "block", date: today, startMin: startPreset, endMin: end })}
                    >
                      {dur} min
                    </button>
                  );
                })}
                <button
                  type="button"
                  data-testid="open-composer"
                  className={btnEmber}
                  onClick={() => {
                    if (startPreset == null || room < 15) {
                      openComposer({
                        mode: "block",
                        date: addDays(today, 1),
                        startMin: 8 * 60,
                        endMin: 8 * 60 + 50,
                      });
                      return;
                    }
                    openComposer({ mode: "block", date: today, startMin: startPreset });
                  }}
                >
                  Intervalle
                </button>
              </div>
            </article>
          )}
        </div>

        {alert ? (
          <p className="mt-5 text-sm text-ember">
            Prochaine alerte {alert.inSec < 60 ? "dans moins d'une minute" : `dans ${fmtDur(alert.inSec / 60)}`} ·{" "}
            {alert.block.title} · {alertLabel(alert.lead)}
          </p>
        ) : (
          <NextRing now={now} alarms={alarms} onOpen={() => setView("alarms")} />
        )}

        <div className="mt-10 flex items-end justify-between gap-3">
          <h2 className="font-serif text-2xl italic">La suite</h2>
          <button
            type="button"
            className="text-sm text-mist"
            onClick={() => {
              jumpTo(today);
              setView("week");
            }}
          >
            Toute la journée
          </button>
        </div>
        <div className="mt-4">
          {remaining.length === 0 ? (
            <p className="text-sm text-mist">Rien d'autre aujourd'hui.</p>
          ) : (
            <Itinerary
              date={today}
              blocks={remaining}
              now={now}
              onOpen={(id) => openComposer({ mode: "block", id })}
              onGap={(start, end) => openComposer({ mode: "block", date: today, startMin: start, endMin: end })}
            />
          )}
        </div>
      </section>

      <aside className="hidden lg:block">
        <div className="rounded-3xl bg-ink p-5 ring-1 ring-bone/10">
          <p className="text-xs tracking-widest text-mist uppercase">Demain à l'aube</p>
          {dawn ? (
            <>
              <p className="mt-3 font-serif text-3xl italic">{dawn.title}</p>
              <p className="mt-2 text-sm text-mist">
                {fmtMin(dawn.startMin)} · {kindMeta(dawn.kind).label}
              </p>
            </>
          ) : (
            <p className="mt-3 text-sm text-mist">Demain n'a pas encore de premier geste.</p>
          )}
          <WeekLoad now={now} />
        </div>
      </aside>

      <section className="lg:hidden">
        <div className="rounded-3xl bg-ink p-5 ring-1 ring-bone/10">
          <p className="text-xs tracking-widest text-mist uppercase">Demain à l'aube</p>
          {dawn ? (
            <>
              <p className="mt-2 font-serif text-2xl italic">{dawn.title}</p>
              <p className="mt-1 text-sm text-mist">{fmtMin(dawn.startMin)}</p>
            </>
          ) : (
            <p className="mt-2 text-sm text-mist">Demain est encore vide.</p>
          )}
        </div>
      </section>
    </div>
  );
}

function WeekLoad({ now }: { now: Date }) {
  const blocks = useNox((s) => s.blocks);
  const jumpTo = useNox((s) => s.jumpTo);
  const setView = useNox((s) => s.setView);
  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    const day = d.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + diff + i);
    return isoDate(d);
  });
  const labels = ["L", "M", "M", "J", "V", "S", "D"];
  return (
    <div className="mt-8">
      <p className="text-xs tracking-widest text-mist uppercase">Charge de la semaine</p>
      <ul className="mt-4 space-y-3">
        {dates.map((date, i) => {
          const mins = blocks.filter((b) => b.date === date).reduce((a, b) => a + (b.endMin - b.startMin), 0);
          const pct = Math.min(100, Math.round((mins / 600) * 100));
          const today = date === isoDate(now);
          return (
            <li key={date}>
              <button
                type="button"
                className="flex w-full items-center gap-3 text-left"
                onClick={() => {
                  jumpTo(date);
                  setView("week");
                }}
              >
                <span className={`w-4 text-xs ${today ? "text-ember" : "text-mist"}`}>{labels[i]}</span>
                <span className="h-1 flex-1 rounded-full bg-bone/10">
                  <span className="block h-1 rounded-full bg-ember" style={{ width: `${pct}%` }} />
                </span>
                <span className="w-12 text-right text-xs text-mist tabular-nums">{mins ? fmtDur(mins) : "—"}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function NextRing({ now, alarms, onOpen }: { now: Date; alarms: Alarm[]; onOpen: () => void }) {
  const next = upcomingAlarms(alarms, now, 1)[0];
  if (!next) return <p className="mt-5 text-sm text-mist">Aucune sonnerie armée.</p>;
  const mins = Math.max(0, Math.round((next.at - now.getTime()) / 60000));
  return (
    <button type="button" className="mt-5 text-left text-sm text-ember" onClick={onOpen}>
      Prochaine sonnerie {mins < 1 ? "maintenant" : `dans ${fmtDur(mins)}`} · {next.alarm.label || "Sans nom"} ·{" "}
      {fmtMin(next.alarm.minute)}
    </button>
  );
}
