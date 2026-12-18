"use client";

import { useState } from "react";
import { Ban, Check as CheckIcon, PenLine, X } from "lucide-react";
import { useStore, usePerson } from "@/lib/store";
import { can, fmtDate, fmtTime, fullName } from "@/lib/logic";
import { cancelReasons, type Reservation } from "@/lib/mock";
import { Avatar, Badge, Button, Chips, Field, IconButton, Modal, inputCls } from "./ui";
import { FlightModal } from "./FlightModal";

export const kindLabel = { FLUGSTUNDE: "Flugstunde", ALLEINFLUG: "Alleinflug", CHARTER: "Charter", SPERRE: "Sperre", RUNDFLUG: "Rundflug" } as const;
export const kindColor = {
  FLUGSTUNDE: "bg-sky/15 border-sky text-sky-900",
  ALLEINFLUG: "bg-[#8b7cf6]/15 border-[#8b7cf6] text-[#3b2f8f]",
  CHARTER: "bg-teal-400/15 border-teal-500 text-teal-900",
  RUNDFLUG: "bg-accent/12 border-accent text-[#8a0f45]",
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
            (role === "ADMIN" || (role === "INSTRUCTOR" && (r.instructorId === me?.id || ((r.kind === "CHARTER" || r.kind === "RUNDFLUG") && r.pilotId === me?.id))) || (role === "STUDENT" && r.kind === "ALLEINFLUG" && mine) || (role === "CHARTER" && mine));
          const rf = r.kind === "RUNDFLUG";
          const nFlights = flights.filter((f) => f.reservationId === r.id).length;
          return (
            <li key={r.id} className="flex items-center gap-4 px-5 py-3 transition hover:bg-paper/60">
              <div className="w-[92px] shrink-0">
                <div className="text-[13px] font-medium tabular-nums">{fmtTime(r.start)}–{fmtTime(r.end)}</div>
                {!compact && <div className="text-xs text-mute">{fmtDate(r.start)}</div>}
              </div>
              <span className={`hidden w-[92px] shrink-0 rounded-full border-l-[3px] px-2.5 py-0.5 text-center text-[11.5px] font-medium sm:inline-block ${kindColor[r.kind]}`}>{kindLabel[r.kind]}</span>
              <Avatar size="sm" code={r.kind === "SPERRE" ? "—" : person(r.pilotId)?.code} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">
                  {r.kind === "SPERRE" ? r.purpose : fullName(person(r.pilotId))}
                  {rf && <span className="font-normal text-mute"> · {r.purpose}</span>}
                  {r.instructorId && <span className="font-normal text-mute"> · FI {person(r.instructorId)?.code}</span>}
                </div>
                <div className="truncate text-xs text-mute">
                  <span className="font-data">{a?.reg}</span> · {a?.type}
                  {nFlights > 0 && ` · ${nFlights} Flug${nFlights > 1 ? "e" : ""} eingetragen`}
                </div>
              </div>
              <div className="hidden w-[104px] shrink-0 md:block"><StatusBadge r={r} /></div>
              <div className="flex w-[104px] shrink-0 justify-end gap-0.5">
                {r.status === "ANGEFRAGT" && can.confirmReservations(role!) && (
                  <>
                    <IconButton label="Bestätigen" tone="green" onClick={() => confirmReservation(r.id, true)}><CheckIcon size={17} /></IconButton>
                    <IconButton label="Ablehnen" tone="red" onClick={() => confirmReservation(r.id, false)}><Ban size={16} /></IconButton>
                  </>
                )}
                {canFlight && <IconButton label="Flug eintragen" onClick={() => { setFlightFor(r.id); setFlightOpen(true); }}><PenLine size={16} /></IconButton>}
                {canCancel && <IconButton label="Stornieren" onClick={() => setCancel(r)}><X size={17} /></IconButton>}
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
        <Field label="Grund (Pflicht)" as="div">
          <Chips value={reason} onChange={setReason} options={cancelReasons} />
        </Field>
        <Field label="Freitext (optional)" hint="Bitte keine Gesundheitsangaben eintragen. Sichtbar nur für Flugschulleitung und Betroffene.">
          <textarea className={inputCls} rows={3} value={text} onChange={(e) => setText(e.target.value)} />
        </Field>
        {r?.kind === "FLUGSTUNDE" && <p className="rounded-lg bg-sky-50 px-3 py-2 text-sm text-sky-900">Die zugehörige Flugstunde wird mit demselben Grund abgesagt und zählt nicht als Ausbildung.</p>}
      </div>
    </Modal>
  );
}
