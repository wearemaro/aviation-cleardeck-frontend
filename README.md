# Aviation ClearDeck – klickbarer Dummy

Klickbarer Prototyp der Flugschulverwaltung Aviation ClearDeck. Alle Daten sind Beispieldaten im Browser. Backend (Supabase) folgt später.

## Ausprobieren
- `/` ist der öffentliche Rundflug-Marktplatz (ohne Login): suchen, filtern, Karte, Termin anfragen, Gutschein kaufen oder einlösen (`/gutschein-einloesen`), Buchungsstatus unter `/buchung/<Code>`.
- Die Flugschul-App liegt unter `/app`. Auf der Anmeldeseite eine Rolle anklicken (Flugschulleitung, Fluglehrer, Flugschüler, Charterpilot).
- Unten links in der Seitenleiste lässt sich die Rolle jederzeit wechseln.

## Enthalten
Übersicht je Rolle · Reservierungen (Tagesplan je Flugzeug + Liste, Buchen mit Live-Prüfung der
Buchungsregeln, Alleinflugfreigabe, Puffer, Tageslicht) · Stornieren mit Grund · Anfragen bestätigen ·
Flüge eintragen mit Zählerstand · Flugbuch · Flugzeuge mit Wartungsampel · Technische Mängel ·
Ausbildung & Freigaben · Personen mit 3LC · Dokumente · Änderungsprotokoll · Buchungsregeln.

**Rundflüge:** Marktplatz über alle Flugschulen + Seite je Flugschule (`/flugschule/<slug>`) · freie Slots aus dem
Tagesplan oder Wunschzeitfenster · Passagiere mit Gewichtsprüfung · Gast-Checkout · Zahlung wird reserviert und erst bei
Bestätigung abgebucht (Frist 7 Tage) · Gutscheine · Bereich „Rundflüge“ für die Flugschulleitung (bestätigen mit Flugzeug
und Pilot, Alternativtermin, ablehnen, wetterbedingt verschieben, Angebote, Gutscheine, Auszahlungen abzüglich Provision) ·
bestätigte Rundflüge erscheinen im Tagesplan. Buchungen und Angebote übersteht im Dummy einen Reload (localStorage);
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
- Basis: Navy `#0B2545` · Primär: Himmelblau `#38BDF8` · Akzent: Pink `#F0247A` · Verlauf „Horizont“ Himmelblau → Violett → Pink (Logo, aktive Elemente) · Schriften: Unbounded (Überschriften), Geist (Text), Geist Mono (Zeiten, Kennzeichen)
- Gelb, Rot und Grün sind für Status (Wartungsampel, gesperrt, buchbar) reserviert.
- Logo als SVG in `public/brand/` (mark, full, wordmark), Favicon in `src/app/icon.svg`.
