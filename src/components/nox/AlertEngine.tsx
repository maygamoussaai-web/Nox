import { useEffect } from "react";
import { isNativeApp } from "@/lib/nox/native-alarms";
import { dueRing } from "@/lib/nox/rings";
import { notify } from "@/lib/nox/sound";
import { useNox } from "@/lib/nox/store";
import { inQuiet } from "@/lib/nox/time";

export function AlertEngine({ now }: { now: Date }) {
  const blocks = useNox((s) => s.blocks);
  const alarms = useNox((s) => s.alarms);
  const fired = useNox((s) => s.fired);
  const holds = useNox((s) => s.holds);
  const ring = useNox((s) => s.ring);
  const raiseRing = useNox((s) => s.raiseRing);
  const quietStart = useNox((s) => s.quietStart);
  const quietEnd = useNox((s) => s.quietEnd);

  useEffect(() => {
    if (ring) return;
    const quiet = inQuiet(now.getHours() * 60 + now.getMinutes(), quietStart, quietEnd);
    const due = dueRing(alarms, blocks, fired, holds, now, quiet);
    if (!due) return;
    raiseRing(due);
    if (!due.silent && !isNativeApp()) notify(due.title, due.detail);
  }, [now, alarms, blocks, fired, holds, ring, quietStart, quietEnd, raiseRing]);

  return null;
}
