import { useState } from "react";
import { useNox } from "@/lib/nox/store";
import { shortOf } from "@/lib/nox/plan";
import { ALERT_CHOICES, SUBJECT_COLORS, type OneOff, type SlotKind, type Template } from "@/lib/nox/types";
import { fmtMin, parseTimeValue, WEEKDAY_SHORT } from "@/lib/nox/time";
import { btnEmber, btnGhost, chipOff, chipOn } from "./classes";
import { Sheet } from "./Sheet";

export function EditorSheet() {
  const editor = useNox((s) => s.editor);
  const closeEditor = useNox((s) => s.closeEditor);
  if (!editor) return null;
  if (editor.type === "subject") return <SubjectEditor id={editor.id} onClose={closeEditor} />;
  return <SlotEditor state={editor} onClose={closeEditor} />;
}

function SubjectEditor({ id, onClose }: { id?: string; onClose: () => void }) {
  const subjects = useNox((s) => s.subjects);
  const saveSubject = useNox((s) => s.saveSubject);
  const deleteSubject = useNox((s) => s.deleteSubject);
  const existing = subjects.find((s) => s.id === id);
  const [name, setName] = useState(existing?.name ?? "");
  const [short, setShort] = useState(existing?.short ?? "");
  const [color, setColor] = useState(existing?.color ?? SUBJECT_COLORS[0]);
  const [teacher, setTeacher] = useState(existing?.teacher ?? "");
  const [room, setRoom] = useState(existing?.room ?? "");
  const [note, setNote] = useState(existing?.note ?? "");
  return (
    <Sheet title={existing ? "Matiere" : "Nouvelle matiere"} description="Nom, couleur, prof, salle." onClose={onClose} footer={<div className="flex flex-col gap-2"><button type="button" className={`${btnEmber} w-full`} disabled={!name.trim()} onClick={() => saveSubject({ id: existing?.id ?? crypto.randomUUID(), name: name.trim(), short: (short || shortOf(name)).slice(0, 8), color, teacher: teacher.trim(), room: room.trim(), note: note.trim() })}>Enregistrer</button>{existing ? <button type="button" className={`${btnGhost} w-full`} onClick={() => deleteSubject(existing.id)}>Supprimer</button> : null}</div>}>
      <label className="mt-4 block text-xs tracking-widest text-mist uppercase" htmlFor="sub-name">Nom</label>
      <input id="sub-name" className="field mt-2" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="Mathematiques" />
      <label className="mt-4 block text-xs tracking-widest text-mist uppercase" htmlFor="sub-short">Abrege</label>
      <input id="sub-short" className="field mt-2" value={short} maxLength={8} onChange={(e) => setShort(e.target.value)} placeholder="Maths" />
      <p className="mt-4 text-xs tracking-widest text-mist uppercase">Couleur</p>
      <div className="mt-2 flex flex-wrap gap-2">{SUBJECT_COLORS.map((c) => <button key={c} type="button" aria-label={c} onClick={() => setColor(c)} className={`size-9 rounded-full ${color === c ? "ring-2 ring-bone ring-offset-2 ring-offset-ink" : ""}`} style={{ background: c }} />)}</div>
      <label className="mt-4 block text-xs tracking-widest text-mist uppercase" htmlFor="sub-teacher">Prof</label>
      <input id="sub-teacher" className="field mt-2" value={teacher} maxLength={40} onChange={(e) => setTeacher(e.target.value)} />
      <label className="mt-4 block text-xs tracking-widest text-mist uppercase" htmlFor="sub-room">Salle</label>
      <input id="sub-room" className="field mt-2" value={room} maxLength={20} onChange={(e) => setRoom(e.target.value)} />
      <label className="mt-4 block text-xs tracking-widest text-mist uppercase" htmlFor="sub-note">Note</label>
      <textarea id="sub-note" className="field mt-2 min-h-20 resize-none" value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} />
    </Sheet>
  );
}

