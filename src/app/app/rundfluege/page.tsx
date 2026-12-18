"use client";

import Link from "next/link";
import { useState } from "react";
import { Banknote, ExternalLink, Eye, EyeOff, Inbox, Link2, Pencil, Plus, Ticket, Wallet } from "lucide-react";
import { useStore } from "@/lib/store";
import { can } from "@/lib/logic";
import { organizations, type RundflugBooking, type RundflugOffer } from "@/lib/mock";
import { authDaysLeft, eur, priceSplit, wishText } from "@/lib/rundflug";
import { Badge, Button, Card, Empty, PageHeader, Segmented, Stat, Table, Td, cx } from "@/components/ui";
import { AuthDeadline, OfferModal, RequestModal, RfStatusBadge } from "@/components/RundflugAdmin";

type Tab = "anfragen" | "angebote" | "gutscheine" | "auszahlungen";

export default function RundfluegePage() {
  const { role, orgId, rundflugBookings, offers, vouchers, notify } = useStore();
  const [tab, setTab] = useState<Tab>("anfragen");
  const [filter, setFilter] = useState<"offen" | "alle">("offen");
  const [open, setOpen] = useState<RundflugBooking | null>(null);
  const [edit, setEdit] = useState<RundflugOffer | null | "neu">(null);

  if (!can.manageRundflug(role!)) {
    return <Card><Empty text="Rundflüge verwaltet die Flugschulleitung. Bestätigte Rundflüge siehst du im Tagesplan unter Reservierungen." /></Card>;
  }

  const org = organizations.find((o) => o.id === orgId)!;
  const mine = rundflugBookings.filter((b) => b.orgId === orgId);
  const pending = mine.filter((b) => b.status === "ANGEFRAGT");
  const waiting = mine.filter((b) => b.status === "ALTERNATIVE" || b.status === "VERSCHOBEN");
  const list = (filter === "offen" ? mine.filter((b) => ["ANGEFRAGT", "ALTERNATIVE", "VERSCHOBEN", "BESTAETIGT"].includes(b.status)) : mine)
    .slice()
    .sort((a, b) => (a.status === "ANGEFRAGT" ? 0 : 1) - (b.status === "ANGEFRAGT" ? 0 : 1) || authDaysLeft(a) - authDaysLeft(b));
  const myOffers = offers.filter((o) => o.orgId === orgId);
  const myVouchers = vouchers.filter((v) => v.orgId === orgId);
  const offerTitle = (id: string) => offers.find((o) => o.id === id)?.title ?? "–";

  // Umsatz: abgebuchte Buchungen (ohne Gutschein-Einlösungen) + verkaufte Gutscheine
  const charged = mine.filter((b) => b.payment.state === "ABGEBUCHT" && !b.payment.viaVoucher);
  const tx = [
    ...charged.map((b) => ({ at: b.history.find((h) => h.text.includes("abgebucht"))?.at ?? b.createdAt, what: `Rundflug ${b.code}`, sub: b.customer.name, amount: b.payment.amount, fee: b.payment.platformFee })),
    ...myVouchers.map((v) => ({ at: v.paidAt, what: `Gutschein ${v.code}`, sub: v.buyer.name, amount: v.amount, fee: v.platformFee })),
  ].sort((a, b) => b.at.localeCompare(a.at));
  const gross = tx.reduce((a, t) => a + t.amount, 0);
  const fees = tx.reduce((a, t) => a + t.fee, 0);
  const reserved = mine.filter((b) => b.payment.state === "RESERVIERT").reduce((a, b) => a + b.payment.amount, 0);

  return (
    <>
      <PageHeader
        title="Rundflüge"
        sub={`Anfragen und Angebote von ${org.name} im öffentlichen Marktplatz`}
        actions={
          <>
            <Link href={`/flugschule/${org.slug}`} target="_blank" className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2 text-sm font-medium text-ink transition hover:border-sky/50"><ExternalLink size={15} /> Öffentliche Seite</Link>
            <Button variant="accent" onClick={() => { setTab("angebote"); setEdit("neu"); }}><Plus size={16} /> Neues Angebot</Button>
          </>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat icon={<Inbox size={16} />} label="Neue Anfragen" value={pending.length} tone={pending.length ? "amber" : undefined} sub={pending.some((b) => !b.payment.viaVoucher && authDaysLeft(b) < 2) ? "Zahlungsfrist läuft bald ab" : "warten auf Bestätigung"} />
        <Stat icon={<Ticket size={16} />} label="Beim Kunden" value={waiting.length} sub="Vorschlag offen" />
        <Stat icon={<Wallet size={16} />} label="Reserviert" value={eur(reserved)} sub="noch nicht abgebucht" />
        <Stat icon={<Banknote size={16} />} label="Auszahlung" value={eur(gross - fees)} sub={`nach ${org.commissionPct} % Provision`} />
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { value: "anfragen", label: <>Anfragen {pending.length > 0 && <span className="rounded-full bg-accent px-1.5 font-data text-[10px] leading-4 text-white">{pending.length}</span>}</> },
            { value: "angebote", label: "Angebote" },
            { value: "gutscheine", label: "Gutscheine" },
            { value: "auszahlungen", label: "Auszahlungen" },
          ]}
        />
        {tab === "anfragen" && <Segmented size="sm" value={filter} onChange={setFilter} options={[{ value: "offen", label: "Offen & anstehend" }, { value: "alle", label: "Alle" }]} />}
      </div>

      {tab === "anfragen" && (
        <Card flush>
          {list.length ? (
            <ul className="divide-y divide-line">
              {list.map((b) => {
                const weight = b.passengers.reduce((a, p) => a + p.weightKg, 0);
                return (
                  <li key={b.id}>
                    <button onClick={() => setOpen(b)} className="flex w-full flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5 text-left transition hover:bg-paper/60">
                      <span className={cx("h-10 w-1 shrink-0 rounded-full", b.status === "ANGEFRAGT" ? "bg-accent" : b.status === "BESTAETIGT" ? "bg-emerald-500" : "bg-line")} />
                      <div className="w-[88px] shrink-0">
                        <div className="font-data text-[13px] font-medium text-ink">{b.code}</div>
                        <div className="text-[11px] text-mute">{b.source === "GUTSCHEIN" ? "Gutschein" : "Direkt"}</div>
                      </div>
                      <div className="min-w-0 flex-1 basis-48">
                        <div className="truncate text-sm font-medium text-ink">{offerTitle(b.offerId)}</div>
                        <div className="truncate text-xs text-mute">{b.customer.name} · {b.passengers.length} Pax · {weight} kg</div>
                      </div>
                      <div className="w-[190px] shrink-0 text-sm">
                        <div className="truncate font-medium text-ink">{b.confirmed ? new Date(b.confirmed.start).toLocaleString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : wishText(b)}</div>
                        <div className="text-[11px] text-mute">{b.confirmed ? "bestätigter Termin" : b.wish.type === "SLOT" ? "Slot gewählt" : "Wunschzeitfenster"}</div>
                      </div>
                      <div className="w-[110px] shrink-0"><AuthDeadline b={b} /></div>
                      <div className="w-[150px] shrink-0 text-right"><RfStatusBadge b={b} /></div>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <Empty text={filter === "offen" ? "Keine offenen Anfragen." : "Noch keine Rundflug-Buchungen."} />
          )}
        </Card>
      )}

      {tab === "angebote" && (
        <Card flush>
          <Table head={["Angebot", "Art", "Flugzeit", "Plätze", "Preis", "Ihr Anteil", "Sichtbar", ""]}>
            {myOffers.map((o) => (
              <OfferRow key={o.id} o={o} pct={org.commissionPct} onEdit={() => setEdit(o)} />
            ))}
          </Table>
          {!myOffers.length && <Empty text="Noch keine Angebote." />}
        </Card>
      )}

      {tab === "gutscheine" && (
        <Card flush>
          <Table head={["Code", "Angebot", "Für", "Gekauft von", "Betrag", "Gültig bis", "Status"]}>
            {myVouchers.map((v) => {
              const b = rundflugBookings.find((x) => x.id === v.redeemedBookingId);
              return (
                <tr key={v.code}>
                  <Td className="font-data">{v.code}</Td>
                  <Td>{offerTitle(v.offerId)}</Td>
                  <Td>{v.recipientName}</Td>
                  <Td className="text-mute">{v.buyer.name}</Td>
                  <Td className="tabular-nums">{eur(v.amount)}</Td>
                  <Td className="text-mute">{new Date(v.validUntil + "T00:00").toLocaleDateString("de-DE")}</Td>
                  <Td>{b ? <Badge tone="sky">eingelöst · {b.code}</Badge> : <Badge tone="green">offen</Badge>}</Td>
                </tr>
              );
            })}
          </Table>
          {!myVouchers.length && <Empty text="Noch keine Gutscheine verkauft." />}
        </Card>
      )}

      {tab === "auszahlungen" && (
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
          <Card title="Umsätze über die Plattform" flush>
            <Table head={["Datum", "Vorgang", "Betrag", "Provision", "Auszahlung"]}>
              {tx.map((t) => (
                <tr key={t.what}>
                  <Td className="text-mute">{new Date(t.at).toLocaleDateString("de-DE")}</Td>
                  <Td><div className="font-medium">{t.what}</div><div className="text-xs text-mute">{t.sub}</div></Td>
                  <Td className="tabular-nums">{eur(t.amount)}</Td>
                  <Td className="tabular-nums text-mute">− {eur(t.fee)}</Td>
                  <Td className="tabular-nums font-medium">{eur(t.amount - t.fee)}</Td>
                </tr>
              ))}
            </Table>
            {!tx.length && <Empty text="Noch keine Umsätze." />}
            <div className="flex justify-end gap-6 border-t border-line px-5 py-3 text-sm">
              <span className="text-mute">Summe {eur(gross)}</span>
              <span className="text-mute">Provision {eur(fees)}</span>
              <span className="font-semibold text-ink">Auszahlung {eur(gross - fees)}</span>
            </div>
          </Card>
          <div className="space-y-4">
            <div className={cx("rounded-2xl border p-5", org.payoutStatus === "verbunden" ? "border-emerald-200 bg-emerald-50/60" : "border-amber-200 bg-amber-50/60")}>
              <div className="flex items-center gap-2 text-[13px] font-semibold text-ink"><Link2 size={16} /> Auszahlungskonto</div>
              {org.payoutStatus === "verbunden" ? (
                <p className="mt-2 text-sm text-emerald-900">Verbunden. Auszahlungen gehen wöchentlich auf das hinterlegte Bankkonto.</p>
              ) : (
                <>
                  <p className="mt-2 text-sm text-amber-900">Noch nicht verbunden. Buchungen laufen schon, ausgezahlt wird nach der Verifizierung (Firmendaten, Bankkonto, Ausweis).</p>
                  <Button className="mt-4" onClick={() => notify("Stripe Connect wird mit dem echten Backend angebunden")}>Mit Stripe verbinden</Button>
                </>
              )}
            </div>
            <div className="rounded-2xl border border-line/80 bg-white p-5 text-sm text-mute">
              <div className="text-[13px] font-semibold text-ink">So wird abgerechnet</div>
              <ul className="mt-2 space-y-1.5">
                <li>• Kunde zahlt über die Plattform, der Betrag wird bei Anfrage nur reserviert.</li>
                <li>• Mit deiner Bestätigung wird abgebucht.</li>
                <li>• Plattform behält {org.commissionPct} % Provision, der Rest geht an {org.name}.</li>
                <li>• Gutscheine werden sofort bezahlt.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      <RequestModal booking={open} onClose={() => setOpen(null)} />
      <OfferModal offer={edit} orgId={orgId} onClose={() => setEdit(null)} />
    </>
  );
}

function OfferRow({ o, pct, onEdit }: { o: RundflugOffer; pct: number; onEdit: () => void }) {
  const { toggleOffer } = useStore();
  return (
    <tr className={cx(!o.active && "opacity-55")}>
      <Td>
        <div className="flex items-center gap-3">
          <span className="h-9 w-12 shrink-0 rounded-lg" style={{ backgroundImage: `linear-gradient(135deg, ${o.palette[0]}, ${o.palette[1]})` }} />
          <div className="min-w-0">
            <div className="font-medium text-ink">{o.title}</div>
            <div className="max-w-xs truncate text-xs text-mute">{o.aircraftType}</div>
          </div>
        </div>
      </Td>
      <Td className="text-mute">{o.category}</Td>
      <Td className="tabular-nums">{o.durationMin} Min.</Td>
      <Td className="tabular-nums">{o.maxPax} · {o.maxPayloadKg} kg</Td>
      <Td className="tabular-nums font-medium">{eur(o.price)}</Td>
      <Td className="tabular-nums text-mute">{eur(priceSplit(o.price, pct).payout)}</Td>
      <Td>
        <button onClick={() => toggleOffer(o.id)} className={cx("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition", o.active ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100" : "bg-slate-100 text-slate-600 hover:bg-slate-200")}>
          {o.active ? <><Eye size={13} /> online</> : <><EyeOff size={13} /> offline</>}
        </button>
      </Td>
      <Td>
        <div className="flex justify-end gap-1">
          <Link href={`/rundflug/${o.id}`} target="_blank" className="grid h-8 w-8 place-items-center rounded-lg text-mute hover:bg-slate-100 hover:text-ink" title="Öffentlich ansehen"><ExternalLink size={15} /></Link>
          <button onClick={onEdit} className="grid h-8 w-8 place-items-center rounded-lg text-mute hover:bg-slate-100 hover:text-ink" title="Bearbeiten"><Pencil size={15} /></button>
        </div>
      </Td>
    </tr>
  );
}
