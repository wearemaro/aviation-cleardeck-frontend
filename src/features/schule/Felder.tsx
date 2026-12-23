"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useRef } from "react";
import { DatumFeld, UhrzeitFeld } from "@/components/DatumZeit";
import { Select } from "@/components/ui";

/* Bausteine für die Schulseiten. Die Seitenlogik erwartet Ereignisse wie bei <select> und <input>. */

type Ereignis = (ev: { target: { value: string } }) => void;
const als = (f?: Ereignis) => (value: string) => f?.({ target: { value } });

/** Ersetzt <select>: Uhrzeiten als Stundenraster, alles andere als Liste. */
export function Auswahl({ value, onChange, optionen, breit, "aria-label": label }: { value: string; onChange?: Ereignis; optionen?: { v: string; label?: string; t?: string }[]; breit?: boolean; "aria-label"?: string }) {
  const o = (optionen ?? []).map((x) => ({ v: String(x.v), label: x.label ?? x.t ?? "" }));
  const zeiten = o.filter((x) => x.v !== "");
  if (zeiten.length && zeiten.every((x) => /^\d\d:\d\d/.test(x.label)))
    return <UhrzeitFeld value={value} onChange={als(onChange)} optionen={zeiten} label={label} className={breit ? "h-12 w-full text-[17px]" : undefined} />;
  return <Select value={value} onChange={als(onChange)} options={o.map((x) => ({ value: x.v, label: x.label }))} className="max-w-72" />;
}

/** Ersetzt <input type="date">. */
export function DatumWahl({ value, onChange }: { value: string; onChange?: Ereignis }) {
  return <DatumFeld value={value} onChange={als(onChange)} heute="2026-11-12" />;
}

export function Pfeil({ zu, className = "" }: { zu?: boolean; className?: string }) {
  return <ChevronDown size={15} aria-hidden="true" className={`shrink-0 text-mute transition-transform ${zu ? "-rotate-90" : ""} ${className}`} />;
}

/** Monatskalender, der über der Seite schwebt statt sie zu verschieben. */
export function Schwebe({ zu, children }: { zu?: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const schliessen = useRef(zu);
  useEffect(() => { schliessen.current = zu; });
  useEffect(() => {
    const daneben = (e: MouseEvent) => { if (!ref.current?.parentElement?.contains(e.target as Node)) schliessen.current?.(); };
    document.addEventListener("mousedown", daneben);
    return () => document.removeEventListener("mousedown", daneben);
  }, []);
  return <div ref={ref} className="aufklapp absolute left-0 top-full z-40 mt-1.5 flex w-76 animate-pop flex-col gap-1.5 p-3">{children}</div>;
}
