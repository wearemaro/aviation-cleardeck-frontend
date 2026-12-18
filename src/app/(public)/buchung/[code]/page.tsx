"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Ban, CalendarCheck, CheckCircle2, CloudRain, CreditCard, Gift, Hourglass, Mail, MapPin, Phone, Plane, Undo2, Users } from "lucide-react";
import { useStore } from "@/lib/store";
import { organizations, type RundflugBooking } from "@/lib/mock";
import { AUTH_DAYS, authDaysLeft, authLeftText, eur, fmtSlot, paymentLabel, statusLabel, wishText } from "@/lib/rundflug";
import { cx } from "@/components/ui";
import { OfferArt } from "@/components/public/offer";
import { NotFound } from "@/components/public/NotFound";

export default function StatusWrapper() {
  return <Suspense><StatusPage /></Suspense>;
}

const tone: Record<RundflugBooking["status"], string> = {
  ANGEFRAGT: "bg-amber-50 text-amber-800 ring-amber-600/20",
  ALTERNATIVE: "bg-accent/10 text-accent-600 ring-accent/25",
  VERSCHOBEN: "bg-accent/10 text-accent-600 ring-accent/25",
  BESTAETIGT: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  DURCHGEFUEHRT: "bg-slate-100 text-slate-700 ring-black/5",
  ABGELEHNT: "bg-red-50 text-red-700 ring-red-600/20",
  STORNIERT: "bg-red-50 text-red-700 ring-red-600/20",
};

