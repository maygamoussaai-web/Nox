import { useEffect } from "react";
import { startAlarmLoop, startVibrateLoop, stopAlarmLoop, stopVibrateLoop } from "@/lib/nox/sound";
import { useNox } from "@/lib/nox/store";
import { isNativeApp } from "@/lib/nox/native-alarms";

export function AlarmStage() {
  const ring = useNox((s) => s.ring);
  const dismissRing = useNox((s) => s.dismissRing);
  const snoozeRing = useNox((s) => s.snoozeRing);

  useEffect(() => {
    if (!ring || ring.silent || isNativeApp()) return;
    startAlarmLoop(ring.tone, ring.crescendo);
    if (ring.vibrate) startVibrateLoop();
    return () => {
      stopAlarmLoop();
      stopVibrateLoop();
    };
  }, [ring]);

  if (!ring || isNativeApp()) return null;

  return (
    <div className="alarm-stage" role="alertdialog" aria-label="Sonnerie">
      <div className="alarm-rings" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <p className="text-xs tracking-widest text-ember uppercase">{ring.silent ? "Silencieuse" : "Sonnerie"}</p>
      <p className="alarm-time font-serif tabular-nums">{ring.detail === "Rappel" ? ring.detail : ring.detail}</p>
      <h1 className="mt-2 max-w-xl text-center font-serif text-4xl italic md:text-6xl">{ring.title}</h1>
      <p className="mt-3 text-sm text-mist">{ring.crescendo && !ring.silent ? "Le son monte, comme un réveil." : "Ça sonne jusqu’à ce que tu l’arrêtes."}</p>
      <div className="mt-12 flex w-full max-w-md flex-col gap-3">
        <button type="button" className="alarm-stop" onClick={dismissRing}>
          Arrêter
        </button>
        <button type="button" className="alarm-snooze" onClick={snoozeRing}>
          Répéter {ring.snoozeMin} min
        </button>
      </div>
    </div>
  );
}
