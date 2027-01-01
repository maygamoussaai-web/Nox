import { Briefcase, Flame, HeartPulse, Moon, Repeat, UserRound } from "lucide-react";
import type { Kind } from "./types";

export const KINDS: {
  id: Kind;
  label: string;
  icon: typeof Flame;
  rail: string;
}[] = [
  { id: "focus", label: "Profondeur", icon: Flame, rail: "border-l-ember" },
  { id: "travail", label: "Travail", icon: Briefcase, rail: "border-l-bone/60" },
  { id: "corps", label: "Corps", icon: HeartPulse, rail: "border-l-bone/35" },
  { id: "perso", label: "Perso", icon: UserRound, rail: "border-l-mist" },
  { id: "repos", label: "Repos", icon: Moon, rail: "border-l-mist/50" },
  { id: "rituel", label: "Rituel", icon: Repeat, rail: "border-l-ember/70" },
];

export function kindMeta(id: Kind) {
  return KINDS.find((k) => k.id === id) ?? KINDS[0];
}
