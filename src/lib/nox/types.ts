export const SUBJECT_COLORS = ["#e4a15a", "#d8c4a0", "#8ea58a", "#7f97ab", "#c4896a", "#a894c4", "#6f8f86", "#c46b6b"] as const;

export const ALERT_CHOICES = [0, 5, 10, 15, 20, 30, 45, 60] as const;

export type SlotKind = "cours" | "activite";

export type Subject = {
  id: string;
  name: string;
  short: string;
  color: string;
  teacher: string;
  room: string;
  note: string;
};

export type Template = {
  id: string;
  kind: SlotKind;
  title: string;
  subjectId?: string;
  weekdays: number[];
  startMin: number;
  endMin: number;
  place: string;
  note: string;
  alerts: number[];
  eve: boolean;
  enabled: boolean;
};

export type OneOff = {
  id: string;
  title: string;
  date: string;
  startMin: number;
  endMin: number;
  place: string;
  note: string;
  alerts: number[];
  eve: boolean;
  color: string;
};

export type Skip = {
  templateId: string;
  date: string;
};

export type Entry = {
  id: string;
  source: "template" | "once";
  templateId?: string;
  oneOffId?: string;
  kind: SlotKind | "ponctuel";
  title: string;
  short: string;
  color: string;
  date: string;
  startMin: number;
  endMin: number;
  place: string;
  note: string;
  teacher: string;
  alerts: number[];
  eve: boolean;
  subjectId?: string;
  cancelled: boolean;
};

export type ToneId = "device" | "cloche" | "pouls" | "bois" | "brume";

export type Ring = {
  key: string;
  title: string;
  detail: string;
  tone: ToneId;
  crescendo: boolean;
  vibrate: boolean;
  snoozeMin: number;
  silent: boolean;
};

export type View = "week" | "day" | "base";

export type EditorState =
  | { type: "slot"; id?: string; date?: string; startMin?: number; endMin?: number; kind?: SlotKind | "ponctuel" }
  | { type: "subject"; id?: string }
  | null;
