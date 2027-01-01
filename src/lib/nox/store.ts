import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { materialize, mergeBlocks, shiftBlocks } from "./agenda";
import { createDemo } from "./seed";
import type { Alarm, Banner, Block, ComposerState, Ring, Ritual, View } from "./types";
import { addDays, isoDate, weekDates } from "./time";

type NoxState = {
  hydrated: boolean;
  blocks: Block[];
  rituals: Ritual[];
  alarms: Alarm[];
  holds: Record<string, number>;
  ring: Ring | null;
  seeded: boolean;
  sound: boolean;
  quietStart: number | null;
  quietEnd: number | null;
  displayName: string;
  fired: Record<string, true>;
  anchor: string;
  selected: string;
  view: View;
  composer: ComposerState | null;
  atelier: boolean;
  veilleId: string | null;
  banner: Banner | null;
  setHydrated: (value: boolean) => void;
  seedDemo: () => void;
  resetDemo: () => void;
  blankSlate: () => void;
  setView: (view: View) => void;
  shiftWeek: (dir: -1 | 1) => void;
  jumpTo: (iso: string) => void;
  setSelected: (iso: string) => void;
  openComposer: (composer: ComposerState) => void;
  closeComposer: () => void;
  saveBlock: (block: Block) => void;
  deleteBlock: (id: string) => void;
  toggleDone: (id: string) => void;
  saveAlarm: (alarm: Alarm) => void;
  deleteAlarm: (id: string) => void;
  toggleAlarm: (id: string) => void;
  raiseRing: (ring: Ring) => void;
  dismissRing: () => void;
  snoozeRing: () => void;
  saveRitual: (ritual: Ritual) => void;
  deleteRitual: (id: string) => void;
  toggleRitual: (id: string) => void;
  depositRituals: () => number;
  copyPreviousWeek: () => number;
  clearWeek: () => void;
  markFired: (key: string) => void;
  setSound: (sound: boolean) => void;
  setQuiet: (start: number | null, end: number | null) => void;
  setDisplayName: (name: string) => void;
  setAtelier: (open: boolean) => void;
  setVeille: (id: string | null) => void;
  pushBanner: (banner: Banner) => void;
  clearBanner: () => void;
  importData: (data: {
    blocks: Block[];
    rituals: Ritual[];
    displayName?: string;
    sound?: boolean;
    quietStart?: number | null;
    quietEnd?: number | null;
  }) => void;
};

function pruneFired(fired: Record<string, true>, blocks: Block[]): Record<string, true> {
  const ids = new Set(blocks.map((b) => b.id));
  const next: Record<string, true> = {};
  for (const key of Object.keys(fired)) {
    const id = key.split(":")[0];
    if (ids.has(id)) next[key] = true;
  }
  return next;
}

