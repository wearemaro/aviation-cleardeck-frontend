"use client";

import { useState } from "react";
import { Check as CheckIcon, PenLine, X } from "lucide-react";
import { useStore, usePerson } from "@/lib/store";
import { can, fmtDate, fmtTime, fullName } from "@/lib/logic";
import { cancelReasons, type Reservation } from "@/lib/mock";
import { Badge, Button, Field, Modal, inputCls } from "./ui";
import { FlightModal } from "./FlightModal";

export const kindLabel = { FLUGSTUNDE: "Flugstunde", ALLEINFLUG: "Alleinflug", CHARTER: "Charter", SPERRE: "Sperre" } as const;
export const kindColor = {
  FLUGSTUNDE: "bg-sky/15 border-sky text-sky-900",
  ALLEINFLUG: "bg-[#8b7cf6]/15 border-[#8b7cf6] text-[#3b2f8f]",
  CHARTER: "bg-teal-400/15 border-teal-500 text-teal-900",
  SPERRE: "bg-slate-200 border-slate-500 text-slate-700 bg-[repeating-linear-gradient(45deg,transparent,transparent_6px,rgba(0,0,0,0.05)_6px,rgba(0,0,0,0.05)_12px)]",
} as const;

export function StatusBadge({ r }: { r: Reservation }) {
  const m = {
    BESTAETIGT: <Badge tone="green">bestätigt</Badge>,
    ANGEFRAGT: <Badge tone="amber">angefragt</Badge>,
    STORNIERT: <Badge tone="red">storniert{r.cancelReason ? ` · ${r.cancelReason}` : ""}</Badge>,
    DURCHGEFUEHRT: <Badge tone="slate">durchgeführt</Badge>,
  };
  return m[r.status];
}

export function isMine(r: Reservation, meId?: string) {
  return !!meId && (r.pilotId === meId || r.instructorId === meId);
}

export function ReservationList({ items, compact }: { items: Reservation[]; compact?: boolean }) {
  const { role, me, aircraft, confirmReservation, flights } = useStore();
  const person = usePerson();
  const [cancel, setCancel] = useState<Reservation | null>(null);
  const [flightFor, setFlightFor] = useState<string | undefined>();
  const [flightOpen, setFlightOpen] = useState(false);

  if (!items.length) return <p className="px-5 py-8 text-center text-sm text-mute">Keine Reservierungen.</p>;

  return (
    <>
      <ul className="divide-y divide-line">
        {items.map((r) => {
          const a = aircraft.find((x) => x.id === r.aircraftId);
          const past = new Date(r.start).getTime() < Date.now();
          const mine = isMine(r, me?.id);
          const canCancel = r.status !== "STORNIERT" && r.status !== "DURCHGEFUEHRT" && (role === "ADMIN" || (role === "INSTRUCTOR" && !past) || (mine && !past));
          const canFlight = r.kind !== "SPERRE" && r.status !== "STORNIERT" && past &&
            (role === "ADMIN" || (role === "INSTRUCTOR" && (r.instructorId === me?.id || (r.kind === "CHARTER" && r.pilotId === me?.id))) || (role === "STUDENT" && r.kind === "ALLEINFLUG" && mine) || (role === "CHARTER" && mine));
          const nFlights = flights.filter((f) => f.reservationId === r.id).length;
          return (
            <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3 transition hover:bg-paper/60">
              <div className="w-28 shrink-0">
                <div className="text-[13px] font-medium tabular-nums">{fmtTime(r.start)}–{fmtTime(r.end)}</div>
                {!compact && <div className="text-xs text-mute">{fmtDate(r.start)}</div>}
              </div>
              <span className={`rounded-full border-l-[3px] px-2.5 py-0.5 text-[11.5px] font-medium ${kindColor[r.kind]}`}>{kindLabel[r.kind]}</span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">
                  <span className="font-data">{a?.reg}</span> <span className="font-normal text-mute">· {a?.type}</span>
                </div>
                <div className="truncate text-xs text-mute">
                  {r.kind === "SPERRE" ? r.purpose : <>{fullName(person(r.pilotId))}{r.instructorId && ` · FI ${person(r.instructorId)?.code}`}</>}
                  {nFlights > 0 && ` · ${nFlights} Flug${nFlights > 1 ? "e" : ""} eingetragen`}
                </div>
              </div>
              <StatusBadge r={r} />
              <div className="flex gap-1">
                {r.status === "ANGEFRAGT" && can.confirmReservations(role!) && (
                  <>
                    <Button variant="subtle" className="!px-2 !py-1 text-emerald-700" onClick={() => confirmReservation(r.id, true)}><CheckIcon size={15} /> Bestätigen</Button>
                    <Button variant="subtle" className="!px-2 !py-1 text-red-600" onClick={() => confirmReservation(r.id, false)}>Ablehnen</Button>
                  </>
                )}
                {canFlight && (
                  <Button variant="subtle" className="!px-2 !py-1" onClick={() => { setFlightFor(r.id); setFlightOpen(true); }}><PenLine size={15} /> Flug eintragen</Button>
                )}
                {canCancel && (
                  <Button variant="subtle" className="!px-2 !py-1 text-mute" onClick={() => setCancel(r)}><X size={15} /> Stornieren</Button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <CancelModal r={cancel} onClose={() => setCancel(null)} />
      <FlightModal open={flightOpen} onClose={() => setFlightOpen(false)} reservationId={flightFor} />
    </>
  );
}

function CancelModal({ r, onClose }: { r: Reservation | null; onClose: () => void }) {
  const { cancelReservation } = useStore();
  const [reason, setReason] = useState(cancelReasons[0]);
  const [text, setText] = useState("");
  return (
    <Modal
      open={!!r}
      onClose={onClose}
      title="Reservierung stornieren"
      footer={<><Button variant="ghost" onClick={onClose}>Zurück</Button><Button variant="danger" onClick={() => { cancelReservation(r!.id, reason); onClose(); }}>Stornieren</Button></>}
    >
      <div className="space-y-4">
        <Field label="Grund (Pflicht)">
          <select className={inputCls} value={reason} onChange={(e) => setReason(e.target.value)}>{cancelReasons.map((c) => <option key={c}>{c}</option>)}</select>
        </Field>
        <Field label="Freitext (optional)" hint="Bitte keine Gesundheitsangaben eintragen. Sichtbar nur für Flugschulleitung und Betroffene.">
          <textarea className={inputCls} rows={3} value={text} onChange={(e) => setText(e.target.value)} />
        </Field>
        {r?.kind === "FLUGSTUNDE" && <p className="rounded-lg bg-sky-50 px-3 py-2 text-sm text-sky-900">Die zugehörige Flugstunde wird mit demselben Grund abgesagt und zählt nicht als Ausbildung.</p>}
      </div>
    </Modal>
  );
}
