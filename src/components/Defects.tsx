"use client";

import { useEffect, useState } from "react";
import { Check, ChevronDown, CircleAlert, Info, OctagonX } from "lucide-react";
import { useStore, usePerson } from "@/lib/store";
import { bookability, can, fmtDateShort, fullName } from "@/lib/logic";
import type { Defect } from "@/lib/mock";
import { Button, Field, Modal, Select, cx, inputCls } from "./ui";

type Sev = Defect["severity"];
export const sevOrder: Sev[] = ["SPERREND", "NICHT_SPERREND", "HINWEIS"];
export const sevMeta: Record<Sev, { label: string; long: string; desc: string; icon: typeof Info; dot: string; stripe: string; chip: string; tile: string }> = {
  SPERREND: { label: "sperrend", long: "Sperrend", desc: "Nicht flugfähig – Flugzeug sofort unbuchbar", icon: OctagonX, dot: "bg-red-500", stripe: "bg-red-500", chip: "bg-red-50 text-red-700 ring-red-600/20", tile: "text-red-600 bg-red-50" },
  NICHT_SPERREND: { label: "nicht sperrend", long: "Nicht sperrend", desc: "Flugzeug bleibt buchbar, sollte behoben werden", icon: CircleAlert, dot: "bg-amber-400", stripe: "bg-amber-400", chip: "bg-amber-50 text-amber-800 ring-amber-600/20", tile: "text-amber-600 bg-amber-50" },
  HINWEIS: { label: "Hinweis", long: "Hinweis", desc: "Kosmetisch, kein Einfluss auf Sicherheit", icon: Info, dot: "bg-slate-400", stripe: "bg-slate-300", chip: "bg-slate-100 text-slate-700 ring-slate-500/20", tile: "text-slate-600 bg-slate-100" },
};

function SeverityChip({ d }: { d: Defect }) {
  const { role, setDefectSeverity } = useStore();
  const m = sevMeta[d.severity];
  const chipCls = "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-medium ring-1 ring-inset";
  if (d.resolved) return <span className={cx(chipCls, "bg-emerald-50 text-emerald-700 ring-emerald-600/20")}><Check size={12} /> behoben</span>;
  if (!can.manageDefects(role!)) return <span className={cx(chipCls, m.chip)}><span className={cx("h-1.5 w-1.5 rounded-full", m.dot)} />{m.label}</span>;
  return (
    <Select
      value={d.severity}
      onChange={(v) => setDefectSeverity(d.id, v)}
      align="right"
      menuMinWidth={260}
      triggerClassName={cx(chipCls, m.chip, "transition hover:brightness-95")}
      trigger={(_, open) => (
        <>
          <span className={cx("h-1.5 w-1.5 rounded-full", m.dot)} />
          {m.label}
          <ChevronDown size={12} className={cx("transition-transform", open && "rotate-180")} />
        </>
      )}
      options={sevOrder.map((s) => ({ value: s, label: sevMeta[s].long, hint: sevMeta[s].desc, icon: <span className={cx("h-2.5 w-2.5 shrink-0 rounded-full", sevMeta[s].dot)} /> }))}
    />
  );
}

function DefectRow({ d, showAircraft }: { d: Defect; showAircraft?: boolean }) {
  const { role, aircraft, resolveDefect } = useStore();
  const person = usePerson();
  const reg = aircraft.find((a) => a.id === d.aircraftId)?.reg;
  return (
    <li className={cx("relative flex items-center gap-4 py-3.5 pl-6 pr-5", d.resolved && "opacity-55")}>
      <span className={cx("absolute bottom-3 left-0 top-3 w-1 rounded-r-full", d.resolved ? "bg-emerald-400" : sevMeta[d.severity].stripe)} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium text-ink">
          {showAircraft && <span className="mr-2 font-data text-mute">{reg}</span>}
          {d.title}
        </div>
        {d.description && <div className="mt-0.5 truncate text-xs text-mute">{d.description}</div>}
        <div className="mt-1 text-[11px] text-mute/80">
          {fmtDateShort(d.reportedAt)}{can.seeReporterName(role!) ? ` · ${fullName(person(d.reportedBy))}` : ""}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <SeverityChip d={d} />
        {can.manageDefects(role!) && !d.resolved && (
          <Button variant="ghost" className="!px-2.5 !py-1 text-xs" onClick={() => resolveDefect(d.id)}><Check size={14} /> Behoben</Button>
        )}
      </div>
    </li>
  );
}

const sortDefects = (items: Defect[]) =>
  [...items].sort((a, b) => Number(a.resolved) - Number(b.resolved) || sevOrder.indexOf(a.severity) - sevOrder.indexOf(b.severity) || b.reportedAt.localeCompare(a.reportedAt));

