import { bookability, daylightWindow, type Check } from "./logic";
import { toLocalIso, type Aircraft, type BookingRules, type DayPart, type Defect, type Maintenance, type Passenger, type Reservation, type RundflugBooking, type RundflugOffer } from "./mock";

/** Bodenzeit für Einweisung, Ein- und Aussteigen, die zur Flugzeit dazukommt. */
export const GROUND_MIN = 30;
/** So lange hält eine Kartenreservierung (bei Stripe in der Regel 7 Tage). */
export const AUTH_DAYS = 7;
/** Frühestens so viele Stunden ab jetzt sind Slots buchbar. */
const LEAD_HOURS = 18;

export const blockMinutes = (o: RundflugOffer) => o.durationMin + GROUND_MIN;

export const dayParts: { value: DayPart; label: string; hours: [number, number] }[] = [
  { value: "vormittags", label: "Vormittags", hours: [8, 12] },
  { value: "nachmittags", label: "Nachmittags", hours: [12, 17] },
  { value: "abends", label: "Abends", hours: [17, 21] },
];

export type Slot = { start: string; aircraftId?: string };

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * Freie Startzeiten eines Angebots an einem Tag.
 * Schulen mit App: echte Prüfung gegen Reservierungen, Puffer, Tageslicht und Sperren.
 * Schulen ohne App (reine Marktplatz-Beispiele): deterministische Beispiel-Slots.
 */
export function freeSlots(p: {
  offer: RundflugOffer;
  day: Date;
  reservations: Reservation[];
  aircraft: Aircraft[];
  maintenance: Maintenance[];
  defects: Defect[];
  rules: BookingRules;
}): Slot[] {
  const { offer, day, reservations, aircraft, maintenance, defects, rules } = p;
  const dl = daylightWindow(day);
  const dur = blockMinutes(offer) * 60000;
  const earliest = Date.now() + LEAD_HOURS * 3600000;
  const out: Slot[] = [];
  for (let h = Math.ceil(dl.start); h * 3600000 + dur <= dl.end * 3600000; h++) {
    const s = new Date(day);
    s.setHours(h, 0, 0, 0);
    if (s.getTime() < earliest) continue;
    const e = s.getTime() + dur;
    if (!offer.aircraftIds.length) {
      if (hash(`${offer.id}|${toLocalIso(s)}`) % 3 !== 0) out.push({ start: toLocalIso(s) });
      continue;
    }
    const buf = rules.bufferMinutes * 60000;
    const free = offer.aircraftIds.find((id) => {
      const a = aircraft.find((x) => x.id === id);
      if (!a || !bookability(a, maintenance, defects).ok) return false;
      return !reservations.some((r) => r.aircraftId === id && r.status !== "STORNIERT" && s.getTime() < new Date(r.end).getTime() + buf && e > new Date(r.start).getTime() - buf);
    });
    if (free) out.push({ start: toLocalIso(s), aircraftId: free });
  }
  return out;
}

export function paxChecks(offer: RundflugOffer, pax: Passenger[]): Check[] {
  const out: Check[] = [];
  if (pax.length > offer.maxPax) out.push({ level: "fehler", text: `Höchstens ${offer.maxPax} Passagier${offer.maxPax > 1 ? "e" : ""} bei diesem Flug.` });
  if (pax.some((p) => !p.name.trim())) out.push({ level: "fehler", text: "Bitte für jede Person einen Namen angeben." });
  const missing = pax.some((p) => !p.weightKg);
  if (missing) out.push({ level: "fehler", text: "Bitte für jede Person das Körpergewicht angeben." });
  if (pax.some((p) => p.weightKg && (p.weightKg < 15 || p.weightKg > 160))) out.push({ level: "fehler", text: "Bitte ein realistisches Gewicht zwischen 15 und 160 kg angeben." });
  const sum = pax.reduce((a, p) => a + (p.weightKg || 0), 0);
  if (!missing && sum > offer.maxPayloadKg) out.push({ level: "fehler", text: `Zusammen ${sum} kg – das Flugzeug darf mit vollem Tank höchstens ${offer.maxPayloadKg} kg Passagiere mitnehmen. Bitte die Gruppe aufteilen.` });
  else if (!missing && sum > offer.maxPayloadKg * 0.9) out.push({ level: "warnung", text: `Zusammen ${sum} kg – knapp an der Grenze (${offer.maxPayloadKg} kg). Die Flugschule meldet sich, falls weniger getankt werden muss.` });
  else if (!missing && pax.length) out.push({ level: "info", text: `Zusammen ${sum} kg von höchstens ${offer.maxPayloadKg} kg. Das Gewicht braucht die Flugschule für Beladung und Schwerpunkt.` });
  return out;
}

export function priceSplit(amount: number, commissionPct: number) {
  const fee = Math.round(amount * commissionPct) / 100;
  return { fee, payout: Math.round((amount - fee) * 100) / 100 };
}

export function eur(n: number) {
  return n.toLocaleString("de-DE", { style: "currency", currency: "EUR" });
}

/** Resttage bis die Kartenreservierung verfällt. */
export function authDaysLeft(b: RundflugBooking) {
  return Math.max(0, (new Date(b.payment.expiresAt).getTime() - Date.now()) / 86400000);
}

/** „noch 6 Tage“ bzw. „noch 5 Stunden“ – einheitlich für Kunde und Flugschule. */
export function authLeftText(b: RundflugBooking) {
  const d = authDaysLeft(b);
  if (d < 1) { const h = Math.max(1, Math.round(d * 24)); return `noch ${h} Stunde${h === 1 ? "" : "n"}`; }
  const n = Math.floor(d);
  return `noch ${n} Tag${n === 1 ? "" : "e"}`;
}

export function newCode(prefix: "RF" | "GS") {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const pick = (n: number) => Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  return prefix === "RF" ? `RF-${pick(4)}` : `GS-${pick(4)}-${pick(4)}`;
}

export const statusLabel: Record<RundflugBooking["status"], string> = {
  ANGEFRAGT: "Angefragt",
  ALTERNATIVE: "Alternativtermin vorgeschlagen",
  BESTAETIGT: "Bestätigt",
  ABGELEHNT: "Abgelehnt",
  VERSCHOBEN: "Wetterbedingt verschoben",
  DURCHGEFUEHRT: "Durchgeführt",
  STORNIERT: "Storniert",
};

export const paymentLabel: Record<RundflugBooking["payment"]["state"], string> = {
  RESERVIERT: "reserviert",
  ABGEBUCHT: "abgebucht",
  FREIGEGEBEN: "freigegeben",
  ERSTATTET: "erstattet",
};

export function wishText(b: RundflugBooking) {
  if (b.wish.type === "SLOT") {
    const d = new Date(b.wish.start);
    return `${d.toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit" })}, ${d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })} Uhr`;
  }
  return b.wish.options.map((o) => `${new Date(o.date + "T00:00").toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit" })} ${o.part}`).join(" · ");
}

export function fmtSlot(iso: string) {
  const d = new Date(iso);
  return `${d.toLocaleDateString("de-DE", { weekday: "long", day: "2-digit", month: "long" })}, ${d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })} Uhr`;
}

/** Erster Tag einer Wunsch-Angabe, für den Tagesplan im Admin. */
export function wishDay(b: RundflugBooking) {
  const iso = b.proposal?.start ?? (b.wish.type === "SLOT" ? b.wish.start : b.wish.options[0].date + "T00:00");
  const d = new Date(iso);
  d.setHours(0, 0, 0, 0);
  return d;
}
