// Beispieldaten für den klickbaren Dummy. Keine echten Personen.

export type Role = "ADMIN" | "INSTRUCTOR" | "STUDENT" | "CHARTER";

export type Person = {
  id: string;
  code: string; // 3LC
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  instructor: boolean;
  member?: "STUDENT" | "CHARTER";
};

export type AircraftStatus = "AKTIV" | "WARTUNG" | "AUSSER_BETRIEB";

export type Aircraft = {
  id: string;
  reg: string;
  type: string;
  simulator: boolean;
  status: AircraftStatus;
  statusReason?: string;
  expectedBack?: string;
  counterType: "Betriebsstunden" | "Tacho" | "Hobbs" | "keiner";
  billing: "Blockzeit" | "Flugzeit" | "Zähler";
  counter: number;
  pricePerHour: number;
};

export type Maintenance = {
  id: string;
  aircraftId: string;
  name: string;
  intervalHours?: number;
  intervalMonths?: number;
  toleranceHours?: number;
  lastDoneAt?: number; // Zählerstand
  lastDoneDate?: string;
  dueAt?: number;
  dueDate?: string;
};

export type Defect = {
  id: string;
  aircraftId: string;
  title: string;
  description: string;
  severity: "SPERREND" | "NICHT_SPERREND" | "HINWEIS";
  reportedBy: string; // personId
  reportedAt: string;
  resolved: boolean;
};

export type ResStatus = "BESTAETIGT" | "ANGEFRAGT" | "STORNIERT" | "DURCHGEFUEHRT";
export type ResKind = "FLUGSTUNDE" | "ALLEINFLUG" | "CHARTER" | "SPERRE";

export type Reservation = {
  id: string;
  aircraftId: string;
  pilotId?: string;
  instructorId?: string;
  start: string; // ISO lokal
  end: string;
  kind: ResKind;
  status: ResStatus;
  purpose?: string;
  lessonExercise?: string;
  cancelReason?: string;
};

export type Flight = {
  id: string;
  reservationId: string;
  aircraftId: string;
  pilotId: string;
  instructorId?: string;
  date: string;
  from: string;
  to: string;
  blockOff: string;
  takeoff: string;
  landing: string;
  blockOn: string;
  counterBefore: number;
  counterAfter: number;
  landings: number;
  createdAt: string;
  warning?: string;
};

export type Doc = {
  id: string;
  ownerType: "PERSON" | "AIRCRAFT";
  ownerId: string;
  name: string;
  kind: string;
  validUntil?: string;
};

export type SoloRelease = {
  id: string;
  studentId: string;
  instructorId: string;
  scope: "Platzrunden" | "Lokal" | "Überland";
  validUntil: string;
  revoked: boolean;
};

export type Exercise = { id: string; title: string; phase: string };

export type Lesson = {
  id: string;
  studentId: string;
  instructorId: string;
  date: string;
  exerciseId: string;
  grade?: 1 | 2 | 3 | 4;
  note?: string;
};

export type AuditEntry = {
  id: string;
  at: string;
  who: string;
  entity: string;
  action: string;
  before?: string;
  after?: string;
};

// ---------- Hilfen für Datum relativ zu heute ----------
export function dayOffset(days: number, h = 0, m = 0) {
  const d = new Date();
  d.setHours(h, m, 0, 0);
  d.setDate(d.getDate() + days);
  return toLocalIso(d);
}
export function toLocalIso(d: Date) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}
function dateOnly(days: number) {
  return dayOffset(days).slice(0, 10);
}

export const organizations = [
  { id: "hh", name: "Flugschule Hamburg", airfield: "Uetersen (EDHE)" },
  { id: "nord", name: "Flugschule Nord", airfield: "Kiel-Holtenau (EDHK)" },
];

