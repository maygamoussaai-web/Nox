import { useEffect } from "react";
import { isNativeApp } from "@/lib/nox/native-alarms";
import { dueRing } from "@/lib/nox/rings";
import { notify } from "@/lib/nox/sound";
import { useNox } from "@/lib/nox/store";
import type { Entry } from "@/lib/nox/types";

export function AlertEngine({ now, entries }: { now: Date; entries: Entry[] }) {
  const fired = useNox((s) => s.fired);
  const holds = useNox((s) => s.holds);
  const ring = useNox((s) => s.ring);
  const raiseRing = useNox((s) => s.raiseRing);
  const sound = useNox((s) => s.sound);

  useEffect(() => {
    if (ring) return;
    const due = dueRing(entries, fired, holds, now, sound);
    if (!due) return;
    raiseRing(due);
    if (!due.silent && !isNativeApp()) notify(due.title, due.detail);
  }, [now, entries, fired, holds, ring, sound, raiseRing]);

  return null;
}
