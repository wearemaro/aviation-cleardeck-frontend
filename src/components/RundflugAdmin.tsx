"use client";

import { DatumFeld, UhrzeitFeld, viertelstunden } from "./DatumZeit";
import { useEffect, useMemo, useState } from "react";
import { CalendarCheck, CalendarClock, ChevronLeft, ChevronRight, CloudRain, ExternalLink, Gift, Mail, Phone, XCircle } from "lucide-react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { checkBooking, fmtTime, fullName, type Check } from "@/lib/logic";
import { organizations, toLocalIso, type Proposal, type RundflugBooking, type RundflugCategory, type RundflugOffer } from "@/lib/mock";
import { authDaysLeft, authLeftText, blockMinutes, eur, paymentLabel, statusLabel, wishText } from "@/lib/rundflug";
import { Avatar, Badge, Button, Checks, Field, Modal, Segmented, Select, cx, inputCls } from "./ui";
import { DayTimeline } from "./DayTimeline";

export function RfStatusBadge({ b }: { b: RundflugBooking }) {
  const t: Record<RundflugBooking["status"], "amber" | "violet" | "green" | "slate" | "red"> = {
    ANGEFRAGT: "amber", ALTERNATIVE: "violet", VERSCHOBEN: "violet", BESTAETIGT: "green", DURCHGEFUEHRT: "slate", ABGELEHNT: "red", STORNIERT: "red",
  };
  const short: Record<RundflugBooking["status"], string> = { ...statusLabel, ALTERNATIVE: "Alternative offen", VERSCHOBEN: "verschoben" };
  return <Badge tone={t[b.status]}>{short[b.status]}</Badge>;
}

/** Ampel für die Kartenreservierung: wie lange hält sie noch? */
export function AuthDeadline({ b }: { b: RundflugBooking }) {
  if (b.payment.viaVoucher) return <span className="inline-flex items-center gap-1 text-xs text-mute"><Gift size={12} /> Gutschein</span>;
  if (b.payment.state !== "RESERVIERT") return <span className="text-xs text-mute">{paymentLabel[b.payment.state]}</span>;
  const d = authDaysLeft(b);
  const c = d < 2 ? "text-red-600" : d < 4 ? "text-amber-700" : "text-emerald-700";
  return (
    <span className={cx("inline-flex items-center gap-1.5 text-xs font-medium", c)} title="So lange hält die Reservierung auf der Karte des Kunden">
      <span className={cx("h-2 w-2 rounded-full", d < 2 ? "bg-red-500" : d < 4 ? "bg-amber-400" : "bg-emerald-500")} />
      {authLeftText(b)}
    </span>
  );
}

type Mode = "confirm" | "alternative" | "reject" | "weather";
const rejectReasons = ["Ausgebucht", "Flugzeug in Wartung", "Kein Pilot verfügbar", "Gewicht zu hoch", "Sonstiges"];

function initialStart(b: RundflugBooking) {
  if (b.proposal) return b.proposal.start;
  if (b.confirmed) return b.confirmed.start;
  if (b.wish.type === "SLOT") return b.wish.start;
  const o = b.wish.options[0];
  return `${o.date}T${o.part === "vormittags" ? "10" : o.part === "nachmittags" ? "14" : "17"}:00`;
}