export const persons: Person[] = [
  { id: "p-kbe", code: "KBE", firstName: "Klaus", lastName: "Berger", email: "fluglehrer@flugschule.test", phone: "0171 1111111", instructor: true, member: "CHARTER" },
  { id: "p-pla", code: "PLA", firstName: "Petra", lastName: "Lange", email: "p.lange@flugschule.test", phone: "0171 2222222", instructor: true },
  { id: "p-two", code: "TWO", firstName: "Thomas", lastName: "Wolf", email: "t.wolf@flugschule.test", phone: "0171 3333333", instructor: true },
  { id: "p-asc", code: "ASC", firstName: "Anna", lastName: "Schmidt", email: "schueler@flugschule.test", phone: "0172 4444444", instructor: false, member: "STUDENT" },
  { id: "p-jwe", code: "JWE", firstName: "Jonas", lastName: "Weber", email: "j.weber@flugschule.test", phone: "0172 5555555", instructor: false, member: "STUDENT" },
  { id: "p-lfi", code: "LFI", firstName: "Lena", lastName: "Fischer", email: "l.fischer@flugschule.test", phone: "0172 6666666", instructor: false, member: "STUDENT" },
  { id: "p-mbr", code: "MBR", firstName: "Max", lastName: "Braun", email: "m.braun@flugschule.test", phone: "0172 7777777", instructor: false, member: "STUDENT" },
  { id: "p-mha", code: "MHA", firstName: "Michael", lastName: "Hansen", email: "charter@flugschule.test", phone: "0173 8888888", instructor: false, member: "CHARTER" },
  { id: "p-jne", code: "JNE", firstName: "Julia", lastName: "Neumann", email: "j.neumann@flugschule.test", phone: "0173 9999999", instructor: false, member: "CHARTER" },
];

// Wer ist „ich“ je Demo-Rolle
export const demoUsers: Record<Role, { personId?: string; label: string; email: string }> = {
  ADMIN: { label: "Flugschulleitung / Büro", email: "admin@flugschule.test" },
  INSTRUCTOR: { personId: "p-kbe", label: "Fluglehrer · Klaus Berger", email: "fluglehrer@flugschule.test" },
  STUDENT: { personId: "p-asc", label: "Flugschülerin · Anna Schmidt", email: "schueler@flugschule.test" },
  CHARTER: { personId: "p-mha", label: "Charterpilot · Michael Hansen", email: "charter@flugschule.test" },
};

export const aircraft: Aircraft[] = [
  { id: "a-eflo", reg: "D-EFLO", type: "Cessna 172S", simulator: false, status: "AKTIV", counterType: "Betriebsstunden", billing: "Blockzeit", counter: 4312.4, pricePerHour: 219 },
  { id: "a-eham", reg: "D-EHAM", type: "Piper PA-28-181", simulator: false, status: "AKTIV", counterType: "Tacho", billing: "Zähler", counter: 2876.9, pricePerHour: 205 },
  { id: "a-ekla", reg: "D-EKLA", type: "Cessna 152", simulator: false, status: "AKTIV", counterType: "Betriebsstunden", billing: "Blockzeit", counter: 8120.2, pricePerHour: 165 },
  { id: "a-ewol", reg: "D-EWOL", type: "Diamond DA40 NG", simulator: false, status: "WARTUNG", statusReason: "100-h-Kontrolle in der Werft", expectedBack: dateOnly(3), counterType: "Hobbs", billing: "Flugzeit", counter: 1544.0, pricePerHour: 249 },
  { id: "a-sim1", reg: "SIM-1", type: "ALSIM AL172 (Simulator)", simulator: true, status: "AKTIV", counterType: "keiner", billing: "Blockzeit", counter: 0, pricePerHour: 95 },
];

export const maintenance: Maintenance[] = [
  { id: "m1", aircraftId: "a-eflo", name: "50-h-Kontrolle", intervalHours: 50, toleranceHours: 5, lastDoneAt: 4290.0, dueAt: 4340.0 },
  { id: "m2", aircraftId: "a-eflo", name: "Jahresnachprüfung (ARC)", intervalMonths: 12, lastDoneDate: dateOnly(-200), dueDate: dateOnly(165) },
  { id: "m3", aircraftId: "a-eham", name: "50-h-Kontrolle", intervalHours: 50, toleranceHours: 5, lastDoneAt: 2825.0, dueAt: 2875.0 },
  { id: "m4", aircraftId: "a-eham", name: "Jahresnachprüfung (ARC)", intervalMonths: 12, lastDoneDate: dateOnly(-320), dueDate: dateOnly(45) },
  { id: "m5", aircraftId: "a-ekla", name: "100-h-Kontrolle", intervalHours: 100, toleranceHours: 10, lastDoneAt: 8060.0, dueAt: 8160.0 },
  { id: "m6", aircraftId: "a-ewol", name: "100-h-Kontrolle", intervalHours: 100, toleranceHours: 10, lastDoneAt: 1440.0, dueAt: 1540.0 },
];

