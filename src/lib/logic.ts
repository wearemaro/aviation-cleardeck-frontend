import type { Aircraft, BookingRules, Defect, Maintenance, Person, Reservation, Role, SoloRelease } from "./mock";

// ---------- Rechte (vereinfacht nach README-Rechtetabelle) ----------
export const can = {
  seeDashboardAll: (r: Role) => r === "ADMIN",
  seePeople: (r: Role) => r === "ADMIN" || r === "INSTRUCTOR",
  managePeople: (r: Role) => r === "ADMIN",
  seeAllReservations: (r: Role) => r === "ADMIN" || r === "INSTRUCTOR",
  confirmReservations: (r: Role) => r === "ADMIN" || r === "INSTRUCTOR",
  createBlock: (r: Role) => r === "ADMIN",
  bookInPast: (r: Role) => r === "ADMIN",
  seeMaintenance: (r: Role) => r === "ADMIN" || r === "INSTRUCTOR",
  editAircraft: (r: Role) => r === "ADMIN",
  manageDefects: (r: Role) => r === "ADMIN",
  seeReporterName: (r: Role) => r === "ADMIN" || r === "INSTRUCTOR",
  seeAllFlights: (r: Role) => r === "ADMIN" || r === "INSTRUCTOR",
  seeTraining: (r: Role) => r !== "CHARTER",
  grantSolo: (r: Role) => r === "ADMIN" || r === "INSTRUCTOR",
  manageDocs: (r: Role) => r === "ADMIN",
  seeAudit: (r: Role) => r === "ADMIN",
  editSettings: (r: Role) => r === "ADMIN",
  editFlightAnytime: (r: Role) => r === "ADMIN",
  manageRundflug: (r: Role) => r === "ADMIN",
};

export const roleLabel: Record<Role, string> = {
  ADMIN: "Flugschulleitung",
  INSTRUCTOR: "Fluglehrer",
  STUDENT: "Flugschüler",
  CHARTER: "Charterpilot",
};

export function fullName(p?: Person) {
  return p ? `${p.firstName} ${p.lastName}` : "–";
}

