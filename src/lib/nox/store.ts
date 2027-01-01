import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { EditorState, OneOff, Ring, Skip, Subject, Template, View } from "./types";
import { addDays, isoDate, weekDates } from "./time";

type NoxState = {
  hydrated: boolean;
  subjects: Subject[];
  templates: Template[];
  oneOffs: OneOff[];
  skips: Skip[];
  holds: Record<string, number>;
  ring: Ring | null;
  fired: Record<string, true>;
  sound: boolean;
  displayName: string;
  anchor: string;
  selected: string;
  view: View;
  editor: EditorState;
  settings: boolean;
  setHydrated: (value: boolean) => void;
  blankSlate: () => void;
  setView: (view: View) => void;
  shiftWeek: (dir: -1 | 1) => void;
  jumpTo: (iso: string) => void;
  setSelected: (iso: string) => void;
  openEditor: (editor: EditorState) => void;
  closeEditor: () => void;
  setSettings: (open: boolean) => void;
  saveSubject: (subject: Subject) => void;
  deleteSubject: (id: string) => void;
  saveTemplate: (template: Template) => void;
  deleteTemplate: (id: string) => void;
  toggleTemplate: (id: string) => void;
  saveOneOff: (item: OneOff) => void;
  deleteOneOff: (id: string) => void;
  skipOccurrence: (templateId: string, date: string) => void;
  unskipOccurrence: (templateId: string, date: string) => void;
  raiseRing: (ring: Ring) => void;
  dismissRing: () => void;
  snoozeRing: () => void;
  markFired: (key: string) => void;
  setSound: (sound: boolean) => void;
  setDisplayName: (name: string) => void;
};

function todayPair() {
  const today = isoDate(new Date());
  return { anchor: today, selected: today };
}

export const useNox = create<NoxState>()(
  persist(
    (set, get) => ({
      hydrated: false,
      subjects: [],
      templates: [],
      oneOffs: [],
      skips: [],
      holds: {},
      ring: null,
      fired: {},
      sound: true,
      displayName: "",
      anchor: "",
      selected: "",
      view: "week",
      editor: null,
      settings: false,
      setHydrated: (hydrated) => set({ hydrated }),
      blankSlate: () =>
        set({
          subjects: [],
          templates: [],
          oneOffs: [],
          skips: [],
          holds: {},
          ring: null,
          fired: {},
          editor: null,
          ...todayPair(),
        }),
      setView: (view) => set({ view, settings: false }),
      shiftWeek: (dir) => {
        const current = get().selected || get().anchor || isoDate(new Date());
        const next = addDays(current, 7 * dir);
        set({ anchor: next, selected: next });
      },
      jumpTo: (iso) => set({ anchor: iso, selected: iso }),
      setSelected: (selected) => set({ selected }),
      openEditor: (editor) => set({ editor, settings: false }),
      closeEditor: () => set({ editor: null }),
      setSettings: (settings) => set({ settings, editor: settings ? null : get().editor }),
      saveSubject: (subject) =>
        set((s) => {
          const exists = s.subjects.some((item) => item.id === subject.id);
          return {
            subjects: exists
              ? s.subjects.map((item) => (item.id === subject.id ? subject : item))
              : [...s.subjects, subject],
            editor: null,
          };
        }),
      deleteSubject: (id) =>
        set((s) => ({
          subjects: s.subjects.filter((item) => item.id !== id),
          templates: s.templates.map((item) =>
            item.subjectId === id ? { ...item, subjectId: undefined } : item,
          ),
          editor: null,
        })),
      saveTemplate: (template) =>
        set((s) => {
          const exists = s.templates.some((item) => item.id === template.id);
          return {
            templates: exists
              ? s.templates.map((item) => (item.id === template.id ? template : item))
              : [...s.templates, template],
            editor: null,
          };
        }),
      deleteTemplate: (id) =>
        set((s) => ({
          templates: s.templates.filter((item) => item.id !== id),
          skips: s.skips.filter((item) => item.templateId !== id),
          editor: null,
        })),
      toggleTemplate: (id) =>
        set((s) => ({
          templates: s.templates.map((item) =>
            item.id === id ? { ...item, enabled: !item.enabled } : item,
          ),
        })),
      saveOneOff: (item) =>
        set((s) => {
          const exists = s.oneOffs.some((row) => row.id === item.id);
          return {
            oneOffs: exists
              ? s.oneOffs.map((row) => (row.id === item.id ? item : row))
              : [...s.oneOffs, item],
            selected: item.date,
            anchor: item.date,
            editor: null,
          };
        }),
      deleteOneOff: (id) =>
        set((s) => ({
          oneOffs: s.oneOffs.filter((item) => item.id !== id),
          editor: null,
        })),
      skipOccurrence: (templateId, date) =>
        set((s) => {
          if (s.skips.some((item) => item.templateId === templateId && item.date === date)) return s;
          return { skips: [...s.skips, { templateId, date }] };
        }),
      unskipOccurrence: (templateId, date) =>
        set((s) => ({
          skips: s.skips.filter((item) => !(item.templateId === templateId && item.date === date)),
        })),
      raiseRing: (ring) => set({ ring }),
      dismissRing: () => {
        const ring = get().ring;
        if (!ring) return;
        set((s) => ({ fired: { ...s.fired, [ring.key]: true }, ring: null }));
      },
      snoozeRing: () => {
        const ring = get().ring;
        if (!ring) return;
        const until = Date.now() + ring.snoozeMin * 60_000;
        set((s) => ({
          holds: { ...s.holds, [ring.key]: until },
          fired: { ...s.fired, [ring.key]: true },
          ring: null,
        }));
      },
      markFired: (key) => set((s) => ({ fired: { ...s.fired, [key]: true } })),
      setSound: (sound) => set({ sound }),
      setDisplayName: (displayName) => set({ displayName: displayName.slice(0, 40) }),
    }),
    {
      name: "nox-school-v1",
      skipHydration: true,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        subjects: s.subjects,
        templates: s.templates,
        oneOffs: s.oneOffs,
        skips: s.skips,
        holds: s.holds,
        fired: s.fired,
        sound: s.sound,
        displayName: s.displayName,
        anchor: s.anchor,
        selected: s.selected,
      }),
    },
  ),
);
