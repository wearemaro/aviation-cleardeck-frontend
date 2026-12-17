"use client";

import { useState } from "react";
import { useStore, usePerson } from "@/lib/store";
import { can, fmtDateShort, fullName } from "@/lib/logic";
import type { Defect } from "@/lib/mock";
import { Badge, Button, Field, Modal, inputCls } from "./ui";

const sevTone = { SPERREND: "red", NICHT_SPERREND: "amber", HINWEIS: "slate" } as const;
const sevLabel = { SPERREND: "sperrend", NICHT_SPERREND: "nicht sperrend", HINWEIS: "Hinweis" };

export function DefectList({ items, showAircraft }: { items: Defect[]; showAircraft?: boolean }) {
  const { role, aircraft, resolveDefect, setDefectSeverity } = useStore();
  const person = usePerson();
  if (!items.length) return <p className="px-5 py-8 text-center text-sm text-mute">Keine Mängel.</p>;
  return (
    <ul className="divide-y divide-line">
      {[...items].sort((a, b) => Number(a.resolved) - Number(b.resolved) || b.reportedAt.localeCompare(a.reportedAt)).map((d) => (
        <li key={d.id} className={`flex flex-wrap items-start gap-3 px-5 py-3 ${d.resolved ? "opacity-60" : ""}`}>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              {showAircraft && <span className="text-sm font-semibold">{aircraft.find((a) => a.id === d.aircraftId)?.reg}</span>}
              <span className="text-sm font-medium">{d.title}</span>
              {d.resolved ? <Badge tone="green">behoben</Badge> : <Badge tone={sevTone[d.severity]}>{sevLabel[d.severity]}</Badge>}
            </div>
            <div className="mt-0.5 text-xs text-mute">{d.description}</div>
            <div className="mt-0.5 text-xs text-mute">Gemeldet am {fmtDateShort(d.reportedAt)}{can.seeReporterName(role!) ? ` von ${fullName(person(d.reportedBy))}` : ""}</div>
          </div>
          {can.manageDefects(role!) && !d.resolved && (
            <div className="flex items-center gap-2">
              <select className="rounded-md border border-line px-2 py-1 text-xs" value={d.severity} onChange={(e) => setDefectSeverity(d.id, e.target.value as Defect["severity"])}>
                <option value="SPERREND">sperrend</option><option value="NICHT_SPERREND">nicht sperrend</option><option value="HINWEIS">Hinweis</option>
              </select>
              <Button variant="subtle" className="!px-2 !py-1 text-xs" onClick={() => resolveDefect(d.id)}>Behoben</Button>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

export function DefectModal({ open, onClose, aircraftId }: { open: boolean; onClose: () => void; aircraftId?: string }) {
  const { aircraft, addDefect, me, role } = useStore();
  const [aid, setAid] = useState(aircraftId ?? aircraft[0].id);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [sev, setSev] = useState<Defect["severity"]>("NICHT_SPERREND");
  return (
    <Modal open={open} onClose={onClose} title="Technischen Mangel melden" footer={<><Button variant="ghost" onClick={onClose}>Abbrechen</Button><Button disabled={!title.trim()} onClick={() => { addDefect({ aircraftId: aircraftId ?? aid, title, description: desc, severity: sev, reportedBy: me?.id ?? (role === "ADMIN" ? "p-kbe" : "") }); setTitle(""); setDesc(""); onClose(); }}>Melden</Button></>}>
      <div className="space-y-4">
        {!aircraftId && <Field label="Flugzeug"><select className={inputCls} value={aid} onChange={(e) => setAid(e.target.value)}>{aircraft.map((a) => <option key={a.id} value={a.id}>{a.reg}</option>)}</select></Field>}
        <Field label="Kurzbeschreibung"><input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="z. B. Reifendruck vorne links niedrig" /></Field>
        <Field label="Details"><textarea className={inputCls} rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} /></Field>
        <Field label="Einschätzung" hint="Ein sperrender Mangel macht das Flugzeug sofort unbuchbar. Die Flugschulleitung kann umstufen.">
          <select className={inputCls} value={sev} onChange={(e) => setSev(e.target.value as Defect["severity"])}>
            <option value="SPERREND">sperrend – nicht flugfähig</option><option value="NICHT_SPERREND">nicht sperrend</option><option value="HINWEIS">Hinweis</option>
          </select>
        </Field>
      </div>
    </Modal>
  );
}
