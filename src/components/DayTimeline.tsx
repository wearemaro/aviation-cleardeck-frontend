"use client";

import { useStore, usePerson } from "@/lib/store";
import { bookability, can, daylightWindow, fmtHour, fmtTime, hourFloat, sameDay } from "@/lib/logic";
import { cx } from "./ui";
import type { Reservation } from "@/lib/mock";

const kindLabel = { FLUGSTUNDE: "Flugstunde", ALLEINFLUG: "Alleinflug", CHARTER: "Charter", SPERRE: "Sperre", RUNDFLUG: "Rundflug" } as const;
const kindColor = {
  FLUGSTUNDE: "bg-sky/15 border-sky text-sky-900",
  ALLEINFLUG: "bg-indigo-100 border-indigo-400 text-indigo-900",
  CHARTER: "bg-teal-400/15 border-teal-500 text-teal-900",
  RUNDFLUG: "bg-accent/12 border-accent text-[#8a0f45]",
  SPERRE: "bg-slate-200 border-slate-500 text-slate-700",
} as const;
const isMine = (r: Reservation, meId?: string) => !!meId && (r.pilotId === meId || r.instructorId === meId);

const H0 = 6;
const H1 = 21;

export function DayTimeline({ day, compact, onSlot }: { day: Date; compact?: boolean; onSlot?: (aircraftId: string, hour: number) => void }) {
  const { role, me, reservations, aircraft, maintenance, defects } = useStore();
  const person = usePerson();
  const seeAll = can.seeAllReservations(role!);
  const dl = daylightWindow(day);
  const pct = (h: number) => `${((Math.max(H0, Math.min(H1, h)) - H0) / (H1 - H0)) * 100}%`;
  const nowH = new Date().getHours() + new Date().getMinutes() / 60;
  const isToday = new Date().toDateString() === day.toDateString();
  const hours = Array.from({ length: H1 - H0 }, (_, i) => H0 + i);

  return (
    <div className="overflow-x-auto">
      <div className={compact ? "min-w-[640px]" : "min-w-[860px]"}>
        <div className="flex border-b border-line">
          <div className={cx("shrink-0 px-4 py-2 text-xs font-medium text-mute", compact ? "w-36" : "w-44")}>Flugzeug</div>
          <div className="relative h-8 flex-1">
            {hours.map((h) => (
              (!compact || h % 2 === 0) && <div key={h} className="absolute top-2 -translate-x-1/2 text-[10.5px] tabular-nums text-mute" style={{ left: pct(h) }}>{String(h).padStart(2, "0")}</div>
            ))}
          </div>
        </div>
        {aircraft.map((a) => {
          const b = bookability(a, maintenance, defects);
          const rs = reservations.filter((r) => r.aircraftId === a.id && r.status !== "STORNIERT" && new Date(r.start) < new Date(day.getTime() + 86400000) && new Date(r.end) > day);
          return (
            <div key={a.id} className="flex border-b border-line last:border-0">
              <div className={cx("flex shrink-0 flex-col justify-center px-4", compact ? "w-36 py-2" : "w-44 py-3")}>
                <div className="flex items-center gap-2">
                  <span className={cx("h-2 w-2 shrink-0 rounded-full", b.ok ? "bg-emerald-500" : "bg-red-500")} title={b.ok ? "buchbar" : b.reason} />
                  <span className="font-data text-sm font-medium">{a.reg}</span>
                </div>
                <div className="truncate pl-4 text-xs text-mute">{a.type}</div>
                {!compact && !b.ok && <div className="mt-0.5 truncate pl-4 text-[11px] text-red-600" title={b.reason}>{b.reason}</div>}
              </div>
              <div
                className={cx("relative flex-1", compact ? "h-[52px]" : "h-[72px]", onSlot && "cursor-pointer", !b.ok && "bg-red-50/40")}
                title={!b.ok ? b.reason : undefined}
                onClick={(e) => {
                  if (!onSlot) return;
                  const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
                  onSlot(a.id, Math.floor(H0 + ((e.clientX - rect.left) / rect.width) * (H1 - H0)));
                }}
              >
                {!a.simulator && (
                  <>
                    <div className="absolute inset-y-0 left-0 bg-slate-100/80" style={{ width: pct(dl.start) }} />
                    <div className="absolute inset-y-0 right-0 bg-slate-100/80" style={{ left: pct(dl.end) }} />
                  </>
                )}
                {hours.map((h) => (
                  <div key={h} className="absolute inset-y-0 border-l border-line/70" style={{ left: pct(h) }} />
                ))}
                {isToday && nowH > H0 && nowH < H1 && <div className="absolute inset-y-0 z-10 w-[2px] bg-accent" style={{ left: pct(nowH) }}><span className="absolute -left-[3px] -top-[3px] h-2 w-2 rounded-full bg-accent" /></div>}
                {rs.map((r) => {
                  const s = sameDay(r.start, day) ? hourFloat(r.start) : H0;
                  const e = sameDay(r.end, day) ? hourFloat(r.end) : H1;
                  const visible = seeAll || isMine(r, me?.id) || r.kind === "SPERRE" || r.kind === "RUNDFLUG";
                  return (
                    <div
                      key={r.id}
                      onClick={(ev) => ev.stopPropagation()}
                      className={cx("absolute overflow-hidden rounded-lg border-l-[3px] px-2 leading-tight transition hover:shadow-md", compact ? "top-1.5 bottom-1.5 py-0.5 text-[10.5px]" : "top-2 bottom-2 py-1 text-[11px]", visible ? kindColor[r.kind] : "border-slate-400 bg-slate-200 text-slate-600", r.status === "ANGEFRAGT" && "border-dashed opacity-80")}
                      style={{ left: pct(s), width: `calc(${pct(e)} - ${pct(s)})` }}
                      title={`${fmtTime(r.start)}–${fmtTime(r.end)}${r.kind === "RUNDFLUG" && r.purpose ? ` · ${r.purpose}` : ""}`}
                    >
                      {visible ? (
                        <>
                          <div className="truncate font-semibold">{r.kind === "SPERRE" ? r.purpose : `${person(r.pilotId)?.code}${r.instructorId ? ` + ${person(r.instructorId)?.code}` : ""}`}</div>
                          <div className="truncate opacity-75">{r.kind === "RUNDFLUG" ? `Rundflug · ${r.purpose?.split("·").pop()?.trim() ?? ""}` : kindLabel[r.kind]}{r.status === "ANGEFRAGT" ? " · angefragt" : ""}</div>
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
  );
}

export function TimelineLegend({ day, hint }: { day: Date; hint?: string }) {
  const dl = daylightWindow(day);
  return (
    <div className="flex flex-wrap items-center gap-4 border-t border-line px-4 py-3 text-xs text-mute">
      {(["FLUGSTUNDE", "ALLEINFLUG", "CHARTER", "RUNDFLUG", "SPERRE"] as const).map((k) => (
        <span key={k} className="inline-flex items-center gap-1.5"><span className={cx("h-3 w-5 rounded-sm border-l-4", kindColor[k])} />{kindLabel[k]}</span>
      ))}
      <span className="inline-flex items-center gap-1.5"><span className="h-3 w-5 rounded-sm bg-slate-100" />außerhalb Tageslicht ({fmtHour(dl.start)}–{fmtHour(dl.end)})</span>
      {hint && <span className="ml-auto">{hint}</span>}
    </div>
  );
}
