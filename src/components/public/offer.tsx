"use client";

import Link from "next/link";
import { Clock, MapPin, Users } from "lucide-react";
import { organizations, type RundflugOffer } from "@/lib/mock";
import { eur } from "@/lib/rundflug";
import { cx } from "@/components/ui";

const PLANE = "M15 0 C15 -1.3 13 -2 11 -2 L4 -2 L-2 -12 L-6 -12 L-2.5 -2 L-10 -2 L-13 -6 L-16 -6 L-14 0 L-16 6 L-13 6 L-10 2 L-2.5 2 L-6 12 L-2 12 L4 2 L11 2 C13 2 15 1.3 15 0 Z";

function seed(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

/** Bildfläche eines Angebots: Farbverlauf, Höhenlinien und eine gestrichelte Flugroute – statt Foto. */
export function OfferArt({ offer, className, big }: { offer: RundflugOffer; className?: string; big?: boolean }) {
  const h = seed(offer.id);
  const y1 = 150 + (h % 60);
  const y2 = 40 + ((h >> 4) % 70);
  const route = `M -10 ${y1} C 110 ${y1 - 90}, 190 ${y2 + 120}, 410 ${y2}`;
  return (
    <div className={cx("relative overflow-hidden", className)} style={{ backgroundImage: `linear-gradient(135deg, ${offer.palette[0]} 0%, ${offer.palette[1]} 100%)` }}>
      <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M -20 ${60 + i * 38 + (h % 9)} C 100 ${30 + i * 40}, 260 ${100 + i * 30}, 420 ${50 + i * 36}`} fill="none" stroke="white" strokeOpacity={0.09} strokeWidth="1" />
        ))}
        <path d={route} fill="none" stroke="white" strokeOpacity="0.85" strokeWidth="1.6" strokeDasharray="3 7" />
        <circle cx="-10" cy={y1} r="5" fill="white" />
        <g transform={`translate(300 ${y2 + 18}) rotate(-24) scale(${big ? 1.3 : 1})`}>
          <path d={PLANE} fill="white" />
        </g>
      </svg>
      <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
      <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-medium text-ink backdrop-blur">{offer.category}</span>
      <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 font-data text-[11px] font-medium text-white"><Clock size={12} /> {offer.durationMin} Min. Flugzeit</span>
    </div>
  );
}

export function OfferCard({ offer, active, onHover }: { offer: RundflugOffer; active?: boolean; onHover?: (orgId?: string) => void }) {
  const org = organizations.find((o) => o.id === offer.orgId)!;
  return (
    <Link
      href={`/rundflug/${offer.id}`}
      onMouseEnter={() => onHover?.(offer.orgId)}
      onMouseLeave={() => onHover?.(undefined)}
      className={cx(
        "group flex flex-col overflow-hidden rounded-2xl border bg-white shadow-[0_1px_2px_rgba(11,22,38,0.04)] transition hover:-translate-y-0.5 hover:shadow-[0_20px_44px_-26px_rgba(11,37,69,0.45)]",
        active ? "border-accent/60 ring-4 ring-accent/10" : "border-line/80"
      )}
    >
      <OfferArt offer={offer} className="h-36" />
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-1.5 text-xs text-mute">
          <MapPin size={12} className="shrink-0" />
          <span className="truncate">{org.name}</span>
          <span className="font-data text-[10.5px] text-mute/80">· {org.icao}</span>
        </div>
        <h3 className="mt-1.5 text-[15px] font-semibold leading-snug tracking-tight text-ink">{offer.title}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-mute">{offer.teaser}</p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <span className="inline-flex items-center gap-1 text-xs text-mute"><Users size={13} /> bis {offer.maxPax} {offer.maxPax > 1 ? "Personen" : "Person"}</span>
          <span className="text-right leading-none">
            <span className="block font-display text-lg font-medium text-ink">{eur(offer.price)}</span>
            <span className="text-[10.5px] text-mute">pro Flug</span>
          </span>
        </div>
      </div>
    </Link>
  );
}

/** Schrittanzeige im Checkout. */
export function Stepper({ steps, current, onJump }: { steps: string[]; current: number; onJump?: (i: number) => void }) {
  return (
    <ol className="flex items-center gap-2 overflow-x-auto pb-1">
      {steps.map((s, i) => (
        <li key={s} className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            disabled={i >= current || !onJump}
            onClick={() => onJump?.(i)}
            className={cx("inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[13px] font-medium transition", i === current ? "bg-night text-white" : i < current ? "bg-white text-ink ring-1 ring-line hover:ring-sky/60" : "text-mute")}
          >
            <span className={cx("grid h-5 w-5 place-items-center rounded-full font-data text-[10.5px]", i === current ? "bg-horizon text-white" : i < current ? "bg-emerald-500 text-white" : "bg-line text-mute")}>{i < current ? "✓" : i + 1}</span>
            {s}
          </button>
          {i < steps.length - 1 && <span className="h-px w-6 bg-line" />}
        </li>
      ))}
    </ol>
  );
}
