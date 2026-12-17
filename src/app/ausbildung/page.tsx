"use client";

import { useState } from "react";
import { useStore, usePerson } from "@/lib/store";
import { can, dummyIso, fmtDateShort, fullName, isoNowDay, validRelease } from "@/lib/logic";
import { exercises, type SoloRelease } from "@/lib/mock";
import { Badge, Button, Card, Field, Modal, PageHeader, Segmented, Select, inputCls } from "@/components/ui";

const gradeLabel = { 1: "sehr gut", 2: "gut", 3: "üben", 4: "wiederholen" } as const;
const gradeDot = { 1: "bg-emerald-500", 2: "bg-sky", 3: "bg-amber-400", 4: "bg-red-500" } as const;

export default function TrainingPage() {
  const st = useStore();
  const { role, me, persons, lessons, soloReleases } = st;
  const person = usePerson();
  const students = persons.filter((p) => p.member === "STUDENT" && (role !== "STUDENT" || p.id === me?.id));
  const [sel, setSel] = useState(students[0]?.id ?? "");
  const [relOpen, setRelOpen] = useState(false);
  const [lesOpen, setLesOpen] = useState(false);
  const [scope, setScope] = useState<SoloRelease["scope"]>("Platzrunden");
  const [until, setUntil] = useState(dummyIso(30));
  const [ex, setEx] = useState("e5");
  const [grade, setGrade] = useState<1 | 2 | 3 | 4>(2);
  const [note, setNote] = useState("");

  if (!can.seeTraining(role!)) return <p className="text-sm text-mute">Charterpiloten haben keine Ausbildung.</p>;
  const s = persons.find((p) => p.id === sel);
  const my = lessons.filter((l) => l.studentId === sel);
  const done = new Set(my.map((l) => l.exerciseId));
  const rel = validRelease(sel, soloReleases, isoNowDay());
  const phases = [...new Set(exercises.map((e) => e.phase))];

  return (
    <>
      <PageHeader title="Ausbildung" sub="Ausbildungsstand, Bewertungen und Alleinflugfreigaben" />
      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        {role !== "STUDENT" && (
          <Card title="Flugschüler">
            <ul className="-m-2 space-y-0.5">
              {students.map((p) => {
                const n = new Set(lessons.filter((l) => l.studentId === p.id).map((l) => l.exerciseId)).size;
                return (
                  <li key={p.id}>
                    <button onClick={() => setSel(p.id)} className={`w-full rounded-lg px-3 py-2 text-left ${sel === p.id ? "bg-sky-50" : "hover:bg-slate-50"}`}>
                      <div className="text-sm font-medium">{p.code} · {fullName(p)}</div>
                      <div className="mt-1 h-1.5 rounded-full bg-slate-100"><div className="h-1.5 rounded-full bg-horizon" style={{ width: `${(n / exercises.length) * 100}%` }} /></div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Card>
        )}
        <div className="space-y-6">
          <Card title={`${fullName(s)} · Ausbildungsstand`} action={can.grantSolo(role!) && <Button variant="ghost" className="!py-1" onClick={() => setLesOpen(true)}>Bewertung anlegen</Button>}>
            <div className="space-y-5">
              {phases.map((ph) => (
                <div key={ph}>
                  <div className="mb-2 text-xs font-medium uppercase tracking-wider text-mute">{ph}</div>
                  <ul className="space-y-1.5">
                    {exercises.filter((e) => e.phase === ph).map((e) => {
                      const l = my.filter((x) => x.exerciseId === e.id).at(-1);
                      return (
                        <li key={e.id} className="flex items-center justify-between gap-3 rounded-lg border border-line px-3 py-2">
                          <div className="flex items-center gap-3">
                            <span className={`grid h-6 w-6 place-items-center rounded-full text-xs ${l ? "bg-emerald-500 text-white" : "bg-slate-100 text-mute"}`}>{l ? "✓" : ""}</span>
                            <div>
                              <div className="text-sm">{e.title}</div>
                              {l?.note && <div className="text-xs text-mute">„{l.note}“</div>}
                            </div>
                          </div>
                          {l && <div className="text-right text-xs"><Badge tone={l.grade! <= 2 ? "green" : "amber"}>{gradeLabel[l.grade!]}</Badge><div className="mt-0.5 text-mute">{fmtDateShort(l.date)} · {person(l.instructorId)?.code}</div></div>}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
              <div className="text-sm text-mute">{done.size} von {exercises.length} Übungen abgeschlossen.</div>
            </div>
          </Card>
          <Card title="Alleinflugfreigabe" action={can.grantSolo(role!) && <Button variant="ghost" className="!py-1" onClick={() => setRelOpen(true)}>Freigabe erteilen</Button>}>
            {rel ? (
              <div className="flex items-center justify-between">
                <div className="text-sm"><Badge tone="green">gültig</Badge> <span className="ml-1">{rel.scope}, bis {fmtDateShort(rel.validUntil)} · erteilt von {person(rel.instructorId)?.code}</span></div>
                {can.grantSolo(role!) && <Button variant="subtle" className="text-red-600" onClick={() => st.revokeRelease(rel.id)}>Widerrufen</Button>}
              </div>
            ) : (
              <p className="text-sm text-mute">Keine gültige Freigabe. Alleinflüge sind nicht buchbar – nur die Flugschulleitung kann mit Begründung buchen.</p>
            )}
            <ul className="mt-4 space-y-1 text-xs text-mute">
              {soloReleases.filter((r) => r.studentId === sel).map((r) => (
                <li key={r.id}>{r.scope} bis {fmtDateShort(r.validUntil)} · {person(r.instructorId)?.code} · {r.revoked ? "widerrufen" : r.validUntil < isoNowDay() ? "abgelaufen" : "gültig"}</li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      <Modal open={relOpen} onClose={() => setRelOpen(false)} title={`Alleinflugfreigabe für ${fullName(s)}`} footer={<><Button variant="ghost" onClick={() => setRelOpen(false)}>Abbrechen</Button><Button onClick={() => { st.grantRelease({ studentId: sel, instructorId: me?.id ?? "p-pla", scope, validUntil: until }); setRelOpen(false); }}>Erteilen</Button></>}>
        <div className="space-y-4">
          <Field label="Umfang" as="div"><Segmented full value={scope} onChange={setScope} options={(["Platzrunden", "Lokal", "Überland"] as SoloRelease["scope"][]).map((v) => ({ value: v, label: v }))} /></Field>
          <Field label="Gültig bis"><input type="date" className={inputCls} value={until} onChange={(e) => setUntil(e.target.value)} /></Field>
          {role === "ADMIN" && <p className="text-xs text-mute">Als Flugschulleitung erteilst du die Freigabe für einen Fluglehrer.</p>}
        </div>
      </Modal>
      <Modal open={lesOpen} onClose={() => setLesOpen(false)} title={`Bewertung für ${fullName(s)}`} footer={<><Button variant="ghost" onClick={() => setLesOpen(false)}>Abbrechen</Button><Button onClick={() => { st.addLesson({ studentId: sel, instructorId: me?.id ?? "p-pla", date: isoNowDay(), exerciseId: ex, grade, note }); setLesOpen(false); setNote(""); }}>Speichern</Button></>}>
        <div className="space-y-4">
          <Field label="Übung"><Select value={ex} onChange={setEx} options={exercises.map((e) => ({ value: e.id, label: e.title, group: e.phase, text: `${e.phase} · ${e.title}` }))} /></Field>
          <Field label="Bewertung" as="div"><Segmented full value={grade} onChange={setGrade} options={([1, 2, 3, 4] as const).map((g) => ({ value: g, label: gradeLabel[g], dot: gradeDot[g] }))} /></Field>
          <Field label="Bemerkung"><textarea className={inputCls} rows={3} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
        </div>
      </Modal>
    </>
  );
}
