"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { can, fmtDuration } from "@/lib/logic";
import { ruleTemplates, type BookingRules } from "@/lib/mock";
import { Button, Card, Field, PageHeader, inputCls } from "@/components/ui";

export default function SettingsPage() {
  const { role, rules, setRules } = useStore();
  const [r, setR] = useState<BookingRules>(rules);
  useEffect(() => setR(rules), [rules]);
  const edit = can.editSettings(role!);
  const upd = (p: Partial<BookingRules>) => setR({ ...r, ...p, template: p.template ?? "Eigene" });

  const Toggle = ({ k, label }: { k: "selfBookStudent" | "selfBookCharter" | "needsConfirmation"; label: string }) => (
    <label className="flex items-center justify-between rounded-lg border border-line px-4 py-3 text-sm">
      <span>{label}</span>
      <input type="checkbox" disabled={!edit} checked={r[k]} onChange={(e) => upd({ [k]: e.target.checked })} className="h-4 w-4 accent-[#0b3a66]" />
    </label>
  );
  const Num = ({ k, label, unit }: { k: keyof BookingRules; label: string; unit: string }) => (
    <Field label={`${label} (${unit})`}><input type="number" disabled={!edit} className={inputCls} value={r[k] as number} onChange={(e) => upd({ [k]: Number(e.target.value) } as Partial<BookingRules>)} /></Field>
  );

  return (
    <>
      <PageHeader title="Einstellungen" sub={edit ? "Buchungsregeln der Flugschule" : "Buchungsregeln der Flugschule (nur lesen)"} actions={edit && <Button onClick={() => setRules(r)}>Speichern</Button>} />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Vorlage">
          <div className="space-y-2">
            {(Object.keys(ruleTemplates) as (keyof typeof ruleTemplates)[]).map((t) => (
              <button key={t} disabled={!edit} onClick={() => setR(ruleTemplates[t])} className={`w-full rounded-lg border px-4 py-3 text-left ${r.template === t ? "border-sky-400 bg-sky-50" : "border-line hover:bg-slate-50"}`}>
                <div className="text-sm font-medium">{t}</div>
                <div className="text-xs text-mute">{ruleTemplates[t].advanceDays} Tage im Voraus, {ruleTemplates[t].bufferMinutes} Min. Puffer</div>
              </button>
            ))}
            {r.template === "Eigene" && <div className="rounded-lg border border-sky-400 bg-sky-50 px-4 py-3 text-sm font-medium">Eigene Regeln</div>}
          </div>
          <p className="mt-4 text-xs text-mute">Die Flugschulleitung ist von allen Regeln ausgenommen, Fluglehrer nur von der Vorausbuchung.</p>
        </Card>
        <Card title="Wer bucht selbst?" className="lg:col-span-2">
          <div className="grid gap-3 sm:grid-cols-3">
            <Toggle k="selfBookStudent" label="Schüler buchen selbst" />
            <Toggle k="selfBookCharter" label="Charterpiloten buchen selbst" />
            <Toggle k="needsConfirmation" label="Erst „angefragt“" />
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <Num k="advanceDays" label="Vorausbuchung" unit="Tage" />
            <Num k="bufferMinutes" label="Puffer zw. Buchungen" unit="Min." />
            <div />
            <Num k="minMinutesStudent" label="Schüler min." unit="Min." />
            <Num k="maxMinutesStudent" label="Schüler max." unit="Min." />
            <div className="self-end pb-2 text-xs text-mute">= {fmtDuration(r.maxMinutesStudent)}</div>
            <Num k="minMinutesCharter" label="Charter min." unit="Min." />
            <Num k="maxMinutesCharter" label="Charter max." unit="Min." />
            <div className="self-end pb-2 text-xs text-mute">= {Math.round(r.maxMinutesCharter / 1440)} Tage</div>
          </div>
        </Card>
      </div>
    </>
  );
}
