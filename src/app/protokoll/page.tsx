"use client";

import { Lock } from "lucide-react";
import { useStore } from "@/lib/store";
import { can, fmtDateShort, fmtTime } from "@/lib/logic";
import { Card, PageHeader, Table, Td } from "@/components/ui";

export default function AuditPage() {
  const { role, audit } = useStore();
  if (!can.seeAudit(role!)) return <p className="text-sm text-mute">Nur für die Flugschulleitung.</p>;
  return (
    <>
      <PageHeader title="Änderungsprotokoll" sub="Wann, wer, was vorher, was nachher – unveränderlich" />
      <div className="mb-4 flex items-center gap-2 rounded-lg bg-slate-100 px-4 py-2.5 text-sm text-mute"><Lock size={15} /> Einträge können von niemandem geändert oder gelöscht werden – auch nicht direkt in der Datenbank.</div>
      <Card>
        <Table head={["Wann", "Wer", "Was", "Aktion", "Vorher", "Nachher"]}>
          {[...audit].sort((a, b) => b.at.localeCompare(a.at)).map((e) => (
            <tr key={e.id}>
              <Td className="tabular-nums">{fmtDateShort(e.at)} {fmtTime(e.at)}</Td>
              <Td>{e.who}</Td>
              <Td className="font-medium">{e.entity}</Td>
              <Td>{e.action}</Td>
              <Td className="max-w-56 truncate whitespace-normal text-mute">{e.before ?? "–"}</Td>
              <Td className="max-w-72 whitespace-normal">{e.after ?? "–"}</Td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}
