"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as M from "./mock";
import type { Role } from "./mock";
import { fmtTime } from "./logic";
import { PERSIST_KEY, SCHULE } from "./konstanten";
import { PERSONEN, PERSON_KEY, personVon } from "@/features/schule/personen";
import { AUTH_DAYS, blockMinutes, eur, newCode, priceSplit } from "./rundflug";

type State = {
  aircraft: M.Aircraft[];
  maintenance: M.Maintenance[];
  defects: M.Defect[];
  reservations: M.Reservation[];
  flights: M.Flight[];
  documents: M.Doc[];
  soloReleases: M.SoloRelease[];
  lessons: M.Lesson[];
  audit: M.AuditEntry[];
  rules: M.BookingRules;
  persons: M.Person[];
  offers: M.RundflugOffer[];
  rundflugBookings: M.RundflugBooking[];
  vouchers: M.Voucher[];
};

export type RundflugRequest = {
  offerId: string;
  customer: M.RundflugBooking["customer"];
  passengers: M.Passenger[];
  wish: M.RundflugWish;
  note?: string;
  voucherCode?: string;
};

type Ctx = State & {
  role: Role | null;
  orgId: string;
  me?: M.Person;
  personCode: string | null;
  whoLabel: string;
  login: (code: string) => void;
  logout: () => void;
  addReservation: (r: Omit<M.Reservation, "id">, note?: string) => void;
  cancelReservation: (id: string, reason: string) => void;
  confirmReservation: (id: string, ok: boolean) => void;
  addFlight: (f: Omit<M.Flight, "id" | "createdAt">) => void;
  addDefect: (d: Omit<M.Defect, "id" | "reportedAt" | "resolved">) => void;
  resolveDefect: (id: string) => void;
  setDefectSeverity: (id: string, s: M.Defect["severity"]) => void;
  setAircraftStatus: (id: string, s: M.AircraftStatus, reason?: string) => void;
  recordMaintenance: (id: string) => void;
  grantRelease: (r: Omit<M.SoloRelease, "id" | "revoked">) => void;
  revokeRelease: (id: string) => void;
  addLesson: (l: Omit<M.Lesson, "id">) => void;
  setRules: (r: M.BookingRules) => void;
  addPerson: (p: Omit<M.Person, "id">) => void;
  // Rundflüge – öffentlich (Kunde)
  requestRundflug: (r: RundflugRequest) => string;
  buyVoucher: (v: { offerId: string; buyer: M.Voucher["buyer"]; recipientName: string; message: string }) => string;
  acceptProposal: (bookingId: string) => void;
  declineProposal: (bookingId: string) => void;
  // Rundflüge – Flugschule
  confirmRundflug: (bookingId: string, p: M.Proposal) => void;
  proposeAlternative: (bookingId: string, p: M.Proposal) => void;
  rejectRundflug: (bookingId: string, reason: string) => void;
  postponeWeather: (bookingId: string, p: M.Proposal) => void;
  saveOffer: (o: M.RundflugOffer) => void;
  toggleOffer: (id: string) => void;
  resetDemo: () => void;
  toast: string | null;
  notify: (t: string) => void;
};

const C = createContext<Ctx | null>(null);

const initial: State = {
  aircraft: M.aircraft,
  maintenance: M.maintenance,
  defects: M.defects,
  reservations: M.reservations,
  flights: M.flights,
  documents: M.documents,
  soloReleases: M.soloReleases,
  lessons: M.lessons,
  audit: M.auditLog,
  rules: M.ruleTemplates["Typische Flugschule"],
  persons: M.persons,
  offers: M.offers,
  rundflugBookings: M.rundflugBookings,
  vouchers: M.vouchers,
};

// Dieser Teil übersteht im Dummy einen Reload, damit der Weg Marktplatz → Login → Bestätigen → Statusseite durchspielbar ist.
const persistKeys = ["offers", "rundflugBookings", "vouchers", "reservations", "audit"] as const;

const nowIso = () => M.toLocalIso(new Date());
const addMin = (iso: string, min: number) => M.toLocalIso(new Date(new Date(iso).getTime() + min * 60000));
const shortDate = (iso: string) => new Date(iso).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" }) + " " + fmtTime(iso);

