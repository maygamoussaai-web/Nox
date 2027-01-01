import { useState } from "react";
import { AlarmClock } from "lucide-react";
import { previewTone } from "@/lib/nox/sound";
import { upcomingAlarms } from "@/lib/nox/rings";
import { useNox } from "@/lib/nox/store";
import { SNOOZE_CHOICES, TONE_IDS, TONE_LABEL, type Alarm, type ToneId } from "@/lib/nox/types";
import { fmtMin, parseTimeValue, WEEKDAY_SHORT } from "@/lib/nox/time";
import { btnEmber, btnGhost, chipOff, chipOn } from "./classes";
import { Sheet } from "./Sheet";

const EMPTY: Omit<Alarm, "id"> = {
  label: "",
  minute: 7 * 60,
  weekdays: [0, 1, 2, 3, 4],
  enabled: true,
  tone: "device",
  crescendo: true,
  vibrate: true,
  snoozeMin: 10,
};

export function AlarmsView({ now }: { now: Date }) {
  const alarms = useNox((s) => s.alarms);
  const saveAlarm = useNox((s) => s.saveAlarm);
  const deleteAlarm = useNox((s) => s.deleteAlarm);
  const toggleAlarm = useNox((s) => s.toggleAlarm);
  const [editing, setEditing] = useState<Alarm | null>(null);
  const next = upcomingAlarms(alarms, now, 1)[0];

  return (
    <div data-testid="alarms-view" className="mx-auto max-w-3xl">
      <p className="rise text-xs tracking-widest text-mist uppercase">Comme l’horloge du téléphone</p>
      <h1 className="rise rise-2 mt-2 font-serif text-4xl italic md:text-5xl">Sonneries</h1>
      <p className="rise rise-3 mt-3 max-w-xl text-sm leading-relaxed text-mist">
        Une sonnerie sonne jusqu’à ce que tu l’arrêtes. Répéter la décale. Le son Téléphone est celui de l’alarme de
        l’appareil.
      </p>
      {next ? (
        <p className="mt-4 text-sm text-ember">
          Prochaine · {next.alarm.label || "Sans nom"} · {fmtMin(next.alarm.minute)}
        </p>
      ) : (
        <p className="mt-4 text-sm text-mist">Aucune sonnerie armée.</p>
      )}
      <button
        type="button"
        className={`${btnEmber} mt-6`}
        onClick={() => setEditing({ ...EMPTY, id: crypto.randomUUID(), minute: (now.getHours() * 60 + now.getMinutes() + 1) % (24 * 60) })}
      >
        <AlarmClock className="size-4" strokeWidth={1.5} />
        Nouvelle sonnerie
      </button>
      <ul className="mt-8 space-y-3">
        {alarms.length === 0 ? (
          <li className="rounded-3xl bg-ink px-5 py-10 text-center ring-1 ring-bone/10">
            <p className="font-serif text-3xl italic">Le silence</p>
            <p className="mt-2 text-sm text-mist">Rien ne sonnera tant que tu n’armes pas une heure.</p>
          </li>
        ) : (
          alarms
            .slice()
            .sort((a, b) => a.minute - b.minute)
            .map((alarm) => (
              <li key={alarm.id} className={alarm.enabled ? "" : "opacity-45"}>
                <div className="flex items-center gap-3 rounded-3xl bg-ink px-4 py-4 ring-1 ring-bone/10">
                  <button type="button" className="min-w-0 flex-1 text-left" onClick={() => setEditing(alarm)}>
                    <p className="font-serif text-5xl leading-none tabular-nums">{fmtMin(alarm.minute)}</p>
                    <p className="mt-2 text-sm text-bone">{alarm.label || "Sans nom"}</p>
                    <p className="mt-1 text-xs tracking-wide text-mist uppercase">
                      {alarm.weekdays.length === 0
                        ? "Une fois"
                        : alarm.weekdays.map((day) => WEEKDAY_SHORT[day].slice(0, 2)).join(" ")}
                      {" · "}
                      {TONE_LABEL[alarm.tone]}
                    </p>
                  </button>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={alarm.enabled}
                    aria-label={alarm.enabled ? "Désarmer" : "Armer"}
                    onClick={() => toggleAlarm(alarm.id)}
                    className={`relative h-8 w-14 shrink-0 rounded-full ${alarm.enabled ? "bg-ember" : "bg-bone/15"}`}
                  >
                    <span className={`absolute top-1 left-1 size-6 rounded-full ${alarm.enabled ? "translate-x-6 bg-void" : "bg-bone"}`} />
                  </button>
                </div>
              </li>
            ))
        )}
      </ul>
      {editing ? (
        <Editor
          alarm={editing}
          onClose={() => setEditing(null)}
          onSave={(alarm) => {
            saveAlarm(alarm);
            setEditing(null);
          }}
          onDelete={() => {
            deleteAlarm(editing.id);
            setEditing(null);
          }}
        />
      ) : null}
    </div>
  );
}

