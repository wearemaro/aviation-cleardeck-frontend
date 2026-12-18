"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";
import { useStore } from "@/lib/store";
import { can, fullName } from "@/lib/logic";
import { Badge, Button, Card, Field, Modal, PageHeader, Segmented, Table, Td, cx, inputCls } from "@/components/ui";

type Filter = "alle" | "fi" | "student" | "charter";

export default function PeoplePage() {
  const { role, persons, addPerson } = useStore();
  const [f, setF] = useState<Filter>("alle");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", phone: "", code: "", instructor: false, member: "STUDENT" as "" | "STUDENT" | "CHARTER" });
  if (!can.seePeople(role!)) return <p className="text-sm text-mute">Keine Berechtigung.</p>;

  const list = persons.filter((p) => f === "alle" || (f === "fi" && p.instructor) || (f === "student" && p.member === "STUDENT") || (f === "charter" && p.member === "CHARTER"));
  const code = form.code.toUpperCase();
  const codeTaken = persons.some((p) => p.code === code);
  const codeOk = /^[A-Z]{3}$/.test(code) && !codeTaken;
  const suggest = (fn: string, ln: string) => ((fn[0] ?? "") + (ln.slice(0, 2) ?? "")).toUpperCase();

  return (
    <>
      <PageHeader title="Personen" sub="Jeder Mensch ist genau eine Person mit eindeutigem Kürzel (3LC)" actions={can.managePeople(role!) && <Button variant="accent" onClick={() => setOpen(true)}><UserPlus size={16} /> Person anlegen</Button>} />
      <div className="mb-4 inline-flex rounded-lg border border-line bg-white p-0.5 text-sm">
        {([["alle", "Alle"], ["fi", "Fluglehrer"], ["student", "Flugschüler"], ["charter", "Charterpiloten"]] as [Filter, string][]).map(([k, l]) => (
          <button key={k} onClick={() => setF(k)} className={cx("rounded-md px-3 py-1.5", f === k ? "bg-night text-white shadow-sm" : "text-mute")}>{l}</button>
        ))}
      </div>
      <Card>
        <Table head={["Kürzel", "Name", "Aufgaben", "E-Mail", "Telefon"]}>
          {list.map((p) => (
            <tr key={p.id} className="hover:bg-slate-50/60">
              <Td><span className="rounded-md bg-navy/5 px-2 py-1 font-mono text-xs font-semibold text-navy">{p.code}</span></Td>
              <Td className="font-medium">{fullName(p)}</Td>
              <Td>
                <div className="flex gap-1.5">
                  {p.instructor && <Badge tone="sky">Fluglehrer</Badge>}
                  {p.member === "STUDENT" && <Badge tone="violet">Flugschüler</Badge>}
                  {p.member === "CHARTER" && <Badge tone="green">Charterpilot</Badge>}
                </div>
              </Td>
              <Td className="text-mute">{p.email}</Td>
              <Td className="text-mute">{p.phone}</Td>
            </tr>
          ))}
        </Table>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="Person anlegen" footer={<><Button variant="ghost" onClick={() => setOpen(false)}>Abbrechen</Button><Button disabled={!codeOk || !form.firstName || !form.lastName || (!form.instructor && !form.member)} onClick={() => { addPerson({ ...form, code, member: form.member || undefined }); setOpen(false); setForm({ firstName: "", lastName: "", email: "", phone: "", code: "", instructor: false, member: "STUDENT" }); }}>Anlegen</Button></>}>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Vorname"><input className={inputCls} value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value, code: form.code || "" })} onBlur={() => !form.code && setForm((x) => ({ ...x, code: suggest(x.firstName, x.lastName) }))} /></Field>
          <Field label="Nachname"><input className={inputCls} value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} onBlur={() => setForm((x) => ({ ...x, code: x.code.length === 3 ? x.code : suggest(x.firstName, x.lastName) }))} /></Field>
          <Field label="E-Mail"><input className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
          <Field label="Telefon"><input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
          <Field label="Kürzel (3 Buchstaben)" hint={code.length === 3 ? (codeTaken ? "Kürzel ist schon vergeben." : "Kürzel frei.") : "Eindeutig innerhalb der Flugschule."}>
            <input maxLength={3} className={cx(inputCls, "font-mono uppercase", code.length === 3 && (codeTaken ? "border-red-400" : "border-emerald-400"))} value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.replace(/[^a-zA-Z]/g, "") })} />
          </Field>
          <div />
          <label className="col-span-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={form.instructor} onChange={(e) => setForm({ ...form, instructor: e.target.checked })} /> Fluglehrer</label>
          <div className="col-span-2">
            <Field label="Mitglied als …" as="div">
              <Segmented<"" | "STUDENT" | "CHARTER"> full value={form.member} onChange={(member) => setForm({ ...form, member })} options={[{ value: "", label: "keins" }, { value: "STUDENT", label: "Flugschüler" }, { value: "CHARTER", label: "Charterpilot" }]} />
            </Field>
          </div>
        </div>
      </Modal>
    </>
  );
}
