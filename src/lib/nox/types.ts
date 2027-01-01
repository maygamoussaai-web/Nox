export const KIND_IDS = ["focus", "travail", "corps", "perso", "repos", "rituel"] as const;

export type Kind = (typeof KIND_IDS)[number];

export const TONE_IDS = ["device", "cloche", "pouls", "bois", "brume"] as const;

export type ToneId = (typeof TONE_IDS)[number];

export const SNOOZE_CHOICES = [5, 10, 15, 30] as const;

export type Alarm = {
  id: string;
  label: string;
  minute: number;
  weekdays: number[];
  enabled: boolean;
  tone: ToneId;
  crescendo: boolean;
  vibrate: boolean;
  snoozeMin: number;
};

export type Ring = {
  key: string;
  title: string;
  detail: string;
  tone: ToneId;
  crescendo: boolean;
  vibrate: boolean;
  snoozeMin: number;
  silent: boolean;
  alarmId?: string;
};

export type Block = {
  id: string;
  title: string;
  note: string;
  place: string;
  date: string;
  startMin: number;
  endMin: number;
  kind: Kind;
  alerts: number[];
  done: boolean;
  ritualId?: string;
};

export type Ritual = {
  id: string;
  title: string;
  note: string;
  place: string;
  weekdays: number[];
  startMin: number;
  endMin: number;
  kind: Kind;
  alerts: number[];
  enabled: boolean;
};

export type View = "now" | "week" | "alarms" | "rituals";

export type ComposerState = {
  mode: "block" | "ritual";
  id?: string;
  date?: string;
  startMin?: number;
  endMin?: number;
};

export type Banner = {
  title: string;
  body: string;
  quiet: boolean;
};

export const ALERT_CHOICES = [0, 5, 10, 15, 30, 60] as const;

export const TONE_LABEL: Record<ToneId, string> = {
  device: "Téléphone",
  cloche: "Cloche",
  pouls: "Pouls",
  bois: "Bois",
  brume: "Brume",
};
