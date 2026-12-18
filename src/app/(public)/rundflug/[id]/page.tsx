"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo } from "react";
import { ArrowLeft, CalendarCheck, Check, Clock, CreditCard, Gift, MapPin, Plane, Scale, ShieldCheck, Users } from "lucide-react";
import { useStore } from "@/lib/store";
import { organizations } from "@/lib/mock";
import { GROUND_MIN, eur, freeSlots, type Slot } from "@/lib/rundflug";
import { OfferArt } from "@/components/public/offer";
import { AirfieldMap } from "@/components/public/AirfieldMap";
import { NotFound } from "@/components/public/NotFound";

export default function OfferPage() {
  const { id } = useParams<{ id: string }>();
  const st = useStore();
  const offer = st.offers.find((o) => o.id === id);

  const next: Slot[] = useMemo(() => {
    if (!offer) return [];
    const out: Slot[] = [];
    for (let i = 0; i < 21 && out.length < 4; i++) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() + i);
      out.push(...freeSlots({ offer, day: d, reservations: st.reservations, aircraft: st.aircraft, maintenance: st.maintenance, defects: st.defects, rules: st.rules }).slice(0, 4 - out.length));
    }
    return out;
  }, [offer, st.reservations, st.aircraft, st.maintenance, st.defects, st.rules]);

  if (!offer || !offer.active) return <NotFound text="Dieses Angebot ist nicht mehr verfügbar." />;
  const org = organizations.find((o) => o.id === offer.orgId)!;

  const facts = [
    { i: <Clock size={16} />, t: `${offer.durationMin} Minuten Flugzeit`, s: `plus ca. ${GROUND_MIN} Min. Einweisung am Boden` },
    { i: <Users size={16} />, t: `bis ${offer.maxPax} ${offer.maxPax > 1 ? "Personen" : "Person"}`, s: "Preis gilt pro Flug, nicht pro Person" },
    { i: <Scale size={16} />, t: `max. ${offer.maxPayloadKg} kg zusammen`, s: "Gewicht wird für Beladung und Schwerpunkt gebraucht" },
    { i: <Plane size={16} />, t: offer.aircraftType, s: offer.category },
    { i: <MapPin size={16} />, t: org.airfield, s: `Treffpunkt am Flugplatz in ${org.city}` },
    { i: <Gift size={16} />, t: `Gutschein ${offer.voucherYears} Jahre gültig`, s: "Sofort als PDF" },
  ];

  return (
    <main className="mx-auto max-w-7xl animate-rise px-4 py-8 sm:px-8">
      <Link href="/#angebote" className="inline-flex items-center gap-1 text-sm text-mute hover:text-ink"><ArrowLeft size={14} /> Alle Rundflüge</Link>
      <div className="mt-5 grid items-start gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          <OfferArt offer={offer} big className="h-64 rounded-3xl sm:h-80" />
          <div className="mt-6">
            <Link href={`/flugschule/${org.slug}`} className="inline-flex items-center gap-1.5 text-sm text-mute hover:text-ink"><MapPin size={13} /> {org.name} · <span className="font-data text-xs">{org.icao}</span></Link>
            <h1 className="mt-2 text-3xl font-medium tracking-tight text-ink sm:text-4xl">{offer.title}</h1>
            <p className="mt-4 max-w-2xl leading-relaxed text-ink/80">{offer.description}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {offer.highlights.map((h) => <span key={h} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-sm text-ink ring-1 ring-line"><Check size={13} className="text-emerald-600" /> {h}</span>)}
            </div>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {facts.map((f) => (
              <div key={f.t} className="flex gap-3 rounded-2xl border border-line/80 bg-white p-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sky/10 text-sky-600">{f.i}</span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-ink">{f.t}</div>
                  <div className="text-[13px] text-mute">{f.s}</div>
                </div>
              </div>
            ))}
          </div>
          <AirfieldMap className="mt-8 h-64" points={[{ id: org.id, lat: org.lat, lng: org.lng, label: org.airfield, sub: org.name, badge: org.icao }]} selected={org.id} />
        </div>

        <aside className="lg:sticky lg:top-24">
          <div className="overflow-hidden rounded-3xl border border-line/80 bg-white shadow-[0_24px_60px_-34px_rgba(11,37,69,0.45)]">
            <div className="bg-horizon h-1" />
            <div className="p-6">
              <div className="flex items-end justify-between">
                <div>
                  <div className="font-display text-3xl font-medium text-ink">{eur(offer.price)}</div>
                  <div className="text-sm text-mute">pro Flug · bis {offer.maxPax} {offer.maxPax > 1 ? "Personen" : "Person"}</div>
                </div>
                <span className="rounded-full bg-paper px-2.5 py-1 font-data text-[11px] text-mute">{offer.durationMin} Min.</span>
              </div>

              {next.length > 0 && (
                <div className="mt-5">
                  <div className="font-data text-[10px] uppercase tracking-[0.14em] text-mute">Nächste freie Termine</div>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {next.map((s) => {
                      const d = new Date(s.start);
                      return (
                        <Link key={s.start} href={`/buchen/${offer.id}?slot=${encodeURIComponent(s.start)}`} className="rounded-xl border border-line px-3 py-2 text-left transition hover:border-accent/60 hover:bg-accent/5">
                          <div className="text-[13px] font-medium text-ink">{d.toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit" })}</div>
                          <div className="font-data text-xs text-mute">{d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })} Uhr</div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="mt-5 space-y-2">
                <Link href={`/buchen/${offer.id}`} className="bg-cta glow-cta flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-white transition hover:brightness-110"><CalendarCheck size={16} /> Termin anfragen</Link>
                <Link href={`/gutschein/${offer.id}`} className="flex w-full items-center justify-center gap-2 rounded-xl border border-line py-3 text-sm font-medium text-ink transition hover:border-sky/60"><Gift size={16} /> Als Gutschein verschenken</Link>
              </div>

              <ul className="mt-5 space-y-2.5 border-t border-line pt-5 text-[13px] text-mute">
                <li className="flex gap-2"><CreditCard size={15} className="mt-0.5 shrink-0 text-sky-600" /> Betrag wird nur reserviert – abgebucht erst, wenn {org.name} den Termin bestätigt.</li>
                <li className="flex gap-2"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-sky-600" /> Lehnt die Flugschule ab, wird die Reservierung sofort freigegeben.</li>
                <li className="flex gap-2"><Clock size={15} className="mt-0.5 shrink-0 text-sky-600" /> Antwort meist innerhalb von 24 Stunden.</li>
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
