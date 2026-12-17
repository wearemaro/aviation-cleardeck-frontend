"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarPlus, PenLine } from "lucide-react";
import { useStore, usePerson } from "@/lib/store";
import { aircraftLight, bookability, daysUntil, fmtDateShort, fullName, isoNowDay, validRelease } from "@/lib/logic";
import { exercises } from "@/lib/mock";
import { Badge, Button, Card, Dot, PageHeader, Stat } from "@/components/ui";
import { ReservationList, isMine } from "@/components/Reservations";
import { BookingModal } from "@/components/BookingModal";
import { FlightModal } from "@/components/FlightModal";

export default function Home() {
  const st = useStore();
  const { role, me, reservations, aircraft, maintenance, defects, documents, soloReleases, lessons, persons } = st;
  const person = usePerson();
  const [book, setBook] = useState(false);
  const [fl, setFl] = useState(false);
  const today = new Date();
  const todayStr = isoNowDay();

  const upcoming = reservations.filter((r) => r.status !== "STORNIERT" && r.status !== "DURCHGEFUEHRT" && new Date(r.end).getTime() > Date.now()).sort((a, b) => a.start.localeCompare(b.start));
  const todays = reservations.filter((r) => r.start.slice(0, 10) === todayStr && r.status !== "STORNIERT" && r.kind !== "SPERRE").sort((a, b) => a.start.localeCompare(b.start));
  const requests = reservations.filter((r) => r.status === "ANGEFRAGT");
  const notBookable = aircraft.filter((a) => !bookability(a, maintenance, defects).ok);
  const expiring = documents.filter((d) => d.validUntil && daysUntil(d.validUntil) <= 30);

  const greeting = today.getHours() < 11 ? "Guten Morgen" : today.getHours() < 18 ? "Hallo" : "Guten Abend";
  const actions = (
    <>
      <Button variant="ghost" onClick={() => setFl(true)}><PenLine size={16} /> Flug eintragen</Button>
      <Button variant="accent" onClick={() => setBook(true)}><CalendarPlus size={16} /> Neue Buchung</Button>
    </>
  );

  return (
    <>
      <PageHeader title={`${greeting}${me ? `, ${me.firstName}` : ""}`} sub={today.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} actions={actions} />

      {role === "ADMIN" && (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Stat label="Buchungen heute" value={todays.length} sub={`${todays.filter((r) => r.kind === "FLUGSTUNDE").length} Flugstunden`} />
            <Stat label="Offene Anfragen" value={requests.length} tone={requests.length ? "amber" : undefined} sub="warten auf Bestätigung" />
            <Stat label="Nicht buchbar" value={`${notBookable.length} / ${aircraft.length}`} tone={notBookable.length ? "red" : undefined} sub="Flugzeuge" />
            <Stat label="Dokumente ≤ 30 Tage" value={expiring.length} tone={expiring.length ? "amber" : undefined} sub="laufen ab oder abgelaufen" />
          </div>
          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <Card title="Heute" className="lg:col-span-2" action={<Link href="/reservierungen" className="text-sm text-sky-700 hover:underline">Tagesplan →</Link>}>
              <div className="-m-5"><ReservationList items={todays} compact /></div>
            </Card>
            <Card title="Flotte">
              <ul className="space-y-3">
                {aircraft.map((a) => {
                  const b = bookability(a, maintenance, defects);
                  return (
                    <li key={a.id}>
                      <Link href={`/flugzeuge/${a.id}`} className="flex items-center justify-between gap-2 rounded-lg p-1 hover:bg-slate-50">
                        <div className="flex items-center gap-3">
                          <Dot light={aircraftLight(a, maintenance)} />
                          <div>
                            <div className="font-data text-sm font-medium">{a.reg}</div>
                            <div className="text-xs text-mute">{a.type}</div>
                          </div>
                        </div>
                        {b.ok ? <Badge tone="green">buchbar</Badge> : <Badge tone="red">gesperrt</Badge>}
                      </Link>
                      {!b.ok && <div className="ml-8 mt-0.5 text-xs text-red-700">{b.reason}</div>}
                    </li>
                  );
                })}
              </ul>
            </Card>
          </div>
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Card title={`Anfragen (${requests.length})`}><div className="-m-5"><ReservationList items={requests} /></div></Card>
            <Card title="Ablaufende Dokumente" action={<Link href="/dokumente" className="text-sm text-sky-700 hover:underline">Alle →</Link>}>
              <ul className="divide-y divide-line">
                {expiring.map((d) => {
                  const days = daysUntil(d.validUntil!);
                  const owner = d.ownerType === "PERSON" ? fullName(person(d.ownerId)) : aircraft.find((a) => a.id === d.ownerId)?.reg;
                  return (
                    <li key={d.id} className="flex items-center justify-between py-2.5 text-sm">
                      <div><div className="font-medium">{d.name}</div><div className="text-xs text-mute">{owner}</div></div>
                      <Badge tone={days < 0 ? "red" : "amber"}>{days < 0 ? `seit ${-days} T. abgelaufen` : `noch ${days} Tage`}</Badge>
                    </li>
                  );
                })}
              </ul>
            </Card>
          </div>
        </>
      )}

      {role === "INSTRUCTOR" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card title="Meine Termine" className="lg:col-span-2">
            <div className="-m-5"><ReservationList items={upcoming.filter((r) => isMine(r, me?.id)).slice(0, 8)} /></div>
          </Card>
          <div className="space-y-6">
            <Card title={`Anfragen (${requests.length})`}><div className="-m-5"><ReservationList items={requests} /></div></Card>
            <Card title="Alleinflugfreigaben" action={<Link href="/ausbildung" className="text-sm text-sky-700 hover:underline">Verwalten →</Link>}>
              <ul className="space-y-2 text-sm">
                {persons.filter((p) => p.member === "STUDENT").map((p) => {
                  const rel = validRelease(p.id, soloReleases, todayStr);
                  return (
                    <li key={p.id} className="flex items-center justify-between">
                      <span>{p.code} · {fullName(p)}</span>
                      {rel ? <Badge tone="green">{rel.scope} bis {fmtDateShort(rel.validUntil)}</Badge> : <Badge>keine</Badge>}
                    </li>
                  );
                })}
              </ul>
            </Card>
          </div>
        </div>
      )}

      {role === "STUDENT" && me && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card title="Meine nächsten Buchungen" className="lg:col-span-2">
            <div className="-m-5"><ReservationList items={upcoming.filter((r) => isMine(r, me.id))} /></div>
          </Card>
          <div className="space-y-6">
            <Card title="Ausbildungsstand" action={<Link href="/ausbildung" className="text-sm text-sky-700 hover:underline">Details →</Link>}>
              {(() => {
                const done = new Set(lessons.filter((l) => l.studentId === me.id).map((l) => l.exerciseId));
                const pct = Math.round((done.size / exercises.length) * 100);
                return (
                  <>
                    <div className="flex items-end justify-between"><span className="font-display text-4xl font-medium text-horizon">{pct}%</span><span className="text-sm text-mute">{done.size} von {exercises.length} Übungen</span></div>
                    <div className="mt-3 h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-horizon" style={{ width: `${pct}%` }} /></div>
                    <div className="mt-3 text-sm text-mute">Nächste Übung: <span className="text-ink">{exercises.find((e) => !done.has(e.id))?.title}</span></div>
                  </>
                );
              })()}
            </Card>
            <Card title="Alleinflugfreigabe">
              {(() => {
                const rel = validRelease(me.id, soloReleases, todayStr);
                const last = soloReleases.filter((s) => s.studentId === me.id).at(-1);
                return rel ? (
                  <p className="text-sm"><Badge tone="green">gültig</Badge> {rel.scope}, bis {fmtDateShort(rel.validUntil)}</p>
                ) : (
                  <p className="text-sm text-mute"><Badge tone="red">nicht gültig</Badge> {last ? `Letzte Freigabe (${last.scope}) lief am ${fmtDateShort(last.validUntil)} ab.` : "Noch keine Freigabe."} Ohne Freigabe nur Flüge mit Fluglehrer.</p>
                );
              })()}
            </Card>
          </div>
        </div>
      )}

      {role === "CHARTER" && me && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {documents.filter((d) => d.ownerId === me.id && d.validUntil && daysUntil(d.validUntil) < 0).map((d) => (
              <div key={d.id} className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800"><span className="font-semibold">{d.name}</span> ist seit {-daysUntil(d.validUntil!)} Tagen abgelaufen. Bitte neuen Nachweis im Büro abgeben.</div>
            ))}
            <Card title="Meine nächsten Buchungen"><div className="-m-5"><ReservationList items={upcoming.filter((r) => isMine(r, me.id))} /></div></Card>
          </div>
          <Card title="Flugzeuge">
            <ul className="space-y-3">
              {aircraft.filter((a) => !a.simulator).map((a) => (
                <li key={a.id} className="flex items-center justify-between text-sm">
                  <div><div className="font-medium">{a.reg}</div><div className="text-xs text-mute">{a.type} · {a.pricePerHour} €/h</div></div>
                  {bookability(a, maintenance, defects).ok ? <Badge tone="green">buchbar</Badge> : <Badge tone="red">nicht buchbar</Badge>}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}

      <BookingModal open={book} onClose={() => setBook(false)} />
      <FlightModal open={fl} onClose={() => setFl(false)} />
    </>
  );
}
