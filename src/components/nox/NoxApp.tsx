import { useEffect, useState } from "react";
import { AlarmClock, CalendarRange, Clock, Repeat, SlidersHorizontal } from "lucide-react";
import { unlockSound } from "@/lib/nox/sound";
import { useNox } from "@/lib/nox/store";
import { syncNativeAlarms } from "@/lib/nox/native-alarms";
import type { View } from "@/lib/nox/types";
import { isoDate } from "@/lib/nox/time";
import { AlertEngine } from "./AlertEngine";
import { AlarmStage } from "./AlarmStage";
import { AlarmsView } from "./AlarmsView";
import { Atelier } from "./Atelier";
import { Composer } from "./Composer";
import { iconBtn } from "./classes";
import { NowView } from "./NowView";
import { RitualsView } from "./RitualsView";
import { Veille } from "./Veille";
import { WeekView } from "./WeekView";

const NAV: { id: View; label: string; icon: typeof Clock }[] = [
  { id: "now", label: "Heure", icon: Clock },
  { id: "week", label: "Semaine", icon: CalendarRange },
  { id: "alarms", label: "Sonneries", icon: AlarmClock },
  { id: "rituals", label: "Rites", icon: Repeat },
];

const VIEW_LABEL: Record<View, string> = {
  now: "Heure",
  week: "Semaine",
  alarms: "Sonneries",
  rituals: "Rites",
};

export function NoxApp() {
  const hydrated = useNox((s) => s.hydrated);
  const view = useNox((s) => s.view);
  const setView = useNox((s) => s.setView);
  const selected = useNox((s) => s.selected);
  const openComposer = useNox((s) => s.openComposer);
  const setAtelier = useNox((s) => s.setAtelier);
  const blocks = useNox((s) => s.blocks);
  const alarms = useNox((s) => s.alarms);
  const sound = useNox((s) => s.sound);
  const quietStart = useNox((s) => s.quietStart);
  const quietEnd = useNox((s) => s.quietEnd);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      try {
        const state = useNox.getState();
        if (!state.seeded || !Array.isArray(state.blocks) || !Array.isArray(state.rituals) || !Array.isArray(state.alarms)) {
          state.blankSlate();
        }
        const next = useNox.getState();
        if (!next.anchor || !next.selected) {
          const today = isoDate(new Date());
          useNox.setState({ anchor: next.anchor || today, selected: next.selected || today });
        }
      } finally {
        useNox.setState({ hydrated: true });
      }
    };
    const unsub = useNox.persist.onFinishHydration(finish);
    void Promise.resolve(useNox.persist.rehydrate()).then(finish, finish);
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    syncNativeAlarms(blocks, alarms, sound, quietStart, quietEnd);
  }, [hydrated, blocks, alarms, sound, quietStart, quietEnd]);

  useEffect(() => {
    if (!hydrated) return;
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, [hydrated]);

  useEffect(() => {
    const onPointer = () => unlockSound();
    window.addEventListener("pointerdown", onPointer, { once: true });
    return () => window.removeEventListener("pointerdown", onPointer);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select")) return;
      if (event.key.toLowerCase() === "n") {
        event.preventDefault();
        openComposer({ mode: "block", date: selected || isoDate(new Date()) });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openComposer, selected]);

  return (
    <div className="min-h-dvh bg-void text-bone">
      <div className="grain" aria-hidden="true" />
      {!hydrated || !now ? (
        <Boot />
      ) : (
        <div className="md:grid md:grid-cols-[15rem_minmax(0,1fr)]">
          <aside className="sticky top-0 hidden h-dvh flex-col border-r border-bone/10 px-5 py-6 md:flex">
            <p className="font-serif text-4xl italic">Nox</p>
            <p className="mt-1 text-xs tracking-widest text-mist uppercase">Agenda nocturne</p>
            <nav className="mt-10 flex flex-col gap-1" aria-label="Sections">
              {NAV.map((item) => {
                const Icon = item.icon;
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={`nav-${item.id}`}
                    onClick={() => setView(item.id)}
                    className={`flex h-12 items-center gap-3 rounded-full px-3 text-left text-sm ${
                      active ? "bg-ink text-bone" : "text-mist"
                    }`}
                  >
                    <Icon className={`size-4 ${active ? "text-ember" : ""}`} strokeWidth={1.5} />
                    {item.label}
                  </button>
                );
              })}
            </nav>
            <p className="mt-auto text-sm leading-relaxed text-mist">Tout reste sur cet appareil. Aucun compte, aucun nuage.</p>
          </aside>
          <div className="min-w-0">
            <header className="flex items-center justify-between px-5 py-4 md:px-8">
              <p className="font-serif text-2xl italic md:hidden">Nox</p>
              <p className="hidden text-xs tracking-widest text-mist uppercase md:block">
                {VIEW_LABEL[view]}
              </p>
              <button type="button" className={iconBtn} aria-label="Ouvrir l'atelier" onClick={() => setAtelier(true)}>
                <SlidersHorizontal className="size-5" strokeWidth={1.5} />
              </button>
            </header>
            <main className="pad-nav px-5 md:px-8">
              {view === "now" ? <NowView now={now} /> : null}
              {view === "week" ? <WeekView now={now} /> : null}
              {view === "alarms" ? <AlarmsView now={now} /> : null}
              {view === "rituals" ? <RitualsView /> : null}
            </main>
          </div>
          <nav className="nav-bar fixed inset-x-0 bottom-0 z-30 border-t border-bone/10 bg-ink md:hidden" aria-label="Sections">
            <div className="grid grid-cols-4">
              {NAV.map((item) => {
                const Icon = item.icon;
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={`nav-${item.id}`}
                    onClick={() => setView(item.id)}
                    className={`flex min-h-16 flex-col items-center justify-center gap-1 text-xs ${active ? "text-bone" : "text-mist"}`}
                  >
                    <Icon className={`size-5 ${active ? "text-ember" : ""}`} strokeWidth={1.5} />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </nav>
          <Composer />
          <Atelier />
          <Veille now={now} />
          <AlertEngine now={now} />
          <AlarmStage />
        </div>
      )}
    </div>
  );
}

function Boot() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <p className="font-serif text-5xl italic">Nox</p>
      <p className="mt-3 text-xs tracking-widest text-mist uppercase">Agenda hors ligne</p>
    </div>
  );
}
