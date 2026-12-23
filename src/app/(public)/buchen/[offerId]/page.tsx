"use client";

import { DatumFeld } from "@/components/DatumZeit";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, Clock, CreditCard, Gift, Lock, Minus, Plus, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { organizations, toLocalIso, type DayPart, type Passenger, type RundflugWish } from "@/lib/mock";
import { AUTH_DAYS, dayParts, eur, fmtSlot, freeSlots, paxChecks, type Slot } from "@/lib/rundflug";
import { Checks, Field, Segmented, cx, inputCls } from "@/components/ui";
import { OfferArt, Stepper } from "@/components/public/offer";
import { NotFound } from "@/components/public/NotFound";

const DAYS = 21;

function startOfDay(offset: number) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return d;
}

export default function BookingPageWrapper() {
  return (
    <Suspense>
      <BookingPage />
    </Suspense>
  );
}

function BookingPage() {
  const { offerId } = useParams<{ offerId: string }>();
  const sp = useSearchParams();
  const router = useRouter();
  const st = useStore();
  const offer = st.offers.find((o) => o.id === offerId);
  const voucherCode = sp.get("gutschein") ?? undefined;
  const voucher = voucherCode ? st.vouchers.find((v) => v.code === voucherCode) : undefined;
  const presetSlot = sp.get("slot") ?? undefined;

  const days = useMemo(() => {
    if (!offer) return [];
    return Array.from({ length: DAYS }, (_, i) => {
      const day = startOfDay(i);
      return { day, slots: freeSlots({ offer, day, reservations: st.reservations, aircraft: st.aircraft, maintenance: st.maintenance, defects: st.defects, rules: st.rules }) };
    });
  }, [offer, st.reservations, st.aircraft, st.maintenance, st.defects, st.rules]);

  const [step, setStep] = useState(0);
  const [mode, setMode] = useState<"slot" | "fenster">("slot");
  const [slot, setSlot] = useState<Slot | undefined>(() => (presetSlot ? { start: presetSlot } : undefined));
  const [dayIdx, setDayIdx] = useState<number | null>(null);
  const [windows, setWindows] = useState<{ date: string; part: DayPart }[]>([{ date: toLocalIso(startOfDay(3)).slice(0, 10), part: "nachmittags" }]);
  const [pax, setPax] = useState<Passenger[]>([{ name: "", weightKg: 0 }]);
  const [contact, setContact] = useState({ name: "", email: "", phone: "", note: "" });
  const [agb, setAgb] = useState(false);
  const [card, setCard] = useState({ number: "4242 4242 4242 4242", exp: "12/29", cvc: "123", holder: "" });

  if (!offer || !offer.active) return <NotFound text="Dieses Angebot ist nicht mehr verfügbar." />;
  const org = organizations.find((o) => o.id === offer.orgId)!;

  const voucherError = voucherCode && (!voucher ? "Dieser Gutscheincode ist unbekannt." : voucher.offerId !== offer.id ? "Der Gutschein gilt für ein anderes Angebot." : voucher.redeemedBookingId ? "Der Gutschein wurde bereits eingelöst." : voucher.validUntil < toLocalIso(new Date()).slice(0, 10) ? "Der Gutschein ist abgelaufen." : undefined);
  if (voucherError) return <NotFound text={voucherError} />;
  const viaVoucher = !!voucher;

  // Ausgewählter Tag: Tag des gewählten Slots, sonst erster Tag mit freien Terminen
  const selIdx = dayIdx ?? (slot ? Math.max(0, days.findIndex((d) => toLocalIso(d.day).slice(0, 10) === slot.start.slice(0, 10))) : Math.max(0, days.findIndex((d) => d.slots.length)));
  const sel = days[selIdx];
  // aircraftId aus dem echten Slot übernehmen, falls über Link vorausgewählt
  const slotFull = slot && (sel?.slots.find((s) => s.start === slot.start) ?? slot);

  const checks = paxChecks(offer, pax);
  const steps = viaVoucher ? ["Termin", "Passagiere", "Kontakt"] : ["Termin", "Passagiere", "Kontakt", "Zahlung"];
  const today = toLocalIso(new Date()).slice(0, 10);

  const stepOk = [
    mode === "slot" ? !!slotFull : windows.length > 0 && windows.every((w) => w.date > today),
    !checks.some((c) => c.level === "fehler") && pax.length > 0,
    contact.name.trim().length > 1 && /.+@.+\..+/.test(contact.email) && contact.phone.trim().length > 4 && (viaVoucher ? agb : true),
    agb && card.number.replace(/\s/g, "").length >= 12 && card.holder.trim().length > 1,
  ];
  const last = step === steps.length - 1;

  const submit = () => {
    const wish: RundflugWish = mode === "slot" ? { type: "SLOT", start: slotFull!.start, aircraftId: slotFull!.aircraftId } : { type: "FENSTER", options: windows };
    const code = st.requestRundflug({ offerId: offer.id, customer: { name: contact.name.trim(), email: contact.email.trim(), phone: contact.phone.trim() }, passengers: pax.map((p) => ({ ...p, name: p.name.trim() })), wish, note: contact.note.trim() || undefined, voucherCode: voucher?.code });
    router.push(`/buchung/${code}?neu=1`);
  };

  const setPaxCount = (n: number) => setPax((p) => (n > p.length ? [...p, ...Array.from({ length: n - p.length }, () => ({ name: "", weightKg: 0 }))] : p.slice(0, n)));

  return (
    <main className="mx-auto max-w-7xl animate-rise px-4 py-8 sm:px-8">
      <Link href={`/rundflug/${offer.id}`} className="inline-flex items-center gap-1 text-sm text-mute hover:text-ink"><ArrowLeft size={14} /> {offer.title}</Link>
      <h1 className="mt-3 text-2xl font-medium tracking-tight text-ink sm:text-3xl">{viaVoucher ? "Gutschein einlösen" : "Termin anfragen"}</h1>
      <div className="mt-5"><Stepper steps={steps} current={step} onJump={setStep} /></div>

      <div className="mt-6 grid items-start gap-8 grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className="rounded-3xl border border-line/80 bg-white p-5 sm:p-7">
          {/* ---------- 1. Termin ---------- */}
          {step === 0 && (
            <div className="space-y-5">
              <Segmented full value={mode} onChange={setMode} options={[{ value: "slot", label: "Freien Termin wählen", icon: <CalendarDays size={14} /> }, { value: "fenster", label: "Wunschzeitfenster", icon: <Clock size={14} /> }]} />
              {mode === "slot" ? (
                <>
                  <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
                    {days.map((d, i) => {
                      const n = d.slots.length;
                      return (
                        <button
                          key={i}
                          type="button"
                          disabled={!n}
                          onClick={() => setDayIdx(i)}
                          className={cx("flex w-[68px] shrink-0 flex-col items-center rounded-xl border px-2 py-2.5 transition", i === selIdx ? "border-night bg-night text-white" : n ? "border-line bg-white hover:border-sky/60" : "border-dashed border-line bg-paper/60 text-mute/60")}
                        >
                          <span className="text-[11px] uppercase tracking-wide opacity-70">{d.day.toLocaleDateString("de-DE", { weekday: "short" })}</span>
                          <span className="font-display text-lg font-medium leading-tight">{d.day.getDate()}</span>
                          <span className="text-[10.5px] opacity-70">{d.day.toLocaleDateString("de-DE", { month: "short" })}</span>
                          <span className={cx("mt-1 h-1.5 w-1.5 rounded-full", n ? (i === selIdx ? "bg-accent" : "bg-emerald-500") : "bg-transparent")} />
                        </button>
                      );
                    })}
                  </div>
                  {sel && sel.slots.length ? (
                    <div>
                      <div className="mb-2 text-sm font-medium text-ink">{sel.day.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" })}</div>
                      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                        {sel.slots.map((s) => (
                          <button key={s.start} type="button" onClick={() => setSlot(s)} className={cx("rounded-xl border py-2.5 font-data text-sm transition", slot?.start === s.start ? "border-accent bg-accent text-white shadow-[0_8px_20px_-10px_rgba(240,36,122,0.8)]" : "border-line bg-white text-ink hover:border-accent/50")}>
                            {new Date(s.start).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="rounded-xl bg-paper px-4 py-6 text-center text-sm text-mute">An diesem Tag ist nichts mehr frei.</p>
                  )}
                  <p className="text-xs text-mute">Angezeigt werden Startzeiten, zu denen ein passendes Flugzeug frei ist. Die Flugschule bestätigt den Termin und teilt einen Piloten zu.</p>
                </>
              ) : (
                <>
                  <p className="text-sm text-mute">Du bist flexibel? Nenne bis zu drei Wunschtage mit Tageszeit – die Flugschule schlägt dir eine genaue Uhrzeit vor.</p>
                  <div className="space-y-3">
                    {windows.map((w, i) => (
                      <div key={i} className="flex flex-wrap items-center gap-2 rounded-2xl border border-line p-3">
                        <span className="grid h-7 w-7 place-items-center rounded-full bg-paper font-data text-xs text-mute">{i + 1}</span>
                        <DatumFeld min={toLocalIso(startOfDay(1)).slice(0, 10)} value={w.date} onChange={(v) => setWindows((ws) => ws.map((x, j) => (j === i ? { ...x, date: v } : x)))} />
                        <Segmented size="sm" value={w.part} onChange={(v) => setWindows((ws) => ws.map((x, j) => (j === i ? { ...x, part: v } : x)))} options={dayParts.map((d) => ({ value: d.value, label: d.label }))} />
                        {windows.length > 1 && <button type="button" onClick={() => setWindows((ws) => ws.filter((_, j) => j !== i))} className="ml-auto rounded-lg p-2 text-mute hover:bg-red-50 hover:text-red-600" aria-label="Entfernen"><Trash2 size={15} /></button>}
                      </div>
                    ))}
                  </div>
                  {windows.length < 3 && (
                    <button type="button" onClick={() => setWindows((ws) => [...ws, { date: toLocalIso(startOfDay(4 + ws.length)).slice(0, 10), part: "vormittags" }])} className="inline-flex items-center gap-1.5 text-sm font-medium text-accent"><Plus size={15} /> Weiteren Wunschtag</button>
                  )}
                </>
              )}
            </div>
          )}

          {/* ---------- 2. Passagiere ---------- */}
          {step === 1 && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-ink">Wie viele fliegen mit?</div>
                  <div className="text-xs text-mute">Der Preis gilt pro Flug – bis zu {offer.maxPax} {offer.maxPax > 1 ? "Personen" : "Person"}.</div>
                </div>
                <div className="inline-flex items-center gap-1 rounded-xl border border-line p-1">
                  <button type="button" disabled={pax.length <= 1} onClick={() => setPaxCount(pax.length - 1)} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-paper disabled:opacity-30" aria-label="Weniger"><Minus size={15} /></button>
                  <span className="w-8 text-center font-display text-lg">{pax.length}</span>
                  <button type="button" disabled={pax.length >= offer.maxPax} onClick={() => setPaxCount(pax.length + 1)} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-paper disabled:opacity-30" aria-label="Mehr"><Plus size={15} /></button>
                </div>
              </div>
              <div className="space-y-3">
                {pax.map((p, i) => (
                  <div key={i} className="grid gap-3 rounded-2xl border border-line p-4 sm:grid-cols-[1fr_140px]">
                    <Field label={`Passagier ${i + 1} · Vor- und Nachname`}>
                      <input className={inputCls} value={p.name} onChange={(e) => setPax((ps) => ps.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} placeholder="z. B. Maria Muster" />
                    </Field>
                    <Field label="Körpergewicht">
                      <div className="relative">
                        <input className={cx(inputCls, "pr-10")} inputMode="numeric" value={p.weightKg || ""} onChange={(e) => setPax((ps) => ps.map((x, j) => (j === i ? { ...x, weightKg: Number(e.target.value.replace(/\D/g, "")) || 0 } : x)))} placeholder="75" />
                        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-mute">kg</span>
                      </div>
                    </Field>
                  </div>
                ))}
              </div>
              <Checks checks={checks} />
              <p className="text-xs text-mute">Das Gewicht wird nur an die Flugschule übermittelt und nach dem Flug gelöscht.</p>
            </div>
          )}

          {/* ---------- 3. Kontakt ---------- */}
          {step === 2 && (
            <div className="space-y-4">
              <p className="text-sm text-mute">Kein Konto nötig. Bestätigung und Statuslink kommen per E-Mail.</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Name"><input className={inputCls} value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} onBlur={() => !pax[0].name && contact.name && setPax((ps) => ps.map((x, j) => (j === 0 ? { ...x, name: contact.name } : x)))} /></Field>
                <Field label="Telefon (für kurzfristige Wetter-Infos)"><input className={inputCls} value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} /></Field>
              </div>
              <Field label="E-Mail"><input type="email" className={inputCls} value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} /></Field>
              <Field label="Nachricht an die Flugschule (optional)"><textarea rows={3} className={inputCls} value={contact.note} onChange={(e) => setContact({ ...contact, note: e.target.value })} placeholder="z. B. Anlass, Wunschroute" /></Field>
              {viaVoucher && <Agb agb={agb} setAgb={setAgb} />}
            </div>
          )}

          {/* ---------- 4. Zahlung ---------- */}
          {step === 3 && !viaVoucher && (
            <div className="space-y-5">
              <div className="flex gap-3 rounded-2xl border border-sky/30 bg-sky/5 p-4 text-sm text-navy">
                <Lock size={18} className="mt-0.5 shrink-0 text-sky-600" />
                <div>
                  <div className="font-semibold">Heute wird nichts abgebucht.</div>
                  <div className="mt-0.5 text-navy/80">{eur(offer.price)} werden auf deiner Karte nur reserviert. Abgebucht wird erst, wenn {org.name} den Termin bestätigt. Antwortet die Flugschule nicht innerhalb von {AUTH_DAYS} Tagen oder lehnt sie ab, verfällt die Reservierung automatisch.</div>
                </div>
              </div>
              <div className="rounded-2xl border border-line p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink"><CreditCard size={16} /> Kreditkarte</span>
                  <span className="rounded-full bg-amber-50 px-2 py-0.5 font-data text-[10px] uppercase tracking-wider text-amber-800">Testmodus</span>
                </div>
                <div className="grid gap-3 sm:grid-cols-[1fr_100px_90px]">
                  <Field label="Kartennummer"><input className={cx(inputCls, "font-data")} value={card.number} onChange={(e) => setCard({ ...card, number: e.target.value })} /></Field>
                  <Field label="Gültig bis"><input className={cx(inputCls, "font-data")} value={card.exp} onChange={(e) => setCard({ ...card, exp: e.target.value })} /></Field>
                  <Field label="CVC"><input className={cx(inputCls, "font-data")} value={card.cvc} onChange={(e) => setCard({ ...card, cvc: e.target.value })} /></Field>
                </div>
                <div className="mt-3"><Field label="Name auf der Karte"><input className={inputCls} value={card.holder} onFocus={() => !card.holder && setCard({ ...card, holder: contact.name })} onChange={(e) => setCard({ ...card, holder: e.target.value })} /></Field></div>
                <p className="mt-3 text-xs text-mute">Platzhalter – später sicheres Zahlungsformular von Stripe. Im Dummy wird nichts belastet.</p>
              </div>
              <Agb agb={agb} setAgb={setAgb} />
            </div>
          )}

          <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-5">
            {step > 0 ? <button type="button" onClick={() => setStep(step - 1)} className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm text-mute hover:bg-paper hover:text-ink"><ArrowLeft size={15} /> Zurück</button> : <span />}
            {last ? (
              <button type="button" disabled={!stepOk[step]} onClick={submit} className="bg-cta inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition hover:bg-accent-600 disabled:cursor-not-allowed">
                {viaVoucher ? <><Gift size={16} /> Gutschein einlösen & anfragen</> : <><Lock size={15} /> Anfragen · {eur(offer.price)} reservieren</>}
              </button>
            ) : (
              <button type="button" disabled={!stepOk[step]} onClick={() => setStep(step + 1)} className="inline-flex items-center gap-1.5 rounded-xl bg-night px-5 py-2.5 text-sm font-medium text-white transition hover:bg-navy disabled:cursor-not-allowed disabled:bg-slate-300">
                Weiter <ArrowRight size={15} />
              </button>
            )}
          </div>
        </section>

        {/* ---------- Zusammenfassung ---------- */}
        <aside className="lg:sticky lg:top-24">
          <div className="overflow-hidden rounded-3xl border border-line/80 bg-white">
            <OfferArt offer={offer} className="h-28" />
            <div className="p-5">
              <div className="text-xs text-mute">{org.name} · {org.icao}</div>
              <div className="mt-0.5 font-semibold text-ink">{offer.title}</div>
              <dl className="mt-4 space-y-2.5 text-sm">
                <Row k="Termin" v={mode === "slot" ? (slotFull ? fmtSlot(slotFull.start) : "–") : windows.map((w) => `${new Date(w.date + "T00:00").toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit" })} ${w.part}`).join(", ")} />
                <Row k="Status" v={mode === "slot" ? "Anfrage – Flugschule bestätigt" : "Wunsch – Flugschule schlägt Uhrzeit vor"} />
                <Row k="Passagiere" v={`${pax.length} · ${pax.reduce((a, p) => a + (p.weightKg || 0), 0) || "–"} kg`} />
                <Row k="Flugzeit" v={`${offer.durationMin} Min.`} />
              </dl>
              <div className="mt-4 border-t border-line pt-4">
                {viaVoucher ? (
                  <div className="flex items-center justify-between text-sm"><span className="inline-flex items-center gap-1.5 text-mute"><Gift size={14} /> Gutschein <span className="font-data text-xs">{voucher!.code}</span></span><span className="font-semibold text-emerald-700">bezahlt</span></div>
                ) : (
                  <>
                    <div className="flex items-center justify-between"><span className="text-sm text-mute">Gesamt</span><span className="font-display text-xl font-medium text-ink">{eur(offer.price)}</span></div>
                    <div className="mt-1 flex items-center justify-between text-xs text-mute"><span>heute abgebucht</span><span>{eur(0)}</span></div>
                  </>
                )}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="shrink-0 text-mute">{k}</dt>
      <dd className="text-right font-medium text-ink">{v}</dd>
    </div>
  );
}

function Agb({ agb, setAgb }: { agb: boolean; setAgb: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-paper px-4 py-3 text-sm text-ink">
      <input type="checkbox" checked={agb} onChange={(e) => setAgb(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[var(--color-accent)]" />
      <span>Ich akzeptiere die Teilnahmebedingungen der Flugschule und die Plattform-AGB. Mir ist bekannt, dass Rundflüge wetterabhängig sind.</span>
    </label>
  );
}
