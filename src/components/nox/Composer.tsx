import { useState } from "react";
import { hasOverlap } from "@/lib/nox/agenda";
import { KINDS } from "@/lib/nox/kinds";
import { useNox } from "@/lib/nox/store";
import { ALERT_CHOICES, type Kind } from "@/lib/nox/types";
import { alertLabel, fmtDur, fmtMin, formatLong, isoDate, parseTimeValue, WEEKDAY_SHORT } from "@/lib/nox/time";
import { btnEmber, btnGhost, chipOff, chipOn } from "./classes";
import { Sheet } from "./Sheet";

export function Composer() {
  const composer = useNox((s) => s.composer);
  const closeComposer = useNox((s) => s.closeComposer);
  if (!composer) return null;
  return (
    <ComposerForm
      key={composer.id ?? `new-${composer.mode}-${composer.date ?? ""}-${composer.startMin ?? ""}`}
      onClose={closeComposer}
    />
  );
}

function ComposerForm({ onClose }: { onClose: () => void }) {
  const composer = useNox((s) => s.composer);
  const blocks = useNox((s) => s.blocks);
  const rituals = useNox((s) => s.rituals);
  const selected = useNox((s) => s.selected);
  const saveBlock = useNox((s) => s.saveBlock);
  const deleteBlock = useNox((s) => s.deleteBlock);
  const saveRitual = useNox((s) => s.saveRitual);
  const deleteRitual = useNox((s) => s.deleteRitual);
  const openComposer = useNox((s) => s.openComposer);

  const isRitual = composer?.mode === "ritual";
  const existingBlock = !isRitual && composer?.id ? blocks.find((b) => b.id === composer.id) : undefined;
  const existingRitual = isRitual && composer?.id ? rituals.find((r) => r.id === composer.id) : undefined;

  const [title, setTitle] = useState(existingBlock?.title ?? existingRitual?.title ?? "");
  const [note, setNote] = useState(existingBlock?.note ?? existingRitual?.note ?? "");
  const [place, setPlace] = useState(existingBlock?.place ?? existingRitual?.place ?? "");
  const [kind, setKind] = useState<Kind>(existingBlock?.kind ?? existingRitual?.kind ?? "focus");
  const [date, setDate] = useState(existingBlock?.date ?? composer?.date ?? selected ?? isoDate(new Date()));
  const [startMin, setStartMin] = useState(existingBlock?.startMin ?? existingRitual?.startMin ?? composer?.startMin ?? 9 * 60);
  const [endMin, setEndMin] = useState(
    existingBlock?.endMin ?? existingRitual?.endMin ?? composer?.endMin ?? (composer?.startMin != null ? Math.min(24 * 60, composer.startMin + 50) : 9 * 60 + 50),
  );
  const [alerts, setAlerts] = useState<number[]>(existingBlock?.alerts ?? existingRitual?.alerts ?? [10]);
  const [weekdays, setWeekdays] = useState<number[]>(existingRitual?.weekdays ?? [0, 1, 2, 3, 4]);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!composer) return null;

  const invalid = title.trim().length === 0 || endMin <= startMin || (isRitual && weekdays.length === 0);
  const overlap =
    !isRitual &&
    hasOverlap({ id: existingBlock?.id ?? "draft", date, startMin, endMin }, blocks);

  function toggleAlert(value: number) {
    setAlerts((current) => (current.includes(value) ? current.filter((v) => v !== value) : [...current, value].sort((a, b) => a - b)));
  }

  function save() {
    if (invalid) return;
    if (isRitual) {
      saveRitual({
        id: existingRitual?.id ?? crypto.randomUUID(),
        title: title.trim(),
        note: note.trim(),
        place: place.trim(),
        weekdays: [...weekdays].sort((a, b) => a - b),
        startMin,
        endMin,
        kind,
        alerts,
        enabled: existingRitual?.enabled ?? true,
      });
      return;
    }
    saveBlock({
      id: existingBlock?.id ?? crypto.randomUUID(),
      title: title.trim(),
      note: note.trim(),
      place: place.trim(),
      date,
      startMin,
      endMin,
      kind,
      alerts,
      done: existingBlock?.done ?? false,
      ...(existingBlock?.ritualId ? { ritualId: existingBlock.ritualId } : {}),
    });
  }

  return (
    <Sheet
      title={isRitual ? (existingRitual ? "Modifier le rite" : "Nouveau rite") : existingBlock ? "Modifier l'intervalle" : "Nouvel intervalle"}
      description={isRitual ? "Il se redépose sur les jours choisis." : formatLong(date)}
      onClose={onClose}
      footer={
        <div className="flex flex-col gap-2">
          <button type="button" className={`${btnEmber} w-full`} disabled={invalid} onClick={save}>
            Enregistrer
          </button>
          {!isRitual && !invalid ? (
            <button
              type="button"
              className={`${btnGhost} w-full`}
              onClick={() => {
                const chainStart = endMin >= 23 * 60 + 59 ? startMin : endMin;
                save();
                openComposer({
                  mode: "block",
                  date,
                  startMin: chainStart,
                  endMin: Math.min(23 * 60 + 59, chainStart + 50),
                });
              }}
            >
              Enregistrer et enchaîner
            </button>
          ) : null}
          {existingBlock || existingRitual ? (
            <button
              type="button"
              className={`${btnGhost} w-full`}
              onClick={() => {
                if (!confirmDelete) {
                  setConfirmDelete(true);
                  return;
                }
                if (existingBlock) deleteBlock(existingBlock.id);
                if (existingRitual) deleteRitual(existingRitual.id);
              }}
            >
              {confirmDelete ? "Confirmer la suppression" : "Supprimer"}
            </button>
          ) : (
            <button type="button" className={`${btnGhost} w-full`} onClick={onClose}>
              Annuler
            </button>
          )}
        </div>
      }
    >
      <label className="mt-5 block text-xs tracking-widest text-mist uppercase" htmlFor="nox-title">
        Titre
      </label>
      <input id="nox-title" className="field mt-2" value={title} maxLength={80} placeholder="Nom de l'intervalle" onChange={(e) => setTitle(e.target.value)} />

      <p className="mt-5 text-xs tracking-widest text-mist uppercase">Nature</p>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {KINDS.map((item) => {
          const Icon = item.icon;
          const on = kind === item.id;
          return (
            <button key={item.id} type="button" onClick={() => setKind(item.id)} className={on ? chipOn : chipOff}>
              <Icon className="mr-1 size-3.5" strokeWidth={1.5} aria-hidden="true" />
              {item.label}
            </button>
          );
        })}
      </div>

      {isRitual ? (
        <>
          <p className="mt-5 text-xs tracking-widest text-mist uppercase">Jours</p>
          <div className="mt-2 grid grid-cols-7 gap-1">
            {WEEKDAY_SHORT.map((label, index) => {
              const on = weekdays.includes(index);
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={on}
                  onClick={() =>
                    setWeekdays((current) => (current.includes(index) ? current.filter((d) => d !== index) : [...current, index]))
                  }
                  className={`h-11 rounded-full text-xs ${on ? "bg-ember text-void" : "text-mist ring-1 ring-inset ring-bone/15"}`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <>
          <label className="mt-5 block text-xs tracking-widest text-mist uppercase" htmlFor="nox-date">
            Jour
          </label>
          <input id="nox-date" type="date" className="field mt-2" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />
        </>
      )}

      <div className="mt-5 grid grid-cols-2 gap-3">
        <label className="block text-xs tracking-widest text-mist uppercase" htmlFor="nox-start">
          Début
          <input
            id="nox-start"
            type="time"
            className="field mt-2 tabular-nums"
            value={fmtMin(Math.min(startMin, 23 * 60 + 59))}
            onChange={(e) => {
              const next = parseTimeValue(e.target.value);
              if (next == null || next >= 24 * 60) return;
              setStartMin(next);
            }}
          />
        </label>
        <label className="block text-xs tracking-widest text-mist uppercase" htmlFor="nox-end">
          Fin
          <input
            id="nox-end"
            type="time"
            className="field mt-2 tabular-nums"
            value={fmtMin(Math.min(endMin, 23 * 60 + 59))}
            onChange={(e) => {
              const next = parseTimeValue(e.target.value);
              if (next == null || next === 0) return;
              setEndMin(next);
            }}
          />
        </label>
      </div>
      <p className={`mt-2 text-sm ${endMin <= startMin ? "text-ember" : "text-mist"}`}>
        {endMin <= startMin ? "La fin doit suivre le début, le même jour." : `Durée ${fmtDur(endMin - startMin)}`}
        {overlap ? " · croise un autre intervalle" : ""}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {[25, 45, 50, 90, 120].map((dur) => (
          <button key={dur} type="button" className={chipOff} onClick={() => setEndMin(Math.min(23 * 60 + 59, startMin + dur))}>
            {dur < 60 ? `${dur} min` : fmtDur(dur)}
          </button>
        ))}
      </div>

      <p className="mt-5 text-xs tracking-widest text-mist uppercase">Alertes</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {ALERT_CHOICES.map((value) => {
          const on = alerts.includes(value);
          return (
            <button key={value} type="button" aria-pressed={on} className={on ? chipOn : chipOff} onClick={() => toggleAlert(value)}>
              {alertLabel(value)}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-sm text-mist">
        {alerts.length === 0 ? "Aucune alerte. L'intervalle reste silencieux." : "L'alerte sonne ici, et sur le téléphone si tu l'autorises."}
      </p>

      <label className="mt-5 block text-xs tracking-widest text-mist uppercase" htmlFor="nox-place">
        Lieu
      </label>
      <input id="nox-place" className="field mt-2" value={place} maxLength={80} placeholder="Maison, dehors, bureau…" onChange={(e) => setPlace(e.target.value)} />

      <label className="mt-5 block text-xs tracking-widest text-mist uppercase" htmlFor="nox-note">
        Note
      </label>
      <textarea id="nox-note" className="field mt-2 min-h-24 resize-none" value={note} maxLength={600} placeholder="Ce que cet intervalle protège" onChange={(e) => setNote(e.target.value)} />
      {isRitual && existingRitual ? (
        <p className="mt-3 text-xs text-mist">Les occurrences déjà posées restent dans la semaine.</p>
      ) : null}
    </Sheet>
  );
}
