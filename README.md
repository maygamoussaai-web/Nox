# Nox — Emploi du temps scolaire

Application offline pour collège / lycée / fac :

- **Semaine** — grille de toute la semaine (cours + activités)
- **Jour** — aujourd’hui, prochain créneau, alerte « demain »
- **Base** — matières, cours récurrents, activités hebdomadaires
- **Alertes** — avant chaque cours (5–60 min) + notif la veille (~20 h)
- **Une fois** — activité ponctuelle à une date précise
- **Annuler un jour** — sans casser le modèle de la semaine

Tout reste sur l’appareil (localStorage). Sur Android, les alarmes natives utilisent la sonnerie système.

## Stack

React, Vite, TanStack Start, Tailwind, WebView Android.

## Dev

```bash
npm install
npm run dev
```