export const defects: Defect[] = [
  { id: "d1", aircraftId: "a-ekla", title: "Bremse links schleift", description: "Beim Rollen deutlich hörbar, Bremswirkung ungleichmäßig.", severity: "SPERREND", reportedBy: "p-jwe", reportedAt: dayOffset(-1, 15, 20), resolved: false },
  { id: "d2", aircraftId: "a-eflo", title: "Kartenleselampe defekt", description: "Lampe am Copilotensitz geht nicht.", severity: "NICHT_SPERREND", reportedBy: "p-mha", reportedAt: dayOffset(-4, 11, 0), resolved: false },
  { id: "d3", aircraftId: "a-eham", title: "Sitzpolster Pilotensitz eingerissen", description: "Kein Einfluss auf Sicherheit.", severity: "HINWEIS", reportedBy: "p-asc", reportedAt: dayOffset(-9, 10, 0), resolved: false },
  { id: "d4", aircraftId: "a-eflo", title: "Funkgerät 2 rauscht", description: "Nach Tausch des Kabels behoben.", severity: "NICHT_SPERREND", reportedBy: "p-kbe", reportedAt: dayOffset(-20, 9, 0), resolved: true },
];

export const reservations: Reservation[] = [
  // heute
  { id: "r1", aircraftId: "a-eflo", pilotId: "p-asc", instructorId: "p-kbe", start: dayOffset(0, 9, 0), end: dayOffset(0, 10, 30), kind: "FLUGSTUNDE", status: "BESTAETIGT", lessonExercise: "e5" },
  { id: "r2", aircraftId: "a-eflo", pilotId: "p-mha", start: dayOffset(0, 11, 0), end: dayOffset(0, 14, 0), kind: "CHARTER", status: "BESTAETIGT" },
  { id: "r3", aircraftId: "a-eham", pilotId: "p-jwe", start: dayOffset(0, 10, 0), end: dayOffset(0, 11, 0), kind: "ALLEINFLUG", status: "BESTAETIGT" },
  { id: "r4", aircraftId: "a-eham", pilotId: "p-lfi", instructorId: "p-pla", start: dayOffset(0, 13, 0), end: dayOffset(0, 14, 30), kind: "FLUGSTUNDE", status: "BESTAETIGT", lessonExercise: "e3" },
  { id: "r5", aircraftId: "a-ewol", start: dayOffset(-2, 8, 0), end: dayOffset(3, 17, 0), kind: "SPERRE", status: "BESTAETIGT", purpose: "Werkstatt: 100-h-Kontrolle" },
  { id: "r6", aircraftId: "a-sim1", pilotId: "p-mbr", instructorId: "p-two", start: dayOffset(0, 14, 0), end: dayOffset(0, 16, 0), kind: "FLUGSTUNDE", status: "BESTAETIGT", lessonExercise: "e2" },
  { id: "r7", aircraftId: "a-ekla", pilotId: "p-asc", start: dayOffset(0, 15, 0), end: dayOffset(0, 16, 0), kind: "ALLEINFLUG", status: "ANGEFRAGT" },
  // morgen
  { id: "r8", aircraftId: "a-eflo", pilotId: "p-asc", instructorId: "p-kbe", start: dayOffset(1, 10, 0), end: dayOffset(1, 11, 30), kind: "FLUGSTUNDE", status: "BESTAETIGT", lessonExercise: "e6" },
  { id: "r9", aircraftId: "a-eham", pilotId: "p-jne", start: dayOffset(1, 9, 0), end: dayOffset(1, 12, 0), kind: "CHARTER", status: "ANGEFRAGT" },
  { id: "r10", aircraftId: "a-eflo", pilotId: "p-kbe", start: dayOffset(1, 13, 0), end: dayOffset(1, 15, 0), kind: "CHARTER", status: "BESTAETIGT" },
  { id: "r11", aircraftId: "a-sim1", pilotId: "p-lfi", instructorId: "p-pla", start: dayOffset(1, 16, 0), end: dayOffset(1, 17, 30), kind: "FLUGSTUNDE", status: "BESTAETIGT", lessonExercise: "e4" },
  // übermorgen
  { id: "r12", aircraftId: "a-eham", pilotId: "p-mha", start: dayOffset(2, 8, 0), end: dayOffset(2, 18, 0), kind: "CHARTER", status: "BESTAETIGT" },
  { id: "r13", aircraftId: "a-eflo", pilotId: "p-mbr", instructorId: "p-two", start: dayOffset(2, 9, 0), end: dayOffset(2, 10, 30), kind: "FLUGSTUNDE", status: "BESTAETIGT", lessonExercise: "e3" },
  // gestern (durchgeführt)
  { id: "r20", aircraftId: "a-eflo", pilotId: "p-asc", instructorId: "p-kbe", start: dayOffset(-1, 9, 0), end: dayOffset(-1, 10, 30), kind: "FLUGSTUNDE", status: "DURCHGEFUEHRT", lessonExercise: "e4" },
  { id: "r21", aircraftId: "a-eham", pilotId: "p-mha", start: dayOffset(-1, 12, 0), end: dayOffset(-1, 15, 0), kind: "CHARTER", status: "DURCHGEFUEHRT" },
  { id: "r22", aircraftId: "a-ekla", pilotId: "p-jwe", start: dayOffset(-1, 14, 0), end: dayOffset(-1, 15, 30), kind: "ALLEINFLUG", status: "DURCHGEFUEHRT" },
  { id: "r23", aircraftId: "a-eflo", pilotId: "p-lfi", instructorId: "p-pla", start: dayOffset(-3, 10, 0), end: dayOffset(-3, 11, 0), kind: "FLUGSTUNDE", status: "STORNIERT", cancelReason: "Wetter" },
  { id: "r24", aircraftId: "a-eflo", pilotId: "p-asc", instructorId: "p-kbe", start: dayOffset(-5, 9, 0), end: dayOffset(-5, 10, 30), kind: "FLUGSTUNDE", status: "DURCHGEFUEHRT", lessonExercise: "e3" },
];

