"use client";

import { useEffect, useMemo, useState } from "react";
import { useStore, usePerson } from "@/lib/store";
import { bookability, fmtDate, fmtTime, fullName, validRelease, type Check } from "@/lib/logic";
import { Avatar, Button, Checks, Field, Modal, Select, inputCls } from "./ui";

export function FlightModal({ open, onClose, reservationId }: { open: boolean; onClose: () => void; reservationId?: string }) {
  const st = useStore();
  const person = usePerson();
  const { role, me, reservations, aircraft, flights, maintenance, defects, soloReleases } = st;

  // Reservierungen, zu denen ich Flüge eintragen darf
  const eligible = useMemo(() => {
    const now = Date.now();
    return reservations
      .filter((r) => r.kind !== "SPERRE" && r.status !== "STORNIERT" && new Date(r.start).getTime() < now + 12 * 3600000)
      .filter((r) => {
        if (role === "ADMIN") return true;
        if (role === "INSTRUCTOR") return r.instructorId === me?.id || ((r.kind === "CHARTER" || r.kind === "RUNDFLUG") && r.pilotId === me?.id);
        if (role === "STUDENT") return r.kind === "ALLEINFLUG" && r.pilotId === me?.id;
        if (role === "CHARTER") return (r.kind === "CHARTER" || r.kind === "RUNDFLUG") && r.pilotId === me?.id;
        return false;
      })
      .sort((a, b) => b.start.localeCompare(a.start));
  }, [reservations, role, me]);

  const [resId, setResId] = useState("");
  const [from, setFrom] = useState("EDHE");
  const [to, setTo] = useState("EDHE");
  const [times, setTimes] = useState({ blockOff: "", takeoff: "", landing: "", blockOn: "" });
  const [cb, setCb] = useState("");
  const [ca, setCa] = useState("");
  const [landings, setLandings] = useState("1");

  const r = reservations.find((x) => x.id === resId);
  const a = aircraft.find((x) => x.id === r?.aircraftId);

  useEffect(() => {
    if (!open) return;
    const id = reservationId ?? eligible[0]?.id ?? "";
    setResId(id);
  }, [open, reservationId, eligible]);

  useEffect(() => {
    if (!r || !a) return;
    const s = new Date(r.start);
    const add = (m: number) => { const d = new Date(s.getTime() + m * 60000); return d.toTimeString().slice(0, 5); };
    setTimes({ blockOff: add(10), takeoff: add(18), landing: add(70), blockOn: add(76) });
    setCb(a.counter ? String(a.counter) : "");
    setCa(a.counter ? (a.counter + 1.1).toFixed(1) : "");
    setLandings(r.kind === "FLUGSTUNDE" ? "6" : "1");
  }, [resId]); // eslint-disable-line react-hooks/exhaustive-deps

  const checks: Check[] = [];
  if (r && a) {
    const before = parseFloat(cb.replace(",", "."));
    const after = parseFloat(ca.replace(",", "."));
    if (a.counterType !== "keiner") {
      if (!isNaN(before) && Math.abs(before - a.counter) > 0.05) checks.push({ level: "warnung", text: `Zählerstand vorher (${before}) passt nicht zum letzten Stand (${a.counter}). Die Flugschulleitung muss die Abweichung bestätigen.` });
      if (!isNaN(before) && !isNaN(after) && after <= before) checks.push({ level: "fehler", text: "Zählerstand nachher muss größer als vorher sein." });
    }
    if (!bookability(a, maintenance, defects).ok) checks.push({ level: "warnung", text: `${a.reg} ist aktuell gesperrt – Eintrag möglich, Flugschulleitung bestätigt.` });
    if (r.status === "ANGEFRAGT") checks.push({ level: "warnung", text: "Die Reservierung war nur angefragt – Flugschulleitung bestätigt." });
    if (r.kind === "ALLEINFLUG" && r.pilotId && !validRelease(r.pilotId, soloReleases, r.start)) checks.push({ level: "warnung", text: "Alleinflug ohne gültige Freigabe – Flugschulleitung bestätigt." });
    if (a.simulator) checks.push({ level: "info", text: "Simulatorzeit wird getrennt von der Flugzeit geführt – ohne Flugplätze und Landungen." });
    checks.push({ level: "info", text: "Eigene Einträge lassen sich 24 Stunden nach dem Speichern korrigieren." });
  }
  const blocked = !r || checks.some((c) => c.level === "fehler");
  const existing = flights.filter((f) => f.reservationId === resId).length;

  const save = () => {
    if (!r || !a) return;
    const w = checks.filter((c) => c.level === "warnung").map((c) => c.text.split(" – ")[0]).join("; ");
    st.addFlight({
      reservationId: r.id,
      aircraftId: a.id,
      pilotId: r.pilotId!,
      instructorId: r.instructorId,
      date: r.start.slice(0, 10),
      from: a.simulator ? "SIM" : from,
      to: a.simulator ? "SIM" : to,
      ...times,
      counterBefore: parseFloat(cb.replace(",", ".")) || 0,
      counterAfter: parseFloat(ca.replace(",", ".")) || 0,
      landings: a.simulator ? 0 : parseInt(landings) || 0,
      warning: w || undefined,
    });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Flug eintragen" wide footer={<><Button variant="ghost" onClick={onClose}>Abbrechen</Button><Button variant="accent" onClick={save} disabled={blocked}>Speichern</Button></>}>
      {!eligible.length ? (
        <p className="text-sm text-mute">Keine Reservierung, zu der du einen Flug eintragen kannst. {role === "STUDENT" && "Flugschüler tragen nur ihre Alleinflüge ein – Flugstunden trägt der Fluglehrer ein."}</p>
      ) : (
        <div className="space-y-4">
          <Field label="Zur Reservierung">
            <Select
              value={resId}
              onChange={setResId}
              options={eligible.map((x) => ({
                value: x.id,
                label: <><span className="font-data">{aircraft.find((y) => y.id === x.aircraftId)?.reg}</span> · {fullName(person(x.pilotId))}{x.instructorId ? ` mit ${person(x.instructorId)?.code}` : ""}</>,
                text: `${fmtDate(x.start)} ${fmtTime(x.start)}–${fmtTime(x.end)} · ${aircraft.find((y) => y.id === x.aircraftId)?.reg} · ${fullName(person(x.pilotId))}`,
                hint: `${fmtDate(x.start)} · ${fmtTime(x.start)}–${fmtTime(x.end)}`,
                icon: <Avatar size="sm" code={person(x.pilotId)?.code} />,
              }))}
            />
          </Field>
          {existing > 0 && <p className="text-xs text-mute">Zu dieser Reservierung sind schon {existing} Flug/Flüge eingetragen – weiterer Flug (z. B. Rückflug) möglich.</p>}
          {a && !a.simulator && (
            <div className="grid grid-cols-3 gap-3">
              <Field label="Von"><input className={inputCls} value={from} onChange={(e) => setFrom(e.target.value.toUpperCase())} /></Field>
              <Field label="Nach"><input className={inputCls} value={to} onChange={(e) => setTo(e.target.value.toUpperCase())} /></Field>
              <Field label="Landungen"><input type="number" min={0} className={inputCls} value={landings} onChange={(e) => setLandings(e.target.value)} /></Field>
            </div>
          )}
          <div className="grid grid-cols-4 gap-3">
            {(["blockOff", "takeoff", "landing", "blockOn"] as const).map((k) => (
              <Field key={k} label={{ blockOff: "Block off", takeoff: a?.simulator ? "Start Sim" : "Abheben", landing: a?.simulator ? "Ende Sim" : "Landung", blockOn: "Block on" }[k]}>
                <input type="time" className={inputCls} value={times[k]} onChange={(e) => setTimes({ ...times, [k]: e.target.value })} />
              </Field>
            ))}
          </div>
          {a && a.counterType !== "keiner" && (
            <div className="grid grid-cols-2 gap-3">
              <Field label={`${a.counterType} vorher`} hint={`Letzter Stand: ${a.counter}`}><input className={inputCls} value={cb} onChange={(e) => setCb(e.target.value)} /></Field>
              <Field label={`${a.counterType} nachher`}><input className={inputCls} value={ca} onChange={(e) => setCa(e.target.value)} /></Field>
            </div>
          )}
          <Checks checks={checks} />
        </div>
      )}
    </Modal>
  );
}
