// @ts-nocheck – Prototyp-Logik aus den Entwürfen, bewusst ohne strenge Typen
"use client";

import { Fragment } from "react";
import { css, liste } from "./Seite";
import { Verweis } from "./Verweis";
import { Gemeinsam } from "./gemeinsam";

export default class Einstellungen extends Gemeinsam {
  constructor(props) {
    super(props);
    this.state = { grp: { flugarten: 'rundfluege', abrechnung: 'abrechnung', ausbildung: 'ausbildung' }[this.wahlVon('', ['flugarten', 'abrechnung', 'ausbildung'])] || 'buchung', fa: this.flugArten(), ar: this.abrRegeln(), ed: null, fragen: false, q: null, vals: {}, planes: {}, toast: '' };
  }

  renderVals() {
    const S = this.state;
    const set = (o) => () => this.setState(Object.assign({ toast: '' }, o));
    // Zeile: [id, Name, Hilfe, Art (seg | val), Optionen oder Wert, p = Vorschlag, Fragen-Nummern]
    // Bei seg ist die erste Option der Standard.
    const AR = S.ar, rundF = AR.kunde.rundflug === 'Flugzeit', schnF = AR.kunde.schnupper === 'Flugzeit';
    const abrRund = rundF && schnF ? 'Nach Flugminuten zum Festpreis: 30 Minuten heißt 30 Minuten in der Luft.' : (rundF || schnF ? 'Rundflüge nach ' + (rundF ? 'Flugminuten' : 'Blockzeit') + ', Schnupperflüge nach ' + (schnF ? 'Flugminuten' : 'Blockzeit') + ', beide zum Festpreis.' : 'Nach Blockzeit zum Festpreis.');
    const G = [
      ['schule', 'Flugschule', [
        ['name', 'Name', '', 'val', 'Flugschule Musterhafen', '', []],
        ['tz', 'Zeitzone', 'Flugbuch und Bordbuch immer in UTC.', 'val', 'Europe/Berlin', '', []],
        ['home', 'Heimatflugplatz', 'Daraus berechnet ClearDeck Sonnenaufgang, Sonnenuntergang und Dämmerung.', 'val', 'Musterhafen (EDXX)', '', []],
        ['buendeln', 'Erinnerungen bündeln', 'Zum Beispiel „4 Versicherungen laufen ab“ statt vier Meldungen.', 'seg', ['Bündeln', 'Einzeln'], 'p', []]
      ], ['Erinnerungen an ablaufende Nachweise 90, 60, 30, 14 und 7 Tage vorher, im System und per E-Mail.'], ''],
      ['buchung', 'Buchung', [
        ['vorlage', 'Vorlage', 'Setzt alle Buchungsregeln auf einmal, danach ist jede einzeln änderbar.', 'seg', ['Typische Flugschule', 'Verein'], '', []],
        ['bestaet', 'Buchungen von Schülern und Charterpiloten', 'Angefragte Buchungen blockieren den Zeitraum schon.', 'seg', ['Bestätigung nötig', 'Sofort bestätigt'], '', []],
        ['max', 'Höchstdauer', '', 'val', 'Schulung 12 h · Charter 7 Tage', '', []],
        ['briefing', 'Briefing und Debriefing planen', 'Belegt nur den Fluglehrer, nicht das Flugzeug.', 'seg', ['In der Buchung, je 30 Min.', 'Eigener Termin', 'Nicht planen'], 'p', ['F38']],
        ['storno', 'Kostenlos stornieren bis', 'Wetterabsagen sind immer kostenlos.', 'seg', ['24 h vorher', '48 h vorher', 'Immer'], 'p', ['F03']]
      ], ['Beim Buchen sind nur freie Zeiten im 15-Minuten-Raster wählbar.', 'Außerhalb des Tageslichts warnt ClearDeck nur.'], 'Wer selbst buchen darf, steht unter Rollen und Rechte'],
      ['rundfluege', 'Rund- und Schnupperflüge', [
        ['arten', 'Rundflugarten', 'Was ihr als Rundflug anbietet. Jede Art ist danach im neuen Rundflug wählbar.', 'arten', 'Rundflug', '', []],
        ['arten2', 'Schnupperflugarten', 'Dasselbe für Schnupperflüge; die fliegt immer ein Fluglehrer.', 'arten', 'Schnupperflug', '', []],
        ['abrR', 'Abrechnung', abrRund, 'goto', 'Regeln ansehen', '', []],
        ['mTermin', 'E-Mail: Terminbestätigung', 'Geht an den Kunden, sobald ein Pilot zugesagt hat.', 'mail', 'termin', '', []],
        ['mErinnerung', 'E-Mail: Erinnerung', 'Am Tag vor dem Flug.', 'mail', 'erinnerung', '', []],
        ['mAbsage', 'E-Mail: Absage oder neuer Termin', 'Wenn das Büro absagt oder umbucht, zum Beispiel wegen Wetter.', 'mail', 'absage', '', []],
        ['mDanke', 'E-Mail: Danke nach dem Flug', 'Am Tag danach, ohne Werbung und ohne Bitte um eine Bewertung.', 'mail', 'danke', '', []]
      ], ['Rundflug: Piloten mit CPL, im Ultraleicht mit UL-Lizenz. Schnupperflug: nur Fluglehrer.', 'Beim neuen Rundflug genügt Telefon oder E-Mail. Ohne E-Mail ruft das Büro an.', 'Schon angelegte Flüge behalten ihre Art, auch wenn sie später geändert oder gelöscht wird.'], ''],
      ['kalender', 'Kalender', [
        ['zeitraum', 'Sichtbarer Zeitraum', 'Tagesansicht für alle; Buchungen außerhalb bleiben möglich.', 'val', '06:00–22:00', '', []],
        ['dauer', 'Standarddauer neuer Buchungen', 'Vorbelegt, wenn man im Kalender auf eine freie Zeit klickt.', 'val', '1:30 h', '', []],
        ['sichtS', 'Schüler sehen fremde Buchungen', '', 'seg', ['Nur „Belegt“', 'Mit Namen'], '', []],
        ['sichtC', 'Charterpiloten sehen fremde Buchungen', '', 'seg', ['Nur „Belegt“', 'Mit Namen'], '', []],
        ['sichtF', 'Fluglehrer sehen fremde Buchungen', '', 'seg', ['Mit Namen', 'Nur „Belegt“'], '', []],
        ['farben', 'Farben der Buchungsarten', 'Rot und Gelb bleiben Warnungen vorbehalten.', 'seg', ['Standard', 'Eigene Farben'], 'p', []]
      ], [], ''],
      ['flugzeuge', 'Flugzeuge und Wartung', [
        ['zaehler', 'Zähler für neue Flugzeuge', 'Je Flugzeug änderbar. Ohne Zähler entfallen die Zählerfelder beim Eintragen.', 'seg', ['Betriebsstunden', 'Tacho', 'Hobbs', 'Kein Zähler'], '', []],
        ['abr', 'Wonach abgerechnet wird', 'Hängt an der Flugart, nicht am Flugzeug: Schulung, Charter, Rundflug und so weiter.', 'goto', 'Zu den Regeln je Flugart', '', []],
        ['jeFz', 'Je Flugzeug', 'Welcher Zähler im Flugzeug abgelesen wird. Gilt für Eintragen, Bordbuch und Wartung.', 'planes', [], '', []],
        ['tol', 'Wartungstoleranz', 'In der Toleranz warnt ClearDeck, danach ist das Flugzeug gesperrt.', 'val', '0 h · 0 Tage', '', []],
        ['prog', 'Wartungsprognose', 'So viel der gebuchten Zeit wird im Schnitt geflogen. Daraus kommt das voraussichtliche Wartungsdatum.', 'val', '50 % der gebuchten Zeit', '', []]
      ], ['Überfällige Wartung und sperrende Mängel sperren das Flugzeug automatisch.', 'Blockzeit und Flugzeit werden immer von Hand eingetragen. ClearDeck gleicht sie mit den Uhrzeiten und dem Zähler ab und warnt nur.', 'Ohne Zähler rechnet ClearDeck nur mit den eingetragenen Block-, Flug- und Briefingzeiten; die Wartungsstunden zählen aus den Blockzeiten.'], ''],
      ['ausbildung', 'Ausbildung und Flüge', [
        ['prog2', 'Ausbildungsprogramme', 'Übungen, Theoriestunden und Mindestanforderungen je Programm.', 'val', 'PPL(A) · LAPL(A)', '', ['F05']],
        ['praxis', 'Vorbereitung auf die Flugstunde (Reiter „Praxis“)', 'Ziel, Ablauf, Manöver Schritt für Schritt, Skizzen und Beispielwerte je Flugstunde. Vorlage von ClearDeck nach EASA-Lehrplan; Texte, Werte und Skizzen passt die Flugschule an.', 'val', 'Vorlage · bearbeiten', 'p', []],
        ['fragen', 'Fragen an den Schüler', 'Fluglehrer sehen sie im Reiter „Praxis“ bei der Flugstunde, die ansteht. Schüler sehen sie nie.', 'link', 'Fragen ansehen und ändern', '', [], '/app/einstellungen/fragen'],
        ['kurse', 'Kurse und Fristen', 'Vorlage je Kurs, vorbelegt nach EASA. Beim Schüler wählt das Büro den Kurs; abweichende Fristen je Schüler nur mit Begründung.', 'kurse', [], '', []],
        ['skala', 'Bewertung im Debriefing', '', 'seg', ['4 Stufen', 'Noten 1–5', 'Erreicht / nicht'], 'p', ['F39']],
        ['bueroWer', 'Das Büro bestätigt', '', 'seg', ['Nur Schulungsflüge', 'Alle Flüge'], 'p', ['F43']],
        ['fuel', 'Kraftstoff beim Eintragen', '', 'seg', ['Aus', 'Getankt', 'Getankt und Rest'], 'p', ['F04']],
        ['digital', 'Bordbuch', 'Läuft das Papier-Bordbuch im Flugzeug weiter?', 'seg', ['Digital und Papier', 'Nur digital'], 'p', ['F40', 'R06']]
      ], ['Nach jedem Schulungsflug: Fluglehrer trägt ein, Schüler bestätigt, Büro prüft.', 'Alleinflug nur mit gültiger Freigabe.', 'Flugzeiten nur in UTC; eigene Einträge 24 Stunden selbst korrigierbar.', 'Fristen warnen nur und sperren nichts. Erinnerungen gehen 90, 60, 30, 14 und 7 Tage vorher an Schüler und Büro.'], ''],
      ['abrechnung', 'Abrechnung', [
        ['regeln', 'Wonach abgerechnet wird', 'Je Flugart einstellbar, getrennt für den Kunden und für Fluglehrer oder Pilot.', 'regeln', '', '', ['F60']],
        ['programm', 'Rechnungsprogramm', 'ClearDeck übergibt Rechnungsentwürfe per API-Schlüssel und holt den Zahlungsstand zurück.', 'seg', ['Lexware Office', 'sevDesk', 'easybill', 'Anderes'], 'p', ['F10']],
        ['rhythmus', 'Abrechnen', 'Wie oft die bereiten Positionen übergeben werden.', 'seg', ['Monatlich', 'Je Flug', 'Je Ausbildungsabschnitt'], 'p', ['F10']],
        ['preise', 'Preisliste', 'Beispielwerte: C172 210 €/h, PA-28 225 €/h, UL 140 €/h, Simulator 90 €/h, Fluglehrer 65 €/h, Landung am Heimatplatz 12 €.', 'val', 'Bearbeiten', '', ['F04']],
        ['zahlung', 'Bezahlung', 'Schüler und Charterpiloten bekommen eine Rechnung und überweisen; keine Vorkasse und kein Guthaben.', 'val', 'Nach Rechnung', '', []]
      ], ['Zur bezahlten Zeit von Fluglehrern und Piloten kommt immer die Briefingzeit dazu.', 'Schon übergebene Rechnungen und abgeschlossene Monate bleiben, wie sie sind.', 'Abgerechnet wird nur, was bestätigt ist.', 'Rechnungsnummer, Umsatzsteuer und Versand macht das Rechnungsprogramm.'], ''],
      ['piloten', 'Piloten und Fluglehrer', [
        ['einw', 'Checkflug nach Pause auf einem Muster', 'Für Charterpiloten, dazu eine Einweisung je Muster.', 'val', 'nach 90 Tagen', 'p', ['F07']],
        ['verf', 'Fluglehrer tragen ein', 'Standard für neue Fluglehrer, je Person änderbar.', 'seg', ['Abwesenheiten', 'Verfügbarkeiten'], 'p', ['F14']],
        ['gonogo', 'Rote Go/No-Go-Ampel', 'Übersteuern nur Leitung und Fluglehrer, mit Begründung.', 'seg', ['Blockiert', 'Warnt nur'], 'p', ['F08']]
      ], [], '']
    ];
    const Q = {
      F60: ['Theorie und Simulator', 'Werden Theorie und Simulator den Fluglehrern auch bezahlt? Dann bekommen sie hier eine eigene Zeile.'],
      F38: ['Briefing und Debriefing', 'Plant ihr die Zeit vor und nach dem Schulflug mit ein? Wie lange jeweils?'],
      F10: ['Rechnungsprogramm und Rhythmus', 'Womit schreibt ihr heute Rechnungen, und wie oft rechnet ihr ab?'],
      F03: ['Stornoregeln', 'Gibt es eine Frist und eine Gebühr? Ist eine Absage wegen Wetter immer kostenlos?'],
      F05: ['Mindestanforderungen', 'Welche Zähler schaut ihr euch im Ausbildungsprogramm an?'],
      F39: ['Bewertungsskala', 'Welche Skala nutzt ihr heute im Ausbildungsnachweis?'],
      F43: ['Bestätigung durch das Büro', 'Nur Schulungsflüge oder auch Alleinflüge und Charter?'],
      F04: ['Kraftstoff und Kosten', 'Tankt ihr auch auswärts? Wer zahlt Fremdbetankung und Landegebühren?'],
      F40: ['Bordbuch heute', 'Wie führt ihr das Bordbuch heute, und was braucht die Werkstatt?'],
      R06: ['Rein digitales Bordbuch?', 'Frage an den Anwalt: Darf das Bordbuch nur digital geführt werden?'],
      F07: ['Einweisung und Checkflug', 'Wann braucht ein Charterpilot eine Einweisung, und nach welcher Pause einen Checkflug?'],
      F14: ['Zeiten der Fluglehrer', 'Tragen eure Fluglehrer feste Zeiten ein oder nur, wann sie nicht können?'],
      F08: ['Go/No-Go', 'Was soll eine rote Ampel blockieren, und wer darf übersteuern?']
    };
    const marker = (num) => ({ num: num, pick: () => this.setState({ fragen: true, q: num }), style: 'height:20px;padding:0 7px;border-radius:12px;border:0;background:' + (S.q === num ? 'var(--color-sky-600)' : 'var(--color-night)') + ';color:var(--color-white);font-size:11px;font-weight:600;cursor:pointer;' });
    const opt = (id, labels) => {
      const cur = S.vals[id] || labels[0];
      return labels.map((l) => ({ label: l, on: cur === l ? 'true' : 'false',
        pick: () => this.setState({ vals: Object.assign({}, S.vals, { [id]: l }), toast: 'Im Dummy geändert: „' + l + '“. In ClearDeck gilt das sofort und steht im Protokoll.' }),
        style: 'min-height:32px;padding:0 11px;border-radius:12px;font-size:13px;cursor:pointer;white-space:nowrap;' + (cur === l ? 'background:var(--color-white);border:1px solid var(--color-grey-2);color:var(--color-sky-ink);font-weight:600;box-shadow:0 1px 2px rgba(22,25,29,0.08);' : 'background:transparent;border:1px solid transparent;color:var(--color-ink-2);') }));
    };
    const groups = G.map((g) => ({ label: g[1], pick: set({ grp: g[0], q: null, ed: null }),
      style: 'display:flex;align-items:center;min-height:40px;padding:0 10px;border-radius:12px;border:0;font-size:14px;cursor:pointer;text-align:left;' + (S.grp === g[0] ? 'background:var(--color-sky-soft);color:var(--color-sky-ink);font-weight:500;' : 'background:transparent;color:var(--color-ink-2);') }));
    const g = G.filter((x) => x[0] === S.grp)[0];
    // Zähler je Flugzeug (Bordbuch, Eintragen, Wartung)
    const PL = [['EXMA', 'D-EXMA', 'Cessna C172', 'Tacho'], ['EXMB', 'D-EXMB', 'Cessna C172', 'Tacho'], ['EXMC', 'D-EXMC', 'Piper PA-28', 'Hobbs'], ['MXMU', 'D-MXMU', 'Ultraleicht', 'Kein Zähler'], ['EXMD', 'D-EXMD', 'Piper PA-28', 'Hobbs']];
    const segSt = (on) => 'min-height:30px;padding:0 10px;border-radius:12px;font-size:12px;cursor:pointer;white-space:nowrap;' + (on ? 'background:var(--color-white);border:1px solid var(--color-grey-2);color:var(--color-sky-ink);font-weight:600;box-shadow:0 1px 2px rgba(22,25,29,0.08);' : 'background:transparent;border:1px solid transparent;color:var(--color-ink-2);');
    const ZH = { Tacho: 'Tacho läuft nach Drehzahl; Abgleich mit der Flugzeit.', Hobbs: 'Hobbs läuft mit dem Motor; Abgleich mit der Blockzeit.', Betriebsstunden: 'Läuft mit dem Motor; Abgleich mit der Blockzeit.', 'Kein Zähler': 'Keine Zählerfelder beim Eintragen. Wartungsstunden zählen aus den Blockzeiten.' };
    const planeRows = () => PL.map((x) => {
      const pv = (S.planes || {})[x[0]] || {};
      const z = pv.z || x[3];
      const pick = (patch) => () => {
        const np = Object.assign({}, S.planes || {});
        const n = Object.assign({ z: z }, patch), note = n.z === 'Kein Zähler' ? ' Wo nach Zähler abgerechnet wird, gilt hier die Blockzeit.' : '';
        np[x[0]] = n;
        this.setState({ planes: np, toast: 'Im Dummy geändert: ' + x[1] + ' · ' + n.z + '.' + note + ' In ClearDeck gilt das für alle neuen Einträge und steht im Protokoll.' });
      };
      return {
        name: x[1], type: x[2], hint: ZH[z],
        zOpts: ['Tacho', 'Hobbs', 'Betriebsstunden', 'Kein Zähler'].map((l) => ({ label: l, on: z === l ? 'true' : 'false', style: segSt(z === l), pick: pick({ z: l }) }))
      };
    });
    const KU = [
      ['PPL(A)', 'DTO · 5 Schüler', ['Theorie: alle Fächer in 18 Monaten', 'Theorie gültig 24 Monate', '4 Versuche je Fach']],
      ['LAPL(A)', 'DTO · 1 Schüler', ['Theorie: alle Fächer in 18 Monaten', 'Theorie gültig 24 Monate', '4 Versuche je Fach']],
      ['CPL(A) modular', 'ATO · noch niemand', ['Theorie: 18 Monate, 6 Sitzungen, 4 Versuche je Fach', 'Theorie gültig 36 Monate']],
      ['CPL/IR integriert', 'ATO · noch niemand', ['Kursdauer bis 30 Monate', 'Theorie: 18 Monate, 6 Sitzungen, 4 Versuche je Fach', 'Theorie gültig 36 Monate']],
      ['ATPL(A) integriert', 'ATO · 1 Schüler', ['Kursdauer bis 36 Monate', 'Theorie: 18 Monate, 6 Sitzungen, 4 Versuche je Fach', 'Theorie gültig 36 Monate, für die ATPL 7 Jahre ab letzter IR-Gültigkeit']]
    ].map((k) => ({ name: k[0], org: k[1], rules: k[2].map((t) => ({ t: t })), pick: set({ toast: 'Im Dummy ohne Wirkung. Hier stellt das Büro die Fristen der Vorlage „' + k[0] + '“ ein; bestehende Schüler behalten ihre Werte, bis das Büro sie anpasst.' }) }));
    // Flugarten: Liste, anlegen, bearbeiten, löschen
    const FA = S.fa, E = S.ed;
    const store = (o, msg, more) => { const fa = Object.assign({}, FA, o, { own: true }); try { sessionStorage.setItem('fo-flugarten', JSON.stringify({ list: fa.list, mails: fa.mails })); } catch (e) {} this.setState(Object.assign({ fa: fa, toast: msg }, more)); };
    const PLN = { EXMA: 'D-EXMA', EXMB: 'D-EXMB', EXMC: 'D-EXMC', MXMU: 'D-MXMU' };
    const eur = (x) => String(x).replace('.', ',').replace(/,(\d)$/, ',$10') + ' €';
    const edSet = (o) => this.setState({ ed: Object.assign({}, this.state.ed, { err: '' }, o), toast: '' });
    const edIn = (k) => (ev) => edSet({ [k]: ev && ev.target ? ev.target.value : '' });
    const blankEd = (kind) => ({ id: '', kind: kind, name: '', dur: '', price: '', pax: kind === 'Rundflug' ? '3' : '1', ac: ['EXMA', 'EXMB', 'EXMC'], note: '', err: '' });
    const saveEd = () => {
      const nm = E.name.trim(), dur = parseInt(E.dur, 10), pax = parseInt(E.pax, 10), pr = E.price.trim().replace(/\s*€$/, '').replace(/\.(?=\d{3})/g, '').replace(',', '.');
      const er = [];
      if (!nm) er.push('Name fehlt');
      else if (FA.list.some((a) => a.id !== E.id && a.name.toLowerCase() === nm.toLowerCase())) er.push('diesen Namen gibt es schon');
      if (!/^\d+$/.test(E.dur.trim()) || dur < 5 || dur > 600) er.push('Minuten bitte als Zahl');
      if (pr && !/^\d+(\.\d{1,2})?$/.test(pr)) er.push('Preis bitte als Zahl');
      if (!/^\d+$/.test(E.pax.trim()) || pax < 1 || pax > 3) er.push('Gäste bitte 1 bis 3');
      if (!E.ac.length) er.push('mindestens ein Flugzeug wählen');
      if (er.length) { this.setState({ ed: Object.assign({}, E, { err: 'Noch nicht gespeichert: ' + er.join(' · ') + '.' }) }); return; }
      const rec = { id: E.id || 'x' + Date.now(), kind: E.kind, name: nm, dur: dur, price: pr ? Number(pr) : null, pax: pax, ac: Object.keys(PLN).filter((k) => E.ac.indexOf(k) >= 0), note: E.note.trim() };
      store({ list: E.id ? FA.list.map((a) => (a.id === E.id ? rec : a)) : FA.list.concat([rec]) }, '„' + nm + '“ ist gespeichert und im neuen Rundflug wählbar.', { ed: null });
    };
    const chip = (on) => 'min-height:36px;padding:0 12px;border-radius:999px;font-size:13px;cursor:pointer;' + (on ? 'background:var(--color-sky-soft);border:1.5px solid var(--color-sky-600);color:var(--color-sky-ink);font-weight:600;' : 'background:var(--color-white);border:1px solid var(--color-line-2);color:var(--color-ink-2);');
    const edView = E ? {
      title: E.id ? 'Art bearbeiten' : 'Neue ' + E.kind + 'art', err: E.err, hasErr: !!E.err, canDel: !!E.id,
      fields: [['name', 'Name', E.kind === 'Rundflug' ? 'z. B. Küstenrundflug' : 'z. B. Schnupperflug mit Video'], ['dur', (E.kind === 'Rundflug' ? rundF : schnF) ? 'Flugminuten (in der Luft)' : 'Blockzeit in Minuten', 'z. B. 45'], ['price', 'Festpreis bei Direktbuchung (€)', 'z. B. 199'], ['pax', 'Höchstzahl der Gäste', '3']].map((f) => ({ k: f[1], v: E[f[0]], ph: f[2], onChange: edIn(f[0]) })),
      planes: Object.keys(PLN).map((k) => { const on = E.ac.indexOf(k) >= 0; return { label: PLN[k], on: on ? 'true' : 'false', style: chip(on), pick: () => edSet({ ac: on ? E.ac.filter((x) => x !== k) : E.ac.concat([k]) }) }; }),
      ulHint: E.ac.indexOf('MXMU') >= 0 && parseInt(E.pax, 10) > 1 ? 'Im Ultraleicht D-MXMU ist trotzdem nur 1 Gast möglich.' : '', hasUl: E.ac.indexOf('MXMU') >= 0 && parseInt(E.pax, 10) > 1,
      note: E.note, onNote: edIn('note'), save: saveEd, cancel: () => this.setState({ ed: null, toast: '' }),
      del: () => store({ list: FA.list.filter((a) => a.id !== E.id) }, '„' + E.name + '“ ist gelöscht. Schon angelegte Flüge behalten ihre Art.', { ed: null })
    } : { title: '', err: '', hasErr: false, canDel: false, fields: [], planes: [], ulHint: '', hasUl: false, note: '' };
    const artRows = (kind) => FA.list.filter((a) => a.kind === kind).map((a) => ({
      name: a.name, note: a.note, hasNote: !!a.note, edit: !!E && E.id === a.id, show: !E || E.id !== a.id, aria: a.name + ' bearbeiten',
      tags: [a.dur + ((a.kind === 'Rundflug' ? rundF : schnF) ? ' Flugminuten' : ' Min. Blockzeit'), a.price ? eur(a.price) : 'Preis offen', a.pax === 1 ? '1 Gast' : 'bis ' + a.pax + ' Gäste', a.ac.length === 4 ? 'alle Flugzeuge' : a.ac.map((k) => PLN[k]).join(', ')].map((t) => ({ t: t })),
      pick: () => this.setState({ ed: { id: a.id, kind: a.kind, name: a.name, dur: String(a.dur), price: a.price ? String(a.price).replace('.', ',') : '', pax: String(a.pax), ac: a.ac.slice(), note: a.note, err: '' }, toast: '' })
    }));
    const mailOpt = (id, name) => [['An', true], ['Aus', false]].map((o) => ({ label: o[0], on: FA.mails[id] === o[1] ? 'true' : 'false', style: segSt(FA.mails[id] === o[1]).replace('min-height:30px', 'min-height:32px'), pick: () => store({ mails: Object.assign({}, FA.mails, { [id]: o[1] }) }, name + ' ist ' + (o[1] ? 'an' : 'aus') + '. Gilt für alle kommenden Flüge.') }));
    // Abrechnung je Flugart: links der Kunde, rechts Fluglehrer oder Pilot
    const arSet = (seite, id, v, msg) => () => {
      const nx = { kunde: Object.assign({}, AR.kunde), pilot: Object.assign({}, AR.pilot), own: true }; nx[seite][id] = v;
      try { sessionStorage.setItem('fo-abrechnung', JSON.stringify({ kunde: nx.kunde, pilot: nx.pilot })); } catch (e) {}
      this.setState({ ar: nx, toast: msg + ' Gilt ab sofort; schon übergebene Rechnungen und abgeschlossene Monate bleiben, wie sie sind. Die Änderung steht im Protokoll.' });
    };
    const arRow = (id, name, ko, wer, sub) => {
      const seg = (seite, L, who) => L.map((l) => { const lt = l === 'Flugzeit' && seite === 'kunde' && sub ? 'Flugminuten' : l; return { label: lt, on: AR[seite][id] === l ? 'true' : 'false', style: segSt(AR[seite][id] === l), pick: arSet(seite, id, l, name + ': ' + who + ' ' + lt + '.') }; });
      return { name: name, sub: sub || '', hasSub: !!sub, kSeg: !!ko, kFix: !ko, kOpts: ko ? seg('kunde', ko, 'Der Kunde zahlt nach') : [], kAria: name + ': Kunde zahlt nach', kText: 'Gerätezeit',
        pHead: wer ? wer + ' bekommt' : 'Fluglehrer', pSeg: !!wer && !!ko, pFix: !wer || !ko, pOpts: wer && ko ? seg('pilot', ['Blockzeit', 'Flugzeit'], wer + ' bekommt') : [], pAria: name + ': ' + (wer || '') + ' bekommt', pText: wer ? 'offen' : 'fliegt nicht mit' };
    };
    const BFZ = ['Blockzeit', 'Flugzeit', 'Zähler'], FB = ['Flugzeit', 'Blockzeit'];
    const regeln = g[0] !== 'abrechnung' ? [] : [
      arRow('schulung', 'Schulung', BFZ, 'Fluglehrer'), arRow('allein', 'Alleinflug', BFZ, ''), arRow('uebung', 'Übungsflug', BFZ, 'Fluglehrer'), arRow('charter', 'Charter', BFZ, ''),
      arRow('rundflug', 'Rundflug', FB, 'Pilot', 'Festpreis je Art. ' + (rundF ? 'Gezählt werden Flugminuten: 30 Minuten heißt 30 Minuten in der Luft.' : 'Gezählt wird die Blockzeit, also auch das Rollen.')),
      arRow('schnupper', 'Schnupperflug', FB, 'Fluglehrer', 'Festpreis je Art. ' + (schnF ? 'Gezählt werden Flugminuten, wie beim Rundflug.' : 'Gezählt wird die Blockzeit, also auch das Rollen.')),
      arRow('sim', 'Simulator', null, 'Fluglehrer')
    ];
    const rows = g[2].map((r) => ({
      isRegeln: r[3] === 'regeln', regeln: r[3] === 'regeln' ? regeln : [], isLink: r[3] === 'link', href: r[7], linkText: r[4], isGoto: r[3] === 'goto', gotoText: r[3] === 'goto' ? r[4] : '', goto: set({ grp: 'abrechnung', q: null, ed: null }),
      isArten: r[3] === 'arten', arten: r[3] === 'arten' ? artRows(r[4]) : [], isNew: r[3] === 'arten' && !!E && !E.id && E.kind === r[4], canNew: r[3] === 'arten' && !(E && !E.id && E.kind === r[4]), addLabel: r[3] === 'arten' ? '+ ' + r[4] + 'art anlegen' : '', addArt: () => this.setState({ ed: blankEd(r[4]), toast: '' }), ed: edView,
      label: r[1], help: r[2], hasHelp: !!r[2], isProp: r[5] === 'p',
      isSeg: r[3] === 'seg' || r[3] === 'mail', isVal: r[3] === 'val', isKurse: r[3] === 'kurse', kurse: r[3] === 'kurse' ? KU : [], addKurs: set({ toast: 'Im Dummy ohne Wirkung. Ein neuer Kurs bekommt Name, Art (DTO oder ATO) und seine Fristen; danach ist er beim Schüler wählbar.' }), isPlanes: r[3] === 'planes', planes: r[3] === 'planes' ? planeRows() : [], opts: r[3] === 'seg' ? opt(r[0], r[4]) : (r[3] === 'mail' ? mailOpt(r[4], r[1].replace('E-Mail: ', '')) : []), value: r[3] === 'val' ? r[4] : '',
      markers: S.fragen ? r[6].map(marker) : []
    }));
    const qs = [];
    g[2].forEach((r) => r[6].forEach((n) => { if (qs.indexOf(n) < 0) qs.push(n); }));
    const questions = qs.map((n) => ({ num: n, title: Q[n][0], text: Q[n][1], pick: set({ q: n }), boxStyle: 'display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:12px;border:1px solid ' + (S.q === n ? 'var(--color-sky-600)' : 'var(--color-line)') + ';background:' + (S.q === n ? 'var(--color-sky-faint)' : 'var(--color-white)') + ';' }));
    return {
      navStd: this.navStd('Einstellungen', 'Flugschulleitung'),
      groups: groups, groupTitle: g[1], rows: rows,
      fixed: g[3].map((t) => ({ t: t })), hasFixed: g[3].length > 0,
      hasLink: !!g[4], linkText: g[4],
      canReset: (S.grp === 'rundfluege' && FA.own) || (S.grp === 'abrechnung' && AR.own), resetText: S.grp === 'abrechnung' ? 'Voreinstellung wiederherstellen' : 'Beispiele wiederherstellen',
      reset: () => { if (S.grp === 'abrechnung') { try { sessionStorage.removeItem('fo-abrechnung'); } catch (e) {} this.setState({ ar: this.abrRegeln(), toast: 'Die Voreinstellung ist wiederhergestellt.' }); return; } try { sessionStorage.removeItem('fo-flugarten'); } catch (e) {} this.setState({ fa: Object.assign(this.flugArten(), { own: false }), ed: null, toast: 'Die Beispiele sind wiederhergestellt.' }); },
      hasToast: !!S.toast, toast: S.toast,
      fragen: S.fragen, questions: questions, noQuestions: questions.length === 0,
      toggleFragen: () => this.setState({ fragen: !S.fragen, q: null }),
      fragenLabel: S.fragen ? 'Fragen ausblenden' : 'Fragen einblenden',
      fragenBtn: 'margin-left:auto;height:30px;padding:0 12px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;border:1px solid ' + (S.fragen ? 'var(--color-sky-line)' : 'var(--color-night-line)') + ';background:' + (S.fragen ? 'var(--color-sky-600)' : 'transparent') + ';color:var(--color-white);'
    };
  }

