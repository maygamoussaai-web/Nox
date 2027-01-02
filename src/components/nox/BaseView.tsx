import { Plus } from "lucide-react";
import { useNox } from "@/lib/nox/store";
import { SUBJECT_COLORS } from "@/lib/nox/types";
import { fmtMin, WEEKDAY_SHORT } from "@/lib/nox/time";
import { btnEmber, btnGhost } from "./classes";

export function BaseView() {
  const subjects = useNox((s) => s.subjects);
  const templates = useNox((s) => s.templates);
  const openEditor = useNox((s) => s.openEditor);
  const toggleTemplate = useNox((s) => s.toggleTemplate);

  const cours = templates.filter((t) => t.kind === "cours").sort((a, b) => a.startMin - b.startMin);
  const activites = templates.filter((t) => t.kind === "activite").sort((a, b) => a.startMin - b.startMin);

  return (
    <div className="mx-auto max-w-2xl">
      <p className="text-xs tracking-widest text-mist uppercase">Semaine type</p>
      <h1 className="mt-2 font-serif text-4xl italic md:text-5xl">Base</h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-mist">
        Définis tes matières et ton emploi du temps qui se répète chaque semaine. Les alertes partent automatiquement
        sauf si tu annules une occurrence.
      </p>

      <section className="mt-10">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-serif text-2xl italic">Matières</h2>
          <button type="button" className={btnGhost} onClick={() => openEditor({ type: "subject" })}>
            <Plus className="size-4" strokeWidth={1.5} />
            Matière
          </button>
        </div>
        <ul className="mt-4 space-y-2">
          {subjects.length === 0 ? (
            <li className="rounded-2xl bg-ink px-4 py-6 text-center text-sm text-mist ring-1 ring-bone/10">
              Ajoute Maths, Français, Anglais…
            </li>
          ) : (
            subjects.map((subject) => (
              <li key={subject.id}>
                <button
                  type="button"
                  className="flex w-full items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-left ring-1 ring-bone/10"
                  onClick={() => openEditor({ type: "subject", id: subject.id })}
                >
                  <span className="size-3 rounded-full" style={{ background: subject.color || SUBJECT_COLORS[0] }} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{subject.name}</span>
                    <span className="text-xs text-mist">
                      {[subject.short, subject.teacher, subject.room].filter(Boolean).join(" · ") || "Sans détail"}
                    </span>
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
      </section>

      <section className="mt-10">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-serif text-2xl italic">Cours récurrents</h2>
          <button
            type="button"
            className={btnEmber}
            onClick={() => openEditor({ type: "slot", kind: "cours", startMin: 8 * 60, endMin: 9 * 60 })}
          >
            <Plus className="size-4" strokeWidth={1.5} />
            Cours
          </button>
        </div>
        <TemplateList items={cours} subjects={subjects} onToggle={toggleTemplate} onEdit={(id) => openEditor({ type: "slot", id, kind: "cours" })} />
      </section>

      <section className="mt-10">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-serif text-2xl italic">Activités hebdo</h2>
          <button
            type="button"
            className={btnEmber}
            onClick={() => openEditor({ type: "slot", kind: "activite", startMin: 17 * 60, endMin: 18 * 60 })}
          >
            <Plus className="size-4" strokeWidth={1.5} />
            Activité
          </button>
        </div>
        <TemplateList items={activites} subjects={subjects} onToggle={toggleTemplate} onEdit={(id) => openEditor({ type: "slot", id, kind: "activite" })} />
      </section>
    </div>
  );
}

function TemplateList({
  items,
  subjects,
  onToggle,
  onEdit,
}: {
  items: ReturnType<typeof useNox.getState>["templates"];
  subjects: ReturnType<typeof useNox.getState>["subjects"];
  onToggle: (id: string) => void;
  onEdit: (id: string) => void;
}) {
  if (items.length === 0) {
    return (
      <p className="mt-4 rounded-2xl bg-ink px-4 py-6 text-center text-sm text-mist ring-1 ring-bone/10">
        Rien pour l’instant.
      </p>
    );
  }
  return (
    <ul className="mt-4 space-y-2">
      {items.map((item) => {
        const subject = subjects.find((s) => s.id === item.subjectId);
        const title = item.kind === "cours" ? subject?.name || item.title : item.title;
        return (
          <li key={item.id} className={!item.enabled ? "opacity-45" : ""}>
            <div className="flex items-center gap-2 rounded-2xl bg-ink px-3 py-3 ring-1 ring-bone/10">
              <button type="button" className="min-w-0 flex-1 text-left" onClick={() => onEdit(item.id)}>
                <p className="truncate font-medium">{title || "Sans titre"}</p>
                <p className="text-xs tabular-nums text-mist">
                  {fmtMin(item.startMin)} – {fmtMin(item.endMin)} ·{" "}
                  {item.weekdays.map((d) => WEEKDAY_SHORT[d].slice(0, 2)).join(" ")}
                  {item.alerts.length ? ` · alerte` : ""}
                  {item.eve ? " · veille" : ""}
                </p>
              </button>
              <button
                type="button"
                role="switch"
                aria-checked={item.enabled}
                onClick={() => onToggle(item.id)}
                className={`relative h-8 w-12 shrink-0 rounded-full ${item.enabled ? "bg-ember" : "bg-bone/15"}`}
              >
                <span
                  className={`absolute top-1 left-1 size-6 rounded-full bg-void transition-transform ${
                    item.enabled ? "translate-x-4" : ""
                  }`}
                />
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
