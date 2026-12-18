"use client";

import { useState } from "react";
import { CalendarPlus, ChevronLeft, ChevronRight } from "lucide-react";
import { useStore } from "@/lib/store";
import { can } from "@/lib/logic";
import { toLocalIso } from "@/lib/mock";
import { Button, Card, PageHeader, Segmented } from "@/components/ui";
import { ReservationList, isMine } from "@/components/Reservations";
import { DayTimeline, TimelineLegend } from "@/components/DayTimeline";
import { BookingModal } from "@/components/BookingModal";


export default function ReservationsPage() {
  const { role, me, reservations } = useStore();
  const [day, setDay] = useState(() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; });
  const [tab, setTab] = useState<"plan" | "liste">("plan");
  const [book, setBook] = useState<{ aircraftId?: string; date?: string; hour?: number } | null>(null);
  const seeAll = can.seeAllReservations(role!);

  const shift = (n: number) => { const d = new Date(day); d.setDate(d.getDate() + n); setDay(d); };
  const dayStr = toLocalIso(day).slice(0, 10);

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
        <Segmented value={tab} onChange={setTab} options={[{ value: "plan", label: "Tagesplan" }, { value: "liste", label: "Liste" }]} />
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
          <DayTimeline day={day} onSlot={(aircraftId, hour) => setBook({ aircraftId, date: dayStr, hour })} />
          <TimelineLegend day={day} hint="Klick auf eine freie Stelle = neue Buchung" />
        </Card>
      ) : (
        <Card><ReservationList items={listItems} /></Card>
      )}

      <BookingModal open={!!book} onClose={() => setBook(null)} preset={book ?? undefined} />
    </>
  );
}
