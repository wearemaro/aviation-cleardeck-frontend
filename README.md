# Aviation ClearDeck – klickbarer Dummy

Klickbarer Prototyp der Flugschulverwaltung Aviation ClearDeck. Alle Daten sind Beispieldaten im Browser. Backend (Supabase) folgt später.

## Ausprobieren
- `/` ist der öffentliche Rundflug-Marktplatz (ohne Login): suchen, filtern, Karte, Termin anfragen, Gutschein kaufen oder einlösen (`/gutschein-einloesen`), Buchungsstatus unter `/buchung/<Code>`.
- Die Flugschul-App liegt unter `/app`. Auf der Anmeldeseite eine Person anklicken: Birte Lange (Flugschulleitung), Anna Berg (Fluglehrerin), Sara Nolte und Paul Weber (Flugschüler) oder Frank Ohm (Charterpilot).
- Unten links in der Seitenleiste lässt sich die Person jederzeit wechseln.
- Weitere Einstiege: `/konto-einrichten` (erste Anmeldung), `/wanddisplay` und `/wanddisplay/rundflugbetrieb` (Anzeige im Büro).

## Enthalten
Inhaltliche Vorlage ist der Entwurf „FlightOps Entwürfe“. Die Schulseiten spielen fest am Do, 12.11.2026 um 11:20 Uhr,
der Marktplatz rechnet mit dem echten Datum.

Heute je Person · Kalender (Tag, Woche, Monat) · Neue Buchung mit Prüfung · Rund- und Schnupperflüge · Meine Daten mit
Flugbuch · Flotte · Bordbuch · Schüler · Praxis · Debriefing · Theorie · Abrechnung · Dokumente · Mitarbeiter ·
Protokoll · Einstellungen mit Rollen und Rechten · Wanddisplay. Der Code dazu liegt in `src/features/schule/`.

**Rundflüge:** Marktplatz über alle Flugschulen + Seite je Flugschule (`/flugschule/<slug>`) · freie Slots aus dem
Tagesplan oder Wunschzeitfenster · Passagiere mit Gewichtsprüfung · Gast-Checkout · Zahlung wird reserviert und erst bei
Bestätigung abgebucht (Frist 7 Tage) · Gutscheine · Reiter „ClearDeck-Marktplatz“ unter „Rundflüge“ für die Flugschulleitung (bestätigen mit Flugzeug
und Pilot, Alternativtermin, ablehnen, wetterbedingt verschieben, Angebote, Gutscheine, Auszahlungen abzüglich Provision) ·
bestätigte Rundflüge erscheinen in der Rundflugliste. Buchungen und Angebote übersteht im Dummy einen Reload (localStorage);
„Demo-Daten zurücksetzen“ im Footer.

## Nächster Schritt: Stripe Connect
Flugschule = Connected Account · Termin: PaymentIntent mit `capture_method=manual` (reservieren), Capture bei Bestätigung,
Cancel bei Ablehnung · `application_fee_amount` = Provision · Gutschein: sofortige Zahlung · Wunschfenster weiter als 7 Tage
in der Zukunft: Zahlung ggf. erst per Link nach Bestätigung, weil die Kartenreservierung sonst verfällt.

## Lokal starten
```
npm install
npm run dev
```

## Vercel
Repository in Vercel importieren – Framework „Next.js“ wird automatisch erkannt, keine
Umgebungsvariablen nötig. Region Frankfurt (`fra1`) ist in `vercel.json` gesetzt.

## Marke
- Basis: Navy `#0B2545` · Primär: Himmelblau `#38BDF8` · Akzent: Pink `#F0247A` · Verlauf „Horizont“ Himmelblau → Violett → Pink (nur im Logo) · Schriften: Unbounded (Überschriften), Geist (Text), Geist Mono (Zeiten, Kennzeichen)
- Gelb, Rot und Grün sind für Status (Wartungsampel, gesperrt, buchbar) reserviert.
- Logo als SVG in `public/brand/` (mark, full, wordmark), Favicon in `src/app/icon.svg`.