// ---------- Zeit ----------
export function parseLocal(iso: string) {
  return new Date(iso);
}
export function minutesBetween(a: string, b: string) {
  return Math.round((parseLocal(b).getTime() - parseLocal(a).getTime()) / 60000);
}
export function fmtTime(iso: string) {
  return parseLocal(iso).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
}
export function fmtDate(iso: string) {
  return parseLocal(iso.length === 10 ? iso + "T00:00" : iso).toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" });
}
export function fmtDateShort(iso: string) {
  return parseLocal(iso.length === 10 ? iso + "T00:00" : iso).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" });
}
export function fmtDuration(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${h}:${String(m).padStart(2, "0")} h`;
}
export function sameDay(iso: string, day: Date) {
  const d = parseLocal(iso);
  return d.getFullYear() === day.getFullYear() && d.getMonth() === day.getMonth() && d.getDate() === day.getDate();
}
export function daysUntil(dateIso: string) {
  const d = parseLocal(dateIso.slice(0, 10) + "T00:00");
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  return Math.round((d.getTime() - t.getTime()) / 86400000);
}

// Bürgerliche Dämmerung Uetersen (ca. 53,7° N), grob je Monat – reicht für den Dummy
const twilight: [number, number][] = [
  [7.8, 16.9], [7.1, 17.8], [6.0, 18.8], [5.6, 20.9], [4.6, 21.9], [3.9, 22.7],
  [4.2, 22.6], [5.1, 21.6], [6.1, 20.3], [7.0, 19.0], [7.0, 16.9], [7.8, 16.5],
];
export function daylightWindow(d: Date) {
  const [a, b] = twilight[d.getMonth()];
  return { start: a, end: b };
}
export function hourFloat(iso: string) {
  const d = parseLocal(iso);
  return d.getHours() + d.getMinutes() / 60;
}
export function fmtHour(h: number) {
  const hh = Math.floor(h);
  const mm = Math.round((h - hh) * 60);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

// ---------- Wartungsampel ----------
export type Light = "gruen" | "gelb" | "rot";

export function maintenanceLight(m: Maintenance, a: Aircraft): { light: Light; text: string } {
  if (m.lastDoneAt === undefined && m.lastDoneDate === undefined) {
    return { light: "rot", text: "Letzte Durchführung fehlt" };
  }
  if (m.dueAt !== undefined) {
    const rest = m.dueAt - a.counter;
    const tol = m.toleranceHours ?? 0;
    if (rest > 10) return { light: "gruen", text: `noch ${rest.toFixed(1).replace(".", ",")} h` };
    if (rest >= 0) return { light: "gelb", text: `noch ${rest.toFixed(1).replace(".", ",")} h` };
    if (-rest <= tol) return { light: "gelb", text: `überfällig, in Toleranz (${(-rest).toFixed(1).replace(".", ",")} von ${tol} h)` };
    return { light: "rot", text: `überfällig seit ${(-rest).toFixed(1).replace(".", ",")} h` };
  }
  if (m.dueDate) {
    const d = daysUntil(m.dueDate);
    if (d > 30) return { light: "gruen", text: `fällig am ${fmtDateShort(m.dueDate)}` };
    if (d >= 0) return { light: "gelb", text: `fällig in ${d} Tagen` };
    return { light: "rot", text: `überfällig seit ${-d} Tagen` };
  }
  return { light: "gruen", text: "–" };
}

export function aircraftLight(a: Aircraft, ms: Maintenance[]): Light {
  const ls = ms.filter((m) => m.aircraftId === a.id).map((m) => maintenanceLight(m, a).light);
  if (ls.includes("rot")) return "rot";
  if (ls.includes("gelb")) return "gelb";
  return "gruen";
}

export function bookability(a: Aircraft, ms: Maintenance[], ds: Defect[]): { ok: boolean; reason?: string } {
  if (a.status === "WARTUNG") return { ok: false, reason: `In Wartung: ${a.statusReason ?? ""}` };
  if (a.status === "AUSSER_BETRIEB") return { ok: false, reason: `Außer Betrieb: ${a.statusReason ?? ""}` };
  const blocking = ds.find((d) => d.aircraftId === a.id && !d.resolved && d.severity === "SPERREND");
  if (blocking) return { ok: false, reason: `Sperrender Mangel: ${blocking.title}` };
  if (aircraftLight(a, ms) === "rot") return { ok: false, reason: "Wartung überfällig" };
  return { ok: true };
}

export function validRelease(studentId: string, releases: SoloRelease[], at: string) {
  return releases.find((s) => s.studentId === studentId && !s.revoked && s.validUntil >= at.slice(0, 10));
}

// ---------- Buchungsprüfung ----------
export type Check = { level: "fehler" | "warnung" | "info"; text: string };

export function checkBooking(params: {
  role: Role;
  res: Omit<Reservation, "id" | "status">;
  pilot?: Person;
  aircraft?: Aircraft;
  all: Reservation[];
  rules: BookingRules;
  maintenance: Maintenance[];
  defects: Defect[];
  releases: SoloRelease[];
  overrideReason?: string;
}): Check[] {
  const { role, res, pilot, aircraft: a, all, rules, maintenance, defects, releases } = params;
  const out: Check[] = [];
  if (!a) return [{ level: "fehler", text: "Bitte ein Flugzeug wählen." }];
  const dur = minutesBetween(res.start, res.end);
  if (dur <= 0) out.push({ level: "fehler", text: "Ende muss nach dem Beginn liegen." });

  if (res.kind === "SPERRE") {
    if (role !== "ADMIN") out.push({ level: "fehler", text: "Flugzeug-Sperren legt nur die Flugschulleitung an." });
    if (!res.purpose?.trim()) out.push({ level: "fehler", text: "Eine Sperre braucht einen Zweck (z. B. Werkstatt)." });
  } else {
    if (!pilot) out.push({ level: "fehler", text: "Eine Buchung braucht immer einen Piloten." });
  }

  const b = bookability(a, maintenance, defects);
  if (!b.ok && res.kind !== "SPERRE") out.push({ level: "fehler", text: `${a.reg} ist nicht buchbar – ${b.reason}` });
  else if (aircraftLight(a, maintenance) === "gelb" && res.kind !== "SPERRE") out.push({ level: "warnung", text: `${a.reg}: Wartung bald fällig bzw. in Toleranz.` });

  // Doppelbuchung inkl. Puffer
  const buf = res.kind === "SPERRE" ? 0 : rules.bufferMinutes * 60000;
  const s = parseLocal(res.start).getTime();
  const e = parseLocal(res.end).getTime();
  for (const o of all) {
    if (o.status === "STORNIERT") continue;
    const os = parseLocal(o.start).getTime();
    const oe = parseLocal(o.end).getTime();
    if (o.aircraftId === a.id && s < oe + buf && e > os - buf) {
      const overlap = s < oe && e > os;
      out.push({ level: "fehler", text: overlap ? `${a.reg} ist ${fmtTime(o.start)}–${fmtTime(o.end)} bereits gebucht.` : `Zu wenig Puffer (${rules.bufferMinutes} Min.) zur Buchung ${fmtTime(o.start)}–${fmtTime(o.end)}.` });
      break;
    }
    if (res.instructorId && o.instructorId === res.instructorId && s < oe && e > os) {
      out.push({ level: "fehler", text: `Der Fluglehrer ist ${fmtTime(o.start)}–${fmtTime(o.end)} bereits eingeplant.` });
      break;
    }
  }

  if (role !== "ADMIN" && res.kind !== "SPERRE") {
    if (parseLocal(res.start).getTime() < Date.now()) out.push({ level: "fehler", text: "Buchungen sind nur ab jetzt möglich." });
    if (role !== "INSTRUCTOR") {
      const adv = (s - Date.now()) / 86400000;
      if (adv > rules.advanceDays) out.push({ level: "fehler", text: `Höchstens ${rules.advanceDays} Tage im Voraus buchbar.` });
    }
    const isCharter = res.kind === "CHARTER";
    const min = isCharter ? rules.minMinutesCharter : rules.minMinutesStudent;
    const max = isCharter ? rules.maxMinutesCharter : rules.maxMinutesStudent;
    if (dur > 0 && dur < min) out.push({ level: "fehler", text: `Mindestdauer ${min} Minuten.` });
    if (dur > max) out.push({ level: "fehler", text: `Höchstdauer ${fmtDuration(max)}.` });
    if (role === "STUDENT" && !rules.selfBookStudent) out.push({ level: "fehler", text: "Schüler dürfen bei dieser Flugschule nicht selbst buchen." });
    if (role === "CHARTER" && !rules.selfBookCharter) out.push({ level: "fehler", text: "Charterpiloten dürfen bei dieser Flugschule nicht selbst buchen." });
  }

  if (pilot?.member === "STUDENT" && !res.instructorId && res.kind !== "SPERRE") {
    const rel = validRelease(pilot.id, releases, res.start);
    if (!rel) {
      if (role === "ADMIN") {
        if (!params.overrideReason?.trim()) out.push({ level: "fehler", text: "Keine gültige Alleinflugfreigabe. Als Flugschulleitung nur mit Begründung (wird protokolliert)." });
        else out.push({ level: "warnung", text: "Ohne Alleinflugfreigabe – Begründung wird protokolliert." });
      } else out.push({ level: "fehler", text: `${pilot.firstName} hat keine gültige Alleinflugfreigabe.` });
    } else out.push({ level: "info", text: `Alleinflugfreigabe: ${rel.scope}, gültig bis ${fmtDateShort(rel.validUntil)}.` });
  }

  if (!a.simulator && res.kind !== "SPERRE" && dur > 0) {
    const w = daylightWindow(parseLocal(res.start));
    if (hourFloat(res.start) < w.start || hourFloat(res.end) > w.end) {
      out.push({ level: "warnung", text: `Außerhalb der bürgerlichen Dämmerung am Heimatflugplatz (${fmtHour(w.start)}–${fmtHour(w.end)}).` });
    }
  }

  if (out.every((c) => c.level !== "fehler") && (role === "STUDENT" || role === "CHARTER") && rules.needsConfirmation) {
    out.push({ level: "info", text: "Die Buchung ist zunächst „angefragt“ und wird vom Büro oder einem Fluglehrer bestätigt." });
  }
  return out;
}

export function isoNowDay() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function dummyIso(daysFromNow: number) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
