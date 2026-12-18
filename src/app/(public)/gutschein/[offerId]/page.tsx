"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, CreditCard, Gift, Printer } from "lucide-react";
import { useStore } from "@/lib/store";
import { organizations } from "@/lib/mock";
import { eur } from "@/lib/rundflug";
import { Field, cx, inputCls } from "@/components/ui";
import { OfferArt } from "@/components/public/offer";
import { NotFound } from "@/components/public/NotFound";
import { LogoMark } from "@/components/Logo";

export default function VoucherBuyPage() {
  const { offerId } = useParams<{ offerId: string }>();
  const { offers, vouchers, buyVoucher } = useStore();
  const offer = offers.find((o) => o.id === offerId);
  const [f, setF] = useState({ recipient: "", message: "", buyer: "", email: "", holder: "" });
  const [agb, setAgb] = useState(false);
  const [code, setCode] = useState<string | null>(null);

  if (!offer || !offer.active) return <NotFound text="Dieses Angebot ist nicht mehr verfügbar." />;
  const org = organizations.find((o) => o.id === offer.orgId)!;
  const ok = f.recipient.trim() && f.buyer.trim() && /.+@.+\..+/.test(f.email) && f.holder.trim() && agb;
  const v = code ? vouchers.find((x) => x.code === code) : undefined;

  if (v) {
    return (
      <main className="mx-auto max-w-3xl animate-rise px-4 py-10 sm:px-8">
        <div className="no-print mb-6 text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700">✓ Bezahlt · {eur(v.amount)}</span>
          <h1 className="mt-4 text-2xl font-medium tracking-tight text-ink sm:text-3xl">Dein Gutschein ist fertig</h1>
          <p className="mt-2 text-mute">Eine Kopie geht an {v.buyer.email}. Drucken oder als PDF speichern:</p>
        </div>
        <div className="overflow-hidden rounded-3xl bg-night text-white shadow-[0_40px_90px_-40px_rgba(7,11,26,0.8)] print:shadow-none">
          <OfferArt offer={offer} big className="h-48" />
          <div className="relative p-8">
            <div className="pointer-events-none absolute -right-16 bottom-0 h-56 w-56 rounded-full bg-accent opacity-25 blur-[80px]" />
            <div className="relative flex items-center gap-2"><LogoMark gradient className="h-6 w-auto" /><span className="font-data text-[10px] uppercase tracking-[0.18em] text-white/50">Rundflug-Gutschein</span></div>
            <div className="relative mt-5 text-white/60">Für</div>
            <div className="relative font-display text-3xl font-medium">{v.recipientName}</div>
            {v.message && <p className="relative mt-3 max-w-lg italic text-white/75">„{v.message}“</p>}
            <div className="relative mt-6 text-lg font-semibold">{offer.title}</div>
            <div className="relative text-sm text-white/60">{offer.durationMin} Min. · bis {offer.maxPax} {offer.maxPax > 1 ? "Personen" : "Person"} · {org.name}, {org.airfield}</div>
            <div className="relative mt-8 flex flex-wrap items-end justify-between gap-4 border-t border-white/15 pt-6">
              <div>
                <div className="font-data text-[10px] uppercase tracking-[0.16em] text-white/45">Gutscheincode</div>
                <div className="mt-1 font-data text-2xl tracking-wider text-white">{v.code}</div>
              </div>
              <div className="text-right text-sm text-white/60">gültig bis {new Date(v.validUntil + "T00:00").toLocaleDateString("de-DE")}<br />einlösen unter <span className="text-white">/gutschein-einloesen</span></div>
            </div>
          </div>
        </div>
        <div className="no-print mt-6 flex flex-wrap justify-center gap-2">
          <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-xl bg-night px-4 py-2.5 text-sm font-medium text-white hover:bg-navy"><Printer size={16} /> Drucken / PDF</button>
          <Link href={`/gutschein-einloesen?code=${v.code}`} className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-medium text-ink hover:border-sky/60">Demo: direkt einlösen</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl animate-rise px-4 py-8 sm:px-8">
      <Link href={`/rundflug/${offer.id}`} className="inline-flex items-center gap-1 text-sm text-mute hover:text-ink"><ArrowLeft size={14} /> {offer.title}</Link>
      <h1 className="mt-3 text-2xl font-medium tracking-tight text-ink sm:text-3xl">Rundflug verschenken</h1>
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1fr_360px]">
        <section className="space-y-6 rounded-3xl border border-line/80 bg-white p-5 sm:p-7">
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-ink">Für wen?</h2>
            <Field label="Name des Beschenkten (steht auf dem Gutschein)"><input className={inputCls} value={f.recipient} onChange={(e) => setF({ ...f, recipient: e.target.value })} /></Field>
            <Field label="Persönliche Nachricht (optional)"><textarea rows={2} maxLength={140} className={inputCls} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} placeholder="Alles Gute zum Geburtstag!" /></Field>
          </div>
          <div className="space-y-4 border-t border-line pt-6">
            <h2 className="text-sm font-semibold text-ink">Von dir</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Dein Name"><input className={inputCls} value={f.buyer} onChange={(e) => setF({ ...f, buyer: e.target.value })} /></Field>
              <Field label="E-Mail für Gutschein und Beleg"><input type="email" className={inputCls} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
            </div>
          </div>
          <div className="space-y-3 border-t border-line pt-6">
            <div className="flex items-center justify-between">
              <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-ink"><CreditCard size={16} /> Zahlung</h2>
              <span className="rounded-full bg-amber-50 px-2 py-0.5 font-data text-[10px] uppercase tracking-wider text-amber-800">Testmodus</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-[1fr_100px_90px]">
              <input className={cx(inputCls, "font-data")} defaultValue="4242 4242 4242 4242" aria-label="Kartennummer" />
              <input className={cx(inputCls, "font-data")} defaultValue="12/29" aria-label="Gültig bis" />
              <input className={cx(inputCls, "font-data")} defaultValue="123" aria-label="CVC" />
            </div>
            <Field label="Name auf der Karte"><input className={inputCls} value={f.holder} onFocus={() => !f.holder && setF({ ...f, holder: f.buyer })} onChange={(e) => setF({ ...f, holder: e.target.value })} /></Field>
            <p className="text-xs text-mute">Gutscheine werden sofort bezahlt. Platzhalter – später sicheres Zahlungsformular von Stripe.</p>
            <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-paper px-4 py-3 text-sm text-ink">
              <input type="checkbox" checked={agb} onChange={(e) => setAgb(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[var(--color-accent)]" />
              <span>Ich akzeptiere die Teilnahmebedingungen der Flugschule und die Plattform-AGB.</span>
            </label>
          </div>
          <button disabled={!ok} onClick={() => setCode(buyVoucher({ offerId: offer.id, buyer: { name: f.buyer.trim(), email: f.email.trim() }, recipientName: f.recipient.trim(), message: f.message.trim() }))} className="bg-cta glow-cta flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed">
            <Gift size={16} /> Jetzt kaufen · {eur(offer.price)}
          </button>
        </section>
        <aside className="overflow-hidden rounded-3xl border border-line/80 bg-white lg:sticky lg:top-24">
          <OfferArt offer={offer} className="h-32" />
          <div className="p-5">
            <div className="text-xs text-mute">{org.name}</div>
            <div className="font-semibold text-ink">{offer.title}</div>
            <ul className="mt-4 space-y-2 text-sm text-mute">
              <li>✓ Sofort als PDF zum Ausdrucken</li>
              <li>✓ {offer.voucherYears} Jahre gültig</li>
              <li>✓ Termin wählt der Beschenkte selbst</li>
              <li>✓ Bis zu {offer.maxPax} {offer.maxPax > 1 ? "Personen" : "Person"}</li>
            </ul>
            <div className="mt-5 flex items-center justify-between border-t border-line pt-4"><span className="text-sm text-mute">Gesamt</span><span className="font-display text-xl font-medium">{eur(offer.price)}</span></div>
          </div>
        </aside>
      </div>
    </main>
  );
}
