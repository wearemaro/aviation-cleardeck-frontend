"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { aircraftLight, bookability, can } from "@/lib/logic";
import { Badge, Card, Dot, PageHeader, Table, Td } from "@/components/ui";

const statusLabel = { AKTIV: "aktiv", WARTUNG: "in Wartung", AUSSER_BETRIEB: "außer Betrieb" };

export default function AircraftPage() {
  const { role, aircraft, maintenance, defects } = useStore();
  const full = can.seeMaintenance(role!);
  return (
    <>
      <PageHeader title="Flugzeuge & Simulatoren" sub={full ? "Zählerstand, Wartungsampel und Buchbarkeit" : "Ob ein Flugzeug buchbar ist"} />
      <Card>
        <Table head={full ? ["Kennzeichen", "Muster", "Status", "Wartung", "Zähler", "Abrechnung", "Buchbar", ""] : ["Kennzeichen", "Muster", "Preis", "Buchbar"]}>
          {aircraft.map((a) => {
            const b = bookability(a, maintenance, defects);
            const open = defects.filter((d) => d.aircraftId === a.id && !d.resolved).length;
            return (
              <tr key={a.id} className="hover:bg-slate-50/60">
                <Td><Link href={`/app/flugzeuge/${a.id}`} className="font-medium text-navy hover:underline">{a.reg}</Link></Td>
                <Td className="text-mute">{a.type}</Td>
                {full ? (
                  <>
                    <Td><Badge tone={a.status === "AKTIV" ? "green" : a.status === "WARTUNG" ? "amber" : "red"}>{statusLabel[a.status]}</Badge></Td>
                    <Td><Dot light={aircraftLight(a, maintenance)} label={{ gruen: "ok", gelb: "bald fällig", rot: "überfällig" }[aircraftLight(a, maintenance)]} /></Td>
                    <Td className="tabular-nums">{a.counterType === "keiner" ? "–" : `${a.counter.toFixed(1).replace(".", ",")} (${a.counterType})`}</Td>
                    <Td className="text-mute">{a.billing}</Td>
                    <Td>{b.ok ? <Badge tone="green">ja</Badge> : <span title={b.reason}><Badge tone="red">nein</Badge></span>}</Td>
                    <Td className="text-xs text-mute">{open ? `${open} offene Mängel` : ""}</Td>
                  </>
                ) : (
                  <>
                    <Td>{a.pricePerHour} €/h</Td>
                    <Td>{b.ok ? <Badge tone="green">buchbar</Badge> : <Badge tone="red">nicht buchbar</Badge>}</Td>
                  </>
                )}
              </tr>
            );
          })}
        </Table>
      </Card>
    </>
  );
}