  render() {
    const v = this.renderVals();
    return (
<>
<div className="min-w-0 flex flex-col gap-4.5 seite-voll"><div><h1 className="m-0 text-[26px] sm:text-[30px] font-medium leading-tight tracking-tight">Einstellungen</h1>
<div className="text-[14px] text-ink-2 mt-1.5 leading-[1.5]">Alles startet mit einem guten Standard. Änderungen gelten sofort und stehen im Protokoll.</div></div>
<div className="flex flex-wrap gap-4.5 items-start zeile-voll"><div className="flex-[1_1_220px] min-w-0 flex flex-col gap-0.5 bg-white border border-line rounded-2xl p-2 karte liste-links">{liste(v.groups).map((g: any, i0: number) => (<button key={i0} style={css(g?.style)} onClick={g?.pick}>{g?.label}</button>))}
<Verweis className="flex items-center justify-between min-h-10 py-0 px-2.5 mt-1 border-t border-t-line text-[14px] no-underline text-ink-2" href="/app/einstellungen/rollen"><span>Rollen und Rechte</span>
<span aria-hidden="true">›</span></Verweis></div>
<div className="flex-[8_1_560px] min-w-0 flex flex-col gap-3"><section className="bg-white border border-line rounded-2xl overflow-hidden karte"><div className="py-4 px-5 border-b border-b-line"><div className="text-[17px] font-semibold">{v.groupTitle}</div></div>
{liste(v.rows).map((r: any, i0: number) => (<div key={i0} className="flex flex-wrap justify-between items-center gap-y-2 gap-x-4 py-3.5 px-5 border-b border-b-line"><div className="flex-[1_1_260px] min-w-0 flex flex-col gap-0.75"><div className="flex items-center gap-2 flex-wrap"><span className="text-[14px] font-medium">{r?.label}</span>
{r?.isProp ? <><span className="text-[10px] font-bold tracking-[0.04em] py-0.5 px-1.5 rounded-[4px] border border-dashed border-info bg-info-soft text-info-ink">VORSCHLAG</span></> : null}</div>
{r?.hasHelp ? <><span className="text-[13px] text-mute leading-[1.45]">{r?.help}</span></> : null}</div>
{r?.isSeg ? <><div className="flex flex-wrap gap-0.75 bg-well p-0.75 rounded-xl">{liste(r?.opts).map((o: any, i1: number) => (<button key={i1} style={css(o?.style)} onClick={o?.pick} aria-pressed={o?.on}>{o?.label}</button>))}</div></> : null}
{r?.isVal ? <><span className="text-[14px] py-1.75 px-3 border border-line-2 rounded-xl bg-white whitespace-nowrap">{r?.value}</span></> : null}
{r?.isPlanes ? <><div className="flex-[1_1_100%] flex flex-col gap-2">{liste(r?.planes).map((pl: any, i1: number) => (<div key={i1} className="flex flex-wrap items-center gap-y-2 gap-x-3.5 py-2.5 px-3 border border-line rounded-xl"><div className="flex-[1_1_200px] min-w-0 flex flex-col gap-0.5"><span className="text-[14px] font-semibold">{pl?.name}{" "}
<span className="font-normal text-mute">{"· "}{pl?.type}</span></span>
<span className="text-[12px] text-mute leading-[1.4]">{pl?.hint}</span></div>
<div className="flex flex-col gap-1.5 items-start"><div className="flex flex-wrap items-center gap-0.75 bg-well p-0.75 rounded-xl" role="group" aria-label="Zähler"><span className="text-[11px] text-mute py-0 px-1.5">Zähler</span>
{liste(pl?.zOpts).map((o: any, i2: number) => (<button key={i2} style={css(o?.style)} onClick={o?.pick} aria-pressed={o?.on}>{o?.label}</button>))}</div></div></div>))}</div></> : null}
{r?.isLink ? <Verweis className="inline-flex items-center min-h-9 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-[13px] text-sky-ink font-medium no-underline" href={r?.href}>{r?.linkText}{" ›"}</Verweis> : null}
{r?.isGoto ? <><button className="min-h-9 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-[13px] text-sky-ink font-medium cursor-pointer" onClick={r?.goto}>{r?.gotoText}{" ›"}</button></> : null}
{r?.isRegeln ? <><div className="flex-[1_1_100%] flex flex-col gap-2">{liste(r?.regeln).map((x: any, i1: number) => (<div key={i1} className="flex flex-wrap items-center gap-y-1.5 gap-x-3.5 py-2.5 px-3 border border-line rounded-xl"><span className="flex-[1_1_110px] text-[14px] font-semibold">{x?.name}</span>
<div className="flex-[0_0_236px] flex flex-col gap-1"><span className="text-[11px] text-mute">Kunde zahlt nach</span>
{x?.kSeg ? <><div className="flex gap-0.75 bg-well p-0.75 rounded-xl w-[fit-content]" role="group" aria-label={x?.kAria}>{liste(x?.kOpts).map((o: any, i2: number) => (<button key={i2} style={css(o?.style)} onClick={o?.pick} aria-pressed={o?.on}>{o?.label}</button>))}</div></> : null}
{x?.kFix ? <><span className="min-h-9 flex items-center text-[13px] text-mute">{x?.kText}</span></> : null}</div>
<div className="flex-[0_0_166px] flex flex-col gap-1"><span className="text-[11px] text-mute">{x?.pHead}</span>
{x?.pSeg ? <><div className="flex gap-0.75 bg-well p-0.75 rounded-xl w-[fit-content]" role="group" aria-label={x?.pAria}>{liste(x?.pOpts).map((o: any, i2: number) => (<button key={i2} style={css(o?.style)} onClick={o?.pick} aria-pressed={o?.on}>{o?.label}</button>))}</div></> : null}
{x?.pFix ? <><span className="min-h-9 flex items-center text-[13px] text-mute">{x?.pText}</span></> : null}</div>
{x?.hasSub ? <><span className="flex-[1_1_100%] text-[12px] leading-[1.45] text-mute">{x?.sub}</span></> : null}</div>))}
<div className="text-[12px] leading-[1.55] text-mute bg-paper rounded-xl py-2.5 px-3"><b className="font-semibold">Blockzeit:</b>
{" "}vom Losrollen bis zum Stillstand.{" "}
<b className="font-semibold">Flugzeit:</b>
{" "}in der Luft, vom Start bis zur Landung, also die Flugminuten.{" "}
<b className="font-semibold">Zähler:</b>
{" "}Tacho oder Hobbs; hat ein Flugzeug keinen, gilt die Blockzeit.</div></div></> : null}
{r?.isArten ? <><div className="flex-[1_1_100%] flex flex-col gap-2">{liste(r?.arten).map((a: any, i1: number) => (<div key={i1}>{a?.show ? <><div className="flex flex-wrap items-center gap-y-2 gap-x-3.5 py-2.5 px-3 border border-line rounded-xl"><div className="flex-[1_1_300px] min-w-0 flex flex-col gap-1.5"><span className="text-[14px] font-semibold">{a?.name}</span>
<div className="flex flex-wrap gap-1.5">{liste(a?.tags).map((x: any, i2: number) => (<span key={i2} className="text-[12px] py-0.75 px-2.25 rounded-full bg-well text-ink-2">{x?.t}</span>))}</div>
{a?.hasNote ? <><span className="text-[12px] leading-[1.45] text-mute">{a?.note}</span></> : null}</div>
<button className="h-8.5 py-0 px-3 border border-line-2 rounded-xl bg-white text-[13px] cursor-pointer" onClick={a?.pick} aria-label={a?.aria}>Bearbeiten</button></div></> : null}
{" "}
{a?.edit ? <><div className="border-[1.5px] border-sky-600 rounded-2xl p-3.5 flex flex-col gap-3 bg-sky-faint"><span className="text-[14px] font-semibold">{r?.ed?.title}</span>
<div className="grid [grid-template-columns:repeat(auto-fit,_minmax(220px,_1fr))] gap-2.5">{liste(r?.ed?.fields).map((f: any, i2: number) => (<label key={i2} className="flex flex-col gap-1 text-[12px] text-mute min-w-0"><span>{f?.k}</span>
<input className="h-10 w-full border border-line-2 rounded-xl py-0 px-2.5 text-[14px] text-ink bg-white" type="text" value={f?.v ?? ""} placeholder={f?.ph} onChange={f?.onChange} /></label>))}</div>
<div className="flex flex-col gap-1.5"><span className="text-[12px] text-mute">Passende Flugzeuge</span>
<div className="flex flex-wrap gap-1.5" role="group" aria-label="Passende Flugzeuge">{liste(r?.ed?.planes).map((p: any, i2: number) => (<button key={i2} style={css(p?.style)} onClick={p?.pick} aria-pressed={p?.on}>{p?.label}</button>))}</div>
{r?.ed?.hasUl ? <><span className="text-[12px] text-warn-ink">{r?.ed?.ulHint}</span></> : null}</div>
<label className="flex flex-col gap-1 text-[12px] text-mute"><span>Bemerkungen und Extras</span>
<textarea className="w-full border border-line-2 rounded-xl py-2.25 px-2.5 text-[14px] leading-[1.45] text-ink bg-white resize-y" rows={3} value={r?.ed?.note ?? ""} onChange={r?.ed?.onNote} placeholder="z. B. mit Sektempfang, Foto-CD oder Dinner nach der Landung" /></label>
{r?.ed?.hasErr ? <><div className="text-[13px] text-bad-ink bg-bad-soft rounded-xl py-2 px-2.5 leading-[1.45]" role="alert">{r?.ed?.err}</div></> : null}
<div className="flex flex-wrap gap-2"><button className="h-9.5 py-0 px-4 border-0 rounded-xl bg-night text-white text-[13px] font-medium cursor-pointer" onClick={r?.ed?.save}>Speichern</button>
<button className="h-9.5 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-[13px] text-ink cursor-pointer" onClick={r?.ed?.cancel}>Abbrechen</button>
{r?.ed?.canDel ? <><button className="h-9.5 py-0 px-3.5 ml-auto border border-bad-line rounded-xl bg-white text-[13px] text-bad-ink cursor-pointer" onClick={r?.ed?.del}>Löschen</button></> : null}</div></div></> : null}</div>))}
{r?.isNew ? <><div className="border-[1.5px] border-sky-600 rounded-2xl p-3.5 flex flex-col gap-3 bg-sky-faint"><span className="text-[14px] font-semibold">{r?.ed?.title}</span>
<div className="grid [grid-template-columns:repeat(auto-fit,_minmax(220px,_1fr))] gap-2.5">{liste(r?.ed?.fields).map((f: any, i1: number) => (<label key={i1} className="flex flex-col gap-1 text-[12px] text-mute min-w-0"><span>{f?.k}</span>
<input className="h-10 w-full border border-line-2 rounded-xl py-0 px-2.5 text-[14px] text-ink bg-white" type="text" value={f?.v ?? ""} placeholder={f?.ph} onChange={f?.onChange} /></label>))}</div>
<div className="flex flex-col gap-1.5"><span className="text-[12px] text-mute">Passende Flugzeuge</span>
<div className="flex flex-wrap gap-1.5" role="group" aria-label="Passende Flugzeuge">{liste(r?.ed?.planes).map((p: any, i1: number) => (<button key={i1} style={css(p?.style)} onClick={p?.pick} aria-pressed={p?.on}>{p?.label}</button>))}</div>
{r?.ed?.hasUl ? <><span className="text-[12px] text-warn-ink">{r?.ed?.ulHint}</span></> : null}</div>
<label className="flex flex-col gap-1 text-[12px] text-mute"><span>Bemerkungen und Extras</span>
<textarea className="w-full border border-line-2 rounded-xl py-2.25 px-2.5 text-[14px] leading-[1.45] text-ink bg-white resize-y" rows={3} value={r?.ed?.note ?? ""} onChange={r?.ed?.onNote} placeholder="z. B. mit Sektempfang, Foto-CD oder Dinner nach der Landung" /></label>
{r?.ed?.hasErr ? <><div className="text-[13px] text-bad-ink bg-bad-soft rounded-xl py-2 px-2.5 leading-[1.45]" role="alert">{r?.ed?.err}</div></> : null}
<div className="flex flex-wrap gap-2"><button className="h-9.5 py-0 px-4 border-0 rounded-xl bg-night text-white text-[13px] font-medium cursor-pointer" onClick={r?.ed?.save}>Speichern</button>
<button className="h-9.5 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-[13px] text-ink cursor-pointer" onClick={r?.ed?.cancel}>Abbrechen</button>
{r?.ed?.canDel ? <><button className="h-9.5 py-0 px-3.5 ml-auto border border-bad-line rounded-xl bg-white text-[13px] text-bad-ink cursor-pointer" onClick={r?.ed?.del}>Löschen</button></> : null}</div></div></> : null}
{r?.canNew ? <><button className="self-start h-9 py-0 px-3.5 border border-dashed border-sky-600 rounded-xl bg-transparent text-[13px] font-medium cursor-pointer text-sky-ink" onClick={r?.addArt}>{r?.addLabel}</button></> : null}</div></> : null}
{r?.isKurse ? <><div className="flex-[1_1_100%] flex flex-col gap-2">{liste(r?.kurse).map((k: any, i1: number) => (<div key={i1} className="flex flex-wrap items-center gap-y-2 gap-x-3.5 py-2.5 px-3 border border-line rounded-xl"><div className="flex-[0_0_170px] min-w-0 flex flex-col gap-0.5"><span className="text-[14px] font-semibold">{k?.name}</span>
<span className="text-[12px] text-mute">{k?.org}</span></div>
<div className="flex-[1_1_260px] min-w-0 flex flex-wrap gap-1.5">{liste(k?.rules).map((x: any, i2: number) => (<span key={i2} className="text-[12px] py-0.75 px-2.25 rounded-full bg-well text-ink-2">{x?.t}</span>))}</div>
<button className="h-8 py-0 px-3 border border-line-2 rounded-xl bg-white text-[13px] cursor-pointer" onClick={k?.pick}>Bearbeiten</button></div>))}
<button className="self-start h-8.5 py-0 px-3 border border-dashed border-grey-2 rounded-xl bg-transparent text-[13px] cursor-pointer text-ink-2" onClick={r?.addKurs}>+ Kurs anlegen</button></div></> : null}</div>))}
{v.hasLink ? <>{" "}
<Verweis className="flex justify-between items-center py-3.5 px-5 border-b border-b-line text-[14px] no-underline text-link" href="/app/einstellungen/rollen"><span>{v.linkText}</span>
<span aria-hidden="true">›</span></Verweis>
{" "}</> : null}
{" "}
{v.hasFixed ? <><div className="py-3.5 px-5 bg-paper flex flex-col gap-1.5"><span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-mute"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 11h12v9H6zM8 11V8a4 4 0 018 0v3" /></svg>
<span>Fest eingebaut</span></span>
{liste(v.fixed).map((x: any, i0: number) => (<span key={i0} className="text-[13px] text-ink-2 leading-[1.45]">{x?.t}</span>))}</div></> : null}</section>
{v.canReset ? <><button className="self-start min-h-8 py-0 px-1 border-0 bg-transparent text-[12px] text-mute [text-decoration:underline] cursor-pointer" onClick={v.reset}>{v.resetText}</button></> : null}
{v.hasToast ? <><div className="text-[12px] text-ink-2 bg-well rounded-xl py-2 px-2.5">{v.toast}</div></> : null}</div></div></div>
</>
    );
  }
}
