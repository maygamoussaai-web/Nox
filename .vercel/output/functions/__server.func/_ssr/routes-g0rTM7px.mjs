import { i as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { a as Repeat, c as HeartPulse, d as ChevronRight, f as ChevronLeft, g as Bell, h as Briefcase, i as SlidersHorizontal, l as Flame, m as CalendarRange, n as UserRound, o as Moon, p as Check, s as MapPin, t as X, u as Clock } from "../_libs/lucide-react.mjs";
import { n as persist, r as create, t as createJSONStorage } from "../_libs/zustand.mjs";
import { a as DialogOverlay, i as DialogDescription, n as DialogClose, o as DialogPortal, r as DialogContent, s as DialogTitle, t as Dialog } from "../_libs/@radix-ui/react-dialog+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-g0rTM7px.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ctx = null;
function audioCtor() {
	if (typeof window === "undefined") return null;
	return window.AudioContext ?? window.webkitAudioContext ?? null;
}
function unlockSound() {
	const AC = audioCtor();
	if (!AC) return;
	if (!ctx) ctx = new AC();
	if (ctx.state === "suspended") ctx.resume();
}
function chime() {
	unlockSound();
	if (!ctx) return;
	const context = ctx;
	const t = context.currentTime;
	[392, 523.25].forEach((freq, i) => {
		const osc = context.createOscillator();
		const gain = context.createGain();
		osc.type = "sine";
		osc.frequency.value = freq;
		const start = t + i * .14;
		gain.gain.setValueAtTime(1e-4, start);
		gain.gain.exponentialRampToValueAtTime(.045, start + .03);
		gain.gain.exponentialRampToValueAtTime(1e-4, start + .7);
		osc.connect(gain);
		gain.connect(context.destination);
		osc.start(start);
		osc.stop(start + .75);
	});
}
function vibrateAlert() {
	if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") navigator.vibrate([
		28,
		50,
		28
	]);
}
async function requestAlerts() {
	if (typeof Notification === "undefined") return "unsupported";
	try {
		return await Notification.requestPermission() === "granted" ? "granted" : "denied";
	} catch {
		return "denied";
	}
}
function notify(title, body) {
	if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
	try {
		new Notification(title, {
			body,
			silent: false
		});
	} catch {}
}
function notificationPermission() {
	if (typeof Notification === "undefined") return "unsupported";
	return Notification.permission;
}
var DAY_MIN = 1440;
function pad(n) {
	return String(Math.floor(Math.abs(n))).padStart(2, "0");
}
function isoDate(d) {
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function parseISODate(iso) {
	const [y, m, d] = iso.split("-").map(Number);
	return new Date(y, (m || 1) - 1, d || 1);
}
function addDays(iso, n) {
	const d = parseISODate(iso);
	d.setDate(d.getDate() + n);
	return isoDate(d);
}
function startOfWeek(date) {
	const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
	const day = d.getDay();
	const diff = day === 0 ? -6 : 1 - day;
	d.setDate(d.getDate() + diff);
	return d;
}
function weekDates(anchor) {
	const start = startOfWeek(parseISODate(anchor));
	return Array.from({ length: 7 }, (_, i) => {
		const d = new Date(start);
		d.setDate(start.getDate() + i);
		return isoDate(d);
	});
}
function weekdayMon0(iso) {
	const day = parseISODate(iso).getDay();
	return day === 0 ? 6 : day - 1;
}
function nowMinutes(d) {
	return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
}
function nowSeconds(d) {
	return d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds();
}
function fmtMin(mins) {
	const clamped = Math.max(0, Math.min(DAY_MIN, Math.round(mins)));
	const h = Math.floor(clamped / 60);
	const m = clamped % 60;
	return `${pad(h)}:${pad(m)}`;
}
function fmtDur(mins) {
	const m = Math.max(0, Math.round(mins));
	const h = Math.floor(m / 60);
	const r = m % 60;
	if (h && r) return `${h} h ${pad(r)}`;
	if (h) return `${h} h`;
	return `${r} min`;
}
function fmtRemainClock(totalSec) {
	const s = Math.max(0, Math.floor(totalSec));
	const h = Math.floor(s / 3600);
	const m = Math.floor(s % 3600 / 60);
	const r = s % 60;
	if (h > 0) return `${h}:${pad(m)}:${pad(r)}`;
	return `${pad(m)}:${pad(r)}`;
}
function fmtClock(d) {
	return {
		hh: pad(d.getHours()),
		mm: pad(d.getMinutes()),
		ss: pad(d.getSeconds())
	};
}
function cap(s) {
	if (!s) return s;
	return s.charAt(0).toLocaleUpperCase("fr-FR") + s.slice(1);
}
function formatLong(iso) {
	return cap(new Intl.DateTimeFormat("fr-FR", {
		weekday: "long",
		day: "numeric",
		month: "long"
	}).format(parseISODate(iso)));
}
function formatWeekRange(dates) {
	if (dates.length < 7) return "";
	const fmt = new Intl.DateTimeFormat("fr-FR", {
		day: "numeric",
		month: "short"
	});
	return `${fmt.format(parseISODate(dates[0]))} – ${fmt.format(parseISODate(dates[6]))}`;
}
function formatDayNum(iso) {
	return String(parseISODate(iso).getDate());
}
var WEEKDAY_SHORT = [
	"Lun",
	"Mar",
	"Mer",
	"Jeu",
	"Ven",
	"Sam",
	"Dim"
];
function greeting(hour, name) {
	const base = hour < 5 ? "La nuit est là" : hour < 12 ? "Bonjour" : hour < 18 ? "Bon après-midi" : hour < 22 ? "Bonsoir" : "La nuit est là";
	const n = name.trim();
	return n ? `${base}, ${n}` : base;
}
function parseTimeValue(value) {
	const match = /^(\d{1,2}):(\d{2})$/.exec(value);
	if (!match) return null;
	const h = Number(match[1]);
	const m = Number(match[2]);
	if (h > 24 || m > 59 || h === 24 && m !== 0) return null;
	return h * 60 + m;
}
function inQuiet(nowMin, start, end) {
	if (start == null || end == null || start === end) return false;
	if (start < end) return nowMin >= start && nowMin < end;
	return nowMin >= start || nowMin < end;
}
function alertLabel(mins) {
	if (mins === 0) return "à l'heure";
	if (mins % 60 === 0) return mins === 60 ? "1 h avant" : `${mins / 60} h avant`;
	return `${mins} min avant`;
}
function blocksOn(blocks, date) {
	return blocks.filter((b) => b.date === date).sort((a, b) => a.startMin - b.startMin || a.endMin - b.endMin);
}
function sumMinutes(blocks) {
	return blocks.reduce((acc, b) => acc + Math.max(0, b.endMin - b.startMin), 0);
}
function hasOverlap(block, blocks) {
	return blocks.some((o) => o.id !== block.id && o.date === block.date && o.startMin < block.endMin && block.startMin < o.endMin);
}
function classifyDay(blocks, date, nowMin, isToday) {
	const day = blocksOn(blocks, date);
	if (!isToday) return {
		current: null,
		next: day[0] ?? null,
		day
	};
	return {
		current: day.find((b) => !b.done && nowMin >= b.startMin && nowMin < b.endMin) ?? null,
		next: day.find((b) => !b.done && b.startMin > nowMin) ?? null,
		day
	};
}
function itineraryRows(blocks) {
	const sorted = [...blocks].sort((a, b) => a.startMin - b.startMin || a.endMin - b.endMin);
	const rows = [];
	for (let i = 0; i < sorted.length; i++) {
		const block = sorted[i];
		if (i > 0) {
			const prev = sorted[i - 1];
			if (block.startMin - prev.endMin >= 15) rows.push({
				type: "gap",
				start: prev.endMin,
				end: block.startMin
			});
		}
		rows.push({
			type: "block",
			block
		});
	}
	return rows;
}
function freeMinutes(blocks, from, until = DAY_MIN) {
	const startFrom = Math.max(0, from);
	const endAt = Math.max(startFrom, until);
	const intervals = blocks.filter((b) => b.endMin > startFrom && b.startMin < endAt).map((b) => [Math.max(b.startMin, startFrom), Math.min(b.endMin, endAt)]).sort((a, b) => a[0] - b[0]);
	let covered = 0;
	let cursor = startFrom;
	for (const [s, e] of intervals) {
		const start = Math.max(s, cursor);
		if (e > start) {
			covered += e - start;
			cursor = e;
		}
	}
	return Math.max(0, endAt - startFrom - covered);
}
function dayRange(blocks, nowMin) {
	let start = 420;
	let end = 1320;
	for (const b of blocks) {
		start = Math.min(start, Math.floor(b.startMin / 60) * 60);
		end = Math.max(end, Math.ceil(b.endMin / 60) * 60);
	}
	if (nowMin != null) {
		start = Math.min(start, Math.floor(nowMin / 60) * 60);
		end = Math.max(end, Math.ceil(nowMin / 60) * 60);
	}
	start = Math.max(0, Math.floor(start / 60) * 60);
	end = Math.min(DAY_MIN, Math.ceil(end / 60) * 60);
	if (end < start + 360) end = Math.min(DAY_MIN, start + 360);
	if (end <= start) end = Math.min(DAY_MIN, start + 60);
	return {
		start,
		end
	};
}
function blockFromRitual(ritual, date) {
	return {
		id: crypto.randomUUID(),
		ritualId: ritual.id,
		title: ritual.title,
		note: ritual.note,
		place: ritual.place,
		date,
		startMin: ritual.startMin,
		endMin: ritual.endMin,
		kind: ritual.kind,
		alerts: [...ritual.alerts],
		done: false
	};
}
function materialize(rituals, dates, existing) {
	const blocks = [...existing];
	let added = 0;
	for (const ritual of rituals) {
		if (!ritual.enabled) continue;
		for (const date of dates) {
			if (!ritual.weekdays.includes(weekdayMon0(date))) continue;
			if (blocks.some((b) => b.ritualId === ritual.id && b.date === date)) continue;
			blocks.push(blockFromRitual(ritual, date));
			added += 1;
		}
	}
	return {
		blocks,
		added
	};
}
function shiftBlocks(blocks, days) {
	return blocks.map((b) => ({
		...b,
		id: crypto.randomUUID(),
		date: addDays(b.date, days),
		done: false
	}));
}
function mergeBlocks(existing, incoming) {
	const blocks = [...existing];
	let added = 0;
	for (const b of incoming) {
		if (blocks.some((o) => o.date === b.date && (b.ritualId && o.ritualId === b.ritualId || o.title === b.title && o.startMin === b.startMin))) continue;
		blocks.push(b);
		added += 1;
	}
	return {
		blocks,
		added
	};
}
function upcomingAlert(blocks, now, today) {
	const abs = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
	let best = null;
	for (const block of blocks) {
		if (block.date !== today || block.done) continue;
		for (const lead of block.alerts) {
			const delta = (block.startMin - lead) * 60 - abs;
			if (delta < 0) continue;
			if (!best || delta < best.inSec) best = {
				block,
				lead,
				inSec: delta
			};
		}
	}
	return best;
}
function nightPhrase(hour, current, next) {
	if (current) return "Tu es dans l'intervalle.";
	if (!next && hour >= 21) return "La journée se referme.";
	if (!next) return "Plus rien au programme.";
	if (hour < 6) return "Le jour n'a pas encore commencé.";
	return "Intervalle libre.";
}
function filterKind(blocks, kind) {
	if (kind === "all") return blocks;
	return blocks.filter((b) => b.kind === kind);
}
function ritual(id, title, weekdays, startMin, endMin, kind, alerts, place, note) {
	return {
		id,
		title,
		note,
		place,
		weekdays,
		startMin,
		endMin,
		kind,
		alerts,
		enabled: true
	};
}
function unique(date, title, startMin, endMin, kind, place, note, alerts = []) {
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
		done: false
	};
}
var h = (hour, min = 0) => hour * 60 + min;
function createDemo(today) {
	const week = weekDates(isoDate(today));
	const rituals = [
		ritual("rit-eau", "Eau & lumière", [
			0,
			1,
			2,
			3,
			4
		], h(7, 10), h(7, 40), "rituel", [0], "Maison", "Verre d'eau, fenêtre ouverte, rien d'autre."),
		ritual("rit-profond", "Profondeur", [
			0,
			1,
			2,
			3,
			4
		], h(8), h(9, 30), "focus", [10, 0], "Bureau", "Un seul sujet. Téléphone dans l'autre pièce."),
		ritual("rit-marche", "Marche sans écouteurs", [
			0,
			2,
			4
		], h(12, 30), h(13, 10), "corps", [15], "Dehors", "Quarante minutes, pas de podcast."),
		ritual("rit-journal", "Journal de bord", [
			0,
			1,
			2,
			3,
			4,
			5,
			6
		], h(21, 20), h(21, 50), "rituel", [10], "Maison", "Trois lignes suffisent. Ce qui a compté."),
		ritual("rit-lecture", "Lecture, un chapitre", [
			0,
			1,
			2,
			3,
			4,
			5,
			6
		], h(22, 30), h(23, 10), "perso", [5], "Fauteuil", "Un livre. Pas l'écran.")
	];
	const [mon, tue, wed, thu, fri, sat, sun] = week;
	return {
		rituals,
		blocks: materialize(rituals, week, [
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
			unique(sun, "Rien de productif", h(17), h(18), "repos", "Maison", "Le vide est au programme.")
		]).blocks
	};
}
function pruneFired(fired, blocks) {
	const ids = new Set(blocks.map((b) => b.id));
	const next = {};
	for (const key of Object.keys(fired)) {
		const id = key.split(":")[0];
		if (ids.has(id)) next[key] = true;
	}
	return next;
}
var useNox = create()(persist((set, get) => ({
	hydrated: false,
	blocks: [],
	rituals: [],
	seeded: false,
	sound: true,
	quietStart: null,
	quietEnd: null,
	displayName: "",
	fired: {},
	anchor: "",
	selected: "",
	view: "now",
	composer: null,
	atelier: false,
	veilleId: null,
	banner: null,
	setHydrated: (hydrated) => set({ hydrated }),
	seedDemo: () => {
		const today = isoDate(/* @__PURE__ */ new Date());
		set({
			...createDemo(/* @__PURE__ */ new Date()),
			seeded: true,
			anchor: today,
			selected: today,
			fired: {},
			view: "now",
			composer: null,
			veilleId: null
		});
	},
	resetDemo: () => {
		const today = isoDate(/* @__PURE__ */ new Date());
		const demo = createDemo(/* @__PURE__ */ new Date());
		set({
			blocks: demo.blocks,
			rituals: demo.rituals,
			seeded: true,
			anchor: today,
			selected: today,
			fired: {},
			view: "now"
		});
	},
	blankSlate: () => {
		const today = isoDate(/* @__PURE__ */ new Date());
		set({
			blocks: [],
			rituals: [],
			seeded: true,
			fired: {},
			anchor: today,
			selected: today,
			veilleId: null,
			composer: null
		});
	},
	setView: (view) => set({ view }),
	shiftWeek: (dir) => {
		const next = addDays(get().selected || get().anchor || isoDate(/* @__PURE__ */ new Date()), 7 * dir);
		set({
			anchor: next,
			selected: next
		});
	},
	jumpTo: (iso) => set({
		anchor: iso,
		selected: iso
	}),
	setSelected: (selected) => set({ selected }),
	openComposer: (composer) => set({
		composer,
		atelier: false,
		veilleId: null
	}),
	closeComposer: () => set({ composer: null }),
	saveBlock: (block) => set((s) => {
		const blocks = s.blocks.some((b) => b.id === block.id) ? s.blocks.map((b) => b.id === block.id ? block : b) : [...s.blocks, block];
		return {
			blocks,
			selected: block.date,
			anchor: block.date,
			composer: null,
			fired: pruneFired(s.fired, blocks)
		};
	}),
	deleteBlock: (id) => set((s) => {
		const blocks = s.blocks.filter((b) => b.id !== id);
		return {
			blocks,
			composer: null,
			veilleId: s.veilleId === id ? null : s.veilleId,
			fired: pruneFired(s.fired, blocks)
		};
	}),
	toggleDone: (id) => set((s) => ({ blocks: s.blocks.map((b) => b.id === id ? {
		...b,
		done: !b.done
	} : b) })),
	saveRitual: (ritual) => set((s) => {
		return {
			rituals: s.rituals.some((r) => r.id === ritual.id) ? s.rituals.map((r) => r.id === ritual.id ? ritual : r) : [...s.rituals, ritual],
			composer: null
		};
	}),
	deleteRitual: (id) => set((s) => ({
		rituals: s.rituals.filter((r) => r.id !== id),
		composer: null
	})),
	toggleRitual: (id) => set((s) => ({ rituals: s.rituals.map((r) => r.id === id ? {
		...r,
		enabled: !r.enabled
	} : r) })),
	depositRituals: () => {
		const s = get();
		const dates = weekDates(s.anchor || s.selected || isoDate(/* @__PURE__ */ new Date()));
		const { blocks, added } = materialize(s.rituals, dates, s.blocks);
		set({ blocks });
		return added;
	},
	copyPreviousWeek: () => {
		const s = get();
		const dates = weekDates(s.anchor || s.selected || isoDate(/* @__PURE__ */ new Date()));
		const prev = new Set(dates.map((d) => addDays(d, -7)));
		const incoming = shiftBlocks(s.blocks.filter((b) => prev.has(b.date)), 7);
		const { blocks, added } = mergeBlocks(s.blocks, incoming);
		set({ blocks });
		return added;
	},
	clearWeek: () => {
		const s = get();
		const dates = new Set(weekDates(s.anchor || s.selected || isoDate(/* @__PURE__ */ new Date())));
		const blocks = s.blocks.filter((b) => !dates.has(b.date));
		set({
			blocks,
			fired: pruneFired(s.fired, blocks)
		});
	},
	markFired: (key) => set((s) => ({ fired: {
		...s.fired,
		[key]: true
	} })),
	setSound: (sound) => set({ sound }),
	setQuiet: (quietStart, quietEnd) => set({
		quietStart,
		quietEnd
	}),
	setDisplayName: (displayName) => set({ displayName: displayName.slice(0, 40) }),
	setAtelier: (atelier) => set({
		atelier,
		composer: atelier ? null : get().composer
	}),
	setVeille: (veilleId) => set({
		veilleId,
		composer: null
	}),
	pushBanner: (banner) => set({ banner }),
	clearBanner: () => set({ banner: null }),
	importData: (data) => {
		const today = isoDate(/* @__PURE__ */ new Date());
		set({
			blocks: data.blocks,
			rituals: data.rituals,
			seeded: true,
			fired: {},
			anchor: today,
			selected: today,
			displayName: data.displayName ?? get().displayName,
			sound: data.sound ?? get().sound,
			quietStart: data.quietStart === void 0 ? get().quietStart : data.quietStart,
			quietEnd: data.quietEnd === void 0 ? get().quietEnd : data.quietEnd,
			composer: null,
			veilleId: null
		});
	}
}), {
	name: "nox-agenda-v1",
	skipHydration: true,
	storage: createJSONStorage(() => localStorage),
	partialize: (s) => ({
		blocks: s.blocks,
		rituals: s.rituals,
		seeded: s.seeded,
		sound: s.sound,
		quietStart: s.quietStart,
		quietEnd: s.quietEnd,
		displayName: s.displayName,
		fired: s.fired,
		anchor: s.anchor,
		selected: s.selected
	})
}));
function AlertEngine({ now }) {
	const blocks = useNox((s) => s.blocks);
	const fired = useNox((s) => s.fired);
	const markFired = useNox((s) => s.markFired);
	const sound = useNox((s) => s.sound);
	const quietStart = useNox((s) => s.quietStart);
	const quietEnd = useNox((s) => s.quietEnd);
	const banner = useNox((s) => s.banner);
	const pushBanner = useNox((s) => s.pushBanner);
	const clearBanner = useNox((s) => s.clearBanner);
	const seen = (0, import_react.useRef)(new Set(Object.keys(useNox.getState().fired)));
	(0, import_react.useEffect)(() => {
		for (const key of Object.keys(fired)) seen.current.add(key);
	}, [fired]);
	(0, import_react.useEffect)(() => {
		if (!banner) return;
		const id = window.setTimeout(() => clearBanner(), 8e3);
		return () => window.clearTimeout(id);
	}, [banner, clearBanner]);
	(0, import_react.useEffect)(() => {
		const today = isoDate(now);
		const abs = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
		const quiet = inQuiet(now.getHours() * 60 + now.getMinutes(), quietStart, quietEnd);
		for (const block of blocks) {
			if (block.date !== today || block.done) continue;
			for (const lead of block.alerts) {
				const fireAbs = (block.startMin - lead) * 60;
				if (fireAbs < 0) continue;
				const key = `${block.id}:${lead}`;
				if (seen.current.has(key)) continue;
				const delta = abs - fireAbs;
				if (delta < 0 || delta > 90) continue;
				seen.current.add(key);
				markFired(key);
				const body = lead === 0 ? `Ça commence · ${fmtMin(block.startMin)}` : `Dans ${lead} min · ${fmtMin(block.startMin)}`;
				pushBanner({
					title: block.title,
					body,
					quiet
				});
				if (!quiet) {
					if (sound) chime();
					vibrateAlert();
					notify(block.title, body);
				}
			}
		}
	}, [
		now,
		blocks,
		quietStart,
		quietEnd,
		sound,
		markFired,
		pushBanner
	]);
	if (!banner) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "banner-layer",
		role: "status",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-3xl bg-ink px-4 py-4 ring-1 ring-ember/50",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs tracking-widest text-ember uppercase",
						children: banner.quiet ? "Sourdine" : "Alerte"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "inline-flex size-11 items-center justify-center text-mist",
						"aria-label": "Fermer l'alerte",
						onClick: clearBanner,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
							className: "size-4",
							strokeWidth: 1.5
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-serif text-2xl",
					children: banner.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-mist",
					children: banner.body
				})
			]
		})
	});
}
var KIND_IDS = [
	"focus",
	"travail",
	"corps",
	"perso",
	"repos",
	"rituel"
];
var ALERT_CHOICES = [
	0,
	5,
	10,
	15,
	30,
	60
];
var KIND_SET = new Set(KIND_IDS);
function isKind(value) {
	return typeof value === "string" && KIND_SET.has(value);
}
function alertsOf(value) {
	if (!Array.isArray(value)) return [];
	const next = value.filter((n) => typeof n === "number" && Number.isFinite(n)).map((n) => Math.round(n)).filter((n) => n >= 0 && n <= 720);
	return [...new Set(next)].slice(0, 6);
}
function str(value, max) {
	if (typeof value !== "string") return "";
	return value.trim().slice(0, max);
}
function coerceBlock(value) {
	if (!value || typeof value !== "object") return null;
	const raw = value;
	const date = str(raw.date, 10);
	if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
	if (typeof raw.startMin !== "number" || typeof raw.endMin !== "number") return null;
	const startMin = Math.round(raw.startMin);
	const endMin = Math.round(raw.endMin);
	if (startMin < 0 || endMin > 1440 || endMin <= startMin) return null;
	if (!isKind(raw.kind)) return null;
	const title = str(raw.title, 80);
	if (!title) return null;
	const id = str(raw.id, 80) || crypto.randomUUID();
	const ritualId = str(raw.ritualId, 80);
	return {
		id,
		title,
		note: str(raw.note, 600),
		place: str(raw.place, 80),
		date,
		startMin,
		endMin,
		kind: raw.kind,
		alerts: alertsOf(raw.alerts),
		done: raw.done === true,
		...ritualId ? { ritualId } : {}
	};
}
function coerceRitual(value) {
	if (!value || typeof value !== "object") return null;
	const raw = value;
	if (typeof raw.startMin !== "number" || typeof raw.endMin !== "number") return null;
	const startMin = Math.round(raw.startMin);
	const endMin = Math.round(raw.endMin);
	if (startMin < 0 || endMin > 1440 || endMin <= startMin) return null;
	if (!isKind(raw.kind)) return null;
	const title = str(raw.title, 80);
	if (!title) return null;
	if (!Array.isArray(raw.weekdays)) return null;
	const weekdays = [...new Set(raw.weekdays.filter((n) => typeof n === "number" && n >= 0 && n <= 6).map((n) => Math.round(n)))];
	if (weekdays.length === 0) return null;
	return {
		id: str(raw.id, 80) || crypto.randomUUID(),
		title,
		note: str(raw.note, 600),
		place: str(raw.place, 80),
		weekdays,
		startMin,
		endMin,
		kind: raw.kind,
		alerts: alertsOf(raw.alerts),
		enabled: raw.enabled !== false
	};
}
function parseNoxFile(raw) {
	if (!raw || typeof raw !== "object") return null;
	const data = raw;
	const blocks = Array.isArray(data.blocks) ? data.blocks.map(coerceBlock).filter((b) => b !== null) : [];
	const rituals = Array.isArray(data.rituals) ? data.rituals.map(coerceRitual).filter((r) => r !== null) : [];
	if (blocks.length === 0 && rituals.length === 0) return null;
	const quiet = (value) => {
		if (value == null) return null;
		if (typeof value !== "number" || value < 0 || value > 1440) return void 0;
		return Math.round(value);
	};
	return {
		version: 1,
		blocks,
		rituals,
		displayName: str(data.displayName, 40),
		sound: typeof data.sound === "boolean" ? data.sound : void 0,
		quietStart: quiet(data.quietStart),
		quietEnd: quiet(data.quietEnd)
	};
}
var btnEmber = "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-ember px-5 text-sm font-medium text-void disabled:cursor-not-allowed disabled:opacity-40";
var btnGhost = "inline-flex h-12 items-center justify-center gap-2 rounded-full px-5 text-sm text-bone ring-1 ring-inset ring-bone/20 disabled:cursor-not-allowed disabled:opacity-40";
var iconBtn = "inline-flex size-11 shrink-0 items-center justify-center rounded-full text-bone ring-1 ring-inset ring-bone/15";
var chipOn = "inline-flex h-11 items-center rounded-full bg-ember px-3 text-sm font-medium text-void";
var chipOff = "inline-flex h-11 items-center rounded-full px-3 text-sm text-mist ring-1 ring-inset ring-bone/15";
function Atelier() {
	const open = useNox((s) => s.atelier);
	const setAtelier = useNox((s) => s.setAtelier);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange: setAtelier,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "veil" }), open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AtelierForm, {}) : null] })
	});
}
function AtelierForm() {
	const displayName = useNox((s) => s.displayName);
	const setDisplayName = useNox((s) => s.setDisplayName);
	const sound = useNox((s) => s.sound);
	const setSound = useNox((s) => s.setSound);
	const quietStart = useNox((s) => s.quietStart);
	const quietEnd = useNox((s) => s.quietEnd);
	const setQuiet = useNox((s) => s.setQuiet);
	const pushBanner = useNox((s) => s.pushBanner);
	const resetDemo = useNox((s) => s.resetDemo);
	const blankSlate = useNox((s) => s.blankSlate);
	const clearWeek = useNox((s) => s.clearWeek);
	const importData = useNox((s) => s.importData);
	const blocks = useNox((s) => s.blocks);
	const rituals = useNox((s) => s.rituals);
	const setAtelier = useNox((s) => s.setAtelier);
	const fileRef = (0, import_react.useRef)(null);
	const [perm, setPerm] = (0, import_react.useState)(notificationPermission);
	const [message, setMessage] = (0, import_react.useState)(null);
	const [danger, setDanger] = (0, import_react.useState)(null);
	const quietOn = quietStart != null && quietEnd != null;
	function exportFile() {
		const payload = {
			version: 1,
			exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
			displayName,
			sound,
			quietStart,
			quietEnd,
			blocks,
			rituals
		};
		const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		link.download = "nox-agenda.json";
		link.click();
		URL.revokeObjectURL(url);
		setMessage("Fichier prêt. Il ne quitte pas l'appareil tant que tu ne le déplaces pas.");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
		className: "sheet",
		"aria-describedby": "atelier-help",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mx-auto mb-4 h-1 w-10 rounded-full bg-bone/20 md:hidden" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
					className: "font-serif text-3xl italic",
					children: "Atelier"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
					id: "atelier-help",
					className: "mt-1 text-sm text-mist",
					children: "Nox ne parle à aucun serveur. L'agenda vit dans cet appareil."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
					className: "inline-flex size-11 items-center justify-center rounded-full text-bone ring-1 ring-inset ring-bone/15",
					"aria-label": "Fermer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
						className: "size-5",
						strokeWidth: 1.5
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				className: "mt-6 block text-xs tracking-widest text-mist uppercase",
				htmlFor: "nox-name",
				children: "Comment t'appeler"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				id: "nox-name",
				className: "field mt-2",
				value: displayName,
				maxLength: 40,
				placeholder: "Un prénom, si tu veux",
				onChange: (e) => setDisplayName(e.target.value)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 flex items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm",
					children: "Son des alertes"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-mist",
					children: "Deux notes, pas une sirène."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
					on: sound,
					label: "Son des alertes",
					onChange: setSound
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5 flex items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm",
					children: "Heures silencieuses"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-mist",
					children: "L'alerte s'affiche, sans son ni vibration."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
					on: quietOn,
					label: "Heures silencieuses",
					onChange: (on) => {
						if (!on) setQuiet(null, null);
						else setQuiet(quietStart ?? 1350, quietEnd ?? 450);
					}
				})]
			}),
			quietOn ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 grid grid-cols-2 gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "text-xs tracking-widest text-mist uppercase",
					children: ["De", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "time",
						className: "field mt-2",
						value: fmtMin(quietStart ?? 0),
						onChange: (e) => {
							const next = parseTimeValue(e.target.value);
							if (next != null && next < 1440) setQuiet(next, quietEnd);
						}
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "text-xs tracking-widest text-mist uppercase",
					children: ["À", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "time",
						className: "field mt-2",
						value: fmtMin(quietEnd && quietEnd >= 1440 ? 0 : quietEnd ?? 0),
						onChange: (e) => {
							const next = parseTimeValue(e.target.value);
							if (next != null && next < 1440) setQuiet(quietStart, next);
						}
					})]
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 flex flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnEmber,
						onClick: () => {
							requestAlerts().then((result) => {
								setPerm(notificationPermission());
								setMessage(result === "granted" ? "Les alertes peuvent atteindre l'écran de verrouillage pendant que Nox est ouvert." : result === "unsupported" ? "Cet écran ne propose pas les notifications. Le bandeau dans Nox suffit." : "Permission refusée. Le bandeau dans Nox reste là.");
							});
						},
						children: perm === "granted" ? "Alertes du téléphone armées" : "Armer les alertes du téléphone"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnGhost,
						onClick: () => {
							const quiet = inQuiet((/* @__PURE__ */ new Date()).getHours() * 60 + (/* @__PURE__ */ new Date()).getMinutes(), quietStart, quietEnd);
							pushBanner({
								title: "Essai",
								body: "C'est ainsi que Nox te prévient.",
								quiet
							});
							if (sound && !quiet) chime();
							if (!quiet) notify("Nox", "C'est ainsi que Nox te prévient.");
							setAtelier(false);
						},
						children: "Essayer une alerte"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnGhost,
						onClick: exportFile,
						children: "Exporter l'agenda"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnGhost,
						onClick: () => fileRef.current?.click(),
						children: "Importer un fichier"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: fileRef,
						type: "file",
						accept: "application/json",
						className: "hidden",
						onChange: (event) => {
							const file = event.target.files?.[0];
							event.target.value = "";
							if (!file) return;
							const reader = new FileReader();
							reader.onload = () => {
								try {
									const parsed = parseNoxFile(JSON.parse(String(reader.result)));
									if (!parsed) {
										setMessage("Ce fichier ne ressemble pas à un agenda Nox.");
										return;
									}
									importData(parsed);
									setMessage("Agenda importé sur cet appareil.");
									setAtelier(false);
								} catch {
									setMessage("Impossible de lire ce fichier.");
								}
							};
							reader.readAsText(file);
						}
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 border-t border-bone/10 pt-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs tracking-widest text-mist uppercase",
						children: "Zone fragile"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 flex flex-col gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnGhost,
								onClick: () => setDanger(danger === "week" ? null : "week"),
								children: danger === "week" ? "Confirmer : effacer cette semaine" : "Effacer la semaine affichée"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnGhost,
								onClick: () => setDanger(danger === "demo" ? null : "demo"),
								children: danger === "demo" ? "Confirmer : recharger l'exemple" : "Recharger la semaine d'exemple"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnGhost,
								onClick: () => setDanger(danger === "blank" ? null : "blank"),
								children: danger === "blank" ? "Confirmer : tout vider" : "Partir d'une semaine vierge"
							})
						]
					}),
					danger ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: `${btnEmber} mt-3 w-full`,
						onClick: () => {
							if (danger === "week") clearWeek();
							if (danger === "demo") resetDemo();
							if (danger === "blank") blankSlate();
							setDanger(null);
							setAtelier(false);
						},
						children: "Oui, le faire"
					}) : null
				]
			}),
			message ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-sm text-ember",
				children: message
			}) : null
		]
	});
}
function Switch({ on, onChange, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		role: "switch",
		"aria-checked": on,
		"aria-label": label,
		onClick: () => onChange(!on),
		className: `relative h-8 w-14 shrink-0 rounded-full ${on ? "bg-ember" : "bg-bone/15"}`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `absolute top-1 left-1 size-6 rounded-full transition-transform duration-200 ${on ? "translate-x-6 bg-void" : "bg-bone"}` })
	});
}
var KINDS = [
	{
		id: "focus",
		label: "Profondeur",
		icon: Flame,
		rail: "border-l-ember"
	},
	{
		id: "travail",
		label: "Travail",
		icon: Briefcase,
		rail: "border-l-bone/60"
	},
	{
		id: "corps",
		label: "Corps",
		icon: HeartPulse,
		rail: "border-l-bone/35"
	},
	{
		id: "perso",
		label: "Perso",
		icon: UserRound,
		rail: "border-l-mist"
	},
	{
		id: "repos",
		label: "Repos",
		icon: Moon,
		rail: "border-l-mist/50"
	},
	{
		id: "rituel",
		label: "Rituel",
		icon: Repeat,
		rail: "border-l-ember/70"
	}
];
function kindMeta(id) {
	return KINDS.find((k) => k.id === id) ?? KINDS[0];
}
function Composer() {
	const composer = useNox((s) => s.composer);
	const closeComposer = useNox((s) => s.closeComposer);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: composer !== null,
		onOpenChange: (open) => !open && closeComposer(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "veil" }), composer ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ComposerForm, {}, composer.id ?? `new-${composer.mode}-${composer.date ?? ""}-${composer.startMin ?? ""}`) : null] })
	});
}
function ComposerForm() {
	const composer = useNox((s) => s.composer);
	const blocks = useNox((s) => s.blocks);
	const rituals = useNox((s) => s.rituals);
	const selected = useNox((s) => s.selected);
	const closeComposer = useNox((s) => s.closeComposer);
	const saveBlock = useNox((s) => s.saveBlock);
	const deleteBlock = useNox((s) => s.deleteBlock);
	const saveRitual = useNox((s) => s.saveRitual);
	const deleteRitual = useNox((s) => s.deleteRitual);
	const openComposer = useNox((s) => s.openComposer);
	const isRitual = composer?.mode === "ritual";
	const existingBlock = !isRitual && composer?.id ? blocks.find((b) => b.id === composer.id) : void 0;
	const existingRitual = isRitual && composer?.id ? rituals.find((r) => r.id === composer.id) : void 0;
	const [title, setTitle] = (0, import_react.useState)(existingBlock?.title ?? existingRitual?.title ?? "");
	const [note, setNote] = (0, import_react.useState)(existingBlock?.note ?? existingRitual?.note ?? "");
	const [place, setPlace] = (0, import_react.useState)(existingBlock?.place ?? existingRitual?.place ?? "");
	const [kind, setKind] = (0, import_react.useState)(existingBlock?.kind ?? existingRitual?.kind ?? "focus");
	const [date, setDate] = (0, import_react.useState)(existingBlock?.date ?? composer?.date ?? selected ?? isoDate(/* @__PURE__ */ new Date()));
	const [startMin, setStartMin] = (0, import_react.useState)(existingBlock?.startMin ?? existingRitual?.startMin ?? composer?.startMin ?? 540);
	const [endMin, setEndMin] = (0, import_react.useState)(existingBlock?.endMin ?? existingRitual?.endMin ?? composer?.endMin ?? (composer?.startMin != null ? Math.min(1440, composer.startMin + 50) : 590));
	const [alerts, setAlerts] = (0, import_react.useState)(existingBlock?.alerts ?? existingRitual?.alerts ?? [10]);
	const [weekdays, setWeekdays] = (0, import_react.useState)(existingRitual?.weekdays ?? [
		0,
		1,
		2,
		3,
		4
	]);
	const [confirmDelete, setConfirmDelete] = (0, import_react.useState)(false);
	if (!composer) return null;
	const invalid = title.trim().length === 0 || endMin <= startMin || isRitual && weekdays.length === 0;
	const overlap = !isRitual && hasOverlap({
		id: existingBlock?.id ?? "draft",
		date,
		startMin,
		endMin
	}, blocks);
	function toggleAlert(value) {
		setAlerts((current) => current.includes(value) ? current.filter((v) => v !== value) : [...current, value].sort((a, b) => a - b));
	}
	function save() {
		if (invalid) return;
		if (isRitual) {
			saveRitual({
				id: existingRitual?.id ?? crypto.randomUUID(),
				title: title.trim(),
				note: note.trim(),
				place: place.trim(),
				weekdays: [...weekdays].sort((a, b) => a - b),
				startMin,
				endMin,
				kind,
				alerts,
				enabled: existingRitual?.enabled ?? true
			});
			return;
		}
		saveBlock({
			id: existingBlock?.id ?? crypto.randomUUID(),
			title: title.trim(),
			note: note.trim(),
			place: place.trim(),
			date,
			startMin,
			endMin,
			kind,
			alerts,
			done: existingBlock?.done ?? false,
			...existingBlock?.ritualId ? { ritualId: existingBlock.ritualId } : {}
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
		className: "sheet",
		"aria-describedby": "composer-help",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mx-auto mb-4 h-1 w-10 rounded-full bg-bone/20 md:hidden" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
					className: "font-serif text-3xl italic",
					children: isRitual ? existingRitual ? "Modifier le rite" : "Nouveau rite" : existingBlock ? "Modifier l'intervalle" : "Nouvel intervalle"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
					id: "composer-help",
					className: "mt-1 text-sm text-mist",
					children: isRitual ? "Il se redépose sur les jours choisis." : formatLong(date)
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
					className: "inline-flex size-11 items-center justify-center rounded-full text-bone ring-1 ring-inset ring-bone/15",
					"aria-label": "Fermer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
						className: "size-5",
						strokeWidth: 1.5
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				className: "mt-6 block text-xs tracking-widest text-mist uppercase",
				htmlFor: "nox-title",
				children: "Titre"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				id: "nox-title",
				className: "field mt-2",
				value: title,
				maxLength: 80,
				placeholder: "Nom de l'intervalle",
				onChange: (e) => setTitle(e.target.value)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-5 text-xs tracking-widest text-mist uppercase",
				children: "Nature"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-2 grid grid-cols-3 gap-2",
				children: KINDS.map((item) => {
					const Icon = item.icon;
					const on = kind === item.id;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setKind(item.id),
						className: on ? chipOn : chipOff,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
							className: "mr-1 size-3.5",
							strokeWidth: 1.5,
							"aria-hidden": "true"
						}), item.label]
					}, item.id);
				})
			}),
			isRitual ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-5 text-xs tracking-widest text-mist uppercase",
				children: "Jours"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-2 grid grid-cols-7 gap-1",
				children: WEEKDAY_SHORT.map((label, index) => {
					const on = weekdays.includes(index);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-pressed": on,
						onClick: () => setWeekdays((current) => current.includes(index) ? current.filter((d) => d !== index) : [...current, index]),
						className: `h-11 rounded-full text-xs ${on ? "bg-ember text-void" : "text-mist ring-1 ring-inset ring-bone/15"}`,
						children: label
					}, label);
				})
			})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				className: "mt-5 block text-xs tracking-widest text-mist uppercase",
				htmlFor: "nox-date",
				children: "Jour"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				id: "nox-date",
				type: "date",
				className: "field mt-2",
				value: date,
				onChange: (e) => e.target.value && setDate(e.target.value)
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5 grid grid-cols-2 gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-xs tracking-widest text-mist uppercase",
					htmlFor: "nox-start",
					children: ["Début", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: "nox-start",
						type: "time",
						className: "field mt-2 tabular-nums",
						value: fmtMin(Math.min(startMin, 1439)),
						onChange: (e) => {
							const next = parseTimeValue(e.target.value);
							if (next == null || next >= 1440) return;
							setStartMin(next);
						}
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-xs tracking-widest text-mist uppercase",
					htmlFor: "nox-end",
					children: ["Fin", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: "nox-end",
						type: "time",
						className: "field mt-2 tabular-nums",
						value: fmtMin(Math.min(endMin, 1439)),
						onChange: (e) => {
							const next = parseTimeValue(e.target.value);
							if (next == null || next === 0) return;
							setEndMin(next);
						}
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: `mt-2 text-sm ${endMin <= startMin ? "text-ember" : "text-mist"}`,
				children: [endMin <= startMin ? "La fin doit suivre le début, le même jour." : `Durée ${fmtDur(endMin - startMin)}`, overlap ? " · croise un autre intervalle" : ""]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: [
					25,
					45,
					50,
					90,
					120
				].map((dur) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: chipOff,
					onClick: () => setEndMin(Math.min(1439, startMin + dur)),
					children: dur < 60 ? `${dur} min` : fmtDur(dur)
				}, dur))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-5 text-xs tracking-widest text-mist uppercase",
				children: "Alertes"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-2 flex flex-wrap gap-2",
				children: ALERT_CHOICES.map((value) => {
					const on = alerts.includes(value);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-pressed": on,
						className: on ? chipOn : chipOff,
						onClick: () => toggleAlert(value),
						children: alertLabel(value)
					}, value);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-mist",
				children: alerts.length === 0 ? "Aucune alerte. L'intervalle reste silencieux." : "L'alerte sonne ici, et sur le téléphone si tu l'autorises."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				className: "mt-5 block text-xs tracking-widest text-mist uppercase",
				htmlFor: "nox-place",
				children: "Lieu"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				id: "nox-place",
				className: "field mt-2",
				value: place,
				maxLength: 80,
				placeholder: "Maison, dehors, bureau…",
				onChange: (e) => setPlace(e.target.value)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				className: "mt-5 block text-xs tracking-widest text-mist uppercase",
				htmlFor: "nox-note",
				children: "Note"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
				id: "nox-note",
				className: "field mt-2 min-h-24 resize-none",
				value: note,
				maxLength: 600,
				placeholder: "Ce que cet intervalle protège",
				onChange: (e) => setNote(e.target.value)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 flex flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnEmber,
						disabled: invalid,
						onClick: save,
						children: "Enregistrer"
					}),
					!isRitual && !invalid ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnGhost,
						onClick: () => {
							const chainStart = endMin >= 1439 ? startMin : endMin;
							save();
							openComposer({
								mode: "block",
								date,
								startMin: chainStart,
								endMin: Math.min(1439, chainStart + 50)
							});
						},
						children: "Enregistrer et enchaîner"
					}) : null,
					existingBlock || existingRitual ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnGhost,
						onClick: () => {
							if (!confirmDelete) {
								setConfirmDelete(true);
								return;
							}
							if (existingBlock) deleteBlock(existingBlock.id);
							if (existingRitual) deleteRitual(existingRitual.id);
						},
						children: confirmDelete ? "Confirmer la suppression" : "Supprimer"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnGhost,
						onClick: closeComposer,
						children: "Annuler"
					})
				]
			}),
			isRitual && existingRitual ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-xs text-mist",
				children: "Les occurrences déjà posées restent dans la semaine."
			}) : null
		]
	});
}
function Itinerary({ date, blocks, now, onOpen, onGap }) {
	const toggleDone = useNox((s) => s.toggleDone);
	const all = useNox((s) => s.blocks);
	const isToday = date === isoDate(now);
	const minute = nowMinutes(now);
	const rows = itineraryRows(blocks);
	let nowPlaced = !isToday;
	if (rows.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-3xl bg-ink px-5 py-8 text-center ring-1 ring-bone/10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-serif text-3xl italic",
				children: "Journée noire"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-mist",
				children: "Aucun intervalle. La journée est encore entièrement libre."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => onGap(480, 540),
				className: "mt-5 text-sm text-ember",
				children: "Poser le premier"
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
		className: "relative ml-1 space-y-3 border-l border-bone/15 pl-5",
		children: [rows.map((row, index) => {
			const showNowBefore = !nowPlaced && (row.type === "block" && minute < row.block.startMin || row.type === "gap" && minute < row.start);
			if (showNowBefore) nowPlaced = true;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "contents",
				children: [showNowBefore ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NowMark, { now }) : null, row.type === "gap" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => onGap(row.start, row.end),
					className: "flex min-h-11 w-full items-center gap-3 py-1 text-left text-sm text-mist",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-px flex-1 bg-bone/10" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							fmtDur(row.end - row.start),
							" libre · ",
							fmtMin(row.start)
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-px flex-1 bg-bone/10" })
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BlockPlate, {
					block: row.block,
					current: isToday && !row.block.done && minute >= row.block.startMin && minute < row.block.endMin,
					progress: isToday && minute >= row.block.startMin && minute < row.block.endMin ? (minute - row.block.startMin) / (row.block.endMin - row.block.startMin) : 0,
					overlap: hasOverlap(row.block, all),
					onOpen: () => onOpen(row.block.id),
					onToggle: () => toggleDone(row.block.id)
				})]
			}, row.type === "block" ? row.block.id : `gap-${row.start}-${index}`);
		}), !nowPlaced && isToday ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NowMark, { now }) : null]
	});
}
function NowMark({ now }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative py-1",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "glow absolute -left-5 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ember" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-xs tracking-widest text-ember uppercase",
			children: ["Maintenant · ", fmtMin(now.getHours() * 60 + now.getMinutes())]
		})]
	});
}
function BlockPlate({ block, current, progress, overlap, onOpen, onToggle }) {
	const meta = kindMeta(block.kind);
	const Icon = meta.icon;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `absolute -left-5 top-6 size-1.5 -translate-x-1/2 rounded-full ${current ? "bg-ember" : "bg-bone/40"}` }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onOpen,
				className: `w-full rounded-3xl bg-ink px-4 py-4 pr-14 text-left ring-1 ${current ? "ring-ember/50" : "ring-bone/10"} ${block.done ? "opacity-50" : ""}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-baseline justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-serif text-2xl tabular-nums",
							children: fmtMin(block.startMin)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-mist tabular-nums",
							children: [
								fmtMin(block.endMin),
								" · ",
								fmtDur(block.endMin - block.startMin)
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: `mt-1 text-lg leading-snug ${block.done ? "line-through decoration-bone/30" : ""}`,
						children: block.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-mist",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
									className: "size-3.5",
									strokeWidth: 1.5,
									"aria-hidden": "true"
								}), meta.label]
							}),
							block.place ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {
									className: "size-3.5",
									strokeWidth: 1.5,
									"aria-hidden": "true"
								}), block.place]
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, {
									className: "size-3.5",
									strokeWidth: 1.5,
									"aria-hidden": "true"
								}), block.alerts.length === 0 ? "sans alerte" : `${block.alerts.length} alerte${block.alerts.length > 1 ? "s" : ""}`]
							})
						]
					}),
					overlap ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-xs text-ember",
						children: "Croise un autre intervalle"
					}) : null,
					current ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 h-px bg-bone/10",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-px bg-ember",
							style: { width: `${Math.round(progress * 100)}%` }
						})
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				"aria-label": block.done ? "Marquer à faire" : "Marquer accompli",
				onClick: onToggle,
				className: `absolute top-3 right-3 inline-flex size-11 items-center justify-center rounded-full ring-1 ring-inset ${block.done ? "bg-ember text-void ring-ember" : "text-mist ring-bone/15"}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
					className: "size-4",
					strokeWidth: 1.75
				})
			})
		]
	});
}
function NowView({ now }) {
	const blocks = useNox((s) => s.blocks);
	const name = useNox((s) => s.displayName);
	const openComposer = useNox((s) => s.openComposer);
	const setVeille = useNox((s) => s.setVeille);
	const toggleDone = useNox((s) => s.toggleDone);
	const setView = useNox((s) => s.setView);
	const jumpTo = useNox((s) => s.jumpTo);
	const today = isoDate(now);
	const minute = nowMinutes(now);
	const { current, next, day } = classifyDay(blocks, today, minute, true);
	const tomorrow = addDays(today, 1);
	const dawn = blocks.filter((b) => b.date === tomorrow && !b.done).sort((a, b) => a.startMin - b.startMin)[0];
	const clock = fmtClock(now);
	const alert = upcomingAlert(blocks, now, today);
	const free = freeMinutes(day.filter((b) => !b.done), minute, 1440);
	const wakeStart = 420;
	const dayProgress = minute <= wakeStart ? 0 : minute >= 1380 ? 1 : (minute - wakeStart) / 960;
	const quarter = Math.ceil(minute / 15) * 15;
	const startPreset = quarter < 1440 ? quarter : null;
	const room = startPreset == null ? 0 : 1440 - startPreset;
	const remaining = day.filter((b) => !b.done && b.endMin > minute);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-testid": "now-view",
		className: "mx-auto grid max-w-6xl gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs tracking-widest text-mist uppercase",
					children: formatLong(today)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 font-serif text-4xl italic md:text-5xl",
					children: greeting(now.getHours(), name)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-6 flex items-end gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-serif text-7xl leading-none tabular-nums md:text-8xl",
						children: [
							clock.hh,
							":",
							clock.mm
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mb-2 font-serif text-3xl text-mist tabular-nums",
						children: clock.ss
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-mist",
					children: nightPhrase(now.getHours(), current, next)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-5 h-px bg-bone/10",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-px bg-ember",
						style: { width: `${Math.round(dayProgress * 100)}%` }
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-mist",
					children: free > 0 ? `${fmtDur(free)} encore libres avant minuit` : "Plus une minute libre avant minuit"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-8",
					children: current ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "rounded-3xl bg-ink p-5 ring-1 ring-ember/40",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs tracking-widest text-ember uppercase",
									children: "En cours"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-mist tabular-nums",
									children: [
										fmtMin(current.startMin),
										" – ",
										fmtMin(current.endMin)
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mt-3 font-serif text-4xl italic",
								children: current.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-sm text-mist",
								children: [kindMeta(current.kind).label, current.place ? ` · ${current.place}` : ""]
							}),
							current.note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-sm leading-relaxed text-bone/90",
								children: current.note
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-6 font-serif text-3xl tabular-nums",
								children: ["reste ", fmtDur(current.endMin - minute)]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-5 flex flex-wrap gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: btnEmber,
										onClick: () => setVeille(current.id),
										children: "Entrer en veille"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: btnGhost,
										onClick: () => toggleDone(current.id),
										children: "Clore"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: btnGhost,
										onClick: () => openComposer({
											mode: "block",
											id: current.id
										}),
										children: "Modifier"
									})
								]
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "rounded-3xl border border-dashed border-bone/20 px-5 py-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs tracking-widest text-mist uppercase",
								children: "Libre"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mt-2 font-serif text-4xl italic",
								children: next ? fmtDur(next.startMin - minute) : "La nuit est ouverte"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-mist",
								children: next ? `avant ${next.title}, à ${fmtMin(next.startMin)}` : "Rien ne retient plus la journée."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-5 flex flex-wrap gap-2",
								children: [[
									25,
									50,
									90
								].map((dur) => {
									if (startPreset == null || room < dur) return null;
									const end = startPreset + dur;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										className: btnGhost,
										onClick: () => openComposer({
											mode: "block",
											date: today,
											startMin: startPreset,
											endMin: end
										}),
										children: [dur, " min"]
									}, dur);
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": "open-composer",
									className: btnEmber,
									onClick: () => {
										if (startPreset == null || room < 15) {
											openComposer({
												mode: "block",
												date: addDays(today, 1),
												startMin: 480,
												endMin: 530
											});
											return;
										}
										openComposer({
											mode: "block",
											date: today,
											startMin: startPreset
										});
									},
									children: "Intervalle"
								})]
							})
						]
					})
				}),
				alert ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-5 text-sm text-ember",
					children: [
						"Prochaine alerte ",
						alert.inSec < 60 ? "dans moins d'une minute" : `dans ${fmtDur(alert.inSec / 60)}`,
						" ·",
						" ",
						alert.block.title,
						" · ",
						alertLabel(alert.lead)
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-5 text-sm text-mist",
					children: "Aucune alerte armée pour le reste de la journée."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-10 flex items-end justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-serif text-2xl italic",
						children: "La suite"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "text-sm text-mist",
						onClick: () => {
							jumpTo(today);
							setView("week");
						},
						children: "Toute la journée"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4",
					children: remaining.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-mist",
						children: "Rien d'autre aujourd'hui."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Itinerary, {
						date: today,
						blocks: remaining,
						now,
						onOpen: (id) => openComposer({
							mode: "block",
							id
						}),
						onGap: (start, end) => openComposer({
							mode: "block",
							date: today,
							startMin: start,
							endMin: end
						})
					})
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
				className: "hidden lg:block",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-3xl bg-ink p-5 ring-1 ring-bone/10",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs tracking-widest text-mist uppercase",
							children: "Demain à l'aube"
						}),
						dawn ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 font-serif text-3xl italic",
							children: dawn.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 text-sm text-mist",
							children: [
								fmtMin(dawn.startMin),
								" · ",
								kindMeta(dawn.kind).label
							]
						})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm text-mist",
							children: "Demain n'a pas encore de premier geste."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WeekLoad, { now })
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "lg:hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-3xl bg-ink p-5 ring-1 ring-bone/10",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs tracking-widest text-mist uppercase",
						children: "Demain à l'aube"
					}), dawn ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 font-serif text-2xl italic",
						children: dawn.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-mist",
						children: fmtMin(dawn.startMin)
					})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-mist",
						children: "Demain est encore vide."
					})]
				})
			})
		]
	});
}
function WeekLoad({ now }) {
	const blocks = useNox((s) => s.blocks);
	const jumpTo = useNox((s) => s.jumpTo);
	const setView = useNox((s) => s.setView);
	const dates = Array.from({ length: 7 }, (_, i) => {
		const d = new Date(now);
		const day = d.getDay();
		const diff = day === 0 ? -6 : 1 - day;
		d.setDate(d.getDate() + diff + i);
		return isoDate(d);
	});
	const labels = [
		"L",
		"M",
		"M",
		"J",
		"V",
		"S",
		"D"
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs tracking-widest text-mist uppercase",
			children: "Charge de la semaine"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-4 space-y-3",
			children: dates.map((date, i) => {
				const mins = blocks.filter((b) => b.date === date).reduce((a, b) => a + (b.endMin - b.startMin), 0);
				const pct = Math.min(100, Math.round(mins / 600 * 100));
				const today = date === isoDate(now);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "flex w-full items-center gap-3 text-left",
					onClick: () => {
						jumpTo(date);
						setView("week");
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `w-4 text-xs ${today ? "text-ember" : "text-mist"}`,
							children: labels[i]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "h-1 flex-1 rounded-full bg-bone/10",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block h-1 rounded-full bg-ember",
								style: { width: `${pct}%` }
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "w-12 text-right text-xs text-mist tabular-nums",
							children: mins ? fmtDur(mins) : "—"
						})
					]
				}) }, date);
			})
		})]
	});
}
function RitualsView() {
	const rituals = useNox((s) => s.rituals);
	const openComposer = useNox((s) => s.openComposer);
	const toggleRitual = useNox((s) => s.toggleRitual);
	const depositRituals = useNox((s) => s.depositRituals);
	const copyPreviousWeek = useNox((s) => s.copyPreviousWeek);
	const [note, setNote] = (0, import_react.useState)(null);
	const minutes = rituals.filter((r) => r.enabled).reduce((acc, r) => acc + r.weekdays.length * (r.endMin - r.startMin), 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-testid": "rituals-view",
		className: "mx-auto max-w-3xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs tracking-widest text-mist uppercase",
				children: "Semaine type"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-serif text-4xl italic md:text-5xl",
				children: "Rituels"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 max-w-xl text-sm leading-relaxed text-mist",
				children: "Ce qui revient. Dépose-les sur la semaine affichée, ou reprends telle quelle la semaine d'avant. Tout reste dans cet appareil."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-sm text-bone",
				children: minutes > 0 ? `${fmtDur(minutes)} de rites par semaine` : "Aucun rite armé"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnEmber,
						onClick: () => {
							const added = depositRituals();
							setNote(added ? `${added} intervalle${added > 1 ? "s" : ""} posé${added > 1 ? "s" : ""} sur la semaine` : "La semaine a déjà ces rites");
						},
						children: "Déposer sur la semaine"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnGhost,
						onClick: () => {
							const added = copyPreviousWeek();
							setNote(added ? `${added} intervalle${added > 1 ? "s" : ""} repris de la semaine d'avant` : "La semaine d'avant n'a rien à reprendre");
						},
						children: "Reprendre la précédente"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnGhost,
						onClick: () => openComposer({
							mode: "ritual",
							startMin: 480,
							endMin: 540
						}),
						children: "Nouveau rite"
					})
				]
			}),
			note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-sm text-ember",
				children: note
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-8 space-y-3",
				children: rituals.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-3xl bg-ink px-5 py-8 text-center ring-1 ring-bone/10",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-serif text-3xl italic",
						children: "Aucun rite"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-mist",
						children: "Un rite se pose tout seul sur les jours que tu choisis."
					})]
				}) : rituals.slice().sort((a, b) => a.startMin - b.startMin).map((ritual) => {
					const meta = kindMeta(ritual.kind);
					const Icon = meta.icon;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: ritual.enabled ? "" : "opacity-50",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-3xl bg-ink p-4 ring-1 ring-bone/10",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "min-w-0 flex-1 text-left",
									onClick: () => openComposer({
										mode: "ritual",
										id: ritual.id
									}),
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-serif text-2xl",
											children: ritual.title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-1 text-sm text-mist tabular-nums",
											children: [
												fmtMin(ritual.startMin),
												" – ",
												fmtMin(ritual.endMin),
												" · ",
												fmtDur(ritual.endMin - ritual.startMin)
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-2 flex items-center gap-2 text-sm text-mist",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
													className: "size-3.5",
													strokeWidth: 1.5,
													"aria-hidden": "true"
												}),
												meta.label,
												ritual.place ? ` · ${ritual.place}` : ""
											]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									role: "switch",
									"aria-checked": ritual.enabled,
									"aria-label": ritual.enabled ? `Suspendre ${ritual.title}` : `Activer ${ritual.title}`,
									onClick: () => toggleRitual(ritual.id),
									className: `relative h-8 w-14 shrink-0 rounded-full ${ritual.enabled ? "bg-ember" : "bg-bone/15"}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `absolute top-1 left-1 size-6 rounded-full transition-transform duration-200 ${ritual.enabled ? "translate-x-6 bg-void" : "bg-bone"}` })
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-4 flex gap-1",
								children: WEEKDAY_SHORT.map((label, index) => {
									const on = ritual.weekdays.includes(index);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `inline-flex h-8 flex-1 items-center justify-center rounded-full text-xs ${on ? "bg-ember/15 text-ember" : "text-mist/40"}`,
										children: label.slice(0, 1)
									}, label);
								})
							})]
						})
					}, ritual.id);
				})
			})
		]
	});
}
function Veille({ now }) {
	const veilleId = useNox((s) => s.veilleId);
	const setVeille = useNox((s) => s.setVeille);
	const block = useNox((s) => s.blocks.find((b) => b.id === s.veilleId));
	const sound = useNox((s) => s.sound);
	const ended = (0, import_react.useRef)(false);
	const remain = block ? block.endMin * 60 - nowSeconds(now) : 0;
	const closed = Boolean(block) && remain <= 0;
	(0, import_react.useEffect)(() => {
		ended.current = false;
	}, [veilleId]);
	(0, import_react.useEffect)(() => {
		if (!veilleId) return;
		const onKey = (event) => {
			if (event.key === "Escape") setVeille(null);
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [veilleId, setVeille]);
	(0, import_react.useEffect)(() => {
		if (!block || !closed || ended.current) return;
		ended.current = true;
		if (sound) chime();
	}, [
		block,
		closed,
		sound
	]);
	if (!veilleId || !block) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-40 flex flex-col bg-void px-6 py-10 text-bone",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs tracking-widest text-mist uppercase",
				children: "Veille"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-4 max-w-3xl font-serif text-4xl italic md:text-6xl",
				children: block.title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-3 text-sm text-mist",
				children: [
					fmtMin(block.startMin),
					" – ",
					fmtMin(block.endMin),
					block.place ? ` · ${block.place}` : ""
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-1 flex-col items-center justify-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-serif text-7xl tabular-nums md:text-8xl",
					children: closed ? "00:00" : fmtRemainClock(remain)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-mist",
					children: closed ? "Intervalle clos." : "Reste dans le noir. Une seule chose."
				})]
			}),
			block.note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mx-auto max-w-md text-center text-sm leading-relaxed text-mist",
				children: block.note
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-8 flex justify-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: btnGhost,
					onClick: () => setVeille(null),
					children: "Quitter la veille"
				})
			})
		]
	});
}
function WeekView({ now }) {
	const blocks = useNox((s) => s.blocks);
	const anchor = useNox((s) => s.anchor);
	const selected = useNox((s) => s.selected);
	const setSelected = useNox((s) => s.setSelected);
	const shiftWeek = useNox((s) => s.shiftWeek);
	const jumpTo = useNox((s) => s.jumpTo);
	const openComposer = useNox((s) => s.openComposer);
	const [filter, setFilter] = (0, import_react.useState)("all");
	const today = isoDate(now);
	const dates = weekDates(anchor || today);
	const selectedSafe = dates.includes(selected) ? selected : dates[0];
	const inWeek = filterKind(blocks.filter((b) => dates.includes(b.date)), filter);
	const minute = nowMinutes(now);
	const range = dayRange(inWeek, dates.includes(today) ? minute : void 0);
	const hours = Math.round((range.end - range.start) / 60);
	const total = sumMinutes(inWeek);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-testid": "week-view",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sticky top-0 z-20 -mx-5 bg-void px-5 pt-1 pb-4 md:-mx-8 md:px-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: iconBtn,
								"aria-label": "Semaine précédente",
								onClick: () => shiftWeek(-1),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {
									className: "size-5",
									strokeWidth: 1.5
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 text-center",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate font-serif text-2xl italic md:text-3xl",
										children: formatWeekRange(dates)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-1 text-sm text-mist",
										children: [
											fmtDur(total),
											" posées · ",
											inWeek.length,
											" intervalle",
											inWeek.length > 1 ? "s" : ""
										]
									}),
									!dates.includes(today) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "mt-1 text-sm text-ember",
										onClick: () => jumpTo(today),
										children: "Revenir à aujourd'hui"
									}) : null
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: iconBtn,
								"aria-label": "Semaine suivante",
								onClick: () => shiftWeek(1),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
									className: "size-5",
									strokeWidth: 1.5
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 hidden justify-end md:flex",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "text-sm text-ember",
							onClick: () => openComposer({
								mode: "block",
								date: selectedSafe,
								startMin: 540,
								endMin: 590
							}),
							children: "Nouvel intervalle"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex gap-2 overflow-x-auto pb-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: `shrink-0 ${filter === "all" ? chipOn : chipOff}`,
							onClick: () => setFilter("all"),
							children: "Tout"
						}), KINDS.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: `shrink-0 ${filter === k.id ? chipOn : chipOff}`,
							onClick: () => setFilter(k.id),
							children: k.label
						}, k.id))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 grid grid-cols-7 gap-1 md:hidden",
						children: dates.map((date) => {
							const active = date === selectedSafe;
							const mins = inWeek.filter((b) => b.date === date).reduce((a, b) => a + (b.endMin - b.startMin), 0);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setSelected(date),
								className: `flex min-h-16 flex-col items-center justify-center rounded-2xl px-1 py-2 ${active ? "bg-ink ring-1 ring-ember/60" : "ring-1 ring-bone/10"}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs text-mist",
										children: WEEKDAY_SHORT[weekdayMon0(date)]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `font-serif text-lg tabular-nums ${date === today ? "text-ember" : ""}`,
										children: formatDayNum(date)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-1 h-1 w-6 rounded-full bg-bone/10",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block h-1 rounded-full bg-ember",
											style: { width: `${Math.min(100, mins / 480 * 100)}%` }
										})
									})
								]
							}, date);
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "md:hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-4 flex items-end justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-serif text-3xl italic",
						children: WEEKDAY_SHORT[weekdayMon0(selectedSafe)]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "text-sm text-ember",
						onClick: () => openComposer({
							mode: "block",
							date: selectedSafe,
							startMin: 540
						}),
						children: "Ajouter"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Itinerary, {
					date: selectedSafe,
					blocks: inWeek.filter((b) => b.date === selectedSafe),
					now,
					onOpen: (id) => openComposer({
						mode: "block",
						id
					}),
					onGap: (start, end) => openComposer({
						mode: "block",
						date: selectedSafe,
						startMin: start,
						endMin: end
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "hidden md:block",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid",
					style: { gridTemplateColumns: "3.25rem repeat(7, minmax(0, 1fr))" },
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {}),
						dates.map((date) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setSelected(date),
							className: "px-1 pb-3 text-left",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-xs tracking-widest text-mist uppercase",
								children: WEEKDAY_SHORT[weekdayMon0(date)]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `font-serif text-2xl tabular-nums ${date === today ? "text-ember" : ""}`,
								children: formatDayNum(date)
							})]
						}, date)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "relative",
							style: { height: hours * 64 },
							children: Array.from({ length: hours + 1 }, (_, i) => range.start / 60 + i).filter((hour) => hour <= 24).map((hour) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "absolute right-2 -translate-y-1/2 text-xs text-mist tabular-nums",
								style: { top: (hour * 60 - range.start) / 60 * 64 },
								children: fmtMin(hour * 60).slice(0, 2)
							}, hour))
						}),
						dates.map((date) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DayDial, {
							date,
							blocks: inWeek.filter((b) => b.date === date),
							range,
							height: hours * 64,
							showNow: date === today,
							nowMin: minute,
							selected: date === selectedSafe,
							onOpen: (id) => openComposer({
								mode: "block",
								id
							}),
							onCreate: (startMin) => openComposer({
								mode: "block",
								date,
								startMin
							})
						}, date))
					]
				})
			})
		]
	});
}
function DayDial({ date, blocks, range, height, showNow, nowMin, selected, onOpen, onCreate }) {
	const span = range.end - range.start;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `dial-grid relative ${selected ? "bg-bone/5" : ""}`,
		style: {
			height,
			backgroundSize: `100% 64px`
		},
		onClick: (event) => {
			if (event.target.closest("[data-block]")) return;
			const rect = event.currentTarget.getBoundingClientRect();
			const ratio = (event.clientY - rect.top) / rect.height;
			const raw = range.start + ratio * span;
			onCreate(Math.max(range.start, Math.min(range.end - 15, Math.round(raw / 15) * 15)));
		},
		"data-date": date,
		children: [showNow && nowMin >= range.start && nowMin <= range.end ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "now-thread",
			style: { top: `${(nowMin - range.start) / span * 100}%` },
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "now-dot glow" })
		}) : null, blocks.map((block) => {
			const b0 = Math.max(block.startMin, range.start);
			const b1 = Math.min(block.endMin, range.end);
			if (b1 <= b0) return null;
			const top = (b0 - range.start) / span * 100;
			const h = (b1 - b0) / span * 100;
			const meta = kindMeta(block.kind);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				"data-block": true,
				onClick: () => onOpen(block.id),
				className: `absolute inset-x-1 overflow-hidden rounded-xl border-l-2 bg-ink px-2 py-1 text-left ring-1 ring-bone/10 ${meta.rail} ${block.done ? "opacity-40" : ""}`,
				style: {
					top: `${top}%`,
					height: `max(${h}%, 1.6rem)`
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block truncate text-xs text-mist tabular-nums",
					children: fmtMin(block.startMin)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: `block truncate text-sm ${block.done ? "line-through" : ""}`,
					children: block.title
				})]
			}, block.id);
		})]
	});
}
var NAV = [
	{
		id: "now",
		label: "Maintenant",
		icon: Clock
	},
	{
		id: "week",
		label: "Semaine",
		icon: CalendarRange
	},
	{
		id: "rituals",
		label: "Rituels",
		icon: Repeat
	}
];
function NoxApp() {
	const hydrated = useNox((s) => s.hydrated);
	const view = useNox((s) => s.view);
	const setView = useNox((s) => s.setView);
	const selected = useNox((s) => s.selected);
	const openComposer = useNox((s) => s.openComposer);
	const setAtelier = useNox((s) => s.setAtelier);
	const [now, setNow] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let done = false;
		const finish = () => {
			if (done) return;
			done = true;
			try {
				const state = useNox.getState();
				if (!state.seeded || !Array.isArray(state.blocks) || !Array.isArray(state.rituals)) state.seedDemo();
				const next = useNox.getState();
				if (!next.anchor || !next.selected) {
					const today = isoDate(/* @__PURE__ */ new Date());
					useNox.setState({
						anchor: next.anchor || today,
						selected: next.selected || today
					});
				}
			} finally {
				useNox.setState({ hydrated: true });
			}
		};
		const unsub = useNox.persist.onFinishHydration(finish);
		Promise.resolve(useNox.persist.rehydrate()).then(finish, finish);
		return () => unsub();
	}, []);
	(0, import_react.useEffect)(() => {
		if (!hydrated) return;
		setNow(/* @__PURE__ */ new Date());
		const id = window.setInterval(() => setNow(/* @__PURE__ */ new Date()), 1e3);
		return () => window.clearInterval(id);
	}, [hydrated]);
	(0, import_react.useEffect)(() => {
		const onPointer = () => unlockSound();
		window.addEventListener("pointerdown", onPointer, { once: true });
		return () => window.removeEventListener("pointerdown", onPointer);
	}, []);
	(0, import_react.useEffect)(() => {
		const onKey = (event) => {
			if (event.metaKey || event.ctrlKey || event.altKey) return;
			if (event.target?.closest("input, textarea, select")) return;
			if (event.key.toLowerCase() === "n") {
				event.preventDefault();
				openComposer({
					mode: "block",
					date: selected || isoDate(/* @__PURE__ */ new Date())
				});
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [openComposer, selected]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh bg-void text-bone",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grain",
			"aria-hidden": "true"
		}), !hydrated || !now ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Boot, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "md:grid md:grid-cols-[15rem_minmax(0,1fr)]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "sticky top-0 hidden h-dvh flex-col border-r border-bone/10 px-5 py-6 md:flex",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-serif text-4xl italic",
							children: "Nox"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs tracking-widest text-mist uppercase",
							children: "Agenda nocturne"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
							className: "mt-10 flex flex-col gap-1",
							"aria-label": "Sections",
							children: NAV.map((item) => {
								const Icon = item.icon;
								const active = view === item.id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": `nav-${item.id}`,
									onClick: () => setView(item.id),
									className: `flex h-12 items-center gap-3 rounded-full px-3 text-left text-sm ${active ? "bg-ink text-bone" : "text-mist"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
										className: `size-4 ${active ? "text-ember" : ""}`,
										strokeWidth: 1.5
									}), item.label]
								}, item.id);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-auto text-sm leading-relaxed text-mist",
							children: "Tout reste sur cet appareil. Aucun compte, aucun nuage."
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "flex items-center justify-between px-5 py-4 md:px-8",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-serif text-2xl italic md:hidden",
								children: "Nox"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "hidden text-xs tracking-widest text-mist uppercase md:block",
								children: view === "now" ? "Maintenant" : view === "week" ? "Semaine" : "Rituels"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: iconBtn,
								"aria-label": "Ouvrir l'atelier",
								onClick: () => setAtelier(true),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, {
									className: "size-5",
									strokeWidth: 1.5
								})
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
						className: "pad-nav px-5 md:px-8",
						children: [
							view === "now" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NowView, { now }) : null,
							view === "week" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WeekView, { now }) : null,
							view === "rituals" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RitualsView, {}) : null
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "nav-bar fixed inset-x-0 bottom-0 z-30 border-t border-bone/10 bg-ink md:hidden",
					"aria-label": "Sections",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-3",
						children: NAV.map((item) => {
							const Icon = item.icon;
							const active = view === item.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": `nav-${item.id}`,
								onClick: () => setView(item.id),
								className: `flex min-h-16 flex-col items-center justify-center gap-1 text-xs ${active ? "text-bone" : "text-mist"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
									className: `size-5 ${active ? "text-ember" : ""}`,
									strokeWidth: 1.5
								}), item.label]
							}, item.id);
						})
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Composer, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Atelier, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Veille, { now }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertEngine, { now })
			]
		})]
	});
}
function Boot() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex min-h-dvh flex-col items-center justify-center px-6 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-serif text-5xl italic",
			children: "Nox"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-3 text-xs tracking-widest text-mist uppercase",
			children: "Agenda hors ligne"
		})]
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoxApp, {});
}
//#endregion
export { Home as component };
