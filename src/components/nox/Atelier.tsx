import { useRef, useState } from "react";
import { parseNoxFile } from "@/lib/nox/io";
import { isNativeApp, previewNativeAlarm, requestNativeAlerts, requestNativeExact } from "@/lib/nox/native-alarms";
import { notificationPermission, requestAlerts } from "@/lib/nox/sound";
import { useNox } from "@/lib/nox/store";
import { fmtMin, inQuiet, parseTimeValue } from "@/lib/nox/time";
import { btnEmber, btnGhost } from "./classes";
import { Sheet } from "./Sheet";

export function Atelier() {
  const open = useNox((s) => s.atelier);
  if (!open) return null;
  return <AtelierForm />;
}

function AtelierForm() {
  const displayName = useNox((s) => s.displayName);
  const setDisplayName = useNox((s) => s.setDisplayName);
  const sound = useNox((s) => s.sound);
  const setSound = useNox((s) => s.setSound);
  const quietStart = useNox((s) => s.quietStart);
  const quietEnd = useNox((s) => s.quietEnd);
  const setQuiet = useNox((s) => s.setQuiet);
  const blankSlate = useNox((s) => s.blankSlate);
  const clearWeek = useNox((s) => s.clearWeek);
  const importData = useNox((s) => s.importData);
  const blocks = useNox((s) => s.blocks);
  const rituals = useNox((s) => s.rituals);
  const setAtelier = useNox((s) => s.setAtelier);
  const raiseRing = useNox((s) => s.raiseRing);
  const fileRef = useRef<HTMLInputElement>(null);
  const [perm, setPerm] = useState(notificationPermission);
  const [message, setMessage] = useState<string | null>(null);
  const [danger, setDanger] = useState<null | "blank" | "week">(null);
  const quietOn = quietStart != null && quietEnd != null;

  function exportFile() {
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      displayName,
      sound,
      quietStart,
      quietEnd,
      blocks,
      rituals,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "nox-agenda.json";
    link.click();
    URL.revokeObjectURL(url);
    setMessage("Fichier prêt. Il ne quitte pas l'appareil tant que tu ne le déplaces pas.");
  }

  return (
    <Sheet
      title="Atelier"
      description="Nox ne parle à aucun serveur. L'agenda vit dans cet appareil."
      onClose={() => setAtelier(false)}
    >
      <label className="mt-5 block text-xs tracking-widest text-mist uppercase" htmlFor="nox-name">
        Comment t'appeler
      </label>
      <input
        id="nox-name"
        className="field mt-2"
        value={displayName}
        maxLength={40}
        placeholder="Un prénom, si tu veux"
        onChange={(e) => setDisplayName(e.target.value)}
      />

      <div className="mt-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm">Son des alertes</p>
          <p className="text-sm text-mist">Le son du téléphone, jusqu'à ce que tu arrêtes.</p>
        </div>
        <Switch on={sound} label="Son des alertes" onChange={setSound} />
      </div>

      <div className="mt-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm">Heures silencieuses</p>
          <p className="text-sm text-mist">L'alerte s'affiche, sans son ni vibration.</p>
        </div>
        <Switch
          on={quietOn}
          label="Heures silencieuses"
          onChange={(on) => {
            if (!on) setQuiet(null, null);
            else setQuiet(quietStart ?? 22 * 60 + 30, quietEnd ?? 7 * 60 + 30);
          }}
        />
      </div>
      {quietOn ? (
        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className="text-xs tracking-widest text-mist uppercase">
            De
            <input
              type="time"
              className="field mt-2"
              value={fmtMin(quietStart ?? 0)}
              onChange={(e) => {
                const next = parseTimeValue(e.target.value);
                if (next != null && next < 24 * 60) setQuiet(next, quietEnd);
              }}
            />
          </label>
          <label className="text-xs tracking-widest text-mist uppercase">
            À
            <input
              type="time"
              className="field mt-2"
              value={fmtMin(quietEnd && quietEnd >= 24 * 60 ? 0 : (quietEnd ?? 0))}
              onChange={(e) => {
                const next = parseTimeValue(e.target.value);
                if (next != null && next < 24 * 60) setQuiet(quietStart, next);
              }}
            />
          </label>
        </div>
      ) : null}

      <div className="mt-6 flex flex-col gap-2">
        <button
          type="button"
          className={btnEmber}
          onClick={() => {
            if (isNativeApp()) {
              requestNativeAlerts();
              setPerm("granted");
              setMessage("Les alertes sonnent même si Nox est fermé, écran verrouillé compris.");
              return;
            }
            void requestAlerts().then((result) => {
              setPerm(notificationPermission());
              setMessage(
                result === "granted"
                  ? "Les alertes peuvent atteindre l'écran de verrouillage pendant que Nox est ouvert."
                  : result === "unsupported"
                    ? "Cet écran ne propose pas les notifications. Le bandeau dans Nox suffit."
                    : "Permission refusée. Le bandeau dans Nox reste là.",
              );
            });
          }}
        >
          {perm === "granted" ? "Alertes du téléphone armées" : "Armer les alertes du téléphone"}
        </button>
        {isNativeApp() ? (
          <button type="button" className={btnGhost} onClick={() => requestNativeExact()}>
            Autoriser les réveils exacts
          </button>
        ) : null}
        <button
          type="button"
          className={btnGhost}
          onClick={() => {
            setAtelier(false);
            if (isNativeApp()) {
              previewNativeAlarm();
              return;
            }
            const now = new Date();
            raiseRing({
              key: `preview:${now.getTime()}`,
              title: "Essai",
              detail: fmtMin(now.getHours() * 60 + now.getMinutes()),
              tone: "device",
              crescendo: true,
              vibrate: true,
              snoozeMin: 5,
              silent: !(sound && !inQuiet(now.getHours() * 60 + now.getMinutes(), quietStart, quietEnd)),
            });
          }}
        >
          Essayer la sonnerie
        </button>
        <button type="button" className={btnGhost} onClick={exportFile}>
          Exporter l'agenda
        </button>
        <button type="button" className={btnGhost} onClick={() => fileRef.current?.click()}>
          Importer un fichier
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
              try {
                const parsed = parseNoxFile(JSON.parse(String(reader.result)));
                if (!parsed) {
                  setMessage("Ce fichier ne ressemble pas à un agenda Nox.");
                  return;
                }
                importData(parsed);
                setMessage("Agenda importé sur cet appareil.");
                setAtelier(false);
              } catch {
                setMessage("Impossible de lire ce fichier.");
              }
            };
            reader.readAsText(file);
          }}
        />
      </div>

      <div className="mt-8 border-t border-bone/10 pt-5">
        <p className="text-xs tracking-widest text-mist uppercase">Zone fragile</p>
        <div className="mt-3 flex flex-col gap-2">
          <button type="button" className={btnGhost} onClick={() => setDanger(danger === "week" ? null : "week")}>
            {danger === "week" ? "Confirmer : effacer cette semaine" : "Effacer la semaine affichée"}
          </button>
          <button type="button" className={btnGhost} onClick={() => setDanger(danger === "blank" ? null : "blank")}>
            {danger === "blank" ? "Confirmer : tout vider" : "Tout effacer"}
          </button>
        </div>
        {danger ? (
          <button
            type="button"
            className={`${btnEmber} mt-3 w-full`}
            onClick={() => {
              if (danger === "week") clearWeek();
              if (danger === "blank") blankSlate();
              setDanger(null);
              setAtelier(false);
            }}
          >
            Oui, le faire
          </button>
        ) : null}
      </div>
      {message ? <p className="mt-4 text-sm text-ember">{message}</p> : null}
    </Sheet>
  );
}

function Switch({ on, onChange, label }: { on: boolean; onChange: (next: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-8 w-14 shrink-0 rounded-full ${on ? "bg-ember" : "bg-bone/15"}`}
    >
      <span
        className={`absolute top-1 left-1 size-6 rounded-full transition-transform duration-200 ${on ? "translate-x-6 bg-void" : "bg-bone"}`}
      />
    </button>
  );
}
