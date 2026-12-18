"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Mail, MapPin, Phone } from "lucide-react";
import { useStore } from "@/lib/store";
import { organizations } from "@/lib/mock";
import { OfferCard } from "@/components/public/offer";
import { AirfieldMap } from "@/components/public/AirfieldMap";
import { NotFound } from "@/components/public/NotFound";

export default function SchoolPage() {
  const { slug } = useParams<{ slug: string }>();
  const { offers } = useStore();
  const org = organizations.find((o) => o.slug === slug);
  if (!org) return <NotFound text="Diese Flugschule gibt es nicht (mehr)." />;
  const list = offers.filter((o) => o.orgId === org.id && o.active);

  return (
    <main className="mx-auto max-w-7xl animate-rise px-4 py-8 sm:px-8">
      <Link href="/#angebote" className="inline-flex items-center gap-1 text-sm text-mute hover:text-ink"><ArrowLeft size={14} /> Alle Rundflüge</Link>
      <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="relative overflow-hidden rounded-3xl bg-night p-8 text-white sm:p-10">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-sky opacity-25 blur-[90px]" />
          <div className="pointer-events-none absolute -bottom-24 left-10 h-64 w-64 rounded-full bg-accent opacity-20 blur-[90px]" />
          <span className="relative inline-flex items-center gap-1.5 font-data text-[11px] uppercase tracking-[0.16em] text-white/50"><MapPin size={12} /> {org.airfield}</span>
          <h1 className="relative mt-4 text-3xl font-medium tracking-tight sm:text-4xl">{org.name}</h1>
          <p className="relative mt-4 max-w-xl text-white/65">{org.about}</p>
          <div className="relative mt-6 flex flex-wrap gap-4 text-sm text-white/70">
            <span className="inline-flex items-center gap-1.5"><Phone size={14} /> {org.phone}</span>
            <span className="inline-flex items-center gap-1.5"><Mail size={14} /> {org.email}</span>
          </div>
        </div>
        <AirfieldMap className="h-64 lg:h-auto" points={[{ id: org.id, lat: org.lat, lng: org.lng, label: org.airfield, sub: org.name, badge: org.icao }]} selected={org.id} />
      </div>

      <h2 className="mt-12 font-display text-xl font-medium tracking-tight text-ink">{list.length} Rundflüge bei {org.name}</h2>
      {list.length ? (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((o) => <OfferCard key={o.id} offer={o} />)}
        </div>
      ) : (
        <p className="mt-4 text-sm text-mute">Aktuell keine Angebote.</p>
      )}
      <p className="mt-10 rounded-2xl border border-dashed border-line bg-white px-5 py-4 text-sm text-mute">
        Tipp für Flugschulen: Diese Seite lässt sich direkt von der eigenen Website verlinken – <span className="font-data text-ink">/flugschule/{org.slug}</span>
      </p>
    </main>
  );
}
