"use client";

import { useEffect, useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { aircraftLight, bookability, checkBooking, fullName } from "@/lib/logic";
import { dayOffset, type ResKind } from "@/lib/mock";
import { Avatar, Button, Checks, Field, Modal, Segmented, Select, cx, inputCls } from "./ui";

export function BookingModal({ open, onClose, preset }: { open: boolean; onClose: () => void; preset?: { aircraftId?: string; date?: string; hour?: number } }) {
  const st = useStore();
  const { role, me, persons, aircraft, reservations, rules, maintenance, defects, soloReleases } = st;

  const defaultKind: ResKind = role === "CHARTER" ? "CHARTER" : role === "STUDENT" ? "FLUGSTUNDE" : "FLUGSTUNDE";
  const [kind, setKind] = useState<ResKind>(defaultKind);
  const [aircraftId, setAircraftId] = useState(preset?.aircraftId ?? "a-eflo");
  const [pilotId, setPilotId] = useState<string>("");
  const [instructorId, setInstructorId] = useState<string>("");
  const [date, setDate] = useState(preset?.date ?? dayOffset(1).slice(0, 10));
  const [from, setFrom] = useState("10:00");
  const [to, setTo] = useState("11:30");
  const [purpose, setPurpose] = useState("");
  const [override, setOverride] = useState("");

  useEffect(() => {
    if (!open) return;
    setKind(defaultKind);
    setAircraftId(preset?.aircraftId ?? "a-eflo");
    setDate(preset?.date ?? dayOffset(1).slice(0, 10));
    if (preset?.hour !== undefined) {
      const h = Math.max(6, Math.min(20, preset.hour));
      setFrom(`${String(h).padStart(2, "0")}:00`);
      setTo(`${String(h + 1).padStart(2, "0")}:30`);
    }
    setPurpose("");
    setOverride("");
    if (role === "STUDENT" || role === "CHARTER") setPilotId(me?.id ?? "");
    else setPilotId("");
    setInstructorId(role === "INSTRUCTOR" ? me?.id ?? "" : role === "STUDENT" ? "p-kbe" : "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Art aus Auswahl ableiten
  const pilot = persons.find((p) => p.id === pilotId);
  const effectiveKind: ResKind = kind === "SPERRE" ? "SPERRE" : instructorId ? "FLUGSTUNDE" : pilot?.member === "STUDENT" ? "ALLEINFLUG" : "CHARTER";

  const res = {
    aircraftId,
    pilotId: effectiveKind === "SPERRE" ? undefined : pilotId || undefined,
    instructorId: effectiveKind === "SPERRE" ? undefined : instructorId || undefined,
    start: `${date}T${from}`,
    end: `${date}T${to}`,
    kind: effectiveKind,
    purpose: effectiveKind === "SPERRE" ? purpose : undefined,
  };

  const checks = useMemo(
    () => checkBooking({ role: role!, res, pilot, aircraft: aircraft.find((a) => a.id === aircraftId), all: reservations, rules, maintenance, defects, releases: soloReleases, overrideReason: override }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [role, aircraftId, pilotId, instructorId, date, from, to, purpose, override, kind, reservations, rules]
  );
  const blocked = checks.some((c) => c.level === "fehler");
  const needsOverride = role === "ADMIN" && pilot?.member === "STUDENT" && !instructorId && effectiveKind !== "SPERRE";
  const requested = (role === "STUDENT" || role === "CHARTER") && rules.needsConfirmation;

  const pilots = persons.filter((p) => p.member || (role === "INSTRUCTOR" && p.id === me?.id));
  const instructors = persons.filter((p) => p.instructor);

  const save = () => {
    st.addReservation({ ...res, status: requested ? "ANGEFRAGT" : "BESTAETIGT" }, override || undefined);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Neue Buchung"
      wide
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Abbrechen</Button>
          <Button variant="accent" onClick={save} disabled={blocked}>{requested ? "Anfragen" : "Buchen"}</Button>
        </>
      }
    >
      <div className="grid gap-5 md:grid-cols-[1fr_280px]">
        <div className="space-y-4">
          {role === "ADMIN" && (
            <Segmented value={kind === "SPERRE" ? "SPERRE" : "BUCHUNG"} onChange={(v) => setKind(v === "SPERRE" ? "SPERRE" : "FLUGSTUNDE")} options={[{ value: "BUCHUNG", label: "Buchung" }, { value: "SPERRE", label: "Flugzeug-Sperre" }]} />
          )}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Flugzeug">
              <Select
                value={aircraftId}
                onChange={setAircraftId}
                menuMinWidth={280}
                options={aircraft.map((a) => {
                  const b = bookability(a, maintenance, defects);
                  const light = aircraftLight(a, maintenance);
                  return {
                    value: a.id,
                    label: <span className="font-data">{a.reg}</span>,
                    text: a.reg,
                    hint: b.ok ? a.type : <span className="text-red-600">{b.reason}</span>,
                    icon: <span className={cx("h-2.5 w-2.5 shrink-0 rounded-full", !b.ok ? "bg-red-500" : light === "gelb" ? "bg-amber-400" : "bg-emerald-500")} />,
                  };
                })}
              />
            </Field>
            <Field label="Datum">
              <input type="date" className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} />
            </Field>
            <Field label="Von">
              <input type="time" step={900} className={inputCls} value={from} onChange={(e) => setFrom(e.target.value)} />
            </Field>
            <Field label="Bis">
              <input type="time" step={900} className={inputCls} value={to} onChange={(e) => setTo(e.target.value)} />
            </Field>
          </div>

          {kind === "SPERRE" ? (
            <Field label="Zweck (Pflicht)" hint="Sperren haben keinen Piloten, keine Flüge und keine Flugstunden.">
              <input className={inputCls} value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="z. B. Werkstatt, Lackierung, Messe" />
            </Field>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Pilot (Pflicht)">
                <Select
                  value={pilotId}
                  onChange={setPilotId}
                  disabled={role === "STUDENT" || role === "CHARTER"}
                  placeholder="Pilot wählen"
                  menuMinWidth={260}
                  options={pilots.map((p) => ({ value: p.id, label: fullName(p), hint: `${p.code} · ${p.member === "STUDENT" ? "Flugschüler" : "Charterpilot"}`, icon: <Avatar size="sm" code={p.code} /> }))}
                />
              </Field>
              <Field label="Fluglehrer" hint={pilot?.member === "STUDENT" ? "Leer lassen = Alleinflug (Freigabe nötig)" : undefined}>
                <Select
                  value={instructorId}
                  onChange={setInstructorId}
                  disabled={role === "CHARTER"}
                  menuMinWidth={260}
                  options={[
                    { value: "", label: "Ohne Fluglehrer", hint: "Alleinflug / Charter", icon: <Avatar size="sm" code="–" /> },
                    ...instructors.map((p) => ({ value: p.id, label: fullName(p), hint: p.code, icon: <Avatar size="sm" code={p.code} /> })),
                  ]}
                />
              </Field>
            </div>
          )}

          {needsOverride && (
            <Field label="Begründung ohne Alleinflugfreigabe (nur Flugschulleitung, wird protokolliert)">
              <input className={inputCls} value={override} onChange={(e) => setOverride(e.target.value)} placeholder="z. B. Freigabe mündlich durch PLA erteilt, Nachtrag folgt" />
            </Field>
          )}
        </div>

        <div className="space-y-3">
          <div className="rounded-xl bg-slate-50 p-4 text-sm">
            <div className="text-xs font-medium uppercase tracking-wider text-mute">Art</div>
            <div className="mt-1 font-medium">{{ FLUGSTUNDE: "Flugstunde", ALLEINFLUG: "Alleinflug", CHARTER: "Charterflug", SPERRE: "Flugzeug-Sperre" }[effectiveKind]}</div>
            <div className="mt-3 text-xs font-medium uppercase tracking-wider text-mute">Buchungsregeln</div>
            <div className="mt-1 text-mute">{rules.template}: {rules.advanceDays} Tage im Voraus, {rules.bufferMinutes} Min. Puffer{rules.needsConfirmation ? ", Bestätigung nötig" : ""}.</div>
            {role === "ADMIN" && <div className="mt-2 text-xs text-sky-800">Flugschulleitung ist von den Regeln ausgenommen.</div>}
          </div>
          <Checks checks={checks} />
          {!checks.length && <div className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">Alles in Ordnung – buchbar.</div>}
        </div>
      </div>
    </Modal>
  );
}
