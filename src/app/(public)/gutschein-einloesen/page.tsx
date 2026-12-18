"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ArrowRight, Gift } from "lucide-react";
import { useStore } from "@/lib/store";
import { organizations, toLocalIso } from "@/lib/mock";
import { OfferArt } from "@/components/public/offer";
import { inputCls } from "@/components/ui";

export default function RedeemWrapper() {
  return <Suspense><Redeem /></Suspense>;
}

function Redeem() {
  const sp = useSearchParams();
  const { vouchers, offers, rundflugBookings } = useStore();
  const [code, setCode] = useState(sp.get("code") ?? "");
  const [checked, setChecked] = useState(!!sp.get("code"));
  const v = vouchers.find((x) => x.code === code.trim().toUpperCase());
  const offer = v && offers.find((o) => o.id === v.offerId);
  const org = offer && organizations.find((o) => o.id === offer.orgId);
  const redeemed = v?.redeemedBookingId ? rundflugBookings.find((b) => b.id === v.redeemedBookingId) : undefined;
  const expired = v && v.validUntil < toLocalIso(new Date()).slice(0, 10);
  const demo = vouchers.find((x) => !x.redeemedBookingId);

  return (
    <main className="mx-auto max-w-2xl animate-rise px-4 py-12 sm:px-8">
      <div className="text-center">
        <span className="bg-horizon mx-auto grid h-12 w-12 place-items-center rounded-2xl text-white"><Gift size={22} /></span>
        <h1 className="mt-5 text-2xl font-medium tracking-tight text-ink sm:text-3xl">Gutschein einlösen</h1>
        <p className="mt-2 text-mute">Code eingeben, Wunschtermin wählen – die Flugschule bestätigt.</p>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); setChecked(true); }} className="mt-8 flex gap-2">
        <input value={code} onChange={(e) => { setCode(e.target.value); setChecked(false); }} placeholder="GS-XXXX-XXXX" className={`${inputCls} font-data text-base uppercase tracking-wider`} />
        <button className="shrink-0 rounded-xl bg-night px-5 text-sm font-medium text-white hover:bg-navy">Prüfen</button>
      </form>
      {demo && <p className="mt-2 text-xs text-mute">Demo-Code: <button onClick={() => { setCode(demo.code); setChecked(true); }} className="font-data text-ink underline">{demo.code}</button></p>}

      {checked && (
        <div className="mt-8">
          {!v || !offer || !org ? (
            <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-800">Diesen Code kennen wir nicht. Bitte Schreibweise prüfen.</p>
          ) : redeemed ? (
            <p className="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900">Dieser Gutschein wurde bereits eingelöst. <Link href={`/buchung/${redeemed.code}`} className="font-medium underline">Zur Buchung {redeemed.code}</Link></p>
          ) : expired ? (
            <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-800">Dieser Gutschein ist am {new Date(v.validUntil + "T00:00").toLocaleDateString("de-DE")} abgelaufen. Bitte wende dich an {org.name}.</p>
          ) : (
            <div className="overflow-hidden rounded-3xl border border-line/80 bg-white">
              <OfferArt offer={offer} className="h-32" />
              <div className="p-6">
                <div className="text-xs text-mute">Gültiger Gutschein für {v.recipientName}</div>
                <div className="mt-1 text-lg font-semibold text-ink">{offer.title}</div>
                <div className="text-sm text-mute">{org.name} · {org.airfield} · gültig bis {new Date(v.validUntil + "T00:00").toLocaleDateString("de-DE")}</div>
                {v.message && <p className="mt-3 text-sm italic text-ink/80">„{v.message}“</p>}
                <Link href={`/buchen/${offer.id}?gutschein=${v.code}`} className="bg-cta glow-cta mt-5 inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white">Termin wählen <ArrowRight size={15} /></Link>
              </div>
            </div>
          )}
        </div>
      )}
    </main>
  );
}