export const flights: Flight[] = [
  { id: "f1", reservationId: "r20", aircraftId: "a-eflo", pilotId: "p-asc", instructorId: "p-kbe", date: dateOnly(-1), from: "EDHE", to: "EDHE", blockOff: "09:10", takeoff: "09:18", landing: "10:12", blockOn: "10:18", counterBefore: 4311.2, counterAfter: 4312.4, landings: 6, createdAt: dayOffset(-1, 10, 40) },
  { id: "f2", reservationId: "r21", aircraftId: "a-eham", pilotId: "p-mha", date: dateOnly(-1), from: "EDHE", to: "EDXW", blockOff: "12:05", takeoff: "12:14", landing: "13:02", blockOn: "13:08", counterBefore: 2875.0, counterAfter: 2875.9, landings: 1, createdAt: dayOffset(-1, 15, 20) },
  { id: "f3", reservationId: "r21", aircraftId: "a-eham", pilotId: "p-mha", date: dateOnly(-1), from: "EDXW", to: "EDHE", blockOff: "13:55", takeoff: "14:02", landing: "14:50", blockOn: "14:55", counterBefore: 2875.9, counterAfter: 2876.9, landings: 1, createdAt: dayOffset(-1, 15, 22) },
  { id: "f4", reservationId: "r22", aircraftId: "a-ekla", pilotId: "p-jwe", date: dateOnly(-1), from: "EDHE", to: "EDHE", blockOff: "14:10", takeoff: "14:16", landing: "15:05", blockOn: "15:10", counterBefore: 8119.1, counterAfter: 8120.2, landings: 5, createdAt: dayOffset(-1, 15, 30) },
  { id: "f5", reservationId: "r24", aircraftId: "a-eflo", pilotId: "p-asc", instructorId: "p-kbe", date: dateOnly(-5), from: "EDHE", to: "EDHE", blockOff: "09:05", takeoff: "09:12", landing: "10:15", blockOn: "10:20", counterBefore: 4309.9, counterAfter: 4311.2, landings: 8, createdAt: dayOffset(-5, 10, 45) },
];