export const useNox = create<NoxState>()(
  persist(
    (set, get) => ({
      hydrated: false,
      blocks: [],
      rituals: [],
      alarms: [],
      holds: {},
      ring: null,
      seeded: false,
      sound: true,
      quietStart: null,
      quietEnd: null,
      displayName: "",
      fired: {},
      anchor: "",
      selected: "",
      view: "now",
      composer: null,
      atelier: false,
      veilleId: null,
      banner: null,
      setHydrated: (hydrated) => set({ hydrated }),
      seedDemo: () => {
        const today = isoDate(new Date());
        const demo = createDemo(new Date());
        set({
          ...demo,
          seeded: true,
          anchor: today,
          selected: today,
          fired: {},
          view: "now",
          composer: null,
          veilleId: null,
        });
      },
      resetDemo: () => {
        const today = isoDate(new Date());
        const demo = createDemo(new Date());
        set({
          blocks: demo.blocks,
          rituals: demo.rituals,
          seeded: true,
          anchor: today,
          selected: today,
          fired: {},
          view: "now",
        });
      },
      blankSlate: () => {
        const today = isoDate(new Date());
        set({
          blocks: [],
          rituals: [],
          alarms: [],
          holds: {},
          ring: null,
          seeded: true,
          fired: {},
          anchor: today,
          selected: today,
          veilleId: null,
          composer: null,
        });
      },
      setView: (view) => set({ view }),
      shiftWeek: (dir) => {
        const current = get().selected || get().anchor || isoDate(new Date());
        const next = addDays(current, 7 * dir);
        set({ anchor: next, selected: next });
      },
      jumpTo: (iso) => set({ anchor: iso, selected: iso }),
      setSelected: (selected) => set({ selected }),
      openComposer: (composer) => set({ composer, atelier: false, veilleId: null }),
      closeComposer: () => set({ composer: null }),
      saveBlock: (block) =>
        set((s) => {
          const exists = s.blocks.some((b) => b.id === block.id);
          const blocks = exists ? s.blocks.map((b) => (b.id === block.id ? block : b)) : [...s.blocks, block];
          return { blocks, selected: block.date, anchor: block.date, composer: null, fired: pruneFired(s.fired, blocks) };
        }),
      deleteBlock: (id) =>
        set((s) => {
          const blocks = s.blocks.filter((b) => b.id !== id);
          return { blocks, composer: null, veilleId: s.veilleId === id ? null : s.veilleId, fired: pruneFired(s.fired, blocks) };
        }),
      toggleDone: (id) =>
        set((s) => ({
          blocks: s.blocks.map((b) => (b.id === id ? { ...b, done: !b.done } : b)),
        })),
      saveAlarm: (alarm) =>
        set((s) => {
          const exists = s.alarms.some((a) => a.id === alarm.id);
          return {
            alarms: exists ? s.alarms.map((a) => (a.id === alarm.id ? alarm : a)) : [...s.alarms, alarm],
            ring: null,
          };
        }),
      deleteAlarm: (id) =>
        set((s) => {
          const holds = { ...s.holds };
          delete holds[id];
          return { alarms: s.alarms.filter((a) => a.id !== id), holds, ring: s.ring?.alarmId === id ? null : s.ring };
        }),
      toggleAlarm: (id) =>
        set((s) => ({
          alarms: s.alarms.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a)),
        })),
      raiseRing: (ring) => set({ ring }),
      dismissRing: () => {
        const ring = get().ring;
        if (!ring) return;
        set((s) => {
          const alarms =
            ring.alarmId && s.alarms.some((a) => a.id === ring.alarmId && a.weekdays.length === 0)
              ? s.alarms.map((a) => (a.id === ring.alarmId ? { ...a, enabled: false } : a))
              : s.alarms;
          const holds = { ...s.holds };
          if (ring.alarmId) delete holds[ring.alarmId];
          return { alarms, holds, fired: { ...s.fired, [ring.key]: true }, ring: null };
        });
      },
      snoozeRing: () => {
        const ring = get().ring;
        if (!ring) return;
        const until = Date.now() + ring.snoozeMin * 60_000;
        const holdKey = ring.alarmId ?? ring.key;
        set((s) => ({
          holds: { ...s.holds, [holdKey]: until },
          fired: { ...s.fired, [ring.key]: true },
          ring: null,
        }));
      },
      saveRitual: (ritual) =>
        set((s) => {
          const exists = s.rituals.some((r) => r.id === ritual.id);
          return {
            rituals: exists ? s.rituals.map((r) => (r.id === ritual.id ? ritual : r)) : [...s.rituals, ritual],
            composer: null,
          };
        }),
      deleteRitual: (id) =>
        set((s) => ({
          rituals: s.rituals.filter((r) => r.id !== id),
          composer: null,
        })),
      toggleRitual: (id) =>
        set((s) => ({
          rituals: s.rituals.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)),
        })),
      depositRituals: () => {
        const s = get();
        const dates = weekDates(s.anchor || s.selected || isoDate(new Date()));
        const { blocks, added } = materialize(s.rituals, dates, s.blocks);
        set({ blocks });
        return added;
      },
      copyPreviousWeek: () => {
        const s = get();
        const dates = weekDates(s.anchor || s.selected || isoDate(new Date()));
        const prev = new Set(dates.map((d) => addDays(d, -7)));
        const incoming = shiftBlocks(
          s.blocks.filter((b) => prev.has(b.date)),
          7,
        );
        const { blocks, added } = mergeBlocks(s.blocks, incoming);
        set({ blocks });
        return added;
      },
      clearWeek: () => {
        const s = get();
        const dates = new Set(weekDates(s.anchor || s.selected || isoDate(new Date())));
        const blocks = s.blocks.filter((b) => !dates.has(b.date));
        set({ blocks, fired: pruneFired(s.fired, blocks) });
      },
      markFired: (key) => set((s) => ({ fired: { ...s.fired, [key]: true } })),
      setSound: (sound) => set({ sound }),
      setQuiet: (quietStart, quietEnd) => set({ quietStart, quietEnd }),
      setDisplayName: (displayName) => set({ displayName: displayName.slice(0, 40) }),
      setAtelier: (atelier) => set({ atelier, composer: atelier ? null : get().composer }),
      setVeille: (veilleId) => set({ veilleId, composer: null }),
      pushBanner: (banner) => set({ banner }),
      clearBanner: () => set({ banner: null }),
      importData: (data) => {
        const today = isoDate(new Date());
        set({
          blocks: data.blocks,
          rituals: data.rituals,
          seeded: true,
          fired: {},
          anchor: today,
          selected: today,
          displayName: data.displayName ?? get().displayName,
          sound: data.sound ?? get().sound,
          quietStart: data.quietStart === undefined ? get().quietStart : data.quietStart,
          quietEnd: data.quietEnd === undefined ? get().quietEnd : data.quietEnd,
          composer: null,
          veilleId: null,
        });
      },
    }),
    {
      name: "nox-agenda-v2",
      skipHydration: true,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        blocks: s.blocks,
        rituals: s.rituals,
        alarms: s.alarms,
        holds: s.holds,
        seeded: s.seeded,
        sound: s.sound,
        quietStart: s.quietStart,
        quietEnd: s.quietEnd,
        displayName: s.displayName,
        fired: s.fired,
        anchor: s.anchor,
        selected: s.selected,
      }),
    },
  ),
);
