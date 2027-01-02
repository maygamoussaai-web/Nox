import { useEffect, useMemo, useState } from "react";
import { BookOpen, CalendarDays, CalendarRange, Settings2, Sun } from "lucide-react";
import { unlockSound } from "@/lib/nox/sound";
import { useNox } from "@/lib/nox/store";
import { syncNativeAlarms } from "@/lib/nox/native-alarms";
import type { View } from "@/lib/nox/types";
import { addDays, isoDate, weekDates } from "@/lib/nox/time";
import { entriesOn } from "@/lib/nox/plan";
import { AlertEngine } from "./AlertEngine";
import { AlarmStage } from "./AlarmStage";
import { BaseView } from "./BaseView";
import { DayView } from "./DayView";
import { EditorSheet } from "./EditorSheet";
import { SettingsSheet } from "./SettingsSheet";
import { WeekView } from "./WeekView";
import { iconBtn } from "./classes";

const NAV: { id: View; label: string; icon: typeof Sun }[] = [
  { id: "week", label: "Semaine", icon: CalendarRange },
  { id: "day", label: "Jour", icon: Sun },
  { id: "base", label: "Base", icon: BookOpen },
];

export function NoxApp() {
  const hydrated = useNox((s) => s.hydrated);
  const view = useNox((s) => s.view);
  const setView = useNox((s) => s.setView);
  const setSettings = useNox((s) => s.setSettings);
  const templates = useNox((s) => s.templates);
  const oneOffs = useNox((s) => s.oneOffs);
  const skips = useNox((s) => s.skips);
  const subjects = useNox((s) => s.subjects);
  const sound = useNox((s) => s.sound);
  const anchor = useNox((s) => s.anchor);
  const selected = useNox((s) => s.selected);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      try {
        const state = useNox.getState();
        if (!Array.isArray(state.subjects) || !Array.isArray(state.templates) || !Array.isArray(state.oneOffs)) {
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

  const horizonEntries = useMemo(() => {
    if (!hydrated) return [];
    const start = weekDates(anchor || isoDate(new Date()))[0];
    const days = Array.from({ length: 14 }, (_, i) => addDays(start, i));
    return days.flatMap((date) => entriesOn(date, templates, oneOffs, skips, subjects, "hide"));
  }, [hydrated, anchor, templates, oneOffs, skips, subjects]);

  useEffect(() => {
    if (!hydrated) return;
    syncNativeAlarms(horizonEntries, sound);
  }, [hydrated, horizonEntries, sound]);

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

  return (
    <div className="min-h-dvh bg-void text-bone">
      <div className="grain" aria-hidden="true" />
      {!hydrated || !now ? (
        <Boot />
      ) : (
        <div className="md:grid md:grid-cols-[15rem_minmax(0,1fr)]">
          <aside className="sticky top-0 hidden h-dvh flex-col border-r border-bone/10 px-5 py-6 md:flex">
            <p className="font-serif text-4xl italic">Nox</p>
            <p className="mt-1 text-xs tracking-widest text-mist uppercase">Emploi du temps</p>
            <nav className="mt-10 flex flex-col gap-1" aria-label="Sections">
              {NAV.map((item) => {
                const Icon = item.icon;
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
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
            <p className="mt-auto text-sm leading-relaxed text-mist">
              Cours, activités, alertes. Tout reste sur cet appareil.
            </p>
          </aside>
          <div className="min-w-0">
            <header className="flex items-center justify-between px-5 py-4 md:px-8">
              <p className="font-serif text-2xl italic md:hidden">Nox</p>
              <p className="hidden text-xs tracking-widest text-mist uppercase md:block">
                {view === "week" ? "Semaine" : view === "day" ? "Jour" : "Base"}
              </p>
              <button type="button" className={iconBtn} aria-label="Réglages" onClick={() => setSettings(true)}>
                <Settings2 className="size-5" strokeWidth={1.5} />
              </button>
            </header>
            <main className="pad-nav px-5 md:px-8">
              {view === "week" ? <WeekView now={now} /> : null}
              {view === "day" ? <DayView now={now} /> : null}
              {view === "base" ? <BaseView /> : null}
            </main>
          </div>
          <nav className="nav-bar fixed inset-x-0 bottom-0 z-30 border-t border-bone/10 bg-ink md:hidden" aria-label="Sections">
            <div className="grid grid-cols-3">
              {NAV.map((item) => {
                const Icon = item.icon;
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setView(item.id)}
                    className={`flex min-h-16 flex-col items-center justify-center gap-1 text-xs ${
                      active ? "text-bone" : "text-mist"
                    }`}
                  >
                    <Icon className={`size-5 ${active ? "text-ember" : ""}`} strokeWidth={1.5} />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </nav>
          <EditorSheet />
          <SettingsSheet />
          <AlertEngine now={now} entries={horizonEntries} />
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
      <p className="mt-3 text-xs tracking-widest text-mist uppercase">Emploi du temps</p>
    </div>
  );
}