export function DefectList({ items, showAircraft }: { items: Defect[]; showAircraft?: boolean }) {
  if (!items.length) return <EmptyDefects />;
  return <ul className="divide-y divide-line">{sortDefects(items).map((d) => <DefectRow key={d.id} d={d} showAircraft={showAircraft} />)}</ul>;
}

export function EmptyDefects({ text = "Keine Mängel – alles in Ordnung." }: { text?: string }) {
  return (
    <div className="flex flex-col items-center gap-2 px-5 py-10 text-center">
      <span className="grid h-10 w-10 place-items-center rounded-full bg-emerald-50 text-emerald-600"><Check size={20} /></span>
      <p className="text-sm text-mute">{text}</p>
    </div>
  );
}

/** Mängel nach Flugzeug gruppiert, je Flugzeug eine Karte. */
export function DefectsByAircraft({ items }: { items: Defect[] }) {
  const { aircraft, maintenance, defects } = useStore();
  const groups = aircraft.map((a) => ({ a, ds: items.filter((d) => d.aircraftId === a.id) })).filter((g) => g.ds.length)
    .sort((x, y) => Number(bookability(x.a, maintenance, defects).ok) - Number(bookability(y.a, maintenance, defects).ok));
  if (!groups.length) return <div className="rounded-2xl border border-line/80 bg-white"><EmptyDefects /></div>;
  return (
    <div className="grid gap-4">
      {groups.map(({ a, ds }) => {
        const b = bookability(a, maintenance, defects);
        return (
          <section key={a.id} className="overflow-hidden rounded-2xl border border-line/80 bg-white shadow-[0_1px_2px_rgba(11,22,38,0.04)]">
            <header className="flex h-12 items-center gap-3 border-b border-line/80 px-5">
              <span className={cx("h-2.5 w-2.5 rounded-full ring-4", b.ok ? "bg-emerald-500 ring-emerald-100" : "bg-red-500 ring-red-100")} />
              <span className="font-data text-sm font-semibold">{a.reg}</span>
              <span className="text-sm text-mute">{a.type}</span>
              <span className={cx("ml-auto text-xs font-medium", b.ok ? "text-emerald-700" : "text-red-600")}>{b.ok ? "buchbar" : "gesperrt"}</span>
            </header>
            <ul className="divide-y divide-line">{sortDefects(ds).map((d) => <DefectRow key={d.id} d={d} />)}</ul>
          </section>
        );
      })}
    </div>
  );
}

export function DefectModal({ open, onClose, aircraftId }: { open: boolean; onClose: () => void; aircraftId?: string }) {
  const { aircraft, addDefect, me, role } = useStore();
  const [aid, setAid] = useState(aircraftId ?? aircraft[0].id);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [sev, setSev] = useState<Sev>("NICHT_SPERREND");
  useEffect(() => { if (open) setSev("NICHT_SPERREND"); }, [open]);
  return (
    <Modal open={open} onClose={onClose} title="Technischen Mangel melden" footer={<><Button variant="ghost" onClick={onClose}>Abbrechen</Button><Button variant="accent" disabled={!title.trim()} onClick={() => { addDefect({ aircraftId: aircraftId ?? aid, title, description: desc, severity: sev, reportedBy: me?.id ?? (role === "ADMIN" ? "p-kbe" : "") }); setTitle(""); setDesc(""); onClose(); }}>Melden</Button></>}>
      <div className="space-y-4">
        {!aircraftId && (
          <Field label="Flugzeug">
            <Select value={aid} onChange={setAid} options={aircraft.map((a) => ({ value: a.id, label: <span className="font-data">{a.reg}</span>, text: a.reg, hint: a.type }))} />
          </Field>
        )}
        <Field label="Kurzbeschreibung"><input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="z. B. Reifendruck vorne links niedrig" /></Field>
        <Field label="Details"><textarea className={inputCls} rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} /></Field>
        <Field label="Einschätzung" as="div" hint="Die Flugschulleitung kann den Mangel später umstufen.">
          <div className="grid grid-cols-3 gap-2">
            {sevOrder.map((s) => {
              const m = sevMeta[s];
              const I = m.icon;
              const active = sev === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSev(s)}
                  className={cx("flex flex-col items-start gap-2 rounded-xl border p-3 text-left transition", active ? "border-night bg-paper ring-2 ring-night/10" : "border-line hover:border-sky/50")}
                >
                  <span className={cx("grid h-8 w-8 place-items-center rounded-lg", m.tile)}><I size={17} /></span>
                  <span className="text-sm font-medium text-ink">{m.long}</span>
                  <span className="text-[11px] leading-snug text-mute">{m.desc}</span>
                </button>
              );
            })}
          </div>
        </Field>
      </div>
    </Modal>
  );
}
