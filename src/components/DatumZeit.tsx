"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { cx } from "./ui";

/* Eigene Auswahlfelder für Uhrzeit und Datum, damit nirgends die Browser-Standardlisten aufgehen. */

const feld = (offen: boolean, className?: string) =>
  cx(
    "group flex h-11 items-center gap-2.5 rounded-xl border bg-white px-3 text-left text-sm font-medium text-ink outline-none transition",
    offen ? "border-sky-600 ring-4 ring-sky/15" : "border-line-2 hover:border-sky-600/60",
    className,
  );

/** Panel, das am auslösenden Feld klebt und bei Klick daneben oder Escape schließt. */
function Panel({ anker, breite, hoehe, onClose, children, label }: { anker: React.RefObject<HTMLElement | null>; breite: number; hoehe: number; onClose: () => void; children: React.ReactNode; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<React.CSSProperties>({ visibility: "hidden" });

  const setzen = useCallback(() => {
    const r = anker.current?.getBoundingClientRect();
    if (!r) return;
    const unten = window.innerHeight - r.bottom;
    const hoch = unten < hoehe + 16 && r.top > unten;
    const w = Math.min(breite, window.innerWidth - 16);
    setPos({
      width: w,
      left: Math.max(8, Math.min(r.left, window.innerWidth - w - 8)),
      maxHeight: Math.min(hoehe, (hoch ? r.top : unten) - 14),
      ...(hoch ? { bottom: window.innerHeight - r.top + 6 } : { top: r.bottom + 6 }),
    });
  }, [anker, breite, hoehe]);

  useLayoutEffect(setzen, [setzen]);
  useEffect(() => {
    const daneben = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!ref.current?.contains(t) && !anker.current?.contains(t)) onClose();
    };
    const taste = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); anker.current?.focus(); } };
    document.addEventListener("mousedown", daneben);
    document.addEventListener("keydown", taste, true);
    window.addEventListener("resize", setzen);
    window.addEventListener("scroll", setzen, true);
    return () => {
      document.removeEventListener("mousedown", daneben);
      document.removeEventListener("keydown", taste, true);
      window.removeEventListener("resize", setzen);
      window.removeEventListener("scroll", setzen, true);
    };
  }, [anker, onClose, setzen]);

  return createPortal(
    <div ref={ref} role="dialog" aria-label={label} style={pos} onClick={(e) => e.stopPropagation()} className="aufklapp fixed z-[70] flex animate-pop flex-col overflow-hidden">
      {children}
    </div>,
    document.body,
  );
}

export type Zeit = { v: string; label: string };