export const documents: Doc[] = [
  { id: "doc1", ownerType: "PERSON", ownerId: "p-kbe", name: "Lizenz CPL(A) / FI(A)", kind: "Lizenz", validUntil: dateOnly(420) },
  { id: "doc2", ownerType: "PERSON", ownerId: "p-kbe", name: "Medical Klasse 1", kind: "Medical", validUntil: dateOnly(25) },
  { id: "doc3", ownerType: "PERSON", ownerId: "p-asc", name: "Medical Klasse 2", kind: "Medical", validUntil: dateOnly(600) },
  { id: "doc4", ownerType: "PERSON", ownerId: "p-asc", name: "Flugschülerausweis", kind: "Nachweis", validUntil: dateOnly(300) },
  { id: "doc5", ownerType: "PERSON", ownerId: "p-mha", name: "Lizenz PPL(A)", kind: "Lizenz" },
  { id: "doc6", ownerType: "PERSON", ownerId: "p-mha", name: "Medical Klasse 2", kind: "Medical", validUntil: dateOnly(-3) },
  { id: "doc7", ownerType: "PERSON", ownerId: "p-jwe", name: "Medical Klasse 2", kind: "Medical", validUntil: dateOnly(200) },
  { id: "doc8", ownerType: "PERSON", ownerId: "p-pla", name: "Lizenz CPL(A) / FI(A)", kind: "Lizenz", validUntil: dateOnly(800) },
  { id: "doc9", ownerType: "AIRCRAFT", ownerId: "a-eflo", name: "Versicherungsnachweis", kind: "Versicherung", validUntil: dateOnly(120) },
  { id: "doc10", ownerType: "AIRCRAFT", ownerId: "a-eham", name: "Lufttüchtigkeitsprüfschein (ARC)", kind: "ARC", validUntil: dateOnly(45) },
  { id: "doc11", ownerType: "AIRCRAFT", ownerId: "a-ekla", name: "Versicherungsnachweis", kind: "Versicherung", validUntil: dateOnly(14) },
];

export const soloReleases: SoloRelease[] = [
  { id: "s1", studentId: "p-jwe", instructorId: "p-pla", scope: "Lokal", validUntil: dateOnly(30), revoked: false },
  { id: "s2", studentId: "p-asc", instructorId: "p-kbe", scope: "Platzrunden", validUntil: dateOnly(-2), revoked: false },
];

export const exercises: Exercise[] = [
  { id: "e1", title: "Einweisung Flugzeug & Vorflugkontrolle", phase: "Grundlagen" },
  { id: "e2", title: "Wirkung der Ruder, Geradeausflug", phase: "Grundlagen" },
  { id: "e3", title: "Steigen, Sinken, Kurven", phase: "Grundlagen" },
  { id: "e4", title: "Langsamflug & Überziehen", phase: "Grundlagen" },
  { id: "e5", title: "Platzrunden", phase: "Platzrunde" },
  { id: "e6", title: "Notverfahren in der Platzrunde", phase: "Platzrunde" },
  { id: "e7", title: "Erster Alleinflug", phase: "Platzrunde" },
  { id: "e8", title: "Navigation & Überlandflug", phase: "Überland" },
  { id: "e9", title: "Überlandflug allein", phase: "Überland" },
  { id: "e10", title: "Prüfungsvorbereitung", phase: "Prüfung" },
];

