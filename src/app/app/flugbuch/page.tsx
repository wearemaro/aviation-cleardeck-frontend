"use client";

import { useState } from "react";
import { PenLine } from "lucide-react";
import { useStore, usePerson } from "@/lib/store";
import { can, fmtDateShort, fmtDuration } from "@/lib/logic";
import { Badge, Button, Card, PageHeader, Stat, Table, Td } from "@/components/ui";
import { FlightModal } from "@/components/FlightModal";

function mins(a: string, b: string) {
  const [ah, am] = a.split(":").map(Number);
  const [bh, bm] = b.split(":").map(Number);
  return bh * 60 + bm - (ah * 60 + am);
}

export default function LogbookPage() {
  const { role, me, flights, aircraft } = useStore();
  const person = usePerson();
  const [open, setOpen] = useState(false);
  const all = can.seeAllFlights(role!);
  const items = flights.filter((f) => all || f.pilotId === me?.id || f.instructorId === me?.id).sort((a, b) => b.date.localeCompare(a.date) || b.blockOff.localeCompare(a.blockOff));
  const sim = (id: string) => aircraft.find((a) => a.id === id)?.simulator;
  const flightMin = items.filter((f) => !sim(f.aircraftId)).reduce((s, f) => s + mins(f.takeoff, f.landing), 0);
  const blockMin = items.filter((f) => !sim(f.aircraftId)).reduce((s, f) => s + mins(f.blockOff, f.blockOn), 0);
  const simMin = items.filter((f) => sim(f.aircraftId)).reduce((s, f) => s + mins(f.blockOff, f.blockOn), 0);
  const ldg = items.reduce((s, f) => s + f.landings, 0);

  return (
    <>
      <PageHeader title="Flugbuch" sub={all ? "Alle Flüge der Flugschule · Zeiten in UTC" : "Deine Flüge · Zeiten in UTC"} actions={<Button variant="accent" onClick={() => setOpen(true)}><PenLine size={16} /> Flug eintragen</Button>} />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Flüge" value={items.length} />
        <Stat label="Flugzeit" value={fmtDuration(flightMin)} />
        <Stat label="Blockzeit" value={fmtDuration(blockMin)} sub={simMin ? `+ ${fmtDuration(simMin)} Simulator` : undefined} />
        <Stat label="Landungen" value={ldg} />
      </div>
      <Card>
        <Table head={["Datum", "Flugzeug", "Pilot", "FI", "Von → Nach", "Block off", "Ab", "An", "Block on", "Flugzeit", "Ldg.", "Zähler", ""]}>
          {items.map((f) => {
            const a = aircraft.find((x) => x.id === f.aircraftId);
            const editable = role === "ADMIN" || ((f.pilotId === me?.id || f.instructorId === me?.id) && Date.now() - new Date(f.createdAt).getTime() < 24 * 3600000);
            return (
              <tr key={f.id} className="hover:bg-slate-50/60">
                <Td>{fmtDateShort(f.date)}</Td>
                <Td className="font-medium">{a?.reg}</Td>
                <Td>{person(f.pilotId)?.code}</Td>
                <Td className="text-mute">{person(f.instructorId)?.code ?? "–"}</Td>
                <Td>{a?.simulator ? <Badge tone="violet">Simulator</Badge> : `${f.from} → ${f.to}`}</Td>
                <Td className="tabular-nums">{f.blockOff}</Td>
                <Td className="tabular-nums">{a?.simulator ? "–" : f.takeoff}</Td>
                <Td className="tabular-nums">{a?.simulator ? "–" : f.landing}</Td>
                <Td className="tabular-nums">{f.blockOn}</Td>
                <Td className="tabular-nums">{a?.simulator ? "–" : fmtDuration(mins(f.takeoff, f.landing))}</Td>
                <Td className="tabular-nums">{a?.simulator ? "–" : f.landings}</Td>
                <Td className="tabular-nums text-mute">{a?.counterType === "keiner" ? "–" : `${f.counterBefore} → ${f.counterAfter}`}</Td>
                <Td>
                  {f.warning && <Badge tone="amber">Bestätigung offen</Badge>}{" "}
                  {editable ? <Badge tone="sky">{role === "ADMIN" ? "korrigierbar" : "korrigierbar (24 h)"}</Badge> : null}
                </Td>
              </tr>
            );
          })}
        </Table>
      </Card>
      <FlightModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