/** Uhrzeit wählen: je Stunde eine Zeile mit den Viertelstunden. Nur Zeiten aus `optionen` sind wählbar. */
export function UhrzeitFeld({ value, onChange, optionen, className, label = "Uhrzeit wählen" }: { value: string; onChange: (v: string) => void; optionen: Zeit[]; className?: string; label?: string }) {
  const [offen, setOffen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const liste = useRef<HTMLDivElement>(null);
  const zu = useCallback(() => setOffen(false), []);
  const jetzt = optionen.find((o) => o.v === value);
  const belegt = !!jetzt && jetzt.label.length > 5;

  const stunden = new Map<string, Zeit[]>();
  optionen.forEach((o) => { const h = o.label.slice(0, 2); stunden.set(h, [...(stunden.get(h) ?? []), o]); });
  const viertel = ["00", "15", "30", "45"];

  useEffect(() => {
    if (!offen) return;
    // erst nach dem Positionieren ist die Höhe des Panels bekannt
    const id = requestAnimationFrame(() => {
      const box = liste.current;
      const el = box?.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (box && el) box.scrollTop = el.offsetTop - box.clientHeight / 2 + el.offsetHeight / 2;
    });
    return () => cancelAnimationFrame(id);
  }, [offen]);

  const taste = (e: React.KeyboardEvent) => {
    const d = ({ ArrowDown: 4, ArrowUp: -4, ArrowRight: 1, ArrowLeft: -1 } as Record<string, number>)[e.key];
    if (!d) return;
    e.preventDefault();
    const i = Math.max(0, Math.min(optionen.length - 1, optionen.findIndex((o) => o.v === value) + d));
    if (optionen[i]) onChange(optionen[i].v);
  };

  return (
    <>
      <button ref={btn} type="button" aria-haspopup="dialog" aria-expanded={offen} aria-label={`${label}: ${jetzt?.label ?? ""}`} onClick={() => setOffen(!offen)} onKeyDown={taste} className={feld(offen, className ?? "min-w-28")}>
        <Clock size={15} className="shrink-0 text-sky-600" />
        <span className={cx("flex-1 whitespace-nowrap [font-variant-numeric:tabular-nums]", belegt && "text-warn")}>{jetzt?.label ?? "––:––"}</span>
        <ChevronDown size={15} className={cx("shrink-0 text-mute transition-transform", offen && "rotate-180")} />
      </button>
      {offen && (
        <Panel anker={btn} breite={288} hoehe={312} onClose={zu} label={label}>
          <div ref={liste} onKeyDown={taste} className="relative overflow-y-auto p-2">
            {[...stunden].map(([h, zeiten]) => {
              const rest = zeiten.filter((z) => !viertel.includes(z.label.slice(3, 5)));
              return (
                <div key={h} className="flex items-center gap-1 rounded-lg py-0.5">
                  <span className="w-8 shrink-0 text-center [font-variant-numeric:tabular-nums] text-xs text-grey">{h}</span>
                  <div className="grid flex-1 grid-cols-4 gap-1">
                    {[...viertel.map((m) => zeiten.find((z) => z.label.slice(3, 5) === m) ?? m), ...rest].map((z) =>
                      typeof z === "string" ? (
                        <span key={z} aria-hidden="true" className="grid h-9 place-items-center [font-variant-numeric:tabular-nums] text-xs text-grey-2">{h}:{z}</span>
                      ) : (
                        <button
                          key={z.v}
                          type="button"
                          aria-pressed={z.v === value}
                          onClick={() => { onChange(z.v); zu(); btn.current?.focus(); }}
                          className={cx("h-9 rounded-lg [font-variant-numeric:tabular-nums] text-[13px] transition", z.v === value ? "bg-night font-semibold text-white" : "text-ink hover:bg-sky-soft hover:text-sky-ink")}
                        >
                          {z.label.slice(0, 5)}
                        </button>
                      ),
                    )}
                  </div>
                </div>
              );
            })}
            {!optionen.length && <p className="p-4 text-center text-sm text-mute">Keine freie Zeit</p>}
          </div>
        </Panel>
      )}
    </>
  );
}

/** Viertelstunden von `von` bis `bis` als Auswahl, Wert = "HH:MM". */
export function viertelstunden(von: number, bis: number): Zeit[] {
  const o: Zeit[] = [];
  for (let q = von * 4; q <= bis * 4; q++) {
    const s = `${String(Math.floor(q / 4)).padStart(2, "0")}:${String((q % 4) * 15).padStart(2, "0")}`;
    o.push({ v: s, label: s });
  }
  return o;
}

const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Datum wählen, Wert = "JJJJ-MM-TT". */
export function DatumFeld({ value, onChange, min, heute = iso(new Date()), className, label = "Datum wählen" }: { value: string; onChange: (v: string) => void; min?: string; heute?: string; className?: string; label?: string }) {
  const [offen, setOffen] = useState(false);
  const [monat, setMonat] = useState("");
  const btn = useRef<HTMLButtonElement>(null);
  const zu = useCallback(() => setOffen(false), []);
  const [j, m] = (monat || value || heute).split("-").map(Number);
  const start = new Date(j, m - 1, 1);
  const leer = (start.getDay() + 6) % 7;
  const anzahl = new Date(j, m, 0).getDate();
  const blaettern = (d: number) => setMonat(iso(new Date(j, m - 1 + d, 1)));
  const wahl = value ? new Date(`${value}T12:00`) : null;
  const pfeil = "grid h-8 w-8 place-items-center rounded-lg text-ink-2 transition hover:bg-well";

  return (
    <>
      <button ref={btn} type="button" aria-haspopup="dialog" aria-expanded={offen} aria-label={label} onClick={() => { setMonat(""); setOffen(!offen); }} className={feld(offen, className ?? "min-w-44")}>
        <CalendarDays size={15} className="shrink-0 text-sky-600" />
        <span className={cx("flex-1 whitespace-nowrap", !wahl && "text-mute")}>{wahl ? wahl.toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" }) : "Datum wählen"}</span>
        <ChevronDown size={15} className={cx("shrink-0 text-mute transition-transform", offen && "rotate-180")} />
      </button>
      {offen && (
        <Panel anker={btn} breite={304} hoehe={352} onClose={zu} label={label}>
          <div className="overflow-y-auto p-3">
            <div className="mb-2 flex items-center">
              <button type="button" className={pfeil} onClick={() => blaettern(-1)} aria-label="Voriger Monat"><ChevronLeft size={16} /></button>
              <span className="flex-1 text-center text-sm font-semibold">{MONATE[m - 1]} {j}</span>
              <button type="button" className={pfeil} onClick={() => blaettern(1)} aria-label="Nächster Monat"><ChevronRight size={16} /></button>
            </div>
            <div className="grid grid-cols-7 gap-0.5 text-center">
              {TAGE.map((t) => <span key={t} className="pb-1 text-[11px] text-mute">{t}</span>)}
              {Array.from({ length: leer }, (_, i) => <span key={`l${i}`} />)}
              {Array.from({ length: anzahl }, (_, i) => {
                const tag = iso(new Date(j, m - 1, i + 1));
                const an = tag === value;
                return (
                  <button
                    key={tag}
                    type="button"
                    disabled={!!min && tag < min}
                    aria-pressed={an}
                    onClick={() => { onChange(tag); zu(); btn.current?.focus(); }}
                    className={cx(
                      "h-9 rounded-lg text-[13px] transition disabled:cursor-not-allowed disabled:text-grey-2",
                      an ? "bg-night font-semibold text-white" : "enabled:hover:bg-sky-soft enabled:hover:text-sky-ink",
                      tag === heute && !an && "font-semibold text-sky-ink ring-1 ring-inset ring-sky-600",
                    )}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </Panel>
      )}
    </>
  );
}