let idc = 1000;
const nid = (p: string) => `${p}${Date.now().toString(36)}${++idc}`;

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<State>(initial);
  const [personCode, setPersonCode] = useState<string | null>(null);
  const orgId = SCHULE;
  const [toast, setToast] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const p = personVon(localStorage.getItem(PERSON_KEY));
      if (p) setPersonCode(p.code);
      const saved = localStorage.getItem(PERSIST_KEY);
      if (saved) setS((p) => ({ ...p, ...JSON.parse(saved) }));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(PERSIST_KEY, JSON.stringify(Object.fromEntries(persistKeys.map((k) => [k, s[k]]))));
    } catch {}
  }, [ready, s]);

  const person = personVon(personCode);
  const role: Role | null = person?.role ?? null;
  const me = role ? s.persons.find((p) => p.id === M.demoUsers[role].personId) : undefined;
  const whoLabel = person ? `${person.name} (${person.code})` : "–";

  const notify = useCallback((t: string) => {
    setToast(t);
    setTimeout(() => setToast(null), 3200);
  }, []);

  const log = useCallback(
    (entity: string, action: string, before?: string, after?: string) =>
      ({ id: nid("al"), at: M.toLocalIso(new Date()), who: whoLabel, entity, action, before, after }) as M.AuditEntry,
    [whoLabel]
  );

  const reg = (id: string) => s.aircraft.find((a) => a.id === id)?.reg ?? id;

  const value: Ctx = {
    ...s,
    role,
    personCode,
    orgId,
    me,
    whoLabel,
    toast,
    notify,
    login: (code) => {
      const p = personVon(code) ?? PERSONEN[0];
      // Zuerst speichern: Die Flugschulseiten lesen die Person beim Aufbau von dort.
      try { localStorage.setItem(PERSON_KEY, p.code); } catch {}
      setPersonCode(p.code);
    },
    logout: () => {
      try { localStorage.removeItem(PERSON_KEY); } catch {}
      setPersonCode(null);
    },
    addReservation: (r, note) => {
      setS((p) => ({
        ...p,
        reservations: [...p.reservations, { ...r, id: nid("r") }],
        audit: [log(`Reservierung ${reg(r.aircraftId)}`, "angelegt", undefined, `${r.start.slice(0, 10)} ${fmtTime(r.start)}–${fmtTime(r.end)} · ${r.status === "ANGEFRAGT" ? "angefragt" : "bestätigt"}${note ? ` · Begründung: ${note}` : ""}`), ...p.audit],
      }));
      notify(r.status === "ANGEFRAGT" ? "Buchung angefragt" : "Buchung gespeichert");
    },
    cancelReservation: (id, reason) => {
      setS((p) => {
        const r = p.reservations.find((x) => x.id === id)!;
        return {
          ...p,
          reservations: p.reservations.map((x) => (x.id === id ? { ...x, status: "STORNIERT", cancelReason: reason } : x)),
          audit: [log(`Reservierung ${reg(r.aircraftId)}`, "storniert", r.status.toLowerCase(), `storniert · Grund: ${reason}`), ...p.audit],
        };
      });
      notify("Reservierung storniert");
    },
    confirmReservation: (id, ok) => {
      setS((p) => {
        const r = p.reservations.find((x) => x.id === id)!;
        return {
          ...p,
          reservations: p.reservations.map((x) => (x.id === id ? { ...x, status: ok ? "BESTAETIGT" : "STORNIERT", cancelReason: ok ? undefined : "Organisatorisch" } : x)),
          audit: [log(`Reservierung ${reg(r.aircraftId)}`, ok ? "bestätigt" : "abgelehnt", "angefragt", ok ? "bestätigt" : "abgelehnt"), ...p.audit],
        };
      });
      notify(ok ? "Anfrage bestätigt" : "Anfrage abgelehnt");
    },
    addFlight: (f) => {
      setS((p) => ({
        ...p,
        flights: [{ ...f, id: nid("f"), createdAt: M.toLocalIso(new Date()) }, ...p.flights],
        reservations: p.reservations.map((r) => (r.id === f.reservationId ? { ...r, status: "DURCHGEFUEHRT" } : r)),
        rundflugBookings: p.rundflugBookings.map((b) => (b.confirmed?.reservationId === f.reservationId ? { ...b, status: "DURCHGEFUEHRT", history: [...b.history, { at: nowIso(), text: "Flug durchgeführt" }] } : b)),
        aircraft: p.aircraft.map((a) => (a.id === f.aircraftId && f.counterAfter > 0 ? { ...a, counter: f.counterAfter } : a)),
        audit: [log(`Flug ${reg(f.aircraftId)}`, "angelegt", undefined, `${f.from}→${f.to} · ${f.landings} Ldg. · Zähler ${f.counterBefore}→${f.counterAfter}${f.warning ? ` · Warnung: ${f.warning}` : ""}`), ...p.audit],
      }));
      notify("Flug eingetragen – Zählerstand fortgeschrieben");
    },
    addDefect: (d) => {
      setS((p) => ({
        ...p,
        defects: [{ ...d, id: nid("d"), reportedAt: M.toLocalIso(new Date()), resolved: false }, ...p.defects],
        audit: [log(`Mangel ${reg(d.aircraftId)}`, "angelegt", undefined, `${d.title} · ${d.severity.toLowerCase()}`), ...p.audit],
      }));
      notify("Mangel gemeldet");
    },
    resolveDefect: (id) => {
      setS((p) => ({
        ...p,
        defects: p.defects.map((d) => (d.id === id ? { ...d, resolved: true } : d)),
        audit: [log("Mangel", "als behoben markiert", "offen", "behoben"), ...p.audit],
      }));
      notify("Mangel als behoben markiert");
    },
    setDefectSeverity: (id, sev) => {
      setS((p) => ({ ...p, defects: p.defects.map((d) => (d.id === id ? { ...d, severity: sev } : d)), audit: [log("Mangel", "umgestuft", undefined, sev.toLowerCase()), ...p.audit] }));
      notify("Mangel umgestuft");
    },
    setAircraftStatus: (id, st, reason) => {
      setS((p) => {
        const a = p.aircraft.find((x) => x.id === id)!;
        return {
          ...p,
          aircraft: p.aircraft.map((x) => (x.id === id ? { ...x, status: st, statusReason: reason } : x)),
          audit: [log(`Flugzeug ${a.reg}`, "geändert", `Status: ${a.status.toLowerCase()}`, `Status: ${st.toLowerCase()}${reason ? ` · ${reason}` : ""}`), ...p.audit],
        };
      });
      notify("Status geändert");
    },
    recordMaintenance: (id) => {
      setS((p) => {
        const m = p.maintenance.find((x) => x.id === id)!;
        const a = p.aircraft.find((x) => x.id === m.aircraftId)!;
        const today = M.dayOffset(0).slice(0, 10);
        const nm: M.Maintenance = m.intervalHours
          ? { ...m, lastDoneAt: a.counter, dueAt: +(a.counter + m.intervalHours).toFixed(1) }
          : { ...m, lastDoneDate: today, dueDate: M.dayOffset((m.intervalMonths ?? 12) * 30).slice(0, 10) };
        return {
          ...p,
          maintenance: p.maintenance.map((x) => (x.id === id ? nm : x)),
          audit: [log(`Wartung ${a.reg}`, "durchgeführt", undefined, m.name), ...p.audit],
        };
      });
      notify("Wartung als durchgeführt erfasst");
    },
    grantRelease: (r) => {
      setS((p) => ({ ...p, soloReleases: [...p.soloReleases.filter((x) => !(x.studentId === r.studentId && !x.revoked)), { ...r, id: nid("s"), revoked: false }], audit: [log("Alleinflugfreigabe", "erteilt", undefined, `${r.scope} · bis ${r.validUntil}`), ...p.audit] }));
      notify("Alleinflugfreigabe erteilt");
    },
    revokeRelease: (id) => {
      setS((p) => ({ ...p, soloReleases: p.soloReleases.map((x) => (x.id === id ? { ...x, revoked: true } : x)), audit: [log("Alleinflugfreigabe", "widerrufen", "gültig", "widerrufen"), ...p.audit] }));
      notify("Alleinflugfreigabe widerrufen");
    },
    addLesson: (l) => {
      setS((p) => ({ ...p, lessons: [...p.lessons, { ...l, id: nid("l") }], audit: [log("Bewertung", "angelegt", undefined, `Note ${l.grade}`), ...p.audit] }));
      notify("Bewertung gespeichert");
    },
    setRules: (r) => {
      setS((p) => ({ ...p, rules: r, audit: [log("Buchungsregeln", "geändert", `Vorlage: ${p.rules.template}`, `Vorlage: ${r.template}`), ...p.audit] }));
      notify("Buchungsregeln gespeichert");
    },
    addPerson: (pp) => {
      setS((p) => ({ ...p, persons: [...p.persons, { ...pp, id: nid("p") }], audit: [log(`Person ${pp.code}`, "angelegt", undefined, `${pp.firstName} ${pp.lastName}`), ...p.audit] }));
      notify(`Person ${pp.code} angelegt`);
    },

    // ---------- Rundflüge: Kunde ----------
    requestRundflug: (req) => {
      const code = newCode("RF");
      const offer = s.offers.find((o) => o.id === req.offerId)!;
      const org = M.organizations.find((o) => o.id === offer.orgId)!;
      const { fee } = priceSplit(offer.price, org.commissionPct);
      const at = nowIso();
      const viaVoucher = !!req.voucherCode;
      const b: M.RundflugBooking = {
        id: nid("rb"), code, offerId: offer.id, orgId: offer.orgId, source: viaVoucher ? "GUTSCHEIN" : "TERMIN", voucherCode: req.voucherCode,
        customer: req.customer, passengers: req.passengers, wish: req.wish, note: req.note, status: "ANGEFRAGT",
        payment: { state: viaVoucher ? "ABGEBUCHT" : "RESERVIERT", amount: offer.price, platformFee: fee, authorizedAt: at, expiresAt: addMin(at, AUTH_DAYS * 24 * 60), viaVoucher },
        createdAt: at,
        history: [{ at, text: viaVoucher ? `Gutschein ${req.voucherCode} eingelöst, Wunschtermin angefragt` : `Anfrage gesendet, ${eur(offer.price)} auf der Karte reserviert` }],
      };
      setS((p) => ({
        ...p,
        rundflugBookings: [b, ...p.rundflugBookings],
        vouchers: viaVoucher ? p.vouchers.map((v) => (v.code === req.voucherCode ? { ...v, redeemedBookingId: b.id } : v)) : p.vouchers,
        audit: [{ id: nid("al"), at, who: `Kunde (${req.customer.name})`, entity: `Rundflug ${code}`, action: "angefragt", after: `${offer.title} · ${req.passengers.length} Pax` }, ...p.audit],
      }));
      return code;
    },
    buyVoucher: (v) => {
      const code = newCode("GS");
      const offer = s.offers.find((o) => o.id === v.offerId)!;
      const org = M.organizations.find((o) => o.id === offer.orgId)!;
      const at = nowIso();
      const until = new Date();
      until.setFullYear(until.getFullYear() + offer.voucherYears);
      setS((p) => ({
        ...p,
        vouchers: [{ code, offerId: offer.id, orgId: offer.orgId, buyer: v.buyer, recipientName: v.recipientName, message: v.message, amount: offer.price, platformFee: priceSplit(offer.price, org.commissionPct).fee, paidAt: at, validUntil: M.toLocalIso(until).slice(0, 10) }, ...p.vouchers],
        audit: [{ id: nid("al"), at, who: `Kunde (${v.buyer.name})`, entity: `Gutschein ${code}`, action: "gekauft", after: `${offer.title} · ${eur(offer.price)}` }, ...p.audit],
      }));
      return code;
    },
    acceptProposal: (id) => {
      setS((p) => {
        const b = p.rundflugBookings.find((x) => x.id === id)!;
        const offer = p.offers.find((o) => o.id === b.offerId)!;
        const prop = b.proposal!;
        const resId = nid("r");
        const at = nowIso();
        const charge = b.payment.state === "RESERVIERT";
        return {
          ...p,
          reservations: [...p.reservations, { id: resId, aircraftId: prop.aircraftId, pilotId: prop.pilotId, start: prop.start, end: addMin(prop.start, blockMinutes(offer)), kind: "RUNDFLUG", status: "BESTAETIGT", rundflugId: b.id, purpose: `${offer.title} · ${b.passengers.length} Pax` }],
          rundflugBookings: p.rundflugBookings.map((x) => (x.id === id ? { ...x, status: "BESTAETIGT", confirmed: { ...prop, reservationId: resId }, proposal: undefined, payment: { ...x.payment, state: "ABGEBUCHT" }, history: [...x.history, { at, text: `Neuen Termin ${shortDate(prop.start)} angenommen${charge ? `, ${eur(x.payment.amount)} abgebucht` : ""}` }] } : x)),
          audit: [{ id: nid("al"), at, who: `Kunde (${b.customer.name})`, entity: `Rundflug ${b.code}`, action: "Termin angenommen", after: shortDate(prop.start) }, ...p.audit],
        };
      });
      notify("Termin angenommen – bis bald am Flugplatz!");
    },
    declineProposal: (id) => {
      setS((p) => {
        const b = p.rundflugBookings.find((x) => x.id === id)!;
        const at = nowIso();
        const state: M.PaymentState = b.payment.viaVoucher ? "ABGEBUCHT" : b.payment.state === "RESERVIERT" ? "FREIGEGEBEN" : "ERSTATTET";
        return {
          ...p,
          rundflugBookings: p.rundflugBookings.map((x) => (x.id === id ? { ...x, status: "STORNIERT", proposal: undefined, payment: { ...x.payment, state }, history: [...x.history, { at, text: b.payment.viaVoucher ? "Termin abgelehnt – der Gutschein ist wieder gültig" : state === "FREIGEGEBEN" ? "Termin abgelehnt, Reservierung auf der Karte freigegeben" : `Termin abgelehnt, ${eur(x.payment.amount)} erstattet` }] } : x)),
          vouchers: b.voucherCode ? p.vouchers.map((v) => (v.code === b.voucherCode ? { ...v, redeemedBookingId: undefined } : v)) : p.vouchers,
          audit: [{ id: nid("al"), at, who: `Kunde (${b.customer.name})`, entity: `Rundflug ${b.code}`, action: "storniert", after: "Vorschlag abgelehnt" }, ...p.audit],
        };
      });
      notify("Buchung storniert");
    },

    // ---------- Rundflüge: Flugschule ----------
    confirmRundflug: (id, prop) => {
      setS((p) => {
        const b = p.rundflugBookings.find((x) => x.id === id)!;
        const offer = p.offers.find((o) => o.id === b.offerId)!;
        const resId = nid("r");
        const at = nowIso();
        const charge = b.payment.state === "RESERVIERT";
        return {
          ...p,
          reservations: [...p.reservations, { id: resId, aircraftId: prop.aircraftId, pilotId: prop.pilotId, start: prop.start, end: addMin(prop.start, blockMinutes(offer)), kind: "RUNDFLUG", status: "BESTAETIGT", rundflugId: b.id, purpose: `${offer.title} · ${b.passengers.length} Pax` }],
          rundflugBookings: p.rundflugBookings.map((x) => (x.id === id ? { ...x, status: "BESTAETIGT", confirmed: { ...prop, reservationId: resId }, proposal: undefined, payment: { ...x.payment, state: "ABGEBUCHT" }, history: [...x.history, { at, text: `Von der Flugschule bestätigt für ${shortDate(prop.start)}${charge ? `, ${eur(x.payment.amount)} abgebucht` : ""}` }] } : x)),
          audit: [log(`Rundflug ${b.code}`, "bestätigt", "angefragt", `${shortDate(prop.start)} · ${reg(prop.aircraftId)} · ${s.persons.find((x) => x.id === prop.pilotId)?.code}${charge ? ` · ${eur(b.payment.amount)} abgebucht` : ""}`), ...p.audit],
        };
      });
      notify("Rundflug bestätigt – steht jetzt im Tagesplan");
    },
    proposeAlternative: (id, prop) => {
      setS((p) => {
        const b = p.rundflugBookings.find((x) => x.id === id)!;
        const at = nowIso();
        return {
          ...p,
          rundflugBookings: p.rundflugBookings.map((x) => (x.id === id ? { ...x, status: "ALTERNATIVE", proposal: prop, history: [...x.history, { at, text: `Flugschule schlägt ${shortDate(prop.start)} vor` }] } : x)),
          audit: [log(`Rundflug ${b.code}`, "Alternative vorgeschlagen", undefined, shortDate(prop.start)), ...p.audit],
        };
      });
      notify("Alternativtermin an den Kunden geschickt");
    },
    rejectRundflug: (id, reason) => {
      setS((p) => {
        const b = p.rundflugBookings.find((x) => x.id === id)!;
        const at = nowIso();
        const state: M.PaymentState = b.payment.viaVoucher ? "ABGEBUCHT" : b.payment.state === "RESERVIERT" ? "FREIGEGEBEN" : "ERSTATTET";
        return {
          ...p,
          rundflugBookings: p.rundflugBookings.map((x) => (x.id === id ? { ...x, status: "ABGELEHNT", rejectReason: reason, proposal: undefined, payment: { ...x.payment, state }, history: [...x.history, { at, text: `Abgelehnt: ${reason}. ${b.payment.viaVoucher ? "Der Gutschein bleibt gültig." : state === "FREIGEGEBEN" ? "Reservierung auf der Karte freigegeben." : `${eur(x.payment.amount)} erstattet.`}` }] } : x)),
          vouchers: b.voucherCode ? p.vouchers.map((v) => (v.code === b.voucherCode ? { ...v, redeemedBookingId: undefined } : v)) : p.vouchers,
          audit: [log(`Rundflug ${b.code}`, "abgelehnt", b.status.toLowerCase(), reason), ...p.audit],
        };
      });
      notify("Anfrage abgelehnt – Zahlung freigegeben");
    },
    postponeWeather: (id, prop) => {
      setS((p) => {
        const b = p.rundflugBookings.find((x) => x.id === id)!;
        const at = nowIso();
        return {
          ...p,
          reservations: p.reservations.map((r) => (r.id === b.confirmed?.reservationId ? { ...r, status: "STORNIERT", cancelReason: "Wetter" } : r)),
          rundflugBookings: p.rundflugBookings.map((x) => (x.id === id ? { ...x, status: "VERSCHOBEN", confirmed: undefined, proposal: prop, history: [...x.history, { at, text: `Wetterbedingt abgesagt, neuer Vorschlag ${shortDate(prop.start)}` }] } : x)),
          audit: [log(`Rundflug ${b.code}`, "wetterbedingt verschoben", b.confirmed ? shortDate(b.confirmed.start) : undefined, shortDate(prop.start)), ...p.audit],
        };
      });
      notify("Verschoben – Kunde bekommt den neuen Terminvorschlag");
    },
    saveOffer: (o) => {
      setS((p) => {
        const exists = p.offers.some((x) => x.id === o.id);
        return { ...p, offers: exists ? p.offers.map((x) => (x.id === o.id ? o : x)) : [...p.offers, o], audit: [log(`Rundflug-Angebot`, exists ? "geändert" : "angelegt", undefined, `${o.title} · ${eur(o.price)}`), ...p.audit] };
      });
      notify("Angebot gespeichert");
    },
    toggleOffer: (id) => {
      setS((p) => ({ ...p, offers: p.offers.map((o) => (o.id === id ? { ...o, active: !o.active } : o)) }));
      notify("Sichtbarkeit geändert");
    },
    resetDemo: () => {
      try { localStorage.removeItem(PERSIST_KEY); } catch {}
      setS(initial);
      notify("Demo-Daten zurückgesetzt");
    },
  };

  if (!ready) return null;
  return <C.Provider value={value}>{children}</C.Provider>;
}

export function useStore() {
  const c = useContext(C);
  if (!c) throw new Error("StoreProvider fehlt");
  return c;
}

export function usePerson() {
  const { persons } = useStore();
  return useMemo(() => {
    const map = new Map(persons.map((p) => [p.id, p]));
    return (id?: string) => (id ? map.get(id) : undefined);
  }, [persons]);
}
