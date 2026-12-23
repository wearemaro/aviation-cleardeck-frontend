import { aircraft, offers as startOffers, persons, rundflugBookings, type RundflugBooking, type RundflugOffer } from "@/lib/mock";
import { PERSIST_KEY, SCHULE } from "@/lib/konstanten";

const stunden = (iso: string) => Number(iso.slice(11, 13)) + Number(iso.slice(14, 16)) / 60;

/** Bestätigte Marktplatz-Buchungen als Rundflüge für Rundflugliste und Kalender. Offene Anfragen haben noch keinen festen Termin und stehen nur im Reiter „Marktplatz“. */
export function marktplatzFluege() {
  let bookings: RundflugBooking[] = rundflugBookings;
  let offers: RundflugOffer[] = startOffers;
  try {
    const s = JSON.parse(localStorage.getItem(PERSIST_KEY) || "null");
    if (s?.rundflugBookings) bookings = s.rundflugBookings;
    if (s?.offers) offers = s.offers;
  } catch {}
  return bookings.flatMap((b) => {
    const o = offers.find((x) => x.id === b.offerId);
    if (b.orgId !== SCHULE || b.status !== "BESTAETIGT" || !b.confirmed || !o) return [];
    const c = b.confirmed;
    const s = stunden(c.start);
    const pilot = persons.find((p) => p.id === c.pilotId)?.code ?? null;
    return [{
      id: "m" + b.id, dk: c.start.slice(0, 10), s, e: Math.min(24, s + Math.ceil((o.durationMin + 30) / 15) / 4),
      kind: o.title.includes("Schnupper") ? "Schnupperflug" : "Rundflug", gast: b.customer.name, pax: b.passengers.length, dur: o.durationMin,
      prov: "cleardeck", code: b.code, phone: b.customer.phone, mail: b.customer.email, art: o.title, note: b.note,
      price: b.payment.viaVoucher ? null : b.payment.amount,
      ac: aircraft.find((a) => a.id === c.aircraftId)?.reg.replace("D-", "") ?? "EXMA",
      pilot, asked: pilot ? [pilot] : [], st: "kommend",
    }];
  });
}