function Editor({
  alarm,
  onClose,
  onSave,
  onDelete,
}: {
  alarm: Alarm;
  onClose: () => void;
  onSave: (alarm: Alarm) => void;
  onDelete: () => void;
}) {
  const [draft, setDraft] = useState(alarm);
  const invalid = draft.minute < 0 || draft.minute >= 24 * 60;

  function setTone(tone: ToneId) {
    setDraft((current) => ({ ...current, tone }));
    previewTone(tone);
  }

  return (
    <Sheet
      title="Sonnerie"
      description={draft.weekdays.length === 0 ? "Une seule fois, à la prochaine heure." : "Chaque jour choisi."}
      onClose={onClose}
      footer={
        <div className="flex flex-col gap-2">
          <button type="button" className={`${btnEmber} w-full`} disabled={invalid} onClick={() => onSave({ ...draft, enabled: true })}>
            Armer
          </button>
          <button type="button" className={`${btnGhost} w-full`} onClick={onDelete}>
            Effacer
          </button>
        </div>
      }
    >
      <label className="mt-5 block text-xs tracking-widest text-mist uppercase" htmlFor="alarm-label">
          Nom
        </label>
        <input
          id="alarm-label"
          className="field mt-2"
          maxLength={40}
          placeholder="Réveil, départ, médicament…"
          value={draft.label}
          onChange={(event) => setDraft({ ...draft, label: event.target.value })}
        />
        <label className="mt-5 block text-xs tracking-widest text-mist uppercase" htmlFor="alarm-time">
          Heure
        </label>
        <input
          id="alarm-time"
          type="time"
          className="field mt-2 tabular-nums"
          value={fmtMin(draft.minute)}
          onChange={(event) => {
            const minute = parseTimeValue(event.target.value);
            if (minute != null && minute < 24 * 60) setDraft({ ...draft, minute });
          }}
        />
        <p className="mt-5 text-xs tracking-widest text-mist uppercase">Jours</p>
        <div className="mt-2 grid grid-cols-7 gap-1">
          {WEEKDAY_SHORT.map((label, index) => {
            const on = draft.weekdays.includes(index);
            return (
              <button
                key={label}
                type="button"
                aria-pressed={on}
                onClick={() =>
                  setDraft((current) => ({
                    ...current,
                    weekdays: on ? current.weekdays.filter((day) => day !== index) : [...current.weekdays, index].sort((a, b) => a - b),
                  }))
                }
                className={`h-11 rounded-full text-xs ${on ? "bg-ember text-void" : "text-mist ring-1 ring-inset ring-bone/15"}`}
              >
                {label.slice(0, 2)}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-sm text-mist">{draft.weekdays.length === 0 ? "Une seule fois, à la prochaine heure." : "Chaque jour choisi."}</p>
        <p className="mt-5 text-xs tracking-widest text-mist uppercase">Son</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {TONE_IDS.map((tone) => (
            <button key={tone} type="button" className={draft.tone === tone ? chipOn : chipOff} onClick={() => setTone(tone)}>
              {TONE_LABEL[tone]}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-mist">
          {draft.tone === "device"
            ? "Sur le téléphone, c’est la sonnerie d’alarme du système, au volume de l’alarme."
            : "Un timbre composé ici, joué par le haut-parleur."}
        </p>
        <div className="mt-5 flex items-center justify-between gap-4">
          <p className="text-sm">Montée du son</p>
          <button
            type="button"
            role="switch"
            aria-checked={draft.crescendo}
            aria-label="Montée du son"
            onClick={() => setDraft({ ...draft, crescendo: !draft.crescendo })}
            className={`relative h-8 w-14 rounded-full ${draft.crescendo ? "bg-ember" : "bg-bone/15"}`}
          >
            <span className={`absolute top-1 left-1 size-6 rounded-full ${draft.crescendo ? "translate-x-6 bg-void" : "bg-bone"}`} />
          </button>
        </div>
        <div className="mt-4 flex items-center justify-between gap-4">
          <p className="text-sm">Vibreur</p>
          <button
            type="button"
            role="switch"
            aria-checked={draft.vibrate}
            aria-label="Vibreur"
            onClick={() => setDraft({ ...draft, vibrate: !draft.vibrate })}
            className={`relative h-8 w-14 rounded-full ${draft.vibrate ? "bg-ember" : "bg-bone/15"}`}
          >
            <span className={`absolute top-1 left-1 size-6 rounded-full ${draft.vibrate ? "translate-x-6 bg-void" : "bg-bone"}`} />
          </button>
        </div>
        <p className="mt-5 text-xs tracking-widest text-mist uppercase">Répéter</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {SNOOZE_CHOICES.map((minutes) => (
            <button
              key={minutes}
              type="button"
              className={draft.snoozeMin === minutes ? chipOn : chipOff}
              onClick={() => setDraft({ ...draft, snoozeMin: minutes })}
            >
              {minutes} min
            </button>
          ))}
        </div>
    </Sheet>
  );
}
