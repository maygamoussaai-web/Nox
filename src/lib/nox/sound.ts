import type { ToneId } from "./types";

let ctx: AudioContext | null = null;
let loopTimer: number | null = null;
let loopGain: GainNode | null = null;
let vibeTimer: number | null = null;

const PATTERNS: Record<ToneId, { wave: OscillatorType; a: number; b: number; gap: number }> = {
  device: { wave: "square", a: 880, b: 1174.6, gap: 0.42 },
  cloche: { wave: "sine", a: 523.25, b: 783.99, gap: 0.85 },
  pouls: { wave: "triangle", a: 174.61, b: 349.23, gap: 1.05 },
  bois: { wave: "sine", a: 329.63, b: 440, gap: 0.62 },
  brume: { wave: "sine", a: 220, b: 277.18, gap: 1.4 },
};

function audioCtor(): typeof AudioContext | null {
  if (typeof window === "undefined") return null;
  return window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext ?? null;
}

export function unlockSound(): void {
  const AC = audioCtor();
  if (!AC) return;
  if (!ctx) ctx = new AC();
  if (ctx.state === "suspended") void ctx.resume();
}

function beep(context: AudioContext, dest: AudioNode, freq: number, when: number, dur: number, peak: number, wave: OscillatorType) {
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = wave;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.001, peak), when + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  osc.connect(gain);
  gain.connect(dest);
  osc.start(when);
  osc.stop(when + dur + 0.02);
}

export function chime(): void {
  unlockSound();
  if (!ctx) return;
  const t = ctx.currentTime;
  beep(ctx, ctx.destination, 392, t, 0.55, 0.05, "sine");
  beep(ctx, ctx.destination, 523.25, t + 0.14, 0.6, 0.05, "sine");
}

export function previewTone(tone: ToneId): void {
  unlockSound();
  if (!ctx) return;
  const pattern = PATTERNS[tone];
  const t = ctx.currentTime;
  const peak = tone === "device" ? 0.09 : 0.07;
  beep(ctx, ctx.destination, pattern.a, t, 0.18, peak, pattern.wave);
  beep(ctx, ctx.destination, pattern.b, t + 0.22, 0.22, peak, pattern.wave);
}

export function startAlarmLoop(tone: ToneId, crescendo: boolean): void {
  stopAlarmLoop();
  unlockSound();
  if (!ctx) return;
  const context = ctx;
  const master = context.createGain();
  master.gain.value = crescendo ? 0.015 : tone === "device" ? 0.11 : 0.08;
  master.connect(context.destination);
  loopGain = master;
  if (crescendo) {
    master.gain.cancelScheduledValues(context.currentTime);
    master.gain.setValueAtTime(0.012, context.currentTime);
    master.gain.linearRampToValueAtTime(tone === "device" ? 0.14 : 0.1, context.currentTime + 18);
  }
  const pattern = PATTERNS[tone];
  const tick = () => {
    if (!ctx || loopGain !== master) return;
    const t = ctx.currentTime;
    const peak = tone === "device" ? 0.55 : 0.4;
    beep(ctx, master, pattern.a, t, 0.16, peak, pattern.wave);
    beep(ctx, master, pattern.b, t + 0.2, 0.18, peak, pattern.wave);
  };
  tick();
  loopTimer = window.setInterval(tick, pattern.gap * 1000);
}

export function stopAlarmLoop(): void {
  if (loopTimer != null) {
    window.clearInterval(loopTimer);
    loopTimer = null;
  }
  if (loopGain) {
    loopGain.disconnect();
    loopGain = null;
  }
}

export function vibrateAlert(): void {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    navigator.vibrate([180, 80, 180, 400]);
  }
}

export function startVibrateLoop(): void {
  stopVibrateLoop();
  vibrateAlert();
  vibeTimer = window.setInterval(vibrateAlert, 1400);
}

export function stopVibrateLoop(): void {
  if (vibeTimer != null) {
    window.clearInterval(vibeTimer);
    vibeTimer = null;
  }
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") navigator.vibrate(0);
}

export async function requestAlerts(): Promise<"granted" | "denied" | "unsupported"> {
  if (typeof Notification === "undefined") return "unsupported";
  try {
    const res = await Notification.requestPermission();
    return res === "granted" ? "granted" : "denied";
  } catch {
    return "denied";
  }
}

export function notify(title: string, body: string): void {
  if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
  try {
    new Notification(title, { body, silent: false });
  } catch {
    /* the full-screen ringer still carries the alert */
  }
}

export function notificationPermission(): NotificationPermission | "unsupported" {
  if (typeof Notification === "undefined") return "unsupported";
  return Notification.permission;
}
