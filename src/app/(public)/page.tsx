"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, BadgeCheck, CalendarClock, CreditCard, Gift, List, Map as MapIcon, MapPin, Search, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { organizations, type RundflugCategory } from "@/lib/mock";
import { eur } from "@/lib/rundflug";
import { LoginSky } from "@/components/LoginSky";
import { Segmented, Select, cx } from "@/components/ui";
import { OfferCard } from "@/components/public/offer";
import { AirfieldMap, type MapPoint } from "@/components/public/AirfieldMap";

type Cat = "Alle" | RundflugCategory;
const priceOpts = [
  { value: 0, label: "Jeder Preis" },
  { value: 150, label: "bis 150 €" },
  { value: 250, label: "bis 250 €" },
  { value: 350, label: "bis 350 €" },
];
const durOpts = [
  { value: "alle", label: "Jede Dauer" },
  { value: "kurz", label: "bis 30 Min." },
  { value: "mittel", label: "31–60 Min." },
  { value: "lang", label: "über 60 Min." },
] as const;
type Dur = (typeof durOpts)[number]["value"];
const sortOpts = [
  { value: "empfohlen", label: "Empfohlen" },
  { value: "preis", label: "Preis aufsteigend" },
  { value: "dauer", label: "Längste zuerst" },
] as const;
type Sort = (typeof sortOpts)[number]["value"];

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export default function Marketplace() {
  const { offers } = useStore();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Cat>("Alle");
  const [maxPrice, setMaxPrice] = useState(0);
  const [dur, setDur] = useState<Dur>("alle");
  const [sort, setSort] = useState<Sort>("empfohlen");
  const [airfield, setAirfield] = useState<string | undefined>();
  const [hover, setHover] = useState<string | undefined>();
  const [mobileView, setMobileView] = useState<"liste" | "karte">("liste");

  const active = offers.filter((o) => o.active);
  const list = useMemo(() => {
    const nq = norm(q.trim());
    const r = active.filter((o) => {
      const org = organizations.find((x) => x.id === o.orgId)!;
      if (airfield && o.orgId !== airfield) return false;
      if (cat !== "Alle" && o.category !== cat) return false;
      if (maxPrice && o.price > maxPrice) return false;
      if (dur === "kurz" && o.durationMin > 30) return false;
      if (dur === "mittel" && (o.durationMin <= 30 || o.durationMin > 60)) return false;
      if (dur === "lang" && o.durationMin <= 60) return false;
      if (nq && !norm([o.title, o.teaser, ...o.highlights, org.name, org.city, org.airfield, org.icao].join(" ")).includes(nq)) return false;
      return true;
    });
    if (sort === "preis") r.sort((a, b) => a.price - b.price);
    if (sort === "dauer") r.sort((a, b) => b.durationMin - a.durationMin);
    return r;
  }, [active, q, cat, maxPrice, dur, sort, airfield]);

  // Karte zeigt alle Flugplätze mit passenden Angeboten (ohne Flugplatz-Filter, damit man umschalten kann)
  const points: MapPoint[] = useMemo(() => {
    const ids = new Set(list.map((o) => o.orgId));
    if (airfield) ids.add(airfield);
    return organizations.filter((o) => ids.has(o.id) || (!list.length && active.some((x) => x.orgId === o.id))).map((o) => {
      const os = active.filter((x) => x.orgId === o.id);
      return { id: o.id, lat: o.lat, lng: o.lng, label: `${o.city} · ${o.icao}`, sub: `${o.name} · ${os.length} Angebot${os.length > 1 ? "e" : ""}`, badge: `ab ${Math.min(...os.map((x) => x.price))} €` };
    });
  }, [list, active, airfield]);

  const selOrg = organizations.find((o) => o.id === airfield);
  const cities = [...new Set(organizations.map((o) => o.city))];
  const reset = () => { setQ(""); setCat("Alle"); setMaxPrice(0); setDur("alle"); setAirfield(undefined); };

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden bg-night pb-28 pt-32 text-white sm:pt-40">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="absolute -left-24 -top-24 h-[28rem] w-[28rem] rounded-full bg-sky opacity-25 blur-[90px]" />
          <div className="absolute -bottom-40 right-[-6rem] h-[30rem] w-[30rem] rounded-full bg-accent opacity-25 blur-[100px]" />
        </div>
        <LoginSky />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-8">
          <div className="max-w-3xl animate-rise">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 font-data text-[10.5px] uppercase tracking-[0.16em] text-white/60">
              <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_8px_2px_rgba(240,36,122,0.7)]" /> {organizations.length} Flugschulen · {active.length} Rundflüge
            </span>
            <h1 className="mt-6 text-4xl font-medium leading-[1.08] tracking-tight sm:text-6xl">
              Deutschland von oben. <span className="text-horizon">Direkt bei der Flugschule buchen.</span>
            </h1>
            <p className="mt-5 max-w-xl text-white/60 sm:text-lg">Rundflüge über Städte, Küsten und Berge – mit erfahrenen Piloten. Termin anfragen oder als Gutschein verschenken.</p>
          </div>
          <form
            onSubmit={(e) => { e.preventDefault(); document.getElementById("angebote")?.scrollIntoView({ behavior: "smooth" }); }}
            className="ring-horizon mt-10 flex max-w-2xl animate-pop items-center gap-2 rounded-2xl bg-white/[0.07] p-2 backdrop-blur-xl"
          >
            <Search size={18} className="ml-3 shrink-0 text-white/50" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Stadt, Flugplatz oder Sehenswürdigkeit – z. B. Hamburg, EDHE, Alpen" className="min-w-0 flex-1 bg-transparent px-1 py-2.5 text-[15px] text-white outline-none placeholder:text-white/35" />
            <button className="bg-cta glow-cta shrink-0 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110">Suchen</button>
          </form>
          <div className="mt-4 flex flex-wrap gap-2">
            {cities.slice(0, 6).map((c) => (
              <button key={c} onClick={() => { setQ(c); document.getElementById("angebote")?.scrollIntoView({ behavior: "smooth" }); }} className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/55 transition hover:border-white/30 hover:text-white">{c}</button>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Vertrauen ---------- */}
      <section className="relative z-10 mx-auto -mt-12 max-w-7xl px-4 sm:px-8">
        <div className="grid gap-3 rounded-2xl border border-line/80 bg-white p-3 shadow-[0_24px_60px_-34px_rgba(11,37,69,0.45)] sm:grid-cols-3">
          {[
            { i: <CreditCard size={18} />, t: "Erst zahlen, wenn's fix ist", s: "Der Betrag wird nur reserviert und erst abgebucht, wenn die Flugschule deinen Termin bestätigt." },
            { i: <CalendarClock size={18} />, t: "Wetter? Kein Problem", s: "Sagt die Flugschule wegen Wetter ab, bekommst du direkt einen neuen Terminvorschlag." },
            { i: <Gift size={18} />, t: "Gutschein sofort", s: "Als PDF zum Ausdrucken, bis zu 3 Jahre gültig. Der Beschenkte wählt den Termin selbst." },
          ].map((x) => (
            <div key={x.t} className="flex gap-3 rounded-xl p-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sky/10 text-sky-600">{x.i}</span>
              <div>
                <div className="text-sm font-semibold text-ink">{x.t}</div>
                <div className="mt-0.5 text-[13px] leading-snug text-mute">{x.s}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Angebote ---------- */}
      <section id="angebote" className="mx-auto max-w-7xl scroll-mt-4 px-4 pt-16 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-medium tracking-tight text-ink sm:text-3xl">Rundflüge finden</h2>
            <p className="mt-1 text-sm text-mute">{list.length} {list.length === 1 ? "Angebot" : "Angebote"}{selOrg ? ` in ${selOrg.city}` : q ? ` für „${q}“` : " in ganz Deutschland"}</p>
          </div>
          <Segmented className="lg:hidden" size="sm" value={mobileView} onChange={setMobileView} options={[{ value: "liste", label: "Liste", icon: <List size={13} /> }, { value: "karte", label: "Karte", icon: <MapIcon size={13} /> }]} />
        </div>

        <div className="sticky top-0 z-20 -mx-4 mt-5 border-b border-line/60 bg-paper/85 px-4 py-3 backdrop-blur-xl sm:-mx-8 sm:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <Segmented size="sm" value={cat} onChange={setCat} options={(["Alle", "Motorflug", "Hubschrauber", "Segelflug", "UL"] as Cat[]).map((c) => ({ value: c, label: c === "UL" ? "Ultraleicht" : c }))} />
            <div className="w-36"><Select value={maxPrice} onChange={setMaxPrice} options={priceOpts} /></div>
            <div className="w-36"><Select value={dur} onChange={setDur} options={durOpts.map((d) => ({ value: d.value, label: d.label }))} /></div>
            <div className="w-44"><Select value={sort} onChange={setSort} options={sortOpts.map((d) => ({ value: d.value, label: d.label }))} /></div>
            {selOrg && (
              <button onClick={() => setAirfield(undefined)} className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-xs font-medium text-white">
                <MapPin size={12} /> {selOrg.airfield} <X size={13} />
              </button>
            )}
            {(q || cat !== "Alle" || maxPrice || dur !== "alle" || airfield) && <button onClick={reset} className="text-xs font-medium text-mute underline-offset-2 hover:text-ink hover:underline">Filter zurücksetzen</button>}
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_420px]">
          <div className={cx(mobileView === "karte" && "hidden lg:block")}>
            {list.length ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {list.map((o) => <OfferCard key={o.id} offer={o} active={hover === o.orgId || airfield === o.orgId} onHover={setHover} />)}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-16 text-center">
                <p className="text-sm text-mute">Keine Rundflüge zu diesen Filtern.</p>
                <button onClick={reset} className="mt-3 text-sm font-medium text-accent">Alle Angebote zeigen</button>
              </div>
            )}
          </div>
          <div className={cx("lg:block", mobileView === "liste" && "hidden")}>
            <div className="sticky top-20">
              <AirfieldMap className="h-[480px] lg:h-[calc(100vh-7rem)] lg:max-h-[680px]" points={points} selected={airfield} hover={hover} onSelect={(id) => setAirfield((a) => (a === id ? undefined : id))} />
              <p className="mt-2 text-xs text-mute">Klick auf einen Flugplatz filtert die Angebote.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- So geht's ---------- */}
      <section id="so-gehts" className="mx-auto max-w-7xl scroll-mt-20 px-4 pt-24 sm:px-8">
        <h2 className="font-display text-2xl font-medium tracking-tight text-ink sm:text-3xl">So funktioniert&apos;s</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-4">
          {[
            { t: "Rundflug wählen", s: "Angebot aussuchen – nach Ort, Preis oder Flugzeugtyp." },
            { t: "Termin anfragen", s: "Freien Slot wählen oder ein Wunschzeitfenster angeben. Passagiere mit Gewicht eintragen." },
            { t: "Betrag reservieren", s: "Deine Karte wird nur vorgemerkt. Abgebucht wird erst bei Bestätigung." },
            { t: "Abheben", s: "Die Flugschule bestätigt, teilt einen Piloten zu und erwartet dich am Flugplatz." },
          ].map((x, i) => (
            <li key={x.t} className="relative rounded-2xl border border-line/80 bg-white p-5">
              <span className="bg-horizon grid h-8 w-8 place-items-center rounded-full font-data text-xs font-semibold text-white">{i + 1}</span>
              <div className="mt-4 text-[15px] font-semibold text-ink">{x.t}</div>
              <p className="mt-1 text-sm leading-relaxed text-mute">{x.s}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- Gutschein + Flugschulen ---------- */}
      <section className="mx-auto grid max-w-7xl gap-6 px-4 pt-16 sm:px-8 lg:grid-cols-2">
        <div className="relative overflow-hidden rounded-3xl bg-night p-8 text-white">
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-accent opacity-30 blur-[80px]" />
          <Gift size={28} className="relative text-accent" />
          <h3 className="relative mt-5 font-display text-2xl font-medium tracking-tight">Einen Rundflug verschenken</h3>
          <p className="relative mt-2 max-w-md text-white/60">Jedes Angebot gibt es auch als Gutschein. Sofort als PDF, der Beschenkte wählt den Termin später selbst.</p>
          <div className="relative mt-6 flex flex-wrap gap-2">
            <a href="#angebote" className="bg-cta glow-cta inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold">Angebot wählen <ArrowRight size={15} /></a>
            <Link href="/gutschein-einloesen" className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-4 py-2.5 text-sm font-medium text-white/80 hover:border-white/30">Gutschein einlösen</Link>
          </div>
        </div>
        <div id="flugschulen" className="relative scroll-mt-20 overflow-hidden rounded-3xl border border-line/80 bg-white p-8">
          <BadgeCheck size={28} className="text-sky-600" />
          <h3 className="mt-5 font-display text-2xl font-medium tracking-tight text-ink">Sie bieten Rundflüge an?</h3>
          <p className="mt-2 max-w-md text-mute">Angebote einstellen, Anfragen im selben Tagesplan wie Flugstunden bestätigen, Auszahlung automatisch abzüglich {organizations[0].commissionPct} % Provision.</p>
          <ul className="mt-4 space-y-1.5 text-sm text-ink">
            {["Keine Grundgebühr – nur Provision pro Buchung", "Eigene Buchungsseite zum Verlinken", "Wetterverschiebung mit einem Klick"].map((t) => (
              <li key={t} className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-accent" />{t}</li>
            ))}
          </ul>
          <Link href="/app" className="mt-6 inline-flex items-center gap-1.5 rounded-xl bg-night px-4 py-2.5 text-sm font-medium text-white hover:bg-navy">Zur Flugschul-App <ArrowRight size={15} /></Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-8">
        <h2 className="font-display text-xl font-medium tracking-tight text-ink">Alle Flugschulen</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {organizations.map((o) => {
            const os = active.filter((x) => x.orgId === o.id);
            return (
              <Link key={o.id} href={`/flugschule/${o.slug}`} className="group flex items-center gap-3 rounded-2xl border border-line/80 bg-white p-4 transition hover:border-sky/50">
                <span className="bg-horizon grid h-10 w-10 shrink-0 place-items-center rounded-xl font-data text-[11px] font-semibold text-white">{o.icao.slice(2)}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-ink">{o.name}</span>
                  <span className="block truncate text-xs text-mute">{o.airfield} · {os.length} Angebot{os.length === 1 ? "" : "e"}{os.length ? ` ab ${eur(Math.min(...os.map((x) => x.price)))}` : ""}</span>
                </span>
                <ArrowRight size={15} className="text-mute transition group-hover:translate-x-0.5 group-hover:text-accent" />
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
