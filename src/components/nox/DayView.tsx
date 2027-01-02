import { Plus } from "lucide-react";
import { entriesOn } from "@/lib/nox/plan";
import { useNox } from "@/lib/nox/store";
import { addDays, fmtDur, fmtMin, formatLong, isoDate, nowMinutes } from "@/lib/nox/time";
import { btnEmber, btnGhost } from "./classes";

export function DayView({ now }: { now: Date }) {
  const templates = useNox((s) => s.templates);
  const oneOffs = useNox((s) => s.oneOffs);
  const skips = useNox((s) => s.skips);
  const subjects = useNox((s) => s.subjects);
  const selected = useNox((s) => s.selected);
  const setSelected = useNox((s) => s.setSelected);
  const openEditor = useNox((s) => s.openEditor);
  const skipOccurrence = useNox((s) => s.skipOccurrence);
  const displayName = useNox((s) => s.displayName);

  const today = isoDate(now);
  const date = selected || today;
  const entries = entriesOn(date, templates, oneOffs, skips, subjects, "hide");
  const minute = nowMinutes(now);
  const current = date === today ? entries.find((e) => e.startMin <= minute && minute < e.endMin) : undefined;
  const next = date === today ? entries.find((e) => e.startMin > minute) : entries[0];
  const tomorrow = addDays(today, 1);
  const tomorrowEntries = entriesOn(tomorrow, templates, oneOffs, skips, subjects, "hide").filter((e) => e.eve);

  return (
    <div className="mx-auto max-w-2xl">
      <p className="text-xs tracking-widest text-mist uppercase">
        {date === today ? "Aujourd'hui" : formatLong(date)}
      </p>
      <h1 className="mt-2 font-serif text-4xl italic md:text-5xl">
        {displayName ? `Salut, ${displayName}` : "Ta journée"}
      </h1>

      <div className="mt-4 flex gap-2">
        <button type="button" className={date === today ? "text-ember text-sm" : "text-mist text-sm"} onClick={() => setSelected(today)}>
          Aujourd'hui
        </button>
        <span className="text-mist">·</span>
        <button type="button" className={date === tomorrow ? "text-ember text-sm" : "text-mist text-sm"} onClick={() => setSelected(tomorrow)}>
          Demain
        </button>
      </div>

      {current ? (
        <div className="mt-6 rounded-3xl bg-ink p-5 ring-1 ring-ember/40">
          <p className="text-xs tracking-widest text-ember uppercase">En cours</p>
          <p className="mt-2 font-serif text-3xl italic">{current.title}</p>
          <p className="mt-1 text-sm tabular-nums text-mist">
            {fmtMin(current.startMin)} – {fmtMin(current.endMin)}
            {current.place ? ` · ${current.place}` : ""}
          </p>
          <p className="mt-2 text-sm text-bone">
            Encore {fmtDur(Math.max(0, current.endMin - minute))}
          </p>
        </div>
      ) : next ? (
        <div className="mt-6 rounded-3xl bg-ink p-5 ring-1 ring-bone/10">
          <p className="text-xs tracking-widest text-mist uppercase">Prochain</p>
          <p className="mt-2 font-serif text-3xl italic">{next.title}</p>
          <p className="mt-1 text-sm tabular-nums text-mist">
            {fmtMin(next.startMin)} – {fmtMin(next.endMin)}
            {next.place ? ` · ${next.place}` : ""}
          </p>
          {date === today ? (
            <p className="mt-2 text-sm text-ember">Dans {fmtDur(Math.max(0, next.startMin - minute))}</p>
          ) : null}
        </div>
      ) : (
        <div className="mt-6 rounded-3xl bg-ink p-5 ring-1 ring-bone/10">
          <p className="font-serif text-3xl italic">Rien de prévu</p>
          <p className="mt-2 text-sm text-mist">Ajoute un cours ou une activité pour remplir la journée.</p>
        </div>
      )}

      {date === today && tomorrowEntries.length > 0 ? (
        <div className="mt-4 rounded-2xl bg-ink/80 px-4 py-3 ring-1 ring-bone/10">
          <p className="text-xs tracking-widest text-mist uppercase">Veille · demain</p>
          <p className="mt-1 text-sm text-bone">
            {tomorrowEntries.map((e) => e.title).slice(0, 4).join(" · ")}
            {tomorrowEntries.length > 4 ? "…" : ""}
          </p>
        </div>
      ) : null}

      <div className="mt-8 flex items-center justify-between">
        <h2 className="font-serif text-2xl italic">Programme</h2>
        <button
          type="button"
          className={btnEmber}
          onClick={() =>
            openEditor({ type: "slot", date, startMin: 8 * 60, endMin: 9 * 60, kind: "cours" })
          }
        >
          <Plus className="size-4" strokeWidth={1.5} />
          Ajouter
        </button>
      </div>

      <ul className="mt-4 space-y-2">
        {entries.map((entry) => (
          <li key={entry.id}>
            <button
              type="button"
              className="flex w-full items-start gap-3 rounded-2xl bg-ink px-4 py-3 text-left ring-1 ring-bone/10"
              onClick={() =>
                openEditor({
                  type: "slot",
                  id: entry.templateId || entry.oneOffId,
                  date: entry.date,
                  kind: entry.kind === "ponctuel" ? "ponctuel" : entry.kind,
                })
              }
            >
              <span className="mt-1 size-2.5 shrink-0 rounded-full" style={{ background: entry.color }} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium text-bone">{entry.title}</span>
                <span className="mt-0.5 block text-xs tabular-nums text-mist">
                  {fmtMin(entry.startMin)} – {fmtMin(entry.endMin)}
                  {entry.place ? ` · ${entry.place}` : ""}
                  {entry.teacher ? ` · ${entry.teacher}` : ""}
                </span>
                {entry.alerts.length ? (
                  <span className="mt-1 block text-[11px] text-ember">
                    Alerte {entry.alerts.map((a) => (a === 0 ? "à l'heure" : `${a} min`)).join(", ")}
                    {entry.eve ? " · veille" : ""}
                  </span>
                ) : null}
              </span>
              <span className="text-[10px] tracking-wide text-mist uppercase">
                {entry.kind === "cours" ? "Cours" : entry.kind === "activite" ? "Act." : "Une fois"}
              </span>
            </button>
            {entry.templateId && date === today ? (
              <button
                type="button"
                className={`${btnGhost} mt-1 h-9 w-full text-xs`}
                onClick={() => skipOccurrence(entry.templateId!, date)}
              >
                Annuler seulement aujourd'hui
              </button>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
