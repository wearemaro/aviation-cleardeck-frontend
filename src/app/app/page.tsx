"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Ban, CalendarCheck, Ticket, CalendarPlus, Check, FileClock, Inbox, PenLine, Plane, ShieldCheck, ShieldX } from "lucide-react";
import { useStore, usePerson } from "@/lib/store";
import { aircraftLight, bookability, can, daysUntil, fmtDateShort, fmtTime, fullName, isoNowDay, validRelease } from "@/lib/logic";
import { exercises, toLocalIso, type Reservation } from "@/lib/mock";
import { Avatar, Button, Card, IconButton, PageHeader, Stat, cx } from "@/components/ui";
import { ReservationList, isMine } from "@/components/Reservations";
import { DayTimeline } from "@/components/DayTimeline";
import { BookingModal } from "@/components/BookingModal";
import { FlightModal } from "@/components/FlightModal";

function CardLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1 text-xs font-medium text-mute transition hover:text-ink">
      {children} <ArrowRight size={13} />
    </Link>
  );
}

function EmptyState({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex h-full min-h-40 flex-col items-center justify-center gap-2 px-5 py-8 text-center">
      <span className="grid h-10 w-10 place-items-center rounded-full bg-paper text-mute">{icon}</span>
      <p className="text-sm text-mute">{text}</p>
    </div>
  );
}

function Count({ n }: { n: number }) {
  return <span className="rounded-full bg-paper px-2 py-0.5 font-data text-[11px] font-medium text-mute">{n}</span>;
}

