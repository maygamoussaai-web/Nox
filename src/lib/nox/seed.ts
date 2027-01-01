import { materialize } from "./agenda";
import type { Block, Kind, Ritual } from "./types";
import { isoDate, weekDates } from "./time";

function ritual(
  id: string,
  title: string,
  weekdays: number[],
  startMin: number,
  endMin: number,
  kind: Kind,
  alerts: number[],
  place: string,
  note: string,
): Ritual {
  return { id, title, note, place, weekdays, startMin, endMin, kind, alerts, enabled: true };
}

function unique(
  date: string,
  title: string,
  startMin: number,
  endMin: number,
  kind: Kind,
  place: string,
  note: string,
  alerts: number[] = [],
): Block {
  return {
    id: crypto.randomUUID(),
    title,
    note,
    place,
    date,
    startMin,
    endMin,
    kind,
    alerts,
    done: false,
  };
}

const h = (hour: number, min = 0) => hour * 60 + min;

export function createDemo(today: Date): { rituals: Ritual[]; blocks: Block[] } {
  const week = weekDates(isoDate(today));
  const rituals: Ritual[] = [
    ritual("rit-eau", "Eau & lumière", [0, 1, 2, 3, 4], h(7, 10), h(7, 40), "rituel", [0], "Maison", "Verre d'eau, fenêtre ouverte, rien d'autre."),
    ritual("rit-profond", "Profondeur", [0, 1, 2, 3, 4], h(8), h(9, 30), "focus", [10, 0], "Bureau", "Un seul sujet. Téléphone dans l'autre pièce."),
    ritual("rit-marche", "Marche sans écouteurs", [0, 2, 4], h(12, 30), h(13, 10), "corps", [15], "Dehors", "Quarante minutes, pas de podcast."),
    ritual("rit-journal", "Journal de bord", [0, 1, 2, 3, 4, 5, 6], h(21, 20), h(21, 50), "rituel", [10], "Maison", "Trois lignes suffisent. Ce qui a compté."),
    ritual("rit-lecture", "Lecture, un chapitre", [0, 1, 2, 3, 4, 5, 6], h(22, 30), h(23, 10), "perso", [5], "Fauteuil", "Un livre. Pas l'écran."),
  ];

  const [mon, tue, wed, thu, fri, sat, sun] = week;
  const uniques: Block[] = [
    unique(mon, "Cartographie de la semaine", h(9, 45), h(11, 15), "travail", "Bureau", "Ce qui doit bouger, ce qui peut attendre.", [15]),
    unique(mon, "Atelier long", h(14), h(16), "travail", "Bureau", "Bloc protégé. Pas de réunions dedans.", [10]),
    unique(mon, "Correspondance", h(16, 30), h(17, 15), "perso", "Maison", "Réponses courtes, une par une."),
    unique(mon, "Cuisine lente", h(18, 45), h(19, 45), "repos", "Cuisine", "Un plat, pas une performance."),
    unique(tue, "Point bref", h(9, 45), h(10, 30), "travail", "Bureau", "Quinze minutes de parole, le reste par écrit.", [10]),
    unique(tue, "Écriture sans filet", h(10, 45), h(12), "focus", "Bureau", "Brouillon seulement. Pas de correction.", [10]),
    unique(tue, "Révision calme", h(14, 30), h(16), "travail", "Bureau", "Relire ce qui a été promis."),
    unique(tue, "Mobilité au sol", h(17, 30), h(18, 15), "corps", "Maison", "Hanches, dos, souffle."),
    unique(tue, "Appel à voix basse", h(20), h(20, 40), "perso", "Maison", "Une personne. Pas un groupe."),
    unique(wed, "Bloc protégé", h(9, 45), h(12), "travail", "Bureau", "La chose difficile, pendant que la tête est claire.", [15]),
    unique(wed, "Courses précises", h(14), h(15), "perso", "Ville", "Liste courte. Rentrer."),
    unique(wed, "Lecture de fond", h(15, 30), h(17), "focus", "Bureau", "Un texte long, annoté à la main.", [10]),
    unique(wed, "Bain ou rien", h(18, 30), h(19, 15), "repos", "Maison", "Chaleur, silence, sortie."),
    unique(thu, "Décisions en attente", h(9, 45), h(11), "travail", "Bureau", "Trois décisions, pas douze.", [10]),
    unique(thu, "Prototype", h(11, 15), h(12, 15), "focus", "Bureau", "Une version petite, visible.", [5]),
    unique(thu, "Revue croisée", h(14), h(15, 30), "travail", "Bureau", "Montrer tôt. Corriger sans théâtre."),
    unique(thu, "Escalier", h(16), h(16, 40), "corps", "Dehors", "Monter. Descendre. Encore."),
    unique(thu, "Table", h(19, 30), h(20, 30), "perso", "Ville", "Dîner. Laisser le téléphone dans la poche."),
    unique(fri, "Clore les boucles", h(9, 45), h(11, 30), "travail", "Bureau", "Ce qui doit partir avant le week-end.", [15]),
    unique(fri, "Notes de la semaine", h(14), h(15), "focus", "Bureau", "Ce qui a tenu. Ce qui a fui."),
    unique(fri, "Ville sans but", h(16), h(17, 30), "perso", "Dehors", "Marcher jusqu'à changer de quartier."),
    unique(fri, "Dîner long", h(19), h(20, 30), "repos", "Maison", "Deux services. Aucune hâte."),
    unique(sat, "Sortie longue", h(9), h(10, 30), "corps", "Dehors", "Plus loin que d'habitude.", [20]),
    unique(sat, "Marché", h(11), h(12, 30), "perso", "Ville", "Acheter peu, choisir bien."),
    unique(sat, "Projet lent", h(15), h(17), "focus", "Maison", "Le travail qui n'a pas de deadline."),
    unique(sat, "Cuisine pour demain", h(18, 30), h(19, 30), "repos", "Cuisine", "Préparer, pour ne rien décider dimanche."),
    unique(sun, "Silence & café", h(9, 30), h(10, 30), "rituel", "Maison", "Pas d'écran avant la tasse vide."),
    unique(sun, "Famille", h(11), h(12, 30), "perso", "Dehors", "Présence, pas programme."),
    unique(sun, "Préparer lundi", h(15), h(16, 30), "focus", "Bureau", "Trois intentions. Pas un plan militaire.", [15]),
    unique(sun, "Rien de productif", h(17), h(18), "repos", "Maison", "Le vide est au programme."),
  ];

  return { rituals, blocks: materialize(rituals, week, uniques).blocks };
}
