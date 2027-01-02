import { useState } from "react";
import { isNativeApp, previewNativeAlarm, requestNativeAlerts, requestNativeExact } from "@/lib/nox/native-alarms";
import { notificationPermission, requestAlerts } from "@/lib/nox/sound";
import { useNox } from "@/lib/nox/store";
import { btnEmber, btnGhost } from "./classes";
import { Sheet } from "./Sheet";

export function SettingsSheet() {
  const open = useNox((s) => s.settings);
  const setSettings = useNox((s) => s.setSettings);
  const displayName = useNox((s) => s.displayName);
  const setDisplayName = useNox((s) => s.setDisplayName);
  const sound = useNox((s) => s.sound);
  const setSound = useNox((s) => s.setSound);
  const blankSlate = useNox((s) => s.blankSlate);
  const [perm, setPerm] = useState(notificationPermission);
  const [danger, setDanger] = useState(false);

  if (!open) return null;

  return (
    <Sheet title="Réglages" description="Alertes, son, données locales." onClose={() => setSettings(false)}>
      <label className="mt-4 block text-xs tracking-widest text-mist uppercase" htmlFor="name">
        Prénom
      </label>
      <input
        id="name"
        className="field mt-2"
        value={displayName}
        maxLength={40}
        onChange={(e) => setDisplayName(e.target.value)}
        placeholder="Optionnel"
      />

      <div className="mt-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm">Son des alertes</p>
          <p className="text-xs text-mist">Sonnerie du téléphone sur Android.</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={sound}
          onClick={() => setSound(!sound)}
          className={`relative h-8 w-12 rounded-full ${sound ? "bg-ember" : "bg-bone/15"}`}
        >
          <span className={`absolute top-1 left-1 size-6 rounded-full bg-void transition-transform ${sound ? "translate-x-4" : ""}`} />
        </button>
      </div>

      <div className="mt-6 flex flex-col gap-2">
        <button
          type="button"
          className={btnGhost}
          onClick={() => {
            if (isNativeApp()) requestNativeAlerts();
            else void requestAlerts().then(setPerm);
          }}
        >
          {perm === "granted" ? "Notifications OK" : "Autoriser les notifications"}
        </button>
        {isNativeApp() ? (
          <>
            <button type="button" className={btnGhost} onClick={() => requestNativeExact()}>
              Réveils exacts
            </button>
            <button type="button" className={btnGhost} onClick={() => previewNativeAlarm()}>
              Essayer la sonnerie
            </button>
          </>
        ) : null}
      </div>

      <div className="mt-8 border-t border-bone/10 pt-5">
        <p className="text-xs tracking-widest text-mist uppercase">Données</p>
        <button
          type="button"
          className={`${btnGhost} mt-3 w-full`}
          onClick={() => {
            if (!danger) {
              setDanger(true);
              return;
            }
            blankSlate();
            setDanger(false);
            setSettings(false);
          }}
        >
          {danger ? "Confirmer : tout effacer" : "Tout effacer"}
        </button>
      </div>
    </Sheet>
  );
}
