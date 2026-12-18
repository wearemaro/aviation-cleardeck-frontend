"use client";

import { Upload } from "lucide-react";
import { useStore, usePerson } from "@/lib/store";
import { can, daysUntil, fmtDateShort, fullName } from "@/lib/logic";
import { Badge, Button, Card, PageHeader, Table, Td } from "@/components/ui";

export default function DocsPage() {
  const { role, me, documents, aircraft, notify } = useStore();
  const person = usePerson();
  const visible = documents.filter((d) => {
    if (role === "ADMIN") return true;
    if (role === "INSTRUCTOR") {
      if (d.ownerType === "AIRCRAFT") return true;
      const p = person(d.ownerId);
      return d.ownerId === me?.id || !!p?.member;
    }
    return d.ownerType === "PERSON" && d.ownerId === me?.id;
  });
  return (
    <>
      <PageHeader title="Dokumente" sub="Lizenz, Medical und Nachweise hängen an der Person, Flugzeugdokumente am Flugzeug" actions={can.manageDocs(role!) && <Button onClick={() => notify("Im Dummy ohne Funktion – Upload kommt mit Supabase Storage")}><Upload size={16} /> Hochladen</Button>} />
      <Card>
        <Table head={["Dokument", "Art", "Gehört zu", "Gültig bis", "Status"]}>
          {visible.sort((a, b) => (a.validUntil ?? "9").localeCompare(b.validUntil ?? "9")).map((d) => {
            const days = d.validUntil ? daysUntil(d.validUntil) : null;
            return (
              <tr key={d.id}>
                <Td className="font-medium">{d.name}</Td>
                <Td className="text-mute">{d.kind}</Td>
                <Td>{d.ownerType === "PERSON" ? `${person(d.ownerId)?.code} · ${fullName(person(d.ownerId))}` : `✈ ${aircraft.find((a) => a.id === d.ownerId)?.reg}`}</Td>
                <Td className="tabular-nums">{d.validUntil ? fmtDateShort(d.validUntil) : "unbefristet"}</Td>
                <Td>{days === null ? <Badge>–</Badge> : days < 0 ? <Badge tone="red">abgelaufen</Badge> : days <= 30 ? <Badge tone="amber">läuft in {days} T. ab</Badge> : <Badge tone="green">gültig</Badge>}</Td>
              </tr>
            );
          })}
        </Table>
      </Card>
    </>
  );
}
