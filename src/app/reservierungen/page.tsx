"use client";

import { useState } from "react";
import { CalendarPlus, ChevronLeft, ChevronRight } from "lucide-react";
import { useStore, usePerson } from "@/lib/store";
import { bookability, can, daylightWindow, fmtHour, fmtTime, hourFloat, sameDay } from "@/lib/logic";
import { toLocalIso } from "@/lib/mock";
import { Button, Card, PageHeader, cx } from "@/components/ui";
import { ReservationList, isMine, kindColor, kindLabel } from "@/components/Reservations";
import { BookingModal } from "@/components/BookingModal";

const H0 = 6;
const H1 = 21;

export default function ReservationsPage() {
  const { role, me, reservations, aircraft, maintenance, defects } = useStore();
  const person = usePerson();
  const [day, setDay] = useState(() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; });
  const [tab, setTab] = useState<"plan" | "liste">("plan");
  const [book, setBook] = useState<{ aircraftId?: string; date?: string; hour?: number } | null>(null);
  const seeAll = can.seeAllReservations(role!);

  const shift = (n: number) => { const d = new Date(day); d.setDate(d.getDate() + n); setDay(d); };
  const dayStr = toLocalIso(day).slice(0, 10);
  const dl = daylightWindow(day);
  const pct = (h: number) => `${((Math.max(H0, Math.min(H1, h)) - H0) / (H1 - H0)) * 100}%`;
  const nowH = new Date().getHours() + new Date().getMinutes() / 60;
  const isToday = sameDay(toLocalIso(new Date()), day);

  const listItems = reservations
    .filter((r) => seeAll || isMine(r, me?.id))
    .filter((r) => new Date(r.end).getTime() > Date.now() - 7 * 86400000)
    .sort((a, b) => a.start.localeCompare(b.start));

  return (
    <>
      <PageHeader
        title="Reservierungen"
        sub={seeAll ? "Alle Buchungen der Flugschule" : "Deine Buchungen. Fremde Buchungen siehst du nur als „belegt“."}
        actions={<Button variant="accent" onClick={() => setBook({ date: dayStr })}><CalendarPlus size={16} /> Neue Buchung</Button>}
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-line bg-white p-0.5 text-sm">
          {(["plan", "liste"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={cx("rounded-md px-3 py-1.5", tab === t ? "bg-night text-white shadow-sm" : "text-mute")}>{t === "plan" ? "Tagesplan" : "Liste"}</button>
          ))}
        </div>
        {tab === "plan" && (
          <div className="flex items-center gap-2">
            <Button variant="ghost" className="!px-2" onClick={() => shift(-1)}><ChevronLeft size={16} /></Button>
            <div className="min-w-48 text-center text-sm font-medium">{day.toLocaleDateString("de-DE", { weekday: "long", day: "2-digit", month: "long" })}</div>
            <Button variant="ghost" className="!px-2" onClick={() => shift(1)}><ChevronRight size={16} /></Button>
            <Button variant="ghost" onClick={() => { const d = new Date(); d.setHours(0, 0, 0, 0); setDay(d); }}>Heute</Button>
          </div>
        )}
      </div>

      {tab === "plan" ? (
        <Card>
          <div className="overflow-x-auto">
            <div className="min-w-[860px]">
              <div className="flex border-b border-line">
                <div className="w-44 shrink-0 px-4 py-2 text-xs font-medium text-mute">Flugzeug</div>
                <div className="relative h-8 flex-1">
                  {Array.from({ length: H1 - H0 }, (_, i) => (
                    <div key={i} className="absolute top-2 -translate-x-1/2 text-[10.5px] tabular-nums text-mute" style={{ left: pct(H0 + i) }}>{String(H0 + i).padStart(2, "0")}</div>
                  ))}
                </div>
              </div>
              {aircraft.map((a) => {
                const b = bookability(a, maintenance, defects);
                const rs = reservations.filter((r) => r.aircraftId === a.id && r.status !== "STORNIERT" && new Date(r.start) < new Date(day.getTime() + 86400000) && new Date(r.end) > day);
                return (
                  <div key={a.id} className="flex border-b border-line last:border-0">
                    <div className="w-44 shrink-0 px-4 py-3">
                      <div className="font-data text-sm font-medium">{a.reg}</div>
                      <div className="truncate text-xs text-mute">{a.type}</div>
                      {!b.ok && <div className="mt-0.5 truncate text-[11px] text-red-600" title={b.reason}>{b.reason}</div>}
                    </div>
                    <div
                      className={cx("relative h-[72px] flex-1 cursor-pointer", !b.ok && "bg-red-50/40")}
                      onClick={(e) => {
                        const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
                        const h = Math.floor(H0 + ((e.clientX - rect.left) / rect.width) * (H1 - H0));
                        setBook({ aircraftId: a.id, date: dayStr, hour: h });
                      }}
                    >
                      {!a.simulator && (
                        <>
                          <div className="absolute inset-y-0 left-0 bg-slate-100/80" style={{ width: pct(dl.start) }} />
                          <div className="absolute inset-y-0 right-0 bg-slate-100/80" style={{ left: pct(dl.end) }} />
                        </>
                      )}
                      {Array.from({ length: H1 - H0 }, (_, i) => (
                        <div key={i} className="absolute inset-y-0 border-l border-line/70" style={{ left: pct(H0 + i) }} />
                      ))}
                      {isToday && nowH > H0 && nowH < H1 && <div className="absolute inset-y-0 z-10 w-[2px] bg-gradient-to-b from-sky to-accent shadow-[0_0_12px_2px_rgba(240,36,122,0.45)]" style={{ left: pct(nowH) }}><span className="absolute -left-[3px] -top-[3px] h-2 w-2 rounded-full bg-accent" /></div>}
                      {rs.map((r) => {
                        const s = sameDay(r.start, day) ? hourFloat(r.start) : H0;
                        const e = sameDay(r.end, day) ? hourFloat(r.end) : H1;
                        const visible = seeAll || isMine(r, me?.id) || r.kind === "SPERRE";
                        return (
                          <div
                            key={r.id}
                            onClick={(ev) => ev.stopPropagation()}
                            className={cx("absolute top-2 bottom-2 overflow-hidden rounded-lg border-l-[3px] px-2 py-1 text-[11px] leading-tight backdrop-blur-sm transition hover:-translate-y-px hover:shadow-md", visible ? kindColor[r.kind] : "border-slate-400 bg-slate-200 text-slate-600", r.status === "ANGEFRAGT" && "border-dashed opacity-80")}
                            style={{ left: pct(s), width: `calc(${pct(e)} - ${pct(s)})` }}
                            title={`${fmtTime(r.start)}–${fmtTime(r.end)}`}
                          >
                            {visible ? (
                              <>
                                <div className="truncate font-semibold">{r.kind === "SPERRE" ? r.purpose : `${person(r.pilotId)?.code}${r.instructorId ? ` + ${person(r.instructorId)?.code}` : ""}`}</div>
                                <div className="truncate opacity-75">{kindLabel[r.kind]}{r.status === "ANGEFRAGT" ? " · angefragt" : ""}</div>
                              </>
                            ) : (
                              <div className="truncate font-medium">belegt</div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4 border-t border-line px-4 py-3 text-xs text-mute">
            {(["FLUGSTUNDE", "ALLEINFLUG", "CHARTER", "SPERRE"] as const).map((k) => (
              <span key={k} className="inline-flex items-center gap-1.5"><span className={cx("h-3 w-5 rounded-sm border-l-4", kindColor[k])} />{kindLabel[k]}</span>
            ))}
            <span className="inline-flex items-center gap-1.5"><span className="h-3 w-5 rounded-sm bg-slate-100" />außerhalb Tageslicht ({fmtHour(dl.start)}–{fmtHour(dl.end)})</span>
            <span className="ml-auto">Klick auf eine freie Stelle = neue Buchung</span>
          </div>
        </Card>
      ) : (
        <Card><ReservationList items={listItems} /></Card>
      )}

      <BookingModal open={!!book} onClose={() => setBook(null)} preset={book ?? undefined} />
    </>
  );
}
