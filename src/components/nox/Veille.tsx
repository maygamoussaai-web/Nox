import { useEffect, useRef } from "react";
import { chime } from "@/lib/nox/sound";
import { useNox } from "@/lib/nox/store";
import { fmtMin, fmtRemainClock, nowSeconds } from "@/lib/nox/time";
import { btnGhost } from "./classes";

export function Veille({ now }: { now: Date }) {
  const veilleId = useNox((s) => s.veilleId);
  const setVeille = useNox((s) => s.setVeille);
  const block = useNox((s) => s.blocks.find((b) => b.id === s.veilleId));
  const sound = useNox((s) => s.sound);
  const ended = useRef(false);
  const remain = block ? block.endMin * 60 - nowSeconds(now) : 0;
  const closed = Boolean(block) && remain <= 0;

  useEffect(() => {
    ended.current = false;
  }, [veilleId]);

  useEffect(() => {
    if (!veilleId) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setVeille(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [veilleId, setVeille]);

  useEffect(() => {
    if (!block || !closed || ended.current) return;
    ended.current = true;
    if (sound) chime();
  }, [block, closed, sound]);

  if (!veilleId || !block) return null;

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-void px-6 py-10 text-bone">
      <p className="text-xs tracking-widest text-mist uppercase">Veille</p>
      <h1 className="mt-4 max-w-3xl font-serif text-4xl italic md:text-6xl">{block.title}</h1>
      <p className="mt-3 text-sm text-mist">
        {fmtMin(block.startMin)} – {fmtMin(block.endMin)}
        {block.place ? ` · ${block.place}` : ""}
      </p>
      <div className="flex flex-1 flex-col items-center justify-center">
        <p className="font-serif text-7xl tabular-nums md:text-8xl">{closed ? "00:00" : fmtRemainClock(remain)}</p>
        <p className="mt-4 text-mist">{closed ? "Intervalle clos." : "Reste dans le noir. Une seule chose."}</p>
      </div>
      {block.note ? <p className="mx-auto max-w-md text-center text-sm leading-relaxed text-mist">{block.note}</p> : null}
      <div className="mt-8 flex justify-center">
        <button type="button" className={btnGhost} onClick={() => setVeille(null)}>
          Quitter la veille
        </button>
      </div>
    </div>
  );
}
