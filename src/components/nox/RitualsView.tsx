import { useState } from "react";
import { kindMeta } from "@/lib/nox/kinds";
import { useNox } from "@/lib/nox/store";
import { fmtDur, fmtMin, WEEKDAY_SHORT } from "@/lib/nox/time";
import { btnEmber, btnGhost } from "./classes";

export function RitualsView() {
  const rituals = useNox((s) => s.rituals);
  const openComposer = useNox((s) => s.openComposer);
  const toggleRitual = useNox((s) => s.toggleRitual);
  const depositRituals = useNox((s) => s.depositRituals);
  const copyPreviousWeek = useNox((s) => s.copyPreviousWeek);
  const [note, setNote] = useState<string | null>(null);

  const active = rituals.filter((r) => r.enabled);
  const minutes = active.reduce((acc, r) => acc + r.weekdays.length * (r.endMin - r.startMin), 0);

  return (
    <div data-testid="rituals-view" className="mx-auto max-w-3xl">
      <p className="text-xs tracking-widest text-mist uppercase">Semaine type</p>
      <h1 className="mt-2 font-serif text-4xl italic md:text-5xl">Rituels</h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-mist">
        Ce qui revient. Dépose-les sur la semaine affichée, ou reprends telle quelle la semaine d'avant. Tout reste
        dans cet appareil.
      </p>
      <p className="mt-4 text-sm text-bone">{minutes > 0 ? `${fmtDur(minutes)} de rites par semaine` : "Aucun rite armé"}</p>

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          className={btnEmber}
          onClick={() => {
            const added = depositRituals();
            setNote(
              added
                ? `${added} intervalle${added > 1 ? "s" : ""} posé${added > 1 ? "s" : ""} sur la semaine`
                : rituals.length
                  ? "La semaine a déjà ces rites"
                  : "Crée d'abord un rite",
            );
          }}
        >
          Déposer sur la semaine
        </button>
        <button
          type="button"
          className={btnGhost}
          onClick={() => {
            const added = copyPreviousWeek();
            setNote(
              added
                ? `${added} intervalle${added > 1 ? "s" : ""} repris de la semaine d'avant`
                : "La semaine d'avant n'a rien à reprendre",
            );
          }}
        >
          Reprendre la précédente
        </button>
        <button
          type="button"
          className={btnGhost}
          onClick={() => openComposer({ mode: "ritual", startMin: 8 * 60, endMin: 9 * 60 })}
        >
          Nouveau rite
        </button>
      </div>
      {note ? <p className="mt-4 text-sm text-ember">{note}</p> : null}

      <ul className="mt-8 space-y-3">
        {rituals.length === 0 ? (
          <li className="rounded-3xl bg-ink px-5 py-8 text-center ring-1 ring-bone/10">
            <p className="font-serif text-3xl italic">Aucun rite</p>
            <p className="mt-2 text-sm text-mist">Un rite se pose tout seul sur les jours que tu choisis.</p>
          </li>
        ) : (
          rituals
            .slice()
            .sort((a, b) => a.startMin - b.startMin)
            .map((ritual) => {
              const meta = kindMeta(ritual.kind);
              const Icon = meta.icon;
              return (
                <li key={ritual.id} className={ritual.enabled ? "" : "opacity-50"}>
                  <div className="rounded-3xl bg-ink p-4 ring-1 ring-bone/10">
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        className="min-w-0 flex-1 text-left"
                        onClick={() => openComposer({ mode: "ritual", id: ritual.id })}
                      >
                        <p className="font-serif text-2xl">{ritual.title}</p>
                        <p className="mt-1 text-sm text-mist tabular-nums">
                          {fmtMin(ritual.startMin)} – {fmtMin(ritual.endMin)} · {fmtDur(ritual.endMin - ritual.startMin)}
                        </p>
                        <p className="mt-2 flex items-center gap-2 text-sm text-mist">
                          <Icon className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
                          {meta.label}
                          {ritual.place ? ` · ${ritual.place}` : ""}
                        </p>
                      </button>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={ritual.enabled}
                        aria-label={ritual.enabled ? `Suspendre ${ritual.title}` : `Activer ${ritual.title}`}
                        onClick={() => toggleRitual(ritual.id)}
                        className={`relative h-8 w-14 shrink-0 rounded-full ${ritual.enabled ? "bg-ember" : "bg-bone/15"}`}
                      >
                        <span
                          className={`absolute top-1 left-1 size-6 rounded-full transition-transform duration-200 ${
                            ritual.enabled ? "translate-x-6 bg-void" : "bg-bone"
                          }`}
                        />
                      </button>
                    </div>
                    <div className="mt-4 flex gap-1">
                      {WEEKDAY_SHORT.map((label, index) => {
                        const on = ritual.weekdays.includes(index);
                        return (
                          <span
                            key={label}
                            className={`inline-flex h-8 flex-1 items-center justify-center rounded-full text-xs ${
                              on ? "bg-ember/15 text-ember" : "text-mist/40"
                            }`}
                          >
                            {label.slice(0, 1)}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </li>
              );
            })
        )}
      </ul>
    </div>
  );
}