function StatusPage() {
  const { code } = useParams<{ code: string }>();
  const fresh = useSearchParams().get("neu");
  const { rundflugBookings, offers, persons, aircraft, acceptProposal, declineProposal } = useStore();
  const b = rundflugBookings.find((x) => x.code === code);
  if (!b) return <NotFound text="Zu diesem Code gibt es keine Buchung." />;
  const offer = offers.find((o) => o.id === b.offerId)!;
  const org = organizations.find((o) => o.id === b.orgId)!;
  const pilot = b.confirmed && persons.find((p) => p.id === b.confirmed!.pilotId);
  const plane = b.confirmed && aircraft.find((a) => a.id === b.confirmed!.aircraftId);
  const left = authDaysLeft(b);

  const steps = [
    { t: "Anfrage gesendet", done: true },
    { t: "Bestätigung durch die Flugschule", done: ["BESTAETIGT", "DURCHGEFUEHRT"].includes(b.status), wait: ["ANGEFRAGT", "ALTERNATIVE", "VERSCHOBEN"].includes(b.status), fail: ["ABGELEHNT", "STORNIERT"].includes(b.status) },
    { t: "Rundflug", done: b.status === "DURCHGEFUEHRT" },
  ];

  return (
    <main className="mx-auto max-w-5xl animate-rise px-4 py-8 sm:px-8">
      {fresh && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-900">
          <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-600" />
          <div>
            <div className="font-semibold">Danke, {b.customer.name.split(" ")[0]}! Deine Anfrage ist bei {org.name}.</div>
            <div className="mt-0.5">Diesen Statuslink schicken wir dir auch an {b.customer.email}. Du brauchst kein Konto.</div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="font-data text-xs uppercase tracking-[0.14em] text-mute">Buchung {b.code}</div>
          <h1 className="mt-1 text-2xl font-medium tracking-tight text-ink sm:text-3xl">{offer.title}</h1>
          <div className="mt-1 text-sm text-mute">{org.name} · {org.airfield}</div>
        </div>
        <span className={cx("inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ring-1 ring-inset", tone[b.status])}>{statusLabel[b.status]}</span>
      </div>

      {/* Fortschritt */}
      <ol className="mt-6 grid grid-cols-3 gap-2">
        {steps.map((s, i) => (
          <li key={s.t} className="min-w-0">
            <div className={cx("h-1.5 rounded-full", s.done ? "bg-horizon" : s.fail ? "bg-red-400" : s.wait ? "animate-pulse bg-amber-300" : "bg-line")} />
            <div className={cx("mt-2 truncate text-xs font-medium", s.done ? "text-ink" : "text-mute")}>{i + 1}. {s.t}</div>
          </li>
        ))}
      </ol>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          {/* Hauptmeldung je Status */}
          {b.status === "ANGEFRAGT" && (
            <Panel icon={<Hourglass size={20} />} title="Wartet auf Bestätigung" tint="amber">
              <p>{org.name} prüft Flugzeug, Pilot und Wetterplanung für deinen Wunsch: <strong>{wishText(b)}</strong>. Du bekommst eine E-Mail, sobald der Termin fest ist.</p>
              {!b.payment.viaVoucher && <p className="mt-2">Bis dahin sind {eur(b.payment.amount)} auf deiner Karte nur reserviert ({authLeftText(b)}).</p>}
            </Panel>
          )}
          {(b.status === "ALTERNATIVE" || b.status === "VERSCHOBEN") && b.proposal && (
            <Panel icon={b.status === "VERSCHOBEN" ? <CloudRain size={20} /> : <CalendarCheck size={20} />} title={b.status === "VERSCHOBEN" ? "Wetterbedingt verschoben – neuer Termin" : "Neuer Terminvorschlag"} tint="accent">
              <p>{b.status === "VERSCHOBEN" ? `Leider lässt das Wetter den Flug nicht zu. ${org.name} schlägt vor:` : `Dein Wunschtermin klappt leider nicht. ${org.name} schlägt vor:`}</p>
              <div className="my-4 rounded-xl bg-white px-4 py-3 font-display text-lg font-medium text-ink ring-1 ring-line">{fmtSlot(b.proposal.start)}</div>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => acceptProposal(b.id)} className="bg-cta glow-cta inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white">
                  <CalendarCheck size={16} /> Termin annehmen{b.payment.state === "RESERVIERT" ? ` · ${eur(b.payment.amount)} abbuchen` : ""}
                </button>
                <button onClick={() => declineProposal(b.id)} className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-medium text-ink hover:border-red-300 hover:text-red-700">
                  <Undo2 size={15} /> {b.payment.viaVoucher ? "Ablehnen, Gutschein behalten" : b.payment.state === "ABGEBUCHT" ? "Ablehnen & Geld zurück" : "Ablehnen & Reservierung freigeben"}
                </button>
              </div>
            </Panel>
          )}
          {b.status === "BESTAETIGT" && b.confirmed && (
            <Panel icon={<CheckCircle2 size={20} />} title="Dein Rundflug ist bestätigt" tint="green">
              <div className="font-display text-xl font-medium text-ink">{fmtSlot(b.confirmed.start)}</div>
              <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                <span className="inline-flex items-center gap-2"><MapPin size={15} /> Treffpunkt {org.airfield}, 15 Min. vorher</span>
                <span className="inline-flex items-center gap-2"><Plane size={15} /> {plane?.type} · <span className="font-data">{plane?.reg}</span></span>
                {pilot && <span className="inline-flex items-center gap-2"><Users size={15} /> Pilot: {pilot.firstName} {pilot.lastName}</span>}
              </div>
              <p className="mt-3 text-sm">Bei schlechtem Wetter meldet sich die Flugschule und schlägt einen neuen Termin vor.</p>
            </Panel>
          )}
          {b.status === "DURCHGEFUEHRT" && <Panel icon={<Plane size={20} />} title="Schön, dass du mitgeflogen bist!" tint="slate"><p>Wir hoffen, du hattest einen tollen Flug mit {org.name}.</p></Panel>}
          {b.status === "ABGELEHNT" && (
            <Panel icon={<Ban size={20} />} title="Die Flugschule kann diesen Wunsch leider nicht erfüllen" tint="red">
              {b.rejectReason && <p>Grund: {b.rejectReason}</p>}
              <p className="mt-2">{b.payment.viaVoucher ? "Dein Gutschein ist weiterhin gültig und kann erneut eingelöst werden." : "Die Reservierung auf deiner Karte wurde freigegeben – es wurde nichts abgebucht."}</p>
              <Link href={b.payment.viaVoucher && b.voucherCode ? `/gutschein-einloesen?code=${b.voucherCode}` : `/rundflug/${offer.id}`} className="mt-3 inline-block font-medium text-accent">{b.payment.viaVoucher ? "Anderen Termin wählen" : "Anderen Termin anfragen"} →</Link>
            </Panel>
          )}
          {b.status === "STORNIERT" && <Panel icon={<Undo2 size={20} />} title="Storniert" tint="slate"><p>{b.history.at(-1)?.text}</p></Panel>}

          {/* Verlauf */}
          <section className="rounded-2xl border border-line/80 bg-white p-5">
            <h2 className="text-sm font-semibold text-ink">Verlauf</h2>
            <ol className="mt-4 space-y-3 border-l border-line pl-4">
              {[...b.history].reverse().map((h, i) => (
                <li key={i} className="relative">
                  <span className={cx("absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-white", i === 0 ? "bg-accent" : "bg-line")} />
                  <div className="text-sm text-ink">{h.text}</div>
                  <div className="font-data text-[11px] text-mute">{new Date(h.at).toLocaleString("de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</div>
                </li>
              ))}
            </ol>
          </section>

          <p className="rounded-2xl border border-dashed border-line bg-white px-5 py-4 text-sm text-mute">
            <span className="font-medium text-ink">Demo:</span> Als Flugschulleitung <Link href="/app/rundfluege" className="font-medium text-accent underline-offset-2 hover:underline">anmelden und die Anfrage bearbeiten</Link> – danach ändert sich diese Seite.
          </p>
        </div>

        <aside className="space-y-4">
          <div className="overflow-hidden rounded-2xl border border-line/80 bg-white">
            <OfferArt offer={offer} className="h-24" />
            <dl className="space-y-2 p-4 text-sm">
              <div className="flex justify-between gap-3"><dt className="text-mute">Wunsch</dt><dd className="text-right font-medium">{wishText(b)}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-mute">Passagiere</dt><dd className="text-right font-medium">{b.passengers.map((p) => p.name.split(" ")[0]).join(", ")}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-mute">Flugzeit</dt><dd className="font-medium">{offer.durationMin} Min.</dd></div>
            </dl>
          </div>
          <div className="rounded-2xl border border-line/80 bg-white p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink">{b.payment.viaVoucher ? <Gift size={16} /> : <CreditCard size={16} />} Zahlung</div>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="font-display text-xl font-medium">{eur(b.payment.amount)}</span>
              <span className={cx("rounded-full px-2 py-0.5 text-xs font-medium", b.payment.state === "ABGEBUCHT" ? "bg-emerald-50 text-emerald-700" : b.payment.state === "RESERVIERT" ? "bg-amber-50 text-amber-800" : "bg-slate-100 text-slate-700")}>
                {b.payment.viaVoucher ? "per Gutschein" : paymentLabel[b.payment.state]}
              </span>
            </div>
            {b.payment.state === "RESERVIERT" && (
              <>
                <div className="mt-3 h-1.5 rounded-full bg-slate-100"><div className="h-1.5 rounded-full bg-amber-400" style={{ width: `${Math.max(4, (left / AUTH_DAYS) * 100)}%` }} /></div>
                <p className="mt-1.5 text-xs text-mute">Reservierung hält {authLeftText(b)}. Abgebucht wird erst bei Bestätigung.</p>
              </>
            )}
          </div>
          <div className="rounded-2xl border border-line/80 bg-white p-4 text-sm">
            <div className="font-semibold text-ink">{org.name}</div>
            <div className="mt-2 space-y-1.5 text-mute">
              <div className="flex items-center gap-2"><Phone size={14} /> {org.phone}</div>
              <div className="flex items-center gap-2"><Mail size={14} /> {org.email}</div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}

function Panel({ icon, title, tint, children }: { icon: React.ReactNode; title: string; tint: "amber" | "accent" | "green" | "red" | "slate"; children: React.ReactNode }) {
  const t = { amber: "border-amber-200 bg-amber-50/60 [&_.ic]:bg-amber-100 [&_.ic]:text-amber-700", accent: "border-accent/30 bg-accent/[0.04] [&_.ic]:bg-accent/10 [&_.ic]:text-accent", green: "border-emerald-200 bg-emerald-50/60 [&_.ic]:bg-emerald-100 [&_.ic]:text-emerald-700", red: "border-red-200 bg-red-50/60 [&_.ic]:bg-red-100 [&_.ic]:text-red-600", slate: "border-line bg-white [&_.ic]:bg-paper [&_.ic]:text-mute" }[tint];
  return (
    <section className={cx("rounded-2xl border p-5", t)}>
      <div className="flex items-center gap-3">
        <span className="ic grid h-10 w-10 shrink-0 place-items-center rounded-xl">{icon}</span>
        <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
      </div>
      <div className="mt-3 text-sm leading-relaxed text-ink/80">{children}</div>
    </section>
  );
}