export function RequestModal({ booking, onClose }: { booking: RundflugBooking | null; onClose: () => void }) {
  const st = useStore();
  const { offers, aircraft, persons, reservations, rules, maintenance, defects, soloReleases } = st;
  const b = booking ? st.rundflugBookings.find((x) => x.id === booking.id) ?? booking : null;
  const offer = b ? offers.find((o) => o.id === b.offerId) : undefined;

  const [mode, setMode] = useState<Mode>("confirm");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("10:00");
  const [aircraftId, setAircraftId] = useState("");
  const [pilotId, setPilotId] = useState("");
  const [reason, setReason] = useState(rejectReasons[0]);

  useEffect(() => {
    if (!b || !offer) return;
    const s = initialStart(b);
    setMode(b.status === "BESTAETIGT" ? "weather" : "confirm");
    setDate(s.slice(0, 10));
    setTime(s.slice(11, 16));
    setAircraftId((b.wish.type === "SLOT" && b.wish.aircraftId) || b.confirmed?.aircraftId || offer.aircraftIds[0] || aircraft.find((a) => !a.simulator)?.id || "");
    setPilotId(b.confirmed?.pilotId ?? "");
    if (b.status === "BESTAETIGT") {
      // Vorschlag nach Wetterabsage: gleiche Uhrzeit, eine Woche später
      const d = new Date(s);
      d.setDate(d.getDate() + 7);
      setDate(toLocalIso(d).slice(0, 10));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booking?.id]);

  const day = useMemo(() => {
    const d = new Date((date || toLocalIso(new Date()).slice(0, 10)) + "T00:00");
    return d;
  }, [date]);

  if (!b || !offer) return null;
  const org = organizations.find((o) => o.id === b.orgId)!;
  const start = `${date}T${time}`;
  const end = toLocalIso(new Date(new Date(start).getTime() + blockMinutes(offer) * 60000));
  const pilots = persons.filter((p) => p.paxRating);
  const planes = aircraft.filter((a) => !a.simulator);
  const pax = b.passengers.reduce((a, p) => a + p.weightKg, 0);
  const editable = ["ANGEFRAGT", "BESTAETIGT"].includes(b.status);
  const needsSlot = mode !== "reject";

  const checks: Check[] = [];
  if (editable && needsSlot && date) {
    const others = reservations.filter((r) => r.id !== b.confirmed?.reservationId);
    checks.push(...checkBooking({ role: "ADMIN", res: { aircraftId, pilotId, start, end, kind: "RUNDFLUG" }, pilot: persons.find((p) => p.id === pilotId), aircraft: aircraft.find((a) => a.id === aircraftId), all: others, rules, maintenance, defects, releases: soloReleases }));
    const clash = others.find((r) => r.status !== "STORNIERT" && (r.pilotId === pilotId || r.instructorId === pilotId) && new Date(start) < new Date(r.end) && new Date(end) > new Date(r.start));
    if (pilotId && clash) checks.push({ level: "fehler", text: `${fullName(persons.find((p) => p.id === pilotId))} ist ${fmtTime(clash.start)}–${fmtTime(clash.end)} schon eingeplant.` });
    if (new Date(start).getTime() < Date.now()) checks.push({ level: "fehler", text: "Der Termin liegt in der Vergangenheit." });
    if (offer.aircraftIds.length && !offer.aircraftIds.includes(aircraftId)) checks.push({ level: "warnung", text: `Das Angebot ist für ${offer.aircraftType} ausgeschrieben.` });
    if (mode === "weather" && b.confirmed && start === b.confirmed.start) checks.push({ level: "fehler", text: "Bitte einen neuen Termin wählen." });
  }
  const blocked = needsSlot && (!pilotId || !aircraftId || checks.some((c) => c.level === "fehler"));
  const prop: Proposal = { start, aircraftId, pilotId };

  const act = () => {
    if (mode === "confirm") st.confirmRundflug(b.id, prop);
    if (mode === "alternative") st.proposeAlternative(b.id, prop);
    if (mode === "reject") st.rejectRundflug(b.id, reason);
    if (mode === "weather") st.postponeWeather(b.id, prop);
    onClose();
  };

  const shiftDay = (n: number) => { const d = new Date(day); d.setDate(d.getDate() + n); setDate(toLocalIso(d).slice(0, 10)); };
  const actionLabel = {
    confirm: b.payment.state === "RESERVIERT" ? `Bestätigen · ${eur(b.payment.amount)} abbuchen` : "Bestätigen",
    alternative: "Vorschlag an Kunden senden",
    reject: b.payment.viaVoucher ? "Ablehnen · Gutschein bleibt gültig" : "Ablehnen · Reservierung freigeben",
    weather: "Absagen & neuen Termin vorschlagen",
  }[mode];

  return (
    <Modal
      open
      wide
      onClose={onClose}
      title={`Rundflug ${b.code}`}
      footer={editable ? (
        <>
          <Button variant="ghost" onClick={onClose}>Schließen</Button>
          <Button variant={mode === "reject" ? "danger" : "accent"} disabled={blocked} onClick={act}>{actionLabel}</Button>
        </>
      ) : <Button variant="ghost" onClick={onClose}>Schließen</Button>}
    >
      <div className="space-y-5">
        {/* Kopf: Angebot, Kunde, Wunsch */}
        <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2"><span className="text-[15px] font-semibold text-ink">{offer.title}</span><RfStatusBadge b={b} /></div>
            <div className="mt-1 text-sm text-mute">{offer.durationMin} Min. Flug + Bodenzeit = {blockMinutes(offer)} Min. Block · {eur(b.payment.amount)} · Provision {eur(b.payment.platformFee)}</div>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
              <span className="font-medium text-ink">{b.customer.name}</span>
              <span className="inline-flex items-center gap-1 text-mute"><Mail size={13} /> {b.customer.email}</span>
              <span className="inline-flex items-center gap-1 text-mute"><Phone size={13} /> {b.customer.phone}</span>
            </div>
          </div>
          <div className="rounded-xl bg-paper px-4 py-3 text-sm sm:w-56">
            <div className="text-xs text-mute">{b.wish.type === "SLOT" ? "Gewählter Slot" : "Wunschzeitfenster"}</div>
            <div className="mt-0.5 font-medium text-ink">{wishText(b)}</div>
            <div className="mt-2"><AuthDeadline b={b} /></div>
          </div>
        </div>

        <div className="rounded-xl border border-line">
          <div className="flex items-center justify-between border-b border-line px-4 py-2 text-xs text-mute">
            <span>{b.passengers.length} Passagier{b.passengers.length > 1 ? "e" : ""}</span>
            <span className={cx("font-medium", pax > offer.maxPayloadKg ? "text-red-600" : "text-ink")}>{pax} kg / max. {offer.maxPayloadKg} kg</span>
          </div>
          <ul className="divide-y divide-line text-sm">
            {b.passengers.map((p, i) => <li key={i} className="flex justify-between px-4 py-2"><span>{p.name}</span><span className="font-data text-mute">{p.weightKg} kg</span></li>)}
          </ul>
          {b.note && <p className="border-t border-line px-4 py-2 text-sm italic text-mute">„{b.note}“</p>}
        </div>

        {!editable && (
          <p className="rounded-xl bg-paper px-4 py-3 text-sm text-mute">
            {b.status === "ALTERNATIVE" || b.status === "VERSCHOBEN" ? <>Vorschlag {b.proposal && <strong className="text-ink">{new Date(b.proposal.start).toLocaleString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</strong>} ist beim Kunden – wartet auf Antwort.</> : b.history.at(-1)?.text}
          </p>
        )}

        {editable && (
          <>
            <Segmented
              full
              value={mode}
              onChange={setMode}
              options={b.status === "BESTAETIGT"
                ? [{ value: "weather", label: "Wetterbedingt verschieben", icon: <CloudRain size={14} /> }]
                : [
                  { value: "confirm", label: "Bestätigen", icon: <CalendarCheck size={14} /> },
                  { value: "alternative", label: "Alternativtermin", icon: <CalendarClock size={14} /> },
                  { value: "reject", label: "Ablehnen", icon: <XCircle size={14} /> },
                ]}
            />

            {mode === "reject" ? (
              <Field label="Grund (sieht der Kunde)" as="div">
                <div className="flex flex-wrap gap-2">
                  {rejectReasons.map((r) => (
                    <button key={r} type="button" onClick={() => setReason(r)} className={cx("rounded-full border px-3.5 py-1.5 text-sm transition", r === reason ? "border-night bg-night text-white" : "border-line bg-white hover:border-sky/60")}>{r}</button>
                  ))}
                </div>
              </Field>
            ) : (
              <>
                <div className="grid gap-3 sm:grid-cols-4">
                  <Field label="Datum" as="div"><DatumFeld className="w-full" value={date} onChange={setDate} /></Field>
                  <Field label="Start" as="div"><UhrzeitFeld className="w-full" value={time} onChange={setTime} optionen={viertelstunden(6, 22)} /></Field>
                  <Field label="Flugzeug" as="div">
                    <Select value={aircraftId} onChange={setAircraftId} options={planes.map((a) => ({ value: a.id, label: a.reg, hint: a.type }))} />
                  </Field>
                  <Field label="Pilot (Passagierberechtigung)" as="div">
                    <Select value={pilotId} placeholder="Pilot wählen" onChange={setPilotId} options={pilots.map((p) => ({ value: p.id, label: fullName(p), icon: <Avatar size="sm" code={p.code} />, hint: p.instructor ? "Fluglehrer" : "Charterpilot" }))} />
                  </Field>
                </div>
                <div className="overflow-hidden rounded-xl border border-line">
                  <div className="flex items-center justify-between border-b border-line bg-paper/60 px-3 py-1.5">
                    <button onClick={() => shiftDay(-1)} className="rounded-md p-1 text-mute hover:bg-white" aria-label="Vortag"><ChevronLeft size={16} /></button>
                    <span className="text-xs font-medium text-ink">{day.toLocaleDateString("de-DE", { weekday: "long", day: "2-digit", month: "long" })} · Klick in den Plan setzt Flugzeug und Uhrzeit</span>
                    <button onClick={() => shiftDay(1)} className="rounded-md p-1 text-mute hover:bg-white" aria-label="Folgetag"><ChevronRight size={16} /></button>
                  </div>
                  <DayTimeline day={day} compact onSlot={(a, h) => { setAircraftId(a); setTime(`${String(h).padStart(2, "0")}:00`); }} />
                </div>
                <Checks checks={checks.filter((c) => !(c.level === "info" && c.text.startsWith("Die Buchung ist zunächst")))} />
                <p className="text-xs text-mute">
                  {mode === "confirm" && (b.payment.state === "RESERVIERT" ? `Mit der Bestätigung wird der reservierte Betrag abgebucht (Stripe: Capture). Der Rundflug erscheint im Tagesplan für alle.` : "Der Rundflug erscheint danach im Tagesplan für alle.")}
                  {mode === "alternative" && "Der Kunde bekommt den Vorschlag per E-Mail und kann ihn auf seiner Statusseite annehmen. Erst dann wird gebucht."}
                  {mode === "weather" && "Die Reservierung im Tagesplan wird mit Grund „Wetter“ storniert. Der Kunde nimmt den neuen Termin an oder bekommt sein Geld zurück."}
                </p>
              </>
            )}
          </>
        )}
        <Link href={`/buchung/${b.code}`} target="_blank" className="inline-flex items-center gap-1.5 text-xs font-medium text-mute hover:text-ink"><ExternalLink size={12} /> Statusseite des Kunden ansehen</Link>
        <span className="sr-only">{org.name}</span>
      </div>
    </Modal>
  );
}

const categories: RundflugCategory[] = ["Motorflug", "Hubschrauber", "Segelflug", "UL"];

export function OfferModal({ offer, orgId, onClose }: { offer: RundflugOffer | null | "neu"; orgId: string; onClose: () => void }) {
  const { aircraft, saveOffer } = useStore();
  const [o, setO] = useState<RundflugOffer | null>(null);
  const [hl, setHl] = useState("");
  useEffect(() => {
    setHl(offer && offer !== "neu" ? offer.highlights.join(", ") : "");
    if (!offer) return setO(null);
    setO(offer === "neu"
      ? { id: `o-${Date.now().toString(36)}`, orgId, title: "", teaser: "", description: "", durationMin: 30, price: 199, maxPax: 3, maxPayloadKg: 240, category: "Motorflug", aircraftType: "Cessna 172", aircraftIds: [], highlights: [], voucherYears: 3, active: true, palette: ["#38bdf8", "#8b7cf6"] }
      : { ...offer });
  }, [offer, orgId]);
  if (!o) return null;
  const set = <K extends keyof RundflugOffer>(k: K, v: RundflugOffer[K]) => setO({ ...o, [k]: v });
  const ok = o.title.trim() && o.price > 0 && o.durationMin > 0 && o.maxPax > 0;
  const planes = aircraft.filter((a) => !a.simulator);
  const num = (v: string) => Number(v.replace(/\D/g, "")) || 0;

  return (
    <Modal open wide onClose={onClose} title={offer === "neu" ? "Neues Rundflug-Angebot" : "Angebot bearbeiten"} footer={<><Button variant="ghost" onClick={onClose}>Abbrechen</Button><Button variant="accent" disabled={!ok} onClick={() => { saveOffer({ ...o, title: o.title.trim(), highlights: hl.split(",").map((x) => x.trim()).filter(Boolean) }); onClose(); }}>Speichern</Button></>}>
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-[1fr_200px]">
          <Field label="Titel"><input className={inputCls} value={o.title} onChange={(e) => set("title", e.target.value)} placeholder="z. B. Elbe & Hamburger Hafen" /></Field>
          <Field label="Art" as="div"><Select value={o.category} onChange={(v) => set("category", v)} options={categories.map((c) => ({ value: c, label: c }))} /></Field>
        </div>
        <Field label="Kurzbeschreibung (Kachel)"><input className={inputCls} value={o.teaser} onChange={(e) => set("teaser", e.target.value)} /></Field>
        <Field label="Beschreibung"><textarea rows={3} className={inputCls} value={o.description} onChange={(e) => set("description", e.target.value)} /></Field>
        <div className="grid gap-4 sm:grid-cols-5">
          <Field label="Preis pro Flug (€)"><input className={inputCls} inputMode="numeric" value={o.price || ""} onChange={(e) => set("price", num(e.target.value))} /></Field>
          <Field label="Flugzeit (Min.)"><input className={inputCls} inputMode="numeric" value={o.durationMin || ""} onChange={(e) => set("durationMin", num(e.target.value))} /></Field>
          <Field label="Max. Passagiere"><input className={inputCls} inputMode="numeric" value={o.maxPax || ""} onChange={(e) => set("maxPax", num(e.target.value))} /></Field>
          <Field label="Max. Zuladung (kg)"><input className={inputCls} inputMode="numeric" value={o.maxPayloadKg || ""} onChange={(e) => set("maxPayloadKg", num(e.target.value))} /></Field>
          <Field label="Gutschein (Jahre)"><input className={inputCls} inputMode="numeric" value={o.voucherYears || ""} onChange={(e) => set("voucherYears", num(e.target.value))} /></Field>
        </div>
        <Field label="Flugzeuge (für freie Termine im Marktplatz)" as="div" hint="Freie Slots werden aus dem Tagesplan dieser Flugzeuge berechnet – inklusive Puffer und Tageslicht.">
          <div className="flex flex-wrap gap-2">
            {planes.map((a) => {
              const on = o.aircraftIds.includes(a.id);
              return (
                <button key={a.id} type="button" onClick={() => set("aircraftIds", on ? o.aircraftIds.filter((x) => x !== a.id) : [...o.aircraftIds, a.id])} className={cx("rounded-full border px-3 py-1.5 text-sm transition", on ? "border-night bg-night text-white" : "border-line bg-white hover:border-sky/60")}>
                  <span className="font-data">{a.reg}</span> <span className="opacity-60">· {a.type}</span>
                </button>
              );
            })}
          </div>
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Flugzeugtyp (Anzeige)"><input className={inputCls} value={o.aircraftType} onChange={(e) => set("aircraftType", e.target.value)} /></Field>
          <Field label="Highlights (mit Komma getrennt)"><input className={inputCls} value={hl} onChange={(e) => setHl(e.target.value)} /></Field>
        </div>
      </div>
    </Modal>
  );
}
