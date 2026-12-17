# Aviation ClearDeck – klickbarer Dummy

Klickbarer Prototyp der Flugschulverwaltung Aviation ClearDeck. Alle Daten sind Beispieldaten im Browser,
nichts wird gespeichert (Neuladen setzt alles zurück). Backend (Supabase) folgt später.

## Ausprobieren
- Auf der Anmeldeseite eine Rolle anklicken (Flugschulleitung, Fluglehrer, Flugschüler, Charterpilot).
- Unten links in der Seitenleiste lässt sich die Rolle jederzeit wechseln.

## Enthalten
Übersicht je Rolle · Reservierungen (Tagesplan je Flugzeug + Liste, Buchen mit Live-Prüfung der
Buchungsregeln, Alleinflugfreigabe, Puffer, Tageslicht) · Stornieren mit Grund · Anfragen bestätigen ·
Flüge eintragen mit Zählerstand · Flugbuch · Flugzeuge mit Wartungsampel · Technische Mängel ·
Ausbildung & Freigaben · Personen mit 3LC · Dokumente · Änderungsprotokoll · Buchungsregeln.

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
