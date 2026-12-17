"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as M from "./mock";
import type { Role } from "./mock";
import { fmtTime } from "./logic";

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
};

type Ctx = State & {
  role: Role | null;
  orgId: string;
  me?: M.Person;
  whoLabel: string;
  login: (r: Role) => void;
  logout: () => void;
  setOrg: (id: string) => void;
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
};

let idc = 1000;
const nid = (p: string) => `${p}${++idc}`;

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<State>(initial);
  const [role, setRole] = useState<Role | null>(null);
  const [orgId, setOrgId] = useState("hh");
  const [toast, setToast] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const r = localStorage.getItem("fo-role") as Role | null;
      if (r) setRole(r);
    } catch {}
    setReady(true);
  }, []);

  const me = role ? s.persons.find((p) => p.id === M.demoUsers[role].personId) : undefined;
  const whoLabel = role === "ADMIN" ? "Büro (admin@flugschule.test)" : me ? `${me.firstName} ${me.lastName} (${me.code})` : "–";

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
    orgId,
    me,
    whoLabel,
    toast,
    notify,
    login: (r) => {
      setRole(r);
      try { localStorage.setItem("fo-role", r); } catch {}
    },
    logout: () => {
      setRole(null);
      try { localStorage.removeItem("fo-role"); } catch {}
    },
    setOrg: (id) => {
      setOrgId(id);
      notify(`Flugschule gewechselt: ${M.organizations.find((o) => o.id === id)?.name}`);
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