export const lessons: Lesson[] = [
  { id: "l1", studentId: "p-asc", instructorId: "p-kbe", date: dateOnly(-30), exerciseId: "e1", grade: 1 },
  { id: "l2", studentId: "p-asc", instructorId: "p-kbe", date: dateOnly(-22), exerciseId: "e2", grade: 2 },
  { id: "l3", studentId: "p-asc", instructorId: "p-kbe", date: dateOnly(-5), exerciseId: "e3", grade: 2, note: "Kurven sauber, Höhe halten üben." },
  { id: "l4", studentId: "p-asc", instructorId: "p-kbe", date: dateOnly(-1), exerciseId: "e4", grade: 3, note: "Überziehwarnung früher erkennen." },
  { id: "l5", studentId: "p-jwe", instructorId: "p-pla", date: dateOnly(-60), exerciseId: "e5", grade: 1 },
  { id: "l6", studentId: "p-jwe", instructorId: "p-pla", date: dateOnly(-45), exerciseId: "e6", grade: 2 },
  { id: "l7", studentId: "p-jwe", instructorId: "p-pla", date: dateOnly(-40), exerciseId: "e7", grade: 1 },
  { id: "l8", studentId: "p-jwe", instructorId: "p-pla", date: dateOnly(-20), exerciseId: "e8", grade: 2 },
  { id: "l9", studentId: "p-lfi", instructorId: "p-pla", date: dateOnly(-10), exerciseId: "e1", grade: 1 },
  { id: "l10", studentId: "p-lfi", instructorId: "p-pla", date: dateOnly(-8), exerciseId: "e2", grade: 2 },
  { id: "l11", studentId: "p-mbr", instructorId: "p-two", date: dateOnly(-6), exerciseId: "e1", grade: 2 },
];

export const auditLog: AuditEntry[] = [
  { id: "al1", at: dayOffset(-1, 15, 21), who: "Jonas Weber (JWE)", entity: "Mangel D-EKLA", action: "angelegt", after: "Bremse links schleift · sperrend" },
  { id: "al2", at: dayOffset(-1, 15, 30), who: "Jonas Weber (JWE)", entity: "Flug D-EKLA", action: "angelegt", after: "EDHE→EDHE · 5 Ldg. · Zähler 8119,1→8120,2" },
  { id: "al3", at: dayOffset(-1, 15, 31), who: "System", entity: "Flugzeug D-EKLA", action: "geändert", before: "Zähler 8119,1", after: "Zähler 8120,2" },
  { id: "al4", at: dayOffset(-2, 8, 2), who: "Büro (admin@flugschule.test)", entity: "Flugzeug D-EWOL", action: "geändert", before: "Status: aktiv", after: "Status: Wartung · 100-h-Kontrolle" },
  { id: "al5", at: dayOffset(-3, 7, 45), who: "Petra Lange (PLA)", entity: "Reservierung D-EFLO", action: "storniert", before: "bestätigt", after: "storniert · Grund: Wetter" },
  { id: "al6", at: dayOffset(-12, 18, 10), who: "Petra Lange (PLA)", entity: "Alleinflugfreigabe JWE", action: "angelegt", after: "Lokal · gültig 30 Tage" },
  { id: "al7", at: dayOffset(-14, 9, 0), who: "Büro (admin@flugschule.test)", entity: "Buchungsregeln", action: "geändert", before: "Vorlage: Verein", after: "Vorlage: Typische Flugschule" },
];

export type BookingRules = {
  template: "Typische Flugschule" | "Verein" | "Eigene";
  selfBookStudent: boolean;
  selfBookCharter: boolean;
  needsConfirmation: boolean;
  advanceDays: number;
  minMinutesStudent: number;
  maxMinutesStudent: number;
  minMinutesCharter: number;
  maxMinutesCharter: number;
  bufferMinutes: number;
};

export const ruleTemplates: Record<"Typische Flugschule" | "Verein", BookingRules> = {
  "Typische Flugschule": { template: "Typische Flugschule", selfBookStudent: true, selfBookCharter: true, needsConfirmation: false, advanceDays: 90, minMinutesStudent: 30, maxMinutesStudent: 720, minMinutesCharter: 30, maxMinutesCharter: 7 * 24 * 60, bufferMinutes: 15 },
  Verein: { template: "Verein", selfBookStudent: true, selfBookCharter: true, needsConfirmation: false, advanceDays: 60, minMinutesStudent: 30, maxMinutesStudent: 720, minMinutesCharter: 30, maxMinutesCharter: 7 * 24 * 60, bufferMinutes: 15 },
};

export const cancelReasons = ["Wetter", "Persönliche Gründe", "Technik", "Organisatorisch", "Sonstiges"];