function SlotEditor({ state, onClose }: { state: NonNullable<Extract<ReturnType<typeof useNox.getState>["editor"], { type: "slot" }>>; onClose: () => void }) {
  const templates = useNox((s) => s.templates);
  const oneOffs = useNox((s) => s.oneOffs);
  const subjects = useNox((s) => s.subjects);
  const selected = useNox((s) => s.selected);
  const saveTemplate = useNox((s) => s.saveTemplate);
  const deleteTemplate = useNox((s) => s.deleteTemplate);
  const saveOneOff = useNox((s) => s.saveOneOff);
  const deleteOneOff = useNox((s) => s.deleteOneOff);
  const existingTemplate = state.id ? templates.find((t) => t.id === state.id) : undefined;
  const existingOnce = state.id ? oneOffs.find((t) => t.id === state.id) : undefined;
  const isOnce = state.kind === "ponctuel" || Boolean(existingOnce);
  const kind: SlotKind | "ponctuel" = isOnce ? "ponctuel" : existingTemplate?.kind || (state.kind === "activite" ? "activite" : "cours");
  const [mode, setMode] = useState<"recurring" | "once">(isOnce ? "once" : "recurring");
  const [title, setTitle] = useState(existingOnce?.title || existingTemplate?.title || "");
  const [subjectId, setSubjectId] = useState(existingTemplate?.subjectId || subjects[0]?.id || "");
  const [weekdays, setWeekdays] = useState<number[]>(existingTemplate?.weekdays || [0, 1, 2, 3, 4]);
  const [date, setDate] = useState(existingOnce?.date || state.date || selected || "");
  const [startMin, setStartMin] = useState(existingOnce?.startMin ?? existingTemplate?.startMin ?? state.startMin ?? 8 * 60);
  const [endMin, setEndMin] = useState(existingOnce?.endMin ?? existingTemplate?.endMin ?? state.endMin ?? 9 * 60);
  const [place, setPlace] = useState(existingOnce?.place || existingTemplate?.place || "");
  const [note, setNote] = useState(existingOnce?.note || existingTemplate?.note || "");
  const [alerts, setAlerts] = useState<number[]>(existingOnce?.alerts || existingTemplate?.alerts || [10]);
  const [eve, setEve] = useState(existingOnce?.eve ?? existingTemplate?.eve ?? true);
  const [slotKind, setSlotKind] = useState<SlotKind>(kind === "activite" ? "activite" : "cours");
  const invalid = endMin <= startMin || (mode === "recurring" && weekdays.length === 0) || (mode === "once" && !date) || (mode === "recurring" && slotKind === "cours" && !subjectId && !title.trim()) || (mode === "recurring" && slotKind === "activite" && !title.trim()) || (mode === "once" && !title.trim());
  function toggleAlert(value: number) { setAlerts((current) => current.includes(value) ? current.filter((v) => v !== value) : [...current, value].sort((a, b) => a - b)); }
  function save() {
    if (invalid) return;
    if (mode === "once") {
      const item: OneOff = { id: existingOnce?.id ?? crypto.randomUUID(), title: title.trim(), date, startMin, endMin, place: place.trim(), note: note.trim(), alerts, eve, color: existingOnce?.color || SUBJECT_COLORS[0] };
      saveOneOff(item);
      return;
    }
    const template: Template = { id: existingTemplate?.id ?? crypto.randomUUID(), kind: slotKind, title: title.trim() || subjects.find((s) => s.id === subjectId)?.name || "", subjectId: slotKind === "cours" ? subjectId || undefined : undefined, weekdays: [...weekdays].sort((a, b) => a - b), startMin, endMin, place: place.trim(), note: note.trim(), alerts, eve, enabled: existingTemplate?.enabled ?? true };
    saveTemplate(template);
  }
  return (
    <Sheet title={mode === "once" ? "Activite a venir" : slotKind === "cours" ? "Cours" : "Activite"} description={mode === "once" ? "Une seule date, avec ses alertes." : "Se repete chaque semaine tant que tu ne l annules pas."} onClose={onClose} footer={<div className="flex flex-col gap-2"><button type="button" className={`${btnEmber} w-full`} disabled={invalid} onClick={save}>Enregistrer</button>{existingTemplate ? <button type="button" className={`${btnGhost} w-full`} onClick={() => deleteTemplate(existingTemplate.id)}>Supprimer le modele</button> : null}{existingOnce ? <button type="button" className={`${btnGhost} w-full`} onClick={() => deleteOneOff(existingOnce.id)}>Supprimer</button> : null}</div>}>
      {!existingTemplate && !existingOnce ? <div className="mt-4 flex gap-2"><button type="button" className={mode === "recurring" ? chipOn : chipOff} onClick={() => setMode("recurring")}>Chaque semaine</button><button type="button" className={mode === "once" ? chipOn : chipOff} onClick={() => setMode("once")}>Une fois</button></div> : null}
      {mode === "recurring" ? (
        <>
          <div className="mt-4 flex gap-2"><button type="button" className={slotKind === "cours" ? chipOn : chipOff} onClick={() => setSlotKind("cours")}>Cours</button><button type="button" className={slotKind === "activite" ? chipOn : chipOff} onClick={() => setSlotKind("activite")}>Activite</button></div>
          {slotKind === "cours" ? (
            <><p className="mt-4 text-xs tracking-widest text-mist uppercase">Matiere</p><div className="mt-2 flex flex-wrap gap-2">{subjects.map((s) => <button key={s.id} type="button" className={subjectId === s.id ? chipOn : chipOff} onClick={() => setSubjectId(s.id)}>{s.name}</button>)}</div>{subjects.length === 0 ? <p className="mt-2 text-sm text-mist">Cree d abord une matiere dans Base.</p> : null}</>
          ) : (
            <><label className="mt-4 block text-xs tracking-widest text-mist uppercase" htmlFor="slot-title">Titre</label><input id="slot-title" className="field mt-2" value={title} maxLength={60} onChange={(e) => setTitle(e.target.value)} placeholder="Foot, musique" /></>
          )}
          <p className="mt-4 text-xs tracking-widest text-mist uppercase">Jours</p>
          <div className="mt-2 grid grid-cols-7 gap-1">{WEEKDAY_SHORT.map((label, index) => { const on = weekdays.includes(index); return <button key={label} type="button" onClick={() => setWeekdays((current) => on ? current.filter((d) => d !== index) : [...current, index].sort((a, b) => a - b))} className={`h-11 rounded-full text-xs ${on ? "bg-ember text-void" : "text-mist ring-1 ring-inset ring-bone/20"}`}>{label.slice(0, 2)}</button>; })}</div>
        </>
      ) : (
        <>
          <label className="mt-4 block text-xs tracking-widest text-mist uppercase" htmlFor="once-title">Titre</label>
          <input id="once-title" className="field mt-2" value={title} maxLength={60} onChange={(e) => setTitle(e.target.value)} />
          <label className="mt-4 block text-xs tracking-widest text-mist uppercase" htmlFor="once-date">Date</label>
          <input id="once-date" type="date" className="field mt-2" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />
        </>
      )}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <label className="block text-xs tracking-widest text-mist uppercase" htmlFor="slot-start">Debut<input id="slot-start" type="time" className="field mt-2 tabular-nums" value={fmtMin(Math.min(startMin, 23 * 60 + 59))} onChange={(e) => { const next = parseTimeValue(e.target.value); if (next != null) setStartMin(next); }} /></label>
        <label className="block text-xs tracking-widest text-mist uppercase" htmlFor="slot-end">Fin<input id="slot-end" type="time" className="field mt-2 tabular-nums" value={fmtMin(Math.min(endMin, 23 * 60 + 59))} onChange={(e) => { const next = parseTimeValue(e.target.value); if (next != null && next > 0) setEndMin(next); }} /></label>
      </div>
      <label className="mt-4 block text-xs tracking-widest text-mist uppercase" htmlFor="slot-place">Lieu</label>
      <input id="slot-place" className="field mt-2" value={place} maxLength={40} onChange={(e) => setPlace(e.target.value)} placeholder="Salle, terrain" />
      <p className="mt-4 text-xs tracking-widest text-mist uppercase">Alertes du jour</p>
      <div className="mt-2 flex flex-wrap gap-2">{ALERT_CHOICES.map((value) => <button key={value} type="button" className={alerts.includes(value) ? chipOn : chipOff} onClick={() => toggleAlert(value)}>{value === 0 ? "A l'heure" : `${value} min`}</button>)}</div>
      <div className="mt-4 flex items-center justify-between gap-4"><div><p className="text-sm">Notif la veille</p><p className="text-xs text-mist">Rappel vers 20 h la veille.</p></div><button type="button" role="switch" aria-checked={eve} onClick={() => setEve(!eve)} className={`relative h-8 w-12 rounded-full ${eve ? "bg-ember" : "bg-bone/15"}`}><span className={`absolute top-1 left-1 size-6 rounded-full bg-void transition-transform ${eve ? "translate-x-4" : ""}`} /></button></div>
      <label className="mt-4 block text-xs tracking-widest text-mist uppercase" htmlFor="slot-note">Note</label>
      <textarea id="slot-note" className="field mt-2 min-h-20 resize-none" value={note} maxLength={400} onChange={(e) => setNote(e.target.value)} />
    </Sheet>
  );
}