/** Offene Anfragen: kompakte Zeilen mit Avatar und Bestätigen/Ablehnen. */
function RequestList({ items }: { items: Reservation[] }) {
  const { role, aircraft, confirmReservation } = useStore();
  const person = usePerson();
  if (!items.length) return <EmptyState icon={<Inbox size={18} />} text="Keine offenen Anfragen." />;
  return (
    <ul className="divide-y divide-line">
      {items.map((r) => (
        <li key={r.id} className="flex items-center gap-3 px-5 py-3">
          <Avatar size="sm" code={person(r.pilotId)?.code} />
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-medium">{fullName(person(r.pilotId))}</div>
            <div className="truncate text-xs text-mute">
              {`${r.start.slice(8, 10)}.${r.start.slice(5, 7)}.`} · {fmtTime(r.start)}–{fmtTime(r.end)} · <span className="font-data">{aircraft.find((a) => a.id === r.aircraftId)?.reg}</span>
            </div>
          </div>
          {can.confirmReservations(role!) && (
            <div className="flex shrink-0 gap-0.5">
              <IconButton label="Bestätigen" tone="green" onClick={() => confirmReservation(r.id, true)}><Check size={17} /></IconButton>
              <IconButton label="Ablehnen" tone="red" onClick={() => confirmReservation(r.id, false)}><Ban size={16} /></IconButton>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Flottenstatus als Kacheln: Kennzeichen, Typ, Ampel, buchbar/gesperrt. */
function FleetList({ showPrice, onlyReal }: { showPrice?: boolean; onlyReal?: boolean }) {
  const { aircraft, maintenance, defects } = useStore();
  return (
    <ul className="divide-y divide-line">
      {aircraft.filter((a) => !onlyReal || !a.simulator).map((a) => {
        const b = bookability(a, maintenance, defects);
        const light = aircraftLight(a, maintenance);
        return (
          <li key={a.id}>
            <Link href={`/app/flugzeuge/${a.id}`} title={b.reason} className="flex items-center gap-3 px-5 py-3 transition hover:bg-paper/60">
              <span className={cx("grid h-9 w-9 shrink-0 place-items-center rounded-xl", b.ok ? "bg-sky/10 text-sky-600" : "bg-red-50 text-red-500")}><Plane size={17} /></span>
              <div className="min-w-0 flex-1">
                <div className="font-data text-sm font-medium">{a.reg}</div>
                <div className="truncate text-xs text-mute">{b.ok ? (showPrice ? `${a.type} · ${a.pricePerHour} €/h` : a.type) : b.reason}</div>
              </div>
              <span className={cx("inline-flex w-[84px] shrink-0 items-center justify-end gap-1.5 text-xs font-medium", b.ok ? "text-emerald-700" : "text-red-600")}>
                <span className={cx("h-2 w-2 rounded-full", !b.ok ? "bg-red-500" : light === "gelb" ? "bg-amber-400" : "bg-emerald-500")} />
                {b.ok ? "buchbar" : "gesperrt"}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Dokumente mit Countdown-Balken über 30 Tage. */
function ExpiringDocs() {
  const { documents, aircraft } = useStore();
  const person = usePerson();
  const items = documents.filter((d) => d.validUntil && daysUntil(d.validUntil) <= 30).sort((a, b) => a.validUntil!.localeCompare(b.validUntil!));
  if (!items.length) return <EmptyState icon={<FileClock size={18} />} text="Keine Dokumente laufen bald ab." />;
  return (
    <ul className="divide-y divide-line">
      {items.map((d) => {
        const days = daysUntil(d.validUntil!);
        const owner = d.ownerType === "PERSON" ? fullName(person(d.ownerId)) : aircraft.find((a) => a.id === d.ownerId)?.reg;
        const pct = Math.max(0, Math.min(100, (days / 30) * 100));
        return (
          <li key={d.id} className="flex items-center gap-4 px-5 py-3">
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium">{d.name}</div>
              <div className="truncate text-xs text-mute">{owner}</div>
            </div>
            <div className="w-28 shrink-0">
              <div className={cx("text-right text-xs font-medium tabular-nums", days < 0 ? "text-red-600" : "text-amber-700")}>{days < 0 ? "abgelaufen" : `${days} Tage`}</div>
              <div className="mt-1 h-1.5 rounded-full bg-slate-100">
                <div className={cx("h-1.5 rounded-full", days < 0 ? "w-full bg-red-500" : "bg-amber-400")} style={days < 0 ? undefined : { width: `${Math.max(pct, 4)}%` }} />
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function ProgressRing({ pct }: { pct: number }) {
  const r = 42;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-28 w-28 shrink-0">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <defs>
          <linearGradient id="ring" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--color-sky)" />
            <stop offset="55%" stopColor="#8b7cf6" />
            <stop offset="100%" stopColor="var(--color-accent)" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r={r} fill="none" stroke="#eef2f7" strokeWidth="9" />
        <circle cx="50" cy="50" r={r} fill="none" stroke="url(#ring)" strokeWidth="9" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} />
      </svg>
      <div className="absolute inset-0 grid place-items-center font-display text-2xl font-medium text-ink">{pct}%</div>
    </div>
  );
}

export default function Home() {
  const st = useStore();
  const { role, me, reservations, aircraft, maintenance, defects, documents, soloReleases, lessons, persons, rundflugBookings, orgId } = st;
  const rfOpen = rundflugBookings.filter((b) => b.orgId === orgId && b.status === "ANGEFRAGT");
  const [book, setBook] = useState<{ aircraftId?: string; date?: string; hour?: number } | null>(null);
  const [fl, setFl] = useState(false);
  const today = new Date();
  const todayStr = isoNowDay();
  const day0 = new Date(today); day0.setHours(0, 0, 0, 0);

  const upcoming = reservations.filter((r) => r.status !== "STORNIERT" && r.status !== "DURCHGEFUEHRT" && new Date(r.end).getTime() > Date.now()).sort((a, b) => a.start.localeCompare(b.start));
  const todays = reservations.filter((r) => r.start.slice(0, 10) === todayStr && r.status !== "STORNIERT" && r.kind !== "SPERRE");
  const requests = reservations.filter((r) => r.status === "ANGEFRAGT").sort((a, b) => a.start.localeCompare(b.start));
  const notBookable = aircraft.filter((a) => !bookability(a, maintenance, defects).ok);
  const expiring = documents.filter((d) => d.validUntil && daysUntil(d.validUntil) <= 30);
  const mine = upcoming.filter((r) => isMine(r, me?.id));

  const greeting = today.getHours() < 11 ? "Guten Morgen" : today.getHours() < 18 ? "Hallo" : "Guten Abend";
  const actions = (
    <>
      <Button variant="ghost" onClick={() => setFl(true)}><PenLine size={16} /> Flug eintragen</Button>
      <Button variant="accent" onClick={() => setBook({})}><CalendarPlus size={16} /> Neue Buchung</Button>
    </>
  );

  const myBookings = (title: string) => (
    <Card title={<>{title} <Count n={mine.length} /></>} flush action={<CardLink href="/app/reservierungen">Alle</CardLink>}>
      {mine.length ? <ReservationList items={mine.slice(0, 8)} /> : <EmptyState icon={<CalendarCheck size={18} />} text="Keine anstehenden Buchungen." />}
    </Card>
  );

  return (
    <>
      <PageHeader title={`${greeting}${me ? `, ${me.firstName}` : ""}`} sub={today.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} actions={actions} />

      {role === "ADMIN" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
            <Stat href="/app/reservierungen" icon={<CalendarCheck size={16} />} label="Buchungen heute" value={todays.length} sub={`${todays.filter((r) => r.kind === "FLUGSTUNDE").length} Flugstunden`} />
            <Stat href="/app/reservierungen" icon={<Inbox size={16} />} label="Offene Anfragen" value={requests.length} tone={requests.length ? "amber" : undefined} sub="warten auf Bestätigung" />
            <Stat href="/app/rundfluege" icon={<Ticket size={16} />} label="Rundflug-Anfragen" value={rfOpen.length} tone={rfOpen.length ? "amber" : undefined} sub="aus dem Marktplatz" />
            <Stat href="/app/flugzeuge" icon={<Plane size={16} />} label="Nicht buchbar" value={`${notBookable.length}/${aircraft.length}`} tone={notBookable.length ? "red" : undefined} sub="Flugzeuge" />
            <Stat href="/app/dokumente" icon={<FileClock size={16} />} label="Dokumente" value={expiring.length} tone={expiring.length ? "amber" : undefined} sub="laufen in ≤ 30 Tagen ab" />
          </div>

          <Card title="Heute im Überblick" flush action={<CardLink href="/app/reservierungen">Tagesplan</CardLink>}>
            <DayTimeline day={day0} compact onSlot={(aircraftId, hour) => setBook({ aircraftId, date: toLocalIso(day0).slice(0, 10), hour })} />
          </Card>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card title={<>Anfragen <Count n={requests.length} /></>} flush><RequestList items={requests} /></Card>
            <Card title="Flotte" flush action={<CardLink href="/app/flugzeuge">Alle</CardLink>}><FleetList /></Card>
            <Card title={<>Ablaufende Dokumente <Count n={expiring.length} /></>} flush action={<CardLink href="/app/dokumente">Alle</CardLink>}><ExpiringDocs /></Card>
          </div>
        </div>
      )}

      {role === "INSTRUCTOR" && (
        <div className="grid items-start gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">{myBookings("Meine Termine")}</div>
          <div className="space-y-6">
            <Card title={<>Anfragen <Count n={requests.length} /></>} flush><RequestList items={requests} /></Card>
            <Card title="Alleinflugfreigaben" flush action={<CardLink href="/app/ausbildung">Verwalten</CardLink>}>
              <ul className="divide-y divide-line">
                {persons.filter((p) => p.member === "STUDENT").map((p) => {
                  const rel = validRelease(p.id, soloReleases, todayStr);
                  return (
                    <li key={p.id} className="flex items-center gap-3 px-5 py-3">
                      <Avatar size="sm" code={p.code} />
                      <span className="min-w-0 flex-1 truncate text-sm">{fullName(p)}</span>
                      {rel ? (
                        <span className="text-right text-xs leading-tight"><span className="block font-medium text-emerald-700">{rel.scope}</span><span className="text-mute">bis {fmtDateShort(rel.validUntil)}</span></span>
                      ) : (
                        <span className="text-xs text-mute">keine</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </Card>
          </div>
        </div>
      )}

      {role === "STUDENT" && me && (
        <div className="grid items-start gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">{myBookings("Meine nächsten Buchungen")}</div>
          <div className="space-y-6">
            <Card title="Ausbildungsstand" action={<CardLink href="/app/ausbildung">Details</CardLink>}>
              {(() => {
                const done = new Set(lessons.filter((l) => l.studentId === me.id).map((l) => l.exerciseId));
                const pct = Math.round((done.size / exercises.length) * 100);
                const next = exercises.find((e) => !done.has(e.id));
                return (
                  <div className="flex items-center gap-5">
                    <ProgressRing pct={pct} />
                    <div className="min-w-0">
                      <div className="text-sm text-mute">{done.size} von {exercises.length} Übungen</div>
                      {next && (
                        <>
                          <div className="mt-3 font-data text-[10px] uppercase tracking-[0.12em] text-mute">Nächste Übung</div>
                          <div className="mt-0.5 text-sm font-medium text-ink">{next.title}</div>
                        </>
                      )}
                    </div>
                  </div>
                );
              })()}
            </Card>
            {(() => {
              const rel = validRelease(me.id, soloReleases, todayStr);
              const last = soloReleases.filter((s) => s.studentId === me.id).at(-1);
              return (
                <div className={cx("flex items-start gap-4 rounded-2xl border p-5", rel ? "border-emerald-200 bg-emerald-50/60" : "border-line/80 bg-white")}>
                  <span className={cx("grid h-11 w-11 shrink-0 place-items-center rounded-xl", rel ? "bg-emerald-100 text-emerald-700" : "bg-red-50 text-red-500")}>{rel ? <ShieldCheck size={22} /> : <ShieldX size={22} />}</span>
                  <div>
                    <div className="text-[13px] font-semibold text-ink">Alleinflugfreigabe</div>
                    {rel ? (
                      <div className="mt-0.5 text-sm text-emerald-800">{rel.scope} · gültig bis {fmtDateShort(rel.validUntil)}</div>
                    ) : (
                      <div className="mt-0.5 text-sm text-mute">{last ? `${last.scope} lief am ${fmtDateShort(last.validUntil)} ab.` : "Noch keine Freigabe."} Nur Flüge mit Fluglehrer.</div>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {role === "CHARTER" && me && (
        <div className="space-y-6">
          {documents.filter((d) => d.ownerId === me.id && d.validUntil && daysUntil(d.validUntil) < 0).map((d) => (
            <div key={d.id} className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
              <FileClock size={18} className="shrink-0" />
              <span><span className="font-semibold">{d.name}</span> ist seit {-daysUntil(d.validUntil!)} Tagen abgelaufen. Bitte neuen Nachweis im Büro abgeben.</span>
            </div>
          ))}
          <div className="grid items-start gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">{myBookings("Meine nächsten Buchungen")}</div>
            <Card title="Flugzeuge" flush><FleetList showPrice onlyReal /></Card>
          </div>
        </div>
      )}

      <BookingModal open={!!book} onClose={() => setBook(null)} preset={book ?? undefined} />
      <FlightModal open={fl} onClose={() => setFl(false)} />
    </>
  );
}
