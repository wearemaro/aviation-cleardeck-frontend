"use client";

import { use, useState } from "react";
import Link from "next/link";
import { ArrowLeft, TriangleAlert, Wrench } from "lucide-react";
import { useStore } from "@/lib/store";
import { aircraftLight, bookability, can, daysUntil, fmtDateShort, maintenanceLight } from "@/lib/logic";
import type { AircraftStatus } from "@/lib/mock";
import { Badge, Button, Card, Dot, Field, Modal, PageHeader, Table, Td, inputCls } from "@/components/ui";
import { DefectList, DefectModal } from "@/components/Defects";
import { ReservationList } from "@/components/Reservations";

export default function AircraftDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const st = useStore();
  const { role, aircraft, maintenance, defects, documents, reservations } = st;
  const a = aircraft.find((x) => x.id === id);
  const [defOpen, setDefOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [status, setStatus] = useState<AircraftStatus>("AKTIV");
  const [reason, setReason] = useState("");
  if (!a) return <p>Nicht gefunden.</p>;
  const full = can.seeMaintenance(role!);
  const b = bookability(a, maintenance, defects);
  const ms = maintenance.filter((m) => m.aircraftId === a.id);
  const upcoming = reservations.filter((r) => r.aircraftId === a.id && r.status !== "STORNIERT" && new Date(r.end).getTime() > Date.now()).sort((x, y) => x.start.localeCompare(y.start));

  return (
    <>
      <Link href="/flugzeuge" className="mb-3 inline-flex items-center gap-1 text-sm text-mute hover:text-ink"><ArrowLeft size={14} /> Flugzeuge</Link>
      <PageHeader
        title={`${a.reg} · ${a.type}`}
        sub={b.ok ? "buchbar" : `nicht buchbar – ${b.reason}`}
        actions={
          <>
            <Button variant="ghost" onClick={() => setDefOpen(true)}><TriangleAlert size={16} /> Mangel melden</Button>
            {can.editAircraft(role!) && <Button variant="ghost" onClick={() => { setStatus(a.status); setReason(a.statusReason ?? ""); setStatusOpen(true); }}><Wrench size={16} /> Status ändern</Button>}
          </>
        }
      />

      {full && (
        <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Card className="p-4"><div className="text-xs text-mute">Status</div><div className="mt-1 font-medium">{{ AKTIV: "aktiv", WARTUNG: "in Wartung", AUSSER_BETRIEB: "außer Betrieb" }[a.status]}</div>{a.statusReason && <div className="text-xs text-mute">{a.statusReason}{a.expectedBack ? ` · zurück ca. ${fmtDateShort(a.expectedBack)}` : ""}</div>}</Card>
          <Card className="p-4"><div className="text-xs text-mute">Zählerstand</div><div className="mt-1 text-xl font-semibold tabular-nums">{a.counterType === "keiner" ? "–" : a.counter.toFixed(1).replace(".", ",")}</div><div className="text-xs text-mute">{a.counterType}</div></Card>
          <Card className="p-4"><div className="text-xs text-mute">Abrechnung</div><div className="mt-1 font-medium">{a.billing}</div><div className="text-xs text-mute">{a.pricePerHour} €/h</div></Card>
          <Card className="p-4"><div className="text-xs text-mute">Wartungsampel</div><div className="mt-2"><Dot light={aircraftLight(a, maintenance)} label={{ gruen: "alles ok", gelb: "bald fällig", rot: "überfällig" }[aircraftLight(a, maintenance)]} /></div></Card>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {full && (
          <Card title="Wartungsintervalle">
            <div className="-m-5">
              <Table head={["Intervall", "Letzte", "Stand", ""]}>
                {ms.map((m) => {
                  const l = maintenanceLight(m, a);
                  return (
                    <tr key={m.id}>
                      <Td className="whitespace-normal"><div className="font-medium">{m.name}</div><div className="text-xs text-mute">{m.intervalHours ? `alle ${m.intervalHours} h, Toleranz ${m.toleranceHours ?? 0} h` : `alle ${m.intervalMonths} Monate`}</div></Td>
                      <Td className="text-mute tabular-nums">{m.lastDoneAt ?? (m.lastDoneDate ? fmtDateShort(m.lastDoneDate) : "fehlt")}</Td>
                      <Td><Dot light={l.light} label={l.text} /></Td>
                      <Td>{can.editAircraft(role!) && <Button variant="subtle" className="!px-2 !py-1 text-xs" onClick={() => st.recordMaintenance(m.id)}>Erledigt</Button>}</Td>
                    </tr>
                  );
                })}
              </Table>
            </div>
          </Card>
        )}
        <Card title="Technische Mängel"><div className="-m-5"><DefectList items={defects.filter((d) => d.aircraftId === a.id)} /></div></Card>
        <Card title="Kommende Reservierungen"><div className="-m-5"><ReservationList items={full ? upcoming : []} /></div>{!full && <p className="text-sm text-mute">Nur für Flugschulleitung und Fluglehrer sichtbar.</p>}</Card>
        {full && (
          <Card title="Flugzeugdokumente">
            <ul className="divide-y divide-line">
              {documents.filter((d) => d.ownerType === "AIRCRAFT" && d.ownerId === a.id).map((d) => {
                const days = d.validUntil ? daysUntil(d.validUntil) : null;
                return (
                  <li key={d.id} className="flex items-center justify-between py-2.5 text-sm">
                    <span>{d.name}</span>
                    {days === null ? <Badge>unbefristet</Badge> : <Badge tone={days < 0 ? "red" : days <= 30 ? "amber" : "green"}>bis {fmtDateShort(d.validUntil!)}</Badge>}
                  </li>
                );
              })}
            </ul>
          </Card>
        )}
      </div>

      <DefectModal open={defOpen} onClose={() => setDefOpen(false)} aircraftId={a.id} />
      <Modal open={statusOpen} onClose={() => setStatusOpen(false)} title={`Status ${a.reg}`} footer={<><Button variant="ghost" onClick={() => setStatusOpen(false)}>Abbrechen</Button><Button disabled={status !== "AKTIV" && !reason.trim()} onClick={() => { st.setAircraftStatus(a.id, status, status === "AKTIV" ? undefined : reason); setStatusOpen(false); }}>Speichern</Button></>}>
        <div className="space-y-4">
          <Field label="Status">
            <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as AircraftStatus)}>
              <option value="AKTIV">aktiv</option><option value="WARTUNG">in Wartung</option><option value="AUSSER_BETRIEB">außer Betrieb</option>
            </select>
          </Field>
          {status !== "AKTIV" && <Field label="Grund (Pflicht)"><input className={inputCls} value={reason} onChange={(e) => setReason(e.target.value)} /></Field>}
          {status !== "AKTIV" && <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">Betroffene künftige Reservierungen werden markiert, die Flugschulleitung kann umbuchen.</p>}
        </div>
      </Modal>
    </>
  );
}
