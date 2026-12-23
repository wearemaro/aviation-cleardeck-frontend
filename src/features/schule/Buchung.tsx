// @ts-nocheck – Prototyp-Logik aus den Entwürfen, bewusst ohne strenge Typen
"use client";

import { Fragment } from "react";
import { css, liste } from "./Seite";
import { Verweis } from "./Verweis";
import { Gemeinsam } from "./gemeinsam";
import { Auswahl, Pfeil, Schwebe } from "./Felder";

export default class Buchung extends Gemeinsam {
  constructor(props) {
    super(props);
    const rolle = this.rolleVon('buero', { buero: 'buero', fi: 'fi', schueler: 'schueler', charter: 'charter' });
    const ich = this.rolleVon('SNO', { SNO: 'SNO', PWE: 'PWE' });
    this.state = Object.assign({ role: rolle, ich: ich, mode: 'neu', tab: 'neu', fragen: false, q: null, req: 'offen', reason: null, rejToast: false }, this.defaults(rolle, 'neu', ich));
    // „Flugzeug sperren“ im Kalender öffnet gleich die Sperre
    if (rolle === 'buero' && this.wahlVon('', ['sperre'])) this.state.kind = 'sperre';
  }

  defaults(role, mode, ich) {
    const base = { cb: null, cbQ: '', cbI: -1, tp: 'start', kind: 'schulung', lesson: null, allLessons: false, student: 'PWE', fi: 'ABG', solo: false, pilot: 'FOH', res: 'EXMC', start: 12, dur: 1.5, uZweck: 'auffrischung', day: '2026-11-12', dpOpen: false, dpView: '2026-11', teil: ['SNO', 'PWE', 'LHO'], room: true, zweck: null, bis: 'datum', bisDay: '2026-11-16', bisTime: '17:00', bisOpen: false, bisView: '2026-11', override: '', note: '', made: '', done: false, toast: '' };
    if (mode === 'umbuchen') return Object.assign(base, ich === 'PWE' ? { student: 'PWE', fi: 'ABG', res: 'EXMB', start: 8, dur: 1.5, day: '2026-11-14' } : { student: 'SNO', fi: 'ABG', res: 'EXMB', start: 14, dur: 1.5 });
    if (role === 'charter') return Object.assign(base, { kind: 'charter', pilot: 'FOH', res: 'EXMC', start: 13.25, dur: 1.5 });
    if (role === 'fi') return Object.assign(base, { pilot: 'ABG' });
    if (role === 'schueler') return Object.assign(base, { student: ich === 'PWE' ? 'PWE' : 'SNO', start: 16, dur: 1 });
    return base;
  }

  renderVals() {
    const S = this.state;
    this.ich = S.role === 'schueler' ? S.ich : '';
    const set = (o) => () => this.setState(Object.assign({ toast: '' }, o));
    const fmt = (h) => { const H = Math.floor(h); const M = Math.round((h - H) * 60); return String(H).padStart(2, '0') + ':' + String(M).padStart(2, '0'); };
    const P = { LHO: 'Lena Hoff', TBR: 'Tim Brandt', SNO: 'Sara Nolte', PWE: 'Paul Weber', MKA: 'Mira Kahl', JEN: 'Jan Ens', FOH: 'Frank Ohm', ABG: 'Anna Berg', JKR: 'Jonas Kröger', OPE: 'Ole Peters', BLA: 'Birte Lange' };
    const LE = this.leute();
    LE.forEach((l) => { P[l.code] = l.name; });
    const meMap = { buero: ['BLA', 'Birte Lange', 'Flugschulleitung'], fi: ['ABG', 'Anna Berg', 'Fluglehrerin'], schueler: S.ich === 'PWE' ? ['PWE', 'Paul Weber', 'Flugschüler'] : ['SNO', 'Sara Nolte', 'Flugschülerin'], charter: ['FOH', 'Frank Ohm', 'Charterpilot'] };
    const me = { code: meMap[S.role][0], name: meMap[S.role][1], role: meMap[S.role][2] };
    const leitung = S.role === 'buero';
    const umb = S.mode === 'umbuchen';
    const kind = umb ? 'schulung' : S.kind;
    const PS = { SNO: { upTo: 12, tries: { 10: 2, 12: 2, 13: 2 }, rep: { 13: '1. Versuch am 10.11., 2. Versuch heute 09:30: Beim Ausschweben noch zu früh gezogen' } }, MKA: { upTo: 3 }, LHO: { upTo: 10, rep: { 11: '1. Versuch am 11.11.: Seitenwindlandung noch unsicher' } }, TBR: { upTo: 17, tries: { 14: 2 }, rep: { 18: '1. Versuch am 07.11.: Notlandefeld zu spät gewählt' } }, PWE: { upTo: 27, ok: [29, 30], tries: { 24: 2 }, rep: { 28: '1. Versuch am 07.11.: Standlinie mit VOR noch unsicher · 2. Versuch heute 08:30, Debriefing noch offen' } } };
    LE.forEach((l) => { if (!PS[l.code] && l.prog === 'PPL(A)') PS[l.code] = { upTo: Math.min(32, Math.round(l.h / 1.32)) }; });
    const lp = PS[S.student] ? this.planBuild(PS[S.student]) : null;
    const lessonN = lp ? (S.lesson || lp.next) : null;
    const lessonRow = lp && lessonN ? lp.rows[lessonN - 1] : null;

    const RES = { EXMA: ['D-EXMA', 'C172'], EXMB: ['D-EXMB', 'C172'], EXMC: ['D-EXMC', 'PA-28'], MXMU: ['D-MXMU', 'Ultraleicht'], SIM: ['SIM 1', 'Simulator'], RAUM: ['Schulungsraum', '12 Plätze'] };
    const BUSY = {
      EXMA: [[8.5, 10, 'Schulung PWE/ABG'], [10.25, 11.75, 'Alleinflug TBR'], [12, 12.75, 'Schnupperflug JKR'], [15, 17.5, 'Charter FOH (angefragt)']],
      EXMB: [[9.5, 10.75, 'Schulung SNO/JKR'], [14, 15.5, 'Schulung SNO/ABG', 'own']],
      EXMC: [],
      MXMU: [[15, 16.5, 'Charter JKR']],
      SIM: [[8.5, 10, 'Simulator LHO/OPE']],
      RAUM: [[18, 19.5, 'Theorie Meteorologie']]
    };
    const PBUSY = {
      LHO: [[8.5, 10], [18, 19.5]], SNO: [[9.5, 10.75], [14, 15.5, 'own'], [18, 19.5]], TBR: [[10.25, 11.75], [18, 19.5]], PWE: [[8.5, 10], [18, 19.5]], MKA: [[18, 19.5]], JEN: [[18, 19.5]],
      ABG: [[8.5, 10], [14, 15.5, 'own']], JKR: [[9.5, 10.75], [12, 12.75], [15, 16.5]], OPE: [[8.5, 10], [11, 17, 'abwesend'], [18, 19.5]], FOH: [[15, 17.5]]
    };
    // Alleinflugfreigaben gelten nur bis zu ihrem Ablauftag
    const FREIG = { PWE: ['Überland und Platzrunden, gültig bis 17.11.2026', '2026-11-17'], TBR: ['Platzrunden, gültig bis 02.12.2026', '2026-12-02'] };
    const FREIGABE = {}, ABGEL = {};
    Object.keys(FREIG).forEach((k) => { if (S.day <= FREIG[k][1]) FREIGABE[k] = FREIG[k][0]; else ABGEL[k] = 'Die Freigabe ist am ' + FREIG[k][0].slice(-10) + ' abgelaufen. '; });
    // Andere Tage als heute: Belegung aus derselben Quelle wie der Kalender
    const MK = this.merk(), orig = !umb ? '' : (S.ich === 'PWE' ? (this.kalBase('2026-11-14').filter((b) => b[9] === 'betroffen durch Sperre' && b[2][0] === 'PWE')[0] || [''])[0] : 'b7');
    const KT = { schulung: 'Schulung', allein: 'Alleinflug', charter: 'Charter', simulator: 'Simulator', theorie: 'Theorie', uebung: 'Übungsflug', rundflug: '', sperre: 'Sperre' };
    const blabel = (b) => (b[6] === 'rundflug' ? b[8].split(' · ')[0] : (KT[b[6]] + ' ' + b[7].replace(' · ', '/')).trim()) + (b[9] === 'angefragt' ? ' (angefragt)' : '');
    // Eigene Buchungen aus dem Entwurf, ohne die gerade angelegte und ohne die, die hier umgebucht wird
    const eig = (dk) => this.eigene(dk, MK.list).filter((b) => b[9] !== 'storniert' && b[0] !== S.made && !(umb && b[0] === 'u-' + orig));
    if (S.day === '2026-11-12' && MK.weg.indexOf('b7') >= 0 && !umb) [[BUSY, 'EXMB'], [PBUSY, 'SNO'], [PBUSY, 'ABG']].forEach((k) => { k[0][k[1]] = k[0][k[1]].filter((x) => x[2] !== 'own' && x[3] !== 'own'); });
    if (S.day !== '2026-11-12') {
      Object.keys(BUSY).forEach((k) => { BUSY[k] = []; }); Object.keys(PBUSY).forEach((k) => { PBUSY[k] = []; });
      this.kalTag(S.day).filter((b) => umb || MK.weg.indexOf(b[0]) < 0).forEach((b) => {
        const own = umb && S.day === '2026-11-14' && b[9] === 'betroffen durch Sperre' && b[2][0] === S.student ? ['own'] : [];
        if (BUSY[b[1]]) BUSY[b[1]].push([b[4], b[5], blabel(b)].concat(own));
        b[2].forEach((p) => { if (!PBUSY[p]) PBUSY[p] = []; PBUSY[p].push([b[4], b[5]].concat(own)); });
      });
      PBUSY.OPE.push([7, 8, 'abwesend'], [11, 17, 'abwesend']);
    }
    // Heute stehen die Beispielflüge oben fest drin; neue Rundflüge kommen dazu
    const rNeu = S.day !== '2026-11-12' ? [] : this.rundAlle().filter((f) => f.dk === S.day && !this.rundfl().some((x) => x.id === f.id)).map((f) => this.rundZeile(f));
    eig(S.day).concat(rNeu).forEach((b) => {
      const a = Math.max(0, b[4]), z = Math.min(24, b[5]);
      if (BUSY[b[1]]) BUSY[b[1]].push([a, z, blabel(b)]);
      b[2].forEach((p) => { if (!PBUSY[p]) PBUSY[p] = []; PBUSY[p].push([a, z]); });
    });
    const dP = S.day.split('-').map((x) => parseInt(x, 10));
    const bP = String(S.bisDay || '2026-11-16').split('-').map((x) => parseInt(x, 10));
    const bisTxt = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][new Date(Date.UTC(bP[0], bP[1] - 1, bP[2])).getUTCDay()] + ', ' + String(bP[2]).padStart(2, '0') + '.' + String(bP[1]).padStart(2, '0') + '.';
    const dayIdx = Math.round((Date.UTC(dP[0], dP[1] - 1, dP[2]) - Date.UTC(2026, 10, 12)) / 86400000);
    const dTxt = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][new Date(Date.UTC(dP[0], dP[1] - 1, dP[2])).getUTCDay()] + ', ' + String(dP[2]).padStart(2, '0') + '.' + String(dP[1]).padStart(2, '0') + '.';
    const PROG = { EXMA: ['50-Stunden-Kontrolle', 'Mi, 25.11.', 13], EXMB: ['50-Stunden-Kontrolle', 'Mo, 30.11.', 18], EXMC: ['Toleranz der 50-Stunden-Kontrolle', 'So, 15.11.', 3] };
    const s0 = S.start, s1 = S.start + S.dur;
    const dayN = (dk) => { const p = dk.split('-').map((x) => parseInt(x, 10)); return Math.round(Date.UTC(p[0], p[1] - 1, p[2]) / 86400000); };
    const addD = (dk, k) => { const d = new Date((dayN(dk) + k) * 86400000); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0'); };
    const endOff = kind === 'sperre' ? 0 : Math.floor(s1 / 24);
    const endTod = s1 - endOff * 24;
    const endDay = addD(S.day, endOff);
    const eP = endDay.split('-').map((x) => parseInt(x, 10));
    const endTxt = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][new Date(Date.UTC(eP[0], eP[1] - 1, eP[2])).getUTCDay()] + ', ' + String(eP[2]).padStart(2, '0') + '.' + String(eP[1]).padStart(2, '0') + '.';
    const spanTxt = endOff ? dTxt + ' ' + fmt(s0) + ' bis ' + endTxt + ' ' + fmt(endTod) : dTxt + ' · ' + fmt(s0) + '–' + fmt(s1);
    const relevant = (x) => !(umb && (x[3] === 'own' || x[2] === 'own'));
    const overlaps = (list) => (list || []).filter(relevant).filter((x) => x[0] < s1 && x[1] > s0);
    const tooClose = (list) => (list || []).filter(relevant).filter((x) => !(x[0] < s1 && x[1] > s0) && ((x[0] >= s1 && x[0] - s1 < 0.25) || (x[1] <= s0 && s0 - x[1] < 0.25)));

    const bm2 = /^(\d{1,2})[:.](\d{2})$/.exec(String(S.bisTime || '').trim());
    const endH = S.bis === 'offen' || S.bisDay > S.day ? 99 : (bm2 ? parseInt(bm2[1], 10) + parseInt(bm2[2], 10) / 60 : 99);
    // Sperre: alle betroffenen Buchungen bis zum Ende, ohne festes Ende die nächsten 14 Tage
    const spL = (BUSY[S.res] || []).filter((x) => String(x[2]).indexOf('Sperre') === 0 && x[1] > s0 && x[0] < endH);
    const affL = kind === 'sperre' && S.res !== 'EXMB' ? (BUSY[S.res] || []).filter(relevant).filter((x) => String(x[2]).indexOf('Sperre') !== 0 && x[1] > s0 && x[0] < endH) : [];
    const spDays = kind !== 'sperre' ? 0 : (S.bis === 'offen' ? 14 : Math.max(0, dayN(S.bisDay) - dayN(S.day)));
    const spEnd = bm2 ? parseInt(bm2[1], 10) + parseInt(bm2[2], 10) / 60 : 24;
    for (let k = 1; k <= spDays && S.res !== 'EXMB'; k++) {
      const dk = addD(S.day, k);
      this.kalTag(dk).filter((b) => MK.weg.indexOf(b[0]) < 0).concat(eig(dk)).filter((b) => b[1] === S.res && b[6] !== 'sperre' && b[4] >= 0 && (S.bis === 'offen' || k < spDays || b[4] < spEnd)).sort((x, y) => x[4] - y[4])
        .forEach((b) => affL.push([b[4], b[5], b[6] === 'rundflug' ? b[8].split(' · ').slice(0, 2).join(' ') : blabel(b), '', dk.slice(8) + '.' + dk.slice(5, 7) + '. ']));
    }
    const affT = affL.slice(0, 3).map((x) => (x[4] || '') + x[2] + ' ' + fmt(x[0]) + '–' + fmt(x[1])).join(', ') + (affL.length > 3 ? ' und ' + (affL.length - 3) + ' weitere' : '');
    const checks = [];
    const add = (lvl, title, text) => checks.push({ lvl: lvl, title: title, text: text || '' });
    let overrideNeeded = false;

    if (kind === 'sperre') {
      if (!leitung) add('block', 'Nur die Flugschulleitung sperrt Flugzeuge', '');
      if (S.res === 'EXMB') add('block', 'D-EXMB ist schon gesperrt', 'Statt einer zweiten Sperre die bestehende verlängern.');
      const o = overlaps(BUSY[S.res]).length + (S.bis !== 'heute' ? 0 : 0);
      const later = (BUSY[S.res] || []).filter(relevant).filter((x) => x[1] > s0).length;
      if (S.res !== 'EXMB' && spL.length) add('block', RES[S.res][0] + ' ist in dieser Zeit schon gesperrt', 'Statt einer zweiten Sperre die bestehende verlängern.');
      if (affL.length) add('caution', 'Betrifft ' + affL.length + (affL.length === 1 ? ' Buchung' : ' Buchungen') + (S.bis === 'offen' ? ' in den nächsten 14 Tagen: ' : ': ') + affT, 'Die Sperre gilt trotzdem. Die Buchungen bleiben sichtbar und werden als „betroffen durch Sperre“ markiert, die Beteiligten bekommen eine Nachricht. Das Büro bucht um oder storniert; gelöscht wird nichts automatisch (ändert F31).');
      else if (S.res !== 'EXMB') add('ok', 'Keine Buchungen im Zeitraum');
      if (!S.zweck) add('block', 'Zweck fehlt', 'Der Zweck ist Pflicht.');
      else add('ok', 'Zweck: ' + S.zweck);
      if (S.bis !== 'offen') {
        const bm = /^([01]?\d|2[0-3])[:.]([0-5]\d)$/.exec(String(S.bisTime || '').trim());
        const bt = bm ? parseInt(bm[1], 10) + parseInt(bm[2], 10) / 60 : null;
        if (bt === null) add('block', 'Uhrzeit für das Ende fehlt', 'Bitte als hh:mm eintragen, z. B. 17:00.');
        else if (S.bisDay < S.day || (S.bisDay === S.day && bt <= s0)) add('block', 'Ende liegt vor dem Beginn', 'Bitte ein Ende nach ' + dTxt + ' ' + fmt(s0) + ' wählen.');
        else add('ok', 'Gesperrt bis ' + bisTxt + ', ' + String(S.bisTime).trim().replace('.', ':'));
      }
      if (S.bis === 'offen') add('advisory', 'Ohne festes Ende', 'Vorschlag: Die Sperre läuft, bis die Rückkehr eingetragen wird. Damit wäre sie dasselbe wie der Status „in Wartung“.');
      add('ok', 'Keine Bestätigung nötig', 'Sperren gelten sofort.');
    } else if (kind === 'theorie') {
      if (S.role === 'schueler' || S.role === 'charter') add('block', 'Theoriestunden legen Fluglehrer oder Büro an');
      const fo = overlaps(PBUSY[S.fi]);
      if (fo.length) add('block', S.fi + ' ist zu dieser Zeit nicht frei', fo[0][2] === 'abwesend' ? 'Abwesend eingetragen.' : 'Hat schon eine Buchung.');
      else add('ok', 'Fluglehrer ' + S.fi + ' ist frei');
      const tb = S.teil.filter((t) => overlaps(PBUSY[t]).length);
      if (tb.length) add('caution', tb.join(', ') + (tb.length === 1 ? ' hat' : ' haben') + ' zu dieser Zeit schon etwas', 'Teilnehmer dürfen trotzdem eingeladen werden?');
      else add('ok', S.teil.length + ' Teilnehmer, alle frei');
      if (S.room) { const ro = overlaps(BUSY.RAUM); if (ro.length) add('block', 'Schulungsraum ist belegt', ro[0][2] + ', ' + fmt(ro[0][0]) + '–' + fmt(ro[0][1])); else add('ok', 'Schulungsraum ist frei'); }
      else add('advisory', 'Ohne Raum', 'Zum Beispiel online oder im Flugzeug-Hangar.');
      if (S.teil.length === 0) add('block', 'Keine Teilnehmer gewählt');
    } else {
      const ro = overlaps(BUSY[S.res]);
      if (S.res === 'EXMB' && s1 > 11 && S.day === '2026-11-12') add('block', 'D-EXMB ist gesperrt', 'Sperrender Mangel: Bremse links. Rückkehr voraussichtlich Sa, 14.11., 12:00.');
      else if (ro.length) add('block', 'Überschneidung mit ' + ro[0][2], fmt(ro[0][0]) + '–' + fmt(ro[0][1]) + (ro[0][2].indexOf('angefragt') >= 0 ? '. Auch angefragte Buchungen blockieren den Zeitraum.' : ''));
      else {
        add('ok', RES[S.res][0] + ' ist frei');
      }
      if (PROG[S.res] && dayIdx > PROG[S.res][2]) {
        if (S.res === 'EXMC') add('caution', 'D-EXMC ist an diesem Tag voraussichtlich gesperrt', 'Laut Prognose ist die ' + PROG.EXMC[0] + ' ab ca. ' + PROG.EXMC[1] + ' aufgebraucht. Ohne Werkstatttermin vorher muss die Buchung später umgebucht werden. Wird nur gewarnt, nicht gesperrt.');
        else add('caution', 'Termin liegt nach der voraussichtlichen ' + PROG[S.res][0] + ' (ca. ' + PROG[S.res][1] + ')', 'Prognose aus den gebuchten Stunden mal 50 %. Ist bis dahin kein Werkstatttermin eingetragen, kann es sein, dass die Buchung umgebucht werden muss. Das Büro sieht den Hinweis auch. Wird nur gewarnt, nicht gesperrt.');
      }
      if (S.res === 'EXMC' && S.day === '2026-11-12') add('caution', '50-Stunden-Kontrolle in der Toleranz', 'Noch 4,2 h bis zur Sperre. Für ' + String(S.dur).replace('.', ',') + ' h reicht es.');
      if (endOff) add('caution', 'Über ' + (endOff + 1) + ' Tage, bis ' + endTxt + ', ' + fmt(endTod), 'Die Buchung läuft über Nacht. Flüge in der Dunkelheit nur mit Nachtflugberechtigung. Wird nur gewarnt, nicht gesperrt.');
      else if (s1 > 17 + 7 / 60) add('caution', 'Endet nach der bürgerlichen Dämmerung (17:07)', 'Nur mit Nachtflugberechtigung. Wird nur gewarnt, nicht gesperrt.');
      else add('ok', 'Innerhalb des Tageslichts');
      if (kind === 'schulung') {
        const po = overlaps(PBUSY[S.student]);
        if (po.length) add('block', S.student + ' hat zu dieser Zeit schon eine Buchung');
        if (lessonRow) {
          if (lessonRow.kind === 'ok') add('advisory', 'Flugstunde ' + lessonRow.nr + ' ist schon bestanden', 'Wird als zusätzliche Wiederholung gebucht.');
          else if (lessonRow.kind === 'rep') add('advisory', 'Flugstunde ' + lessonRow.nr + ' wird wiederholt', lessonRow.note);
          else if (lp.next && lessonRow.n > lp.next) add('advisory', 'Flugstunde ' + lessonRow.nr + ' wird vorgezogen', 'Noch offen davor: Flugstunde ' + lp.next + '. Der Fluglehrer darf jede Flugstunde wählen.');
          else add('ok', 'Flugstunde ' + lessonRow.nr + ' laut Ausbildungsplan', lessonRow.t + ' · ' + lessonRow.time);
        }
        if (S.solo) {
          if (FREIGABE[S.student]) add('ok', 'Alleinflugfreigabe gültig', FREIGABE[S.student]);
          else if (leitung) {
            if (S.override.trim()) add('caution', 'Ohne Alleinflugfreigabe, übersteuert', 'Begründung: ' + S.override + ' (protokolliert).');
            else { add('block', S.student + ' hat keine gültige Alleinflugfreigabe', (ABGEL[S.student] || '') + 'Die Leitung kann mit Begründung übersteuern.'); overrideNeeded = true; }
          } else add('block', S.student + ' hat keine gültige Alleinflugfreigabe', (ABGEL[S.student] || '') + 'Nur die Leitung kann mit Begründung übersteuern.');
        } else {
          const fo = overlaps(PBUSY[S.fi]);
          if (fo.length) add('block', S.fi + ' ist zu dieser Zeit nicht frei', fo[0][2] === 'abwesend' ? 'Abwesend eingetragen.' : 'Hat schon eine Buchung.');
          else add('ok', 'Fluglehrer ' + S.fi + ' ist frei');
        }
        if (S.res === 'MXMU') add('advisory', 'Ultraleicht', 'Zählt nur für die UL-Ausbildung.');
        if (S.dur > 12) add('block', 'Länger als 12 Stunden', 'Eine Schulung dauert höchstens 12 h. Bitte ein früheres Ende wählen.');
        else add('ok', 'Höchstdauer 12 h eingehalten');
      } else if (kind === 'uebung') {
        const fo = overlaps(PBUSY[S.fi]);
        if (fo.length) add('block', S.fi + ' ist zu dieser Zeit nicht frei', fo[0][2] === 'abwesend' ? 'Abwesend eingetragen.' : 'Hat schon eine Buchung.');
        else add('ok', 'Fluglehrer ' + S.fi + ' ist frei');
        add('ok', 'Lizenz, Medical und Klassenberechtigung von FOH gültig');
        if (S.dur > 12) add('block', 'Länger als 12 Stunden', 'Ein Übungsflug gilt wie eine Schulung: höchstens 12 h.');
        if (S.uZweck === 'auffrischung') {
          if (S.dur < 1) add('caution', 'Kürzer als 1 Stunde', 'Für die SEP-Verlängerung muss die Auffrischungsschulung mindestens 1 h dauern (FCL.740.A b)(1)).');
          else add('advisory', 'Zählt für die SEP-Verlängerung', 'Auffrischungsschulung mit Fluglehrer, mindestens 1 h. Nach dem Flug ist das Kriterium in „Meine Daten“ erfüllt, die Zeit zählt auch zu den 12 Stunden.');
        }
        if (S.uZweck === 'check') add('advisory', 'Checkflug ' + RES[S.res][1], 'Danach ist das Muster wieder ohne Einschränkung buchbar.');
        if (S.uZweck === 'einweisung') add('advisory', 'Einweisung auf ' + RES[S.res][1], 'Der Fluglehrer trägt die Einweisung nach dem Flug ein.');
      } else {
        const pil = S.role === 'charter' ? 'FOH' : (S.role === 'fi' ? 'ABG' : S.pilot);
        if (S.res === 'SIM') add('block', 'Der Simulator ist nicht für Charter freigegeben');
        add('ok', 'Lizenz, Medical und Klassenberechtigung von ' + pil + ' gültig');
        if (pil === 'FOH' && S.res === 'EXMC') add('advisory', 'Letzter Flug von FOH auf PA-28 vor 41 Tagen', 'Ab 90 Tagen ohne Flug auf dem Muster wäre ein Checkflug fällig.');
        if (S.dur > 168) add('block', 'Länger als 7 Tage', 'Ein Charter dauert höchstens 7 Tage. Bitte ein früheres Ende wählen.');
        else add('ok', 'Höchstdauer 7 Tage eingehalten');
      }
    }

    const blocks = checks.filter((c) => c.lvl === 'block').length;
    const cautions = checks.filter((c) => c.lvl === 'caution').length;
    const TAG = { ok: ['OK', 'var(--color-ok-soft)', 'var(--color-ok-ink)', 'var(--color-ok-soft)', 'var(--color-ink)'], advisory: ['HINWEIS', 'var(--color-sky-ink)', 'var(--color-white)', 'var(--color-info-soft)', 'var(--color-sky-ink)'], caution: ['VORSICHT', 'var(--color-warn)', 'var(--color-white)', 'var(--color-warn-soft)', 'var(--color-warn-ink)'], block: ['WARNUNG', 'var(--color-bad)', 'var(--color-white)', 'var(--color-bad-soft)', 'var(--color-bad-ink)'] };
    const order = { block: 0, caution: 1, advisory: 2, ok: 3 };
    const checkVals = checks.slice().sort((a, b) => order[a.lvl] - order[b.lvl]).map((c) => { const t = TAG[c.lvl]; return { title: c.title, text: c.text, hasText: !!c.text, tag: t[0], tagStyle: 'flex:0 0 auto;font-size:10px;font-weight:700;letter-spacing:0.04em;padding:2px 6px;border-radius:4px;background:' + t[1] + ';color:' + t[2] + ';margin-top:1px;', box: 'display:flex;gap:10px;align-items:flex-start;padding:9px 11px;border-radius:12px;background:' + t[3] + ';color:' + t[4] + ';' }; });

    let outStatus = 'bestätigt', outWhy = '';
    if (kind === 'sperre') { outStatus = 'bestätigt'; outWhy = 'Sperren gelten sofort.'; }
    else if (leitung) { outWhy = 'Die Flugschulleitung bucht ohne Bestätigung.'; }
    else if (kind === 'uebung' && S.role === 'fi') { outWhy = 'Fluglehrer buchen Übungsflüge direkt.'; }
    else if (kind === 'uebung') { outStatus = 'angefragt'; outWhy = S.fi + ' · ' + P[S.fi] + ' bekommt die Anfrage und bestätigt sie. Bis dahin ist der Zeitraum für alle blockiert. Abgerechnet wird wie eine Schulung.'; }
    else if (S.role === 'fi' && kind === 'charter') { outStatus = 'angefragt'; outWhy = 'Du charterst privat: Es gelten die Charterregeln. Bestätigen muss die Leitung oder ein anderer Fluglehrer.'; }
    else if (S.role === 'fi') { outWhy = 'Fluglehrer buchen Schulungen und Theorie direkt.'; }
    else { outStatus = 'angefragt'; outWhy = 'Die Flugschule hat „Bestätigung nötig“ eingestellt. Fluglehrer oder Leitung bestätigen, du bekommst eine Nachricht.'; }
    const outStyle = 'display:inline-block;margin-left:4px;font-size:12px;font-weight:500;padding:2px 8px;border-radius:999px;' + (outStatus === 'angefragt' ? 'border:1px dashed var(--color-sky-600);color:var(--color-sky-ink);' : 'background:var(--color-sky-soft);color:var(--color-sky-ink);');

    const chipStyle = (on) => 'display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-height:40px;padding:8px 12px;border-radius:12px;cursor:pointer;text-align:left;' + (on ? 'background:var(--color-sky-soft);border:1.5px solid var(--color-sky-600);color:var(--color-sky-ink);' : 'background:var(--color-white);border:1px solid var(--color-line-2);color:var(--color-ink);');
    const dotC = { ok: 'var(--color-ok)', caution: 'var(--color-warn)', block: 'var(--color-bad)', none: 'var(--color-grey-2)' };
    const chip = (label, on, pick, sub, state) => ({ label: label, style: chipStyle(on), pick: pick, sub: sub || '', hasSub: !!sub, hasDot: !!state, dot: 'width:8px;height:8px;border-radius:50%;background:' + (dotC[state] || 'var(--color-grey-2)') + ';' });
    const marker = (num) => ({ num: num, pick: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ fragen: true, q: num }); }, style: 'height:20px;padding:0 7px;border-radius:12px;border:0;background:' + (S.q === num ? 'var(--color-sky-600)' : 'var(--color-night)') + ';color:var(--color-white);font-size:11px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;font-family:inherit;' });
    const M = (arr) => (S.fragen ? arr.map(marker) : []);

    const resState = (k) => {
      const list = overlaps(BUSY[k]);
      if (k === 'EXMB' && s1 > 11 && S.day === '2026-11-12') return ['block', 'gesperrt (Mangel)'];
      if (list.some((x) => String(x[2]).indexOf('Sperre') === 0)) return ['block', 'gesperrt'];
      if (list.length) return ['block', 'belegt ' + fmt(list[0][0]) + '–' + fmt(list[0][1])];
      if (PROG[k] && dayIdx > PROG[k][2]) return ['caution', k === 'EXMC' ? 'frei · ab ca. ' + PROG[k][1] + ' gesperrt' : 'frei · Wartung ca. ' + PROG[k][1]];
      if (k === 'EXMC' && S.day === '2026-11-12') return ['caution', 'frei · Wartung in Toleranz'];
      return ['ok', 'frei'];
    };

    const KINDS = [
      ['schulung', 'Schulung', 'Schüler, Fluglehrer, Flugzeug', 'var(--color-sky-line)', []],
      ['charter', S.role === 'fi' ? 'Privat chartern' : 'Charter', S.role === 'fi' ? 'Du als Pilot, Charterregeln' : 'Pilot und Flugzeug', '#A9C1E3', []],
      ['uebung', 'Übungsflug mit Fluglehrer', 'Auffrischung, Checkflug oder Einweisung', '#C9D7A8', []],
      ['theorie', 'Theoriestunde', 'Vorschlag: ohne Flugzeug, mehrere Schüler', '#DDB7C8', ['F37']],
      ['sperre', 'Flugzeug sperren', 'Werkstatt, Wartung, außer Betrieb', 'var(--color-grey)', ['F35']]
    ];
    const allowed = { buero: ['schulung', 'charter', 'uebung', 'theorie', 'sperre'], fi: ['schulung', 'theorie', 'charter', 'uebung'], schueler: ['schulung'], charter: ['charter', 'uebung'] }[S.role];
    const kinds = KINDS.filter((k) => allowed.indexOf(k[0]) >= 0).map((k) => ({ label: k[1], hint: k[2], markers: M(k[4]), dot: 'width:10px;height:10px;border-radius:3px;background:' + k[3] + ';', pick: set(Object.assign({ kind: k[0], override: '' }, k[0] === 'uebung' ? { start: 11, dur: 1.5, fi: 'ABG', res: 'EXMC' } : {})), style: 'display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:12px 14px;border-radius:12px;cursor:pointer;text-align:left;min-height:76px;' + (kind === k[0] ? 'background:var(--color-sky-faint);border:1.5px solid var(--color-sky-600);' : 'background:var(--color-white);border:1px solid var(--color-line-2);') }));

    const durOpts = [1, 1.5, 2, 3];
    const timeField = () => [];
    // Auswahl von Person und Flugzeug als Suchliste: ein Feld je Auswahl, die Liste öffnet sich darunter
    const combos = [], comboNotes = [];
    const note = (x) => comboNotes.push({ text: x });
    const cbSet = (o) => this.setState(Object.assign({ toast: '' }, o));
    const combo = (key, o) => {
      const done = o.onPick;
      combos.push(this.cbBuild(Object.assign({ open: S.cb === key, query: S.cbQ, index: S.cbI }, o, {
        onOpen: (on) => cbSet({ cb: on ? key : null, cbQ: '', cbI: -1, dpOpen: false, bisOpen: false }),
        onQuery: (x) => cbSet({ cbQ: x, cbI: 0 }), onIndex: (i) => cbSet({ cbI: i }),
        onPick: (id) => cbSet(Object.assign(o.multi ? {} : { cb: null, cbQ: '', cbI: -1 }, done(id)))
      })));
    };
    const pState = (p) => { const l = overlaps(PBUSY[p]); return l.length ? ['block', l[0][2] === 'abwesend' ? 'abwesend' : 'belegt ' + fmt(l[0][0]) + '–' + fmt(l[0][1])] : ['ok', 'frei']; };
    const studItem = (l) => { const st = pState(l.code), bad = st[0] === 'block'; return { id: l.code, code: l.code, name: l.name, badge: l.code, sub: l.info + (FREIGABE[l.code] ? ' · Alleinflugfreigabe' : ''), fieldSub: l.info, state: bad ? 'block' : '', stateText: bad ? st[1] : '' }; };
    const fiItem = (p) => { const st = pState(p); return { id: p, code: p, name: P[p], badge: p, sub: '', state: st[0], stateText: st[1] }; };
    const fiCombo = (extra) => combo('fi', Object.assign({ label: 'Fluglehrer', choose: 'Fluglehrer wählen', value: S.fi, items: ['ABG', 'JKR', 'OPE'].map(fiItem), onPick: (id) => ({ fi: id }) }, extra || {}));
    const resCombo = (keys, extra) => combo('res', Object.assign({
      label: 'Flugzeug', choose: 'Flugzeug wählen', placeholder: 'Kennzeichen oder Muster', codeW: 62, right: true, value: S.res,
      items: keys.map((k) => { const st = resState(k); return { id: k, code: RES[k][0], name: RES[k][1], title: RES[k][0], fieldSub: RES[k][1], state: st[0], stateText: st[1] }; }), onPick: (id) => ({ res: id })
    }, extra || {}));

    let fields = [];
    let sectionTitle = 'Wer und was';
    let secMarkers = M(['F36']);
    if (kind === 'schulung') {
      combo('student', { label: 'Flugschüler', choose: 'Flugschüler wählen', value: S.student, fixed: S.role === 'schueler', recent: ['SNO', 'PWE', 'LHO', 'TBR'], items: LE.map(studItem), onPick: (id) => ({ student: id, lesson: null, allLessons: false }) });
      fiCombo({ value: S.solo ? 'solo' : S.fi, markers: umb ? M(['F34']) : [], items: [{ id: 'solo', code: '–', name: 'Ohne Fluglehrer', sub: 'Alleinflug', pinned: true }].concat(['ABG', 'JKR', 'OPE'].map(fiItem)), onPick: (id) => (id === 'solo' ? { solo: true } : { fi: id, solo: false, override: '' }) });
      resCombo(['EXMA', 'EXMB', 'EXMC', 'MXMU', 'SIM']);
      if (umb) note('Beim Umbuchen bleibt der Fluglehrer, solange es noch keinen Flug gibt. Wechseln?');
      if (lp) {
        const LBG = { ok: 'background:var(--color-ok-soft);color:var(--color-ok-ink);', rep: 'background:var(--color-warn-soft);color:var(--color-warn-ink);', next: 'background:var(--color-white);color:var(--color-ink);', open: 'background:var(--color-white);color:var(--color-ink);' };
        const lc = (r) => { const on = lessonN === r.n; return { label: 'Flugstunde ' + r.nr + (r.kind === 'rep' ? ' · wiederholen' : (r.kind === 'ok' ? ' · bestanden' : '')), sub: r.t + ' · ' + r.time, hasSub: true, hasDot: false, dot: '', pick: set({ lesson: r.n, dur: Math.max(0.5, Math.round(r.min / 15) / 4) }), style: 'display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-height:40px;max-width:340px;padding:8px 12px;border-radius:12px;cursor:pointer;text-align:left;font-family:inherit;' + LBG[r.kind] + (on ? 'border:1.5px solid var(--color-sky-600);box-shadow:0 0 0 1px var(--color-sky-600);' : (r.kind === 'rep' ? 'border:1px solid var(--color-warn-line);' : 'border:1px solid var(--color-line-2);')) }; };
        const firstOpen = lp.rows.filter((r) => r.kind === 'open' || r.kind === 'next').slice(0, 2).map((r) => r.n);
        const shown = S.allLessons ? lp.rows : lp.rows.filter((r) => r.kind === 'rep' || firstOpen.indexOf(r.n) >= 0 || r.n === lessonN);
        const lchips = shown.map(lc);
        lchips.push({ label: S.allLessons ? 'Weniger anzeigen' : 'Alle ' + lp.total + ' Flugstunden', sub: '', hasSub: false, hasDot: false, dot: '', pick: set({ allLessons: !S.allLessons }), style: chipStyle(false) });
        fields.push({ label: 'Flugstunde laut Ausbildungsplan', markers: [], chips: lchips, hasNote: true, note: 'Vorschlag: ' + lp.nextText.replace('Nächste Flugstunde: ', 'Flugstunde ') + '. Gelb: wiederholen, grün: schon bestanden. Die Dauer kommt aus dem Plan und lässt sich ändern.' });
      }
      fields = fields.concat(timeField());
    } else if (kind === 'charter') {
      const pilots = S.role === 'charter' ? ['FOH'] : (S.role === 'fi' ? ['ABG'] : ['FOH', 'ABG', 'JKR']);
      const pil = S.role === 'charter' ? 'FOH' : (S.role === 'fi' ? 'ABG' : S.pilot);
      combo('pilot', { label: 'Pilot', choose: 'Pilot wählen', value: pil, fixed: pilots.length === 1, items: pilots.map((p) => { const st = p === 'FOH' ? ['', ''] : pState(p); return { id: p, code: p, name: P[p], badge: p, sub: p === 'FOH' ? 'Charterpilot' : 'Fluglehrer, chartert privat', state: st[0], stateText: st[0] === 'block' ? st[1] : '' }; }), onPick: (id) => ({ pilot: id }) });
      resCombo(['EXMA', 'EXMB', 'EXMC', 'MXMU']);
      if (S.role === 'fi') note('Es zählt die Aufgabe in der Buchung: Für dich gelten hier die Charterregeln.');
      fields = fields.concat(timeField());
    } else if (kind === 'uebung') {
      sectionTitle = 'Übungsflug mit Fluglehrer';
      combo('pilot', { label: 'Pilot', markers: M(['F65']), value: 'FOH', fixed: true, items: [{ id: 'FOH', code: 'FOH', name: 'Frank Ohm', badge: 'FOH', sub: 'Charterpilot' }], onPick: () => ({}) });
      fiCombo();
      resCombo(['EXMA', 'EXMB', 'EXMC']);
      note('Vorschlag: ' + (S.role === 'charter' ? 'Du bleibst' : 'Der Charterpilot bleibt') + ' verantwortlicher Pilot, der Fluglehrer fliegt mit. Es ist keine Ausbildung, sondern ein Flug zum Erhalt der Berechtigung; abgerechnet wird er wie eine Schulung. Wer PIC ist und wie die Zeit im Flugbuch zählt, ist noch offen.');
      fields.push({ label: 'Zweck', markers: [], chips: [['auffrischung', 'Auffrischungsschulung', 'für die SEP-Verlängerung, mind. 1 h'], ['check', 'Checkflug', 'nach längerer Pause auf einem Muster'], ['einweisung', 'Einweisung', 'auf ein neues Muster']].map((z) => chip(z[1], S.uZweck === z[0], set({ uZweck: z[0] }), z[2])), hasNote: false, note: '' });
    } else if (kind === 'theorie') {
      sectionTitle = 'Theoriestunde (Vorschlag)';
      secMarkers = M(['F37', 'F36']);
      fiCombo();
      combo('teil', { label: 'Teilnehmer', choose: 'Teilnehmer hinzufügen', multi: true, right: true, value: S.teil, recent: ['SNO', 'PWE', 'LHO', 'TBR'], items: LE.map(studItem), onPick: (id) => ({ teil: S.teil.indexOf(id) >= 0 ? S.teil.filter((x) => x !== id) : S.teil.concat([id]) }) });
      fields.push({ label: 'Dabei (' + S.teil.length + ')', markers: [], chips: S.teil.map((p) => chip(p + ' · ' + P[p] + ' ×', true, () => this.setState({ toast: '', teil: S.teil.filter((x) => x !== p) }), pState(p)[0] === 'block' ? pState(p)[1] : '', pState(p)[0] === 'block' ? 'caution' : null)), hasNote: true, note: (S.teil.length ? 'Antippen entfernt einen Teilnehmer. ' : 'Noch niemand ausgewählt. ') + 'Anwesenheit und Bewertung je Schüler werden nach der Stunde erfasst (Bildschirm 7).' });
      fields.push({ label: 'Raum', markers: [], chips: [chip('Schulungsraum', S.room, set({ room: true }), overlaps(BUSY.RAUM).length ? 'belegt' : 'frei', overlaps(BUSY.RAUM).length ? 'block' : 'ok'), chip('Ohne Raum', !S.room, set({ room: false }))], hasNote: false, note: '' });
      fields = fields.concat(timeField());
    } else {
      sectionTitle = 'Flugzeug sperren';
      secMarkers = M(['F35', 'F32']);
      fields.push({ label: 'Bis', markers: [], chips: [chip('Festes Ende', S.bis !== 'offen', set({ bis: 'datum' })), chip('Offen, bis Rückkehr', S.bis === 'offen', set({ bis: 'offen', bisOpen: false }), 'Vorschlag F35')], hasNote: false, note: '' });
      resCombo(['EXMA', 'EXMB', 'EXMC', 'MXMU'], { freeLabel: 'Flugzeuge', blockLabel: 'Schon gesperrt', items: ['EXMA', 'EXMB', 'EXMC', 'MXMU'].map((k) => ({ id: k, code: RES[k][0], name: RES[k][1], title: RES[k][0], fieldSub: RES[k][1], state: k === 'EXMB' || (k === S.res && spL.length) ? 'block' : '', stateText: k === 'EXMB' || (k === S.res && spL.length) ? 'gesperrt' : '' })) });
      fields.push({ label: 'Zweck (Pflicht)', markers: [], chips: ['Werkstatt', 'Wartung', 'Außer Betrieb', 'Sonstiges'].map((z) => chip(z, S.zweck === z, set({ zweck: z }))), hasNote: false, note: '' });
    }

    const dpObj = this.dpBuild({
      value: S.day, today: '2026-11-12', view: S.dpView || S.day.slice(0, 7), open: S.dpOpen, fieldLabel: kind === 'sperre' ? 'Gesperrt ab' : 'Von',
      onToggle: () => this.setState({ dpOpen: !S.dpOpen, bisOpen: false, dpView: S.day.slice(0, 7), toast: '' }), onPick: (dk) => this.setState({ day: dk, dpOpen: false, toast: '' }), onView: (ym) => this.setState({ dpView: ym }),
      dayFree: (dk) => !(kind !== 'theorie' && S.res === 'EXMB' && dk <= '2026-11-13'),
      legend: kind === 'theorie' ? 'Grüner Punkt: noch frei · grauer Punkt: voll' : 'Grüner Punkt: ' + RES[S.res][0] + ' hat an dem Tag noch freie Zeit · grauer Punkt: voll'
    });
    const bisObj = this.dpBuild({
      value: S.bisDay < S.day ? S.day : S.bisDay, today: '2026-11-12', min: S.day, view: S.bisView || S.bisDay.slice(0, 7), open: S.bisOpen, fieldLabel: 'Gesperrt bis', noDots: true,
      onToggle: () => this.setState({ bisOpen: !S.bisOpen, bisView: (S.bisDay < S.day ? S.day : S.bisDay).slice(0, 7), toast: '' }), onPick: (dk) => this.setState({ bisDay: dk, bisOpen: false, toast: '' }), onView: (ym) => this.setState({ bisView: ym }),
      dayFree: () => true, legend: 'Tage vor dem Beginn der Sperre sind nicht wählbar.'
    });
    const BLK = [];
    const pushList = (list, who) => (list || []).filter(relevant).forEach((x) => BLK.push([x[0], x[1], who + (x[2] === 'abwesend' ? ' abwesend' : ' schon gebucht' + (x[2] && x[2] !== 'own' ? ': ' + x[2] : '')), 'busy']));
    const resBlocks = (key) => {
      pushList(BUSY[key], RES[key][0]);
      if (key === 'EXMB' && S.day === '2026-11-12') BLK.push([11, 20, 'D-EXMB gesperrt (sperrender Mangel)', 'busy']);
    };
    const pilNow = S.role === 'charter' ? 'FOH' : (S.role === 'fi' ? 'ABG' : S.pilot);
    if (kind === 'schulung') { resBlocks(S.res); pushList(PBUSY[S.student], S.student); if (!S.solo) pushList(PBUSY[S.fi], S.fi); }
    else if (kind === 'charter') { resBlocks(S.res); pushList((PBUSY[pilNow] || []).filter((x) => !(pilNow === 'FOH' && x[0] === 15)), pilNow); }
    else if (kind === 'uebung') { resBlocks(S.res); pushList((PBUSY.FOH || []).filter((x) => x[0] !== 15), 'FOH'); pushList(PBUSY[S.fi], S.fi); }
    else if (kind === 'theorie') { pushList(PBUSY[S.fi], S.fi); if (S.room) pushList(BUSY.RAUM, 'Schulungsraum'); }
    else resBlocks(S.res);
    const blockedAt = (t) => BLK.find((b) => b[3] === 'busy' && b[0] < t + 0.25 && b[1] > t) || BLK.find((b) => b[3] === 'buffer' && b[0] < t + 0.25 && b[1] > t);
    const fit = (st) => { let e = st; while (e < 20 && !blockedAt(e)) e += 0.25; return e - st; };
    const endObj = this.dpBuild({
      value: endDay, today: '2026-11-12', min: S.day, view: S.bisView || endDay.slice(0, 7), open: S.bisOpen, fieldLabel: 'Bis', noDots: true,
      onToggle: () => this.setState({ bisOpen: !S.bisOpen, dpOpen: false, bisView: endDay.slice(0, 7), toast: '' }),
      onPick: (dk) => { const k = dayN(dk) - dayN(S.day); let d = k * 24 + endTod - S.start; if (d < 0.25) d = Math.max(0.25, Math.min(1.5, fit(S.start) || 0.25)); this.setState({ dur: Math.round(d * 4) / 4, bisOpen: false, toast: '' }); },
      onView: (ym) => this.setState({ bisView: ym }), dayFree: () => true, legend: 'Tage vor dem Beginn sind nicht wählbar.'
    });
    const onEndFn = (ev) => { const v = parseFloat(ev && ev.target ? ev.target.value : ''); if (isNaN(v)) return; this.setState({ dur: Math.max(0.25, Math.round((endOff * 24 + v - S.start) * 4) / 4), toast: '' }); };
    const fdur = (d) => { const H = Math.floor(d); const Mi = Math.round((d - H) * 60); return H + ':' + String(Mi).padStart(2, '0') + ' h'; };
    const isSperre = kind === 'sperre';
    const dawnT = 7 + 2 / 60, duskT = 17 + 7 / 60;
    const T0b = 7, spanB = 13;
    const bp = (h) => ((h - T0b) / spanB) * 100;
    const startOpts = [];
    for (let t = 7; t < 20; t += 0.25) { if (isSperre || !blockedAt(t)) startOpts.push({ v: String(t), label: fmt(t) }); else if (Math.abs(t - S.start) < 0.01) startOpts.push({ v: String(t), label: fmt(t) + ' (belegt)' }); }
    const fitNow = fit(S.start);
    const endOpts = [];
    if (endOff === 0) {
      for (let e = S.start + 0.25; e <= S.start + Math.max(fitNow, 0) + 0.001; e += 0.25) endOpts.push({ v: String(S.start + Math.round((e - S.start) * 4) / 4), label: fmt(e) });
      if (!endOpts.some((o) => Math.abs(parseFloat(o.v) - s1) < 0.01)) endOpts.push({ v: String(s1), label: fmt(s1) + ' (belegt)' });
    } else {
      for (let q = 24; q <= 88; q++) endOpts.push({ v: String(q / 4), label: fmt(q / 4) });
      if (!endOpts.some((o) => Math.abs(parseFloat(o.v) - endTod) < 0.01)) endOpts.push({ v: String(endTod), label: fmt(endTod) });
    }
    const qstate = (t) => { const b = blockedAt(t); return b ? b[3] : 'free'; };
    const barSegs = [];
    let segStart = 7, cur = qstate(7), curB = blockedAt(7);
    for (let t = 7.25; t <= 20; t += 0.25) {
      const stt = t < 20 ? qstate(t) : 'end';
      if (stt !== cur) {
        if (cur !== 'free') barSegs.push({ title: fmt(segStart) + '–' + fmt(t) + ' · ' + (curB ? curB[2] : ''), style: 'position:absolute;top:0;bottom:0;left:' + bp(segStart) + '%;width:' + (bp(t) - bp(segStart)) + '%;' + (cur === 'busy' ? 'background:repeating-linear-gradient(135deg,var(--color-grey-2) 0 4px,var(--color-well) 4px 8px);' : 'background:var(--color-well);border-left:1px dashed var(--color-grey-2);border-right:1px dashed var(--color-grey-2);box-sizing:border-box;') });
        segStart = t; cur = stt; curB = t < 20 ? blockedAt(t) : null;
      }
    }
    let conflict = false;
    for (let t = s0; t < (isSperre ? s0 + 0.25 : s1); t += 0.25) if (blockedAt(t)) conflict = true;
    const selEnd = isSperre ? 20 : Math.min(20, s1);
    const selStyle = 'position:absolute;top:3px;bottom:3px;border-radius:6px;left:' + bp(s0) + '%;width:' + (bp(selEnd) - bp(s0)) + '%;' + (conflict ? 'background:repeating-linear-gradient(135deg,var(--color-bad) 0 4px,var(--color-bad-line) 4px 8px);' : (isSperre ? 'background:repeating-linear-gradient(135deg,var(--color-mute) 0 4px,var(--color-grey) 4px 8px);' : 'background:var(--color-sky-600);'));
    const barBg = 'linear-gradient(90deg,var(--color-well) 0 ' + bp(dawnT) + '%,var(--color-white) ' + bp(dawnT) + '% ' + bp(duskT) + '%,var(--color-well) ' + bp(duskT) + '% 100%)';
    const barTicks = [7, 9, 11, 13, 15, 17, 19].map((h) => ({ label: String(h).padStart(2, '0') + ':00', style: 'position:absolute;top:0;left:' + bp(h) + '%;transform:translateX(' + (h === 7 ? '0' : '-50%') + ');font-size:11px;color:var(--color-mute);' }));
    const windows = [];
    let ws = null;
    for (let t = 7; t <= 20; t += 0.25) {
      const free = t < 20 && !blockedAt(t);
      if (free && ws === null) ws = t;
      if (!free && ws !== null) { if (t - ws >= 0.5) windows.push([ws, t]); ws = null; }
    }
    const windowVals = windows.map((w) => { const on = s0 >= w[0] && s1 <= w[1] && !conflict; return { label: fmt(w[0]) + '–' + fmt(w[1]), pick: () => this.setState({ start: w[0], dur: Math.max(0.25, Math.min(S.dur, w[1] - w[0])), toast: '' }), style: 'height:32px;padding:0 12px;border-radius:999px;font-size:13px;cursor:pointer;font-family:inherit;' + (on ? 'background:var(--color-sky-soft);border:1.5px solid var(--color-sky-600);color:var(--color-sky-ink);font-weight:500;' : 'background:var(--color-white);border:1px solid var(--color-line-2);color:var(--color-ink);') }; });
    const hoursGrid = [];
    for (let h = 7; h < 20; h++) {
      const q = [];
      for (let k = 0; k < 4; k++) {
        const t = h + k * 0.25;
        const b = blockedAt(t);
        const inSel = isSperre ? t >= s0 : (t >= s0 && t < s1);
        const edge = t === s0 || (!isSperre && t === s1 - 0.25);
        const dark = t < dawnT || t >= duskT;
        let st = 'height:30px;border-radius:6px;font-size:11px;display:flex;align-items:center;justify-content:center;box-sizing:border-box;font-family:inherit;';
        if (inSel && b) st += 'background:repeating-linear-gradient(135deg,var(--color-bad-line) 0 4px,var(--color-bad-soft) 4px 8px);border:1px solid var(--color-bad);color:var(--color-bad-ink);font-weight:600;';
        else if (inSel && edge) st += 'background:var(--color-night);border:1px solid var(--color-night);color:var(--color-white);font-weight:600;cursor:pointer;';
        else if (inSel) st += 'background:var(--color-sky-soft);border:1px solid var(--color-sky-line);color:var(--color-sky-ink);cursor:pointer;';
        else if (b && b[3] === 'busy') st += 'background:repeating-linear-gradient(135deg,#D3D5D9 0 4px,var(--color-well) 4px 8px);border:1px solid var(--color-well);color:var(--color-mute);cursor:not-allowed;';
        else if (b) st += 'background:var(--color-paper);border:1px dashed var(--color-grey-2);color:var(--color-mute);cursor:not-allowed;';
        else st += 'background:' + (dark ? 'var(--color-well)' : 'var(--color-white)') + ';border:1px solid ' + (dark ? '#D5DAE3' : 'var(--color-line-2)') + ';color:var(--color-ink-2);cursor:pointer;';
        const free = !b;
        q.push({ label: ':' + String(k * 15).padStart(2, '0'), style: st, free: free, blocked: !free, pick: null, aria: fmt(t) + (b ? ' · ' + b[2] : (dark ? ' · nach Ende der Dämmerung' : ' · frei')) });
      }
      hoursGrid.push({ label: String(h).padStart(2, '0') + ' Uhr', q: q });
    }
    const maxFit = fit(S.start);
    const durChips = [1, 1.5, 2, 2.5, 3].map((d) => { const ok = !blockedAt(S.start) && d <= maxFit; const on = Math.abs(S.dur - d) < 0.01; return { label: String(d).replace('.', ',') + ' h', free: ok, blocked: !ok, pick: set({ dur: d, tp: 'start' }), style: 'height:36px;padding:0 12px;border-radius:12px;font-size:13px;display:inline-flex;align-items:center;box-sizing:border-box;font-family:inherit;' + (!ok ? 'background:var(--color-paper);border:1px solid var(--color-line);color:var(--color-grey);text-decoration:line-through;cursor:not-allowed;' : (on ? 'background:var(--color-sky-soft);border:1.5px solid var(--color-sky-600);color:var(--color-sky-ink);font-weight:500;cursor:pointer;' : 'background:var(--color-white);border:1px solid var(--color-line-2);color:var(--color-ink);cursor:pointer;')) }; });
    const timeVals = {
      hasTime: true, hasDur: !isSperre,
      startOpts: startOpts, endOpts: endOpts, startVal: String(S.start), endVal: String(endTod), durText: 'Dauer ' + (S.dur >= 24 ? Math.floor(S.dur / 24) + (Math.floor(S.dur / 24) === 1 ? ' Tag ' : ' Tage ') + fdur(S.dur % 24) : fdur(S.dur)),
      onStart: (e) => { const t = parseFloat(e.target.value); if (endOff > 0) { this.setState({ start: t, dur: Math.max(0.25, s1 - t), toast: '' }); return; } this.setState({ start: t, dur: Math.max(0.25, Math.min(S.dur, fit(t) || 0.25)), toast: '' }); },
      onEnd: onEndFn,
      barSegs: barSegs, selStyle: selStyle, barBg: barBg, barTicks: barTicks,
      windows: windowVals, hasWindows: windowVals.length > 0,
      hasDp: false, dp: dpObj, hasSperreRow: true, hasStartSel: false, bisOffen: kind === 'sperre' && S.bis === 'offen',
      hasBis: kind !== 'sperre' || S.bis !== 'offen', bp: kind === 'sperre' ? bisObj : endObj,
      bisOpts: kind !== 'sperre' ? endOpts : (() => { const out = []; const same = S.bisDay <= S.day; for (let t = 6; t <= 22 + 1e-6; t += 0.25) { if (same && t <= s0) continue; out.push({ v: fmt(t), label: fmt(t) }); } if (!out.some((o) => o.v === S.bisTime)) out.unshift({ v: S.bisTime, label: S.bisTime + (same ? ' (vor dem Beginn)' : '') }); return out; })(), bisTime: kind !== 'sperre' ? String(endTod) : (S.bisTime || ''), onBisTime: kind !== 'sperre' ? onEndFn : (ev) => this.setState({ bisTime: ev && ev.target ? ev.target.value : '' }),
      bisTimeStyle: 'height:40px;width:90px;box-sizing:border-box;border:1px solid var(--color-line-2);border-radius:12px;padding:0 10px;font-size:14px;font-weight:600;color:var(--color-ink);background:var(--color-white);',
      timeLabel: 'Belegung am ' + dTxt + '2026' + (endOff ? ' (erster Tag)' : ''),
      timeSummary: conflict ? (isSperre ? 'Betrifft bestehende Buchungen' : 'Zeitraum ist belegt') : '',
      timeHint: isSperre ? 'Gestreift: belegt. Eine Sperre läuft bis zum gewählten Ende und gilt auch über bestehende Buchungen.' : 'In der Auswahl stehen nur Zeiten, zu denen ' + (kind === 'theorie' ? 'Fluglehrer und Raum' : (kind === 'charter' ? 'Flugzeug und Pilot' : (kind === 'uebung' ? 'Flugzeug, Pilot und Fluglehrer' : 'Flugzeug, Fluglehrer und Schüler'))) + ' frei sind' + '. Gestreift: belegt. Grau: vor und nach der Dämmerung. Über Nacht oder mehrere Tage: bei „Bis“ einen späteren Tag wählen.',
      durMinus: () => { if (S.dur > 0.25) this.setState({ dur: S.dur - 0.25, tp: 'start' }); },
      durPlus: () => { if (S.dur + 0.25 <= maxFit) this.setState({ dur: S.dur + 0.25, tp: 'start' }); }
    };

    let recap = '';
    if (kind === 'schulung') recap = (S.solo ? 'Alleinflug ' : 'Schulung ') + S.student + (S.solo ? '' : ' mit ' + S.fi) + (lessonN ? ' · Flugstunde ' + lessonN : '') + ' · ' + RES[S.res][0] + ' · ' + spanTxt;
    else if (kind === 'charter') recap = 'Charter ' + (S.role === 'charter' ? 'FOH' : (S.role === 'fi' ? 'ABG' : S.pilot)) + ' · ' + RES[S.res][0] + ' · ' + spanTxt;
    else if (kind === 'uebung') recap = { auffrischung: 'Auffrischungsschulung', check: 'Checkflug', einweisung: 'Einweisung' }[S.uZweck || 'auffrischung'] + ' FOH mit ' + S.fi + ' · ' + RES[S.res][0] + ' · ' + spanTxt;
    else if (kind === 'theorie') recap = 'Theorie mit ' + S.fi + ' · ' + S.teil.length + ' Teilnehmer · ' + (S.room ? 'Schulungsraum' : 'ohne Raum') + ' · ' + spanTxt;
    else recap = 'Sperre ' + RES[S.res][0] + ' · ab ' + dTxt + ', ' + fmt(s0) + ' · ' + (S.bis === 'offen' ? 'ohne festes Ende' : 'bis ' + bisTxt + ', ' + String(S.bisTime || '').trim()) + (S.zweck ? ' · ' + S.zweck : '');

    const submitLabel = kind === 'sperre' ? 'Sperren' : (umb ? 'Umbuchen' : (outStatus === 'angefragt' ? 'Anfrage senden' : 'Buchen'));
    const submit = (ev) => {
      if (blocks > 0) this.setState({ toast: 'Erst die rot markierten Punkte lösen.' });
      else {
        // Nach oben, damit „Gebucht“ mit dem Knopf zum Kalender zu sehen ist
        let el = ev && ev.currentTarget; while (el) { if (el.scrollTop) el.scrollTop = 0; el = el.parentElement; }
        // In den Kalender eintragen: dasselbe Format wie kalBase
        const id = umb ? 'u-' + orig : 'n' + Date.now(), staffP = (p) => ['ABG', 'JKR', 'OPE'].indexOf(p) >= 0;
        const pil = S.role === 'charter' ? 'FOH' : (S.role === 'fi' ? 'ABG' : S.pilot), lv = cautions ? 'caution' : '', nt = S.note.trim();
        let nb;
        if (kind === 'schulung') {
          const sim = S.res === 'SIM', hint = (umb ? 'Umgebucht, vorher D-EXMB. ' : '') + (lessonN ? 'Flugstunde ' + lessonN : '');
          nb = [id, S.res, S.solo ? [S.student] : [S.student, S.fi], S.solo ? [] : [S.fi], s0, s1, S.solo ? 'allein' : (sim ? 'simulator' : 'schulung'), S.solo ? S.student + ' allein' : S.student + ' · ' + S.fi, (S.solo ? 'Alleinflug ' : (sim ? 'Simulator ' : 'Schulung ')) + P[S.student] + (S.solo ? '' : ' mit ' + P[S.fi]), outStatus, lv, hint];
        } else if (kind === 'charter') nb = [id, S.res, [pil], staffP(pil) ? [pil] : [], s0, s1, 'charter', pil + (staffP(pil) ? ' privat' : ''), 'Charter ' + P[pil] + (staffP(pil) ? ' (privat)' : ''), outStatus, lv, ''];
        else if (kind === 'uebung') nb = [id, S.res, ['FOH', S.fi], [S.fi], s0, s1, 'uebung', 'FOH · ' + S.fi, { auffrischung: 'Auffrischungsschulung', check: 'Checkflug', einweisung: 'Einweisung' }[S.uZweck] + ' ' + P.FOH + ' mit ' + P[S.fi], outStatus, lv, ''];
        else if (kind === 'theorie') nb = [id, S.room ? 'RAUM' : '', [S.fi].concat(S.teil), [S.fi], s0, s1, 'theorie', 'Theorie · ' + S.fi, 'Theoriestunde mit ' + P[S.fi], 'geplant', lv, 'Dabei: ' + S.teil.map((p) => P[p]).join(', ')];
        else { const off = S.bis === 'offen'; nb = [id, S.res, [], [], s0, off ? 24 * 60 : spDays * 24 + spEnd, 'sperre', S.zweck, 'Sperre ' + RES[S.res][0] + ' · ' + S.zweck, off ? 'bis zur Rückkehr' : 'bis ' + bisTxt + ', ' + fmt(spEnd), '', '', S.day, off ? 'Rückkehr' : (spDays ? bisTxt.slice(0, 2) + ' ' + fmt(spEnd) : ''), nt]; }
        if (kind !== 'sperre') nb = nb.concat([S.day, '', nt]);
        this.merk({ list: MK.list.filter((a) => a[0] !== id).concat([nb]), weg: umb && MK.weg.indexOf(orig) < 0 ? MK.weg.concat([orig]) : MK.weg, zuletzt: id });
        this.setState({ done: true, made: id, toast: '' });
      }
    };

    const Q = [
      ['F36', 'Eine Buchung, mehrere Beteiligte', 'Vorschlag: Eine Buchung belegt kein, ein oder mehrere Dinge (Flugzeug, Simulator, Raum) und hat Teilnehmer, dazu einen Fluglehrer. Alles steht an einer Stelle. Passt diese Eingabe zu eurem Alltag, oder fehlt etwas?'],
      ['F37', 'Theoriestunde buchen', 'Bucht ihr Theorie heute überhaupt im System? Mit Raum, mit Teilnehmerliste? Wer legt sie an: Fluglehrer oder Büro?'],
      ['F35', 'Sperre oder Status', 'Eine Sperre „offen, bis Rückkehr“ wäre dasselbe wie der Status „in Wartung“. Reicht euch ein Weg statt zwei?'],
      ['F65', 'Wer ist beim Übungsflug verantwortlicher Pilot?', 'Vorschlag: Der Charterpilot bleibt PIC, der Fluglehrer fliegt mit. Passt das zu Versicherung und Flugbuch? Zählt die Stunde mit Fluglehrer bei der SEP-Verlängerung auch zu den 6 h als verantwortlicher Pilot?'],
      ['F32', 'Bestehende Sperre verlängern', 'D-EXMB ist schon gesperrt. Statt einer zweiten Sperre wird die bestehende verlängert. Ist das verständlich?'],
      ['F34', 'Fluglehrer wechseln', 'Beim Umbuchen bleibt Anna als Fluglehrerin. Kommt es vor, dass kurzfristig ein anderer Fluglehrer übernimmt? Wer darf das ändern?'],
      ['F03', 'Stornoregeln', 'Gibt es bei euch Fristen oder Gebühren für Absagen? Sind Wetterabsagen kostenlos?']
    ];
    const questions = Q.map((q) => ({ num: q[0], title: q[1], text: q[2], pick: set({ q: q[0] }), boxStyle: 'display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:12px;border:1px solid ' + (S.q === q[0] ? 'var(--color-sky-600)' : 'var(--color-line)') + ';background:' + (S.q === q[0] ? 'var(--color-sky-faint)' : 'var(--color-white)') + ';' }));

    const dark = (on) => 'height:28px;padding:0 12px;border-radius:6px;font-size:12px;cursor:pointer;font-family:inherit;border:0;' + (on ? 'background:var(--color-white);color:var(--color-ink);font-weight:600;' : 'background:var(--color-night);color:var(--color-paper);');
    const roles = [['buero', 'Büro'], ['fi', 'Fluglehrer'], ['schueler', 'Sara (Schülerin)', 'SNO'], ['schueler', 'Paul (Schüler)', 'PWE'], ['charter', 'Charterpilot']].map((r) => ({ label: r[1], style: dark(S.role === r[0] && (!r[2] || S.ich === r[2])), pick: () => { const m = (r[0] === 'buero' || r[0] === 'fi') ? S.mode : 'neu', w = r[2] || S.ich; this.setState(Object.assign({ role: r[0], ich: w, mode: m, tab: 'neu' }, this.defaults(r[0], m, w))); } }));
    const modes = [['neu', 'Neue Buchung'], ['umbuchen', 'Saras Schulung umbuchen', 'SNO'], ['umbuchen', 'Pauls Schulung umbuchen', 'PWE']].map((r) => ({ label: r[1], style: dark(S.mode === r[0] && (!r[2] || S.ich === r[2])), pick: () => { const role = (S.role === 'schueler' || S.role === 'charter') && r[0] === 'umbuchen' ? 'buero' : S.role, w = r[2] || S.ich; this.setState(Object.assign({ mode: r[0], role: role, ich: w, tab: 'neu' }, this.defaults(role, r[0], w))); } }));

    const canConfirm = S.role === 'buero' || S.role === 'fi';
    const seg = (on) => 'height:30px;padding:0 14px;border:0;border-radius:6px;font-size:13px;cursor:pointer;font-family:inherit;' + (on ? 'background:var(--color-white);color:var(--color-ink);font-weight:500;box-shadow:0 1px 2px rgba(0,0,0,0.08);' : 'background:transparent;color:var(--color-mute);');
    const reqMap = { offen: ['angefragt', 'border:1px dashed var(--color-sky-600);color:var(--color-sky-ink);'], ablehnen: ['angefragt', 'border:1px dashed var(--color-sky-600);color:var(--color-sky-ink);'], bestaetigt: ['bestätigt', 'background:var(--color-sky-soft);color:var(--color-sky-ink);'], abgelehnt: ['abgelehnt', 'background:var(--color-well);color:var(--color-mute);'] };
    const showConf = canConfirm && S.tab === 'conf';

    return Object.assign(timeVals, {
      navStaff: canConfirm, navOffice: S.role === 'buero',
      roles: roles, modes: modes, me: me,
      heading: showConf ? 'Anfragen bestätigen' : (umb ? 'Buchung umbuchen' : 'Neue Buchung'),
      canConfirm: canConfirm, showForm: !showConf, showConf: showConf,
      tabNeu: seg(S.tab !== 'conf'), tabConf: seg(S.tab === 'conf'), goNeu: set({ tab: 'neu' }), goConf: set({ tab: 'conf' }),
      tabNeuLabel: umb ? 'Umbuchen' : 'Neue Buchung', tabConfLabel: 'Zu bestätigen' + (S.req === 'offen' || S.req === 'ablehnen' ? ' (1)' : ''),
      showKinds: !umb, kinds: kinds, sectionTitle: umb ? 'Schulung von ' + P[S.student] + ' umbuchen' : sectionTitle, secMarkers: secMarkers, fields: fields, combos: combos, comboNotes: comboNotes,
      needOverride: overrideNeeded || (leitung && kind === 'schulung' && S.solo && !FREIGABE[S.student]), override: S.override,
      onOverride: (e) => this.setState({ override: e && e.target ? e.target.value : '' }),
      checks: checkVals, recap: recap,
      note: S.note, onNote: (e) => this.setState({ note: e && e.target ? e.target.value : '' }), noteText: S.note.trim(), hasNote: !!S.note.trim(),
      notePh: { schulung: S.solo ? 'z. B. nur Platzrunden, Anna schaut vom Platz aus zu' : 'z. B. Treffpunkt am Hangar, eigenes Headset mitbringen', charter: 'z. B. bitte volltanken, Rückkehr eventuell etwas später', uebung: 'z. B. Schwerpunkt Seitenwindlandungen', theorie: 'z. B. Kursbuch und Rechenscheibe mitbringen', sperre: 'z. B. Reifenwechsel, Schlüssel liegt in der Werkstatt' }[kind],
      noteHint: kind === 'sperre' ? 'Sehen alle im Kalender, weil Sperren für alle sichtbar sind.' : 'Sehen das Büro, die Fluglehrer und alle Beteiligten.' + (kind === 'theorie' ? '' : ' Mängel am Flugzeug bitte ins Bordbuch eintragen.'),
      summaryLine: blocks ? blocks + ' Warnung' + (blocks > 1 ? 'en' : '') + ', nicht buchbar' : (cautions ? cautions + ' mit Vorsicht, buchbar' : 'alles in Ordnung'),
      outStatus: kind === 'sperre' ? 'gesperrt' : outStatus, outStyle: outStyle, outWhy: outWhy,
      submitLabel: submitLabel, submit: submit,
      submitStyle: 'height:40px;border:0;border-radius:12px;font-size:14px;font-weight:500;cursor:pointer;' + (blocks ? 'background:var(--color-well);color:var(--color-mute);' : 'background:var(--color-night);color:var(--color-white);'),
      hasToast: !!S.toast, toast: S.toast,
      notDone: !S.done, done: S.done,
      doneTitle: kind === 'sperre' ? 'Flugzeug gesperrt' : (outStatus === 'angefragt' ? 'Anfrage gesendet' : (umb ? 'Umgebucht' : 'Gebucht')),
      doneText: recap + '. ' + (kind === 'sperre' ? (affL.length ? affL.length + (affL.length === 1 ? ' Buchung ist' : ' Buchungen sind') + ' als „betroffen durch Sperre“ markiert, die Beteiligten bekommen eine Nachricht.' : 'Keine Buchungen betroffen.') : (outStatus === 'angefragt' ? 'Du bekommst eine Nachricht, sobald bestätigt ist.' : 'Alle Beteiligten werden benachrichtigt.')),
      again: () => this.setState(Object.assign({}, this.defaults(S.role, 'neu', S.ich), { mode: 'neu' })),
      fragen: S.fragen, toggleFragen: () => this.setState({ fragen: !S.fragen, q: null }),
      fragenLabel: S.fragen ? 'Fragen ausblenden' : 'Fragen einblenden', navLegacy: false, navStd: this.navStd('Kalender', (typeof me !== 'undefined' && me) ? me.role : ''),
      fragenBtn: 'height:30px;padding:0 12px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;font-family:inherit;border:1px solid ' + (S.fragen ? 'var(--color-sky-line)' : 'var(--color-night-line)') + ';background:' + (S.fragen ? 'var(--color-sky-600)' : 'transparent') + ';color:var(--color-white);',
      questions: questions,
      reqLabel: reqMap[S.req][0], reqStyle: 'font-size:12px;font-weight:500;padding:3px 9px;border-radius:999px;' + reqMap[S.req][1],
      reqOpen: S.req === 'offen', reqRejecting: S.req === 'ablehnen', reqClosed: S.req === 'bestaetigt' || S.req === 'abgelehnt',
      reqResult: S.req === 'bestaetigt' ? 'Bestätigt. Frank Ohm bekommt eine Nachricht. Die Vorsicht-Warnung bleibt an der Buchung sichtbar.' : 'Abgelehnt (' + (S.reason || '') + '). Frank Ohm bekommt eine Nachricht mit dem Grund. Der Zeitraum ist wieder frei.',
      doConfirm: () => this.setState({ req: 'bestaetigt' }), doReject: () => this.setState({ req: 'ablehnen', reason: null, rejToast: false }),
      rejLabel: S.reason === 'Persönliche Gründe' ? 'Begründung (freiwillig)' : 'Begründung (Pflicht)',
      doRejectFinal: () => (S.reason && (S.reason === 'Persönliche Gründe' || (S.rejText || '').trim()) ? this.setState({ req: 'abgelehnt', rejToast: false }) : this.setState({ rejToast: true })),
      rejText: S.rejText || '', onRejText: (e) => this.setState({ rejText: e.target.value, rejToast: false }),
      rejErr: !S.reason ? 'Bitte einen Grund wählen.' : 'Bitte kurz begründen, warum abgelehnt wird.',
      doCancelReject: () => this.setState({ req: 'offen', rejToast: false }), resetReq: () => this.setState({ req: 'offen', reason: null }),
      hasRejToast: S.rejToast,
      reasons: ['Wetter', 'Persönliche Gründe', 'Technik', 'Organisatorisch', 'Sonstiges'].map((r) => ({ label: r, style: chipStyle(S.reason === r), pick: () => this.setState({ reason: r, rejToast: false }) })),
      f03: M(['F03'])
    });
  }

  render() {
    const v = this.renderVals();
    return (
<>
<div className="min-w-0 flex flex-col gap-4.5 seite-voll"><div><Verweis className="text-link hover:text-sky-ink text-[13px] no-underline" href="/app/kalender">← Kalender</Verweis>
<h1 className="mx-0 mt-1.5 mb-0 text-[26px] sm:text-[30px] font-medium leading-tight tracking-tight">{v.heading}</h1></div>
{v.canConfirm ? <><div className="flex gap-0.5 bg-well rounded-xl p-0.75 self-start" role="tablist"><button style={css(v.tabNeu)} onClick={v.goNeu}>{v.tabNeuLabel}</button>
<button style={css(v.tabConf)} onClick={v.goConf}>{v.tabConfLabel}</button></div></> : null}
{v.showForm ? <><div className="flex flex-wrap gap-5 items-start zeile-voll zeile-ruhig"><div className="flex-[3_1_520px] min-w-0 flex flex-col gap-4">{v.showKinds ? <><section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-3 karte"><div className="text-[14px] font-semibold">Was möchtest du buchen?</div>
<div className="grid [grid-template-columns:repeat(auto-fit,_minmax(150px,_1fr))] gap-2.5">{liste(v.kinds).map((k: any, i0: number) => (<button key={i0} style={css(k?.style)} onClick={k?.pick}><span className="flex items-center gap-2"><span style={css(k?.dot)} />
<span className="text-[14px] font-semibold">{k?.label}</span></span>
{" "}
<span className="text-[12px] text-mute leading-[1.4]">{k?.hint}</span></button>))}</div></section></> : null}
<section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-4.5 karte"><div className="flex items-center gap-2"><span className="text-[14px] font-semibold">{v.sectionTitle}</span></div>
{v.hasSperreRow ? <><div className="flex flex-wrap items-start gap-y-2.5 gap-x-3.5"><div className="zeit-paar flex items-start gap-2"><div className="relative flex flex-col gap-1.5"><span className="text-[12px] font-medium text-mute">{v.dp?.fieldLabel}</span>
<button className="feld" style={css(v.dp?.fieldStyle)} onClick={v.dp?.toggle} aria-expanded={v.dp?.expanded}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-sky-600)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 6h16v14H4zM4 10h16M9 3v4M15 3v4" /></svg>
{" "}
<span>{v.dp?.label}</span>
{" "}
<Pfeil className="ml-auto" /></button>
{v.dp?.open ? <><Schwebe zu={v.dp?.toggle}><div className="flex items-center gap-2"><button style={css(v.dp?.prevStyle)} onClick={v.dp?.prev} aria-label="Voriger Monat">‹</button>
<span className="flex-1 text-center text-[14px] font-semibold">{v.dp?.title}</span>
<button className="w-8 h-8 border border-line-2 rounded-xl bg-white text-[15px] cursor-pointer" onClick={v.dp?.next} aria-label="Nächster Monat">›</button></div>
<div className="grid [grid-template-columns:repeat(7,_minmax(0,_1fr))] gap-0.5">{liste(v.dp?.weekdays).map((w: any, i0: number) => (<span key={i0} className="text-center text-[11px] text-mute py-0.5 px-0">{w?.w}</span>))}
{liste(v.dp?.cells).map((d: any, i0: number) => (<Fragment key={i0}>{d?.isDay ? <><button style={css(d?.style)} onClick={d?.pick} aria-label={d?.aria} aria-disabled={d?.dis}><span>{d?.label}</span>
<span style={css(d?.dot)} /></button></> : null}
{d?.blank ? <><span /></> : null}</Fragment>))}</div>
<span className="text-[11px] text-mute leading-[1.4]">{v.dp?.legend}</span></Schwebe></> : null}</div>
<label className="flex flex-col gap-1.5 text-[12px] font-medium text-mute">Uhrzeit
<Auswahl value={v.startVal ?? ""} onChange={v.onStart} optionen={v.startOpts} /></label></div>
<span className="hidden h-10 mt-5.5 items-center text-mute text-[16px] 2xl:flex" aria-hidden="true">→</span>
{v.hasBis ? <><div className="zeit-paar flex items-start gap-2"><div className="relative flex flex-col gap-1.5"><span className="text-[12px] font-medium text-mute">{v.bp?.fieldLabel}</span>
<button className="feld" style={css(v.bp?.fieldStyle)} onClick={v.bp?.toggle} aria-expanded={v.bp?.expanded}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-sky-600)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 6h16v14H4zM4 10h16M9 3v4M15 3v4" /></svg>
{" "}
<span>{v.bp?.label}</span>
{" "}
<Pfeil className="ml-auto" /></button>
{v.bp?.open ? <><Schwebe zu={v.bp?.toggle}><div className="flex items-center gap-2"><button style={css(v.bp?.prevStyle)} onClick={v.bp?.prev} aria-label="Voriger Monat">‹</button>
<span className="flex-1 text-center text-[14px] font-semibold">{v.bp?.title}</span>
<button className="w-8 h-8 border border-line-2 rounded-xl bg-white text-[15px] cursor-pointer" onClick={v.bp?.next} aria-label="Nächster Monat">›</button></div>
<div className="grid [grid-template-columns:repeat(7,_minmax(0,_1fr))] gap-0.5">{liste(v.bp?.weekdays).map((w: any, i0: number) => (<span key={i0} className="text-center text-[11px] text-mute py-0.5 px-0">{w?.w}</span>))}
{liste(v.bp?.cells).map((d: any, i0: number) => (<Fragment key={i0}>{d?.isDay ? <><button style={css(d?.style)} onClick={d?.pick} aria-label={d?.aria} aria-disabled={d?.dis}><span>{d?.label}</span>
<span style={css(d?.dot)} /></button></> : null}
{d?.blank ? <><span /></> : null}</Fragment>))}</div>
<span className="text-[11px] text-mute leading-[1.4]">{v.bp?.legend}</span></Schwebe></> : null}</div>
<label className="flex flex-col gap-1.5 text-[12px] font-medium text-mute">Uhrzeit
<Auswahl value={v.bisTime ?? ""} onChange={v.onBisTime} optionen={v.bisOpts} /></label></div></> : null}
{v.bisOffen ? <><div className="flex flex-col gap-1.5"><span className="text-[12px] font-medium text-mute">Gesperrt bis</span>
<span className="h-10 flex items-center py-0 px-3 border border-dashed border-info-line rounded-xl bg-info-soft text-[14px] font-semibold text-info-ink">offen, bis Rückkehr</span></div></> : null}
{v.hasDur ? <><span className="h-10 mt-5.5 flex items-center text-[13px] text-ink-2">{v.durText}</span></> : null}</div></> : null}
<div className="flex flex-wrap items-start gap-3">{liste(v.combos).map((c: any, i0: number) => (<div key={i0} style={css(c?.wrap)}><div className="flex items-center gap-2"><span className="text-[12px] font-medium text-mute">{c?.label}</span></div>
{c?.fixed ? <><div style={css(c?.field)}>{c?.hasBadge ? <>{" "}
<span className="flex-[0_0_auto] text-[11px] font-semibold py-1.5 px-1.75 rounded-xl bg-sky-soft text-sky-ink">{c?.badge}</span>
{" "}</> : null}
{" "}
<span className="flex-1 min-w-0 flex flex-col gap-0.5"><span style={css(c?.titleStyle)}>{c?.title}</span>
{c?.hasSub ? <><span style={css(c?.subStyle)}>{c?.sub}</span></> : null}</span></div></> : null}
{" "}
{c?.choose ? <>{" "}
<button className="feld" style={css(c?.field)} onClick={c?.toggle} aria-haspopup="listbox" aria-expanded={c?.expanded} aria-label={c?.aria}>{c?.hasBadge ? <>{" "}
<span className="flex-[0_0_auto] text-[11px] font-semibold py-1.5 px-1.75 rounded-xl bg-sky-soft text-sky-ink">{c?.badge}</span>
{" "}</> : null}
{" "}
<span className="flex-1 min-w-0 flex flex-col gap-0.5"><span style={css(c?.titleStyle)}>{c?.title}</span>
{c?.hasSub ? <><span className="flex items-center gap-1.5 min-w-0">{c?.hasDot ? <><span style={css(c?.dot)} /></> : null}
<span style={css(c?.subStyle)}>{c?.sub}</span></span></> : null}</span>
{" "}
<svg className="flex-[0_0_14px]" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-mute)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg></button>
{" "}</> : null}
{" "}
{c?.open ? <><div className="aufklapp-liste animate-pop" style={css(c?.panel)}><label className="flex items-center gap-2 h-10 py-0 px-2.5 border border-line-2 rounded-xl bg-white text-mute"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" />
<path d="M20 20l-4-4" /></svg>
<input className="border-0 [outline:none] text-[14px] text-ink flex-1 min-w-0 bg-transparent" type="text" ref={c?.focus} value={c?.query ?? ""} onChange={c?.onQuery} onKeyDown={c?.onKey} placeholder={c?.placeholder} aria-label={c?.placeholder} /></label>
<div className="relative max-h-74 overflow-y-auto flex flex-col gap-0.5" ref={c?.list}>{liste(c?.rows).map((r: any, i1: number) => (<Fragment key={i1}>{r?.isHead ? <><div className="flex-[0_0_auto] px-2.5 pt-2 pb-1 text-[11px] font-semibold text-mute">{r?.title}</div></> : null}
{r?.isItem ? <><button className="cbrow" style={css(r?.style)} role="option" aria-selected={r?.sel} data-i={r?.i} onClick={r?.pick}><span style={css(r?.codeStyle)}>{r?.code}</span>
{" "}
<span className="flex-1 min-w-0 flex flex-col gap-0.25"><span className="text-[13px] whitespace-nowrap overflow-hidden text-ellipsis">{r?.name}</span>
{r?.hasSub ? <><span className="text-[11px] text-mute whitespace-nowrap overflow-hidden text-ellipsis">{r?.sub}</span></> : null}</span>
{" "}
{r?.hasState ? <>{" "}
<span style={css(r?.stateStyle)}><span style={css(r?.dot)} />
{r?.state}</span>
{" "}</> : null}
{" "}
{r?.on ? <>{" "}
<svg className="flex-[0_0_16px] ml-1" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-sky-600)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
{" "}</> : null}</button></> : null}</Fragment>))}
{c?.empty ? <><div className="py-4.5 px-2.5 text-[13px] text-mute text-center">{c?.emptyText}</div></> : null}</div></div>
<button className="fixed inset-0 z-40 border-0 p-0 bg-transparent cursor-default" onClick={c?.close} aria-label="Liste schließen" />
{" "}</> : null}</div>))}</div>
{liste(v.comboNotes).map((n: any, i0: number) => (<div key={i0} className="text-[12px] text-mute leading-[1.45]">{n?.text}</div>))}
{liste(v.fields).map((f: any, i0: number) => (<div key={i0} className="flex flex-col gap-2"><div className="flex items-center gap-2"><span className="text-[12px] font-medium text-mute">{f?.label}</span></div>
<div className="flex flex-wrap gap-2">{liste(f?.chips).map((c: any, i1: number) => (<button key={i1} style={css(c?.style)} onClick={c?.pick}><span className="flex items-center gap-1.5">{c?.hasDot ? <><span style={css(c?.dot)} /></> : null}
<span className="text-[13px] font-medium">{c?.label}</span></span>
{" "}
{c?.hasSub ? <>{" "}
<span className="text-[11px] text-mute">{c?.sub}</span>
{" "}</> : null}</button>))}</div>
{f?.hasNote ? <><div className="text-[12px] text-mute leading-[1.45]">{f?.note}</div></> : null}</div>))}
{v.hasTime ? <><div className="flex flex-col gap-2.5"><div className="flex flex-wrap justify-between items-baseline gap-2"><span className="text-[12px] font-medium text-mute">{v.timeLabel}</span>
<span className="text-[13px] font-semibold text-bad-ink">{v.timeSummary}</span></div>
<div className="flex flex-col gap-1.5"><div style={css(`position: relative; height: 30px; border-radius: 8px; overflow: hidden; border: 1px solid var(--color-line); background: ${v.barBg}`)}>{liste(v.barSegs).map((g: any, i0: number) => (<span key={i0} style={css(g?.style)} title={g?.title} />))}
<span style={css(v.selStyle)} /></div>
<div className="relative h-3.5">{liste(v.barTicks).map((k: any, i0: number) => (<span key={i0} style={css(k?.style)}>{k?.label}</span>))}</div></div>
{v.hasWindows ? <><div className="flex flex-wrap items-center gap-2"><span className="text-[12px] text-mute mr-0.5">Frei:</span>
{liste(v.windows).map((w: any, i0: number) => (<button key={i0} style={css(w?.style)} onClick={w?.pick}>{w?.label}</button>))}</div></> : null}
<div className="text-[12px] text-mute leading-[1.45]">{v.timeHint}</div></div></> : null}
<label className="flex flex-col gap-1.5 text-[12px] font-medium text-mute"><span>Bemerkung (freiwillig)</span>
<textarea className="w-full border border-line-2 rounded-xl py-2.25 px-2.5 text-[14px] leading-[1.45] text-ink bg-white resize-y" rows={2} value={v.note ?? ""} onChange={v.onNote} placeholder={v.notePh} />
<span className="font-normal leading-[1.45]">{v.noteHint}</span></label>
{v.needOverride ? <><div className="flex flex-col gap-1.5 p-3 rounded-xl bg-bad-soft"><label className="text-[13px] font-semibold text-bad-ink" htmlFor="ovr">Übersteuern als Flugschulleitung (Begründung Pflicht, wird protokolliert)</label>
<textarea className="border border-bad-line rounded-xl py-2 px-2.5 text-[13px] resize-y bg-white" id="ovr" rows={2} onChange={v.onOverride} placeholder="Zum Beispiel: Freigabe auf Papier erteilt, wird nachgetragen" defaultValue="{{ override }}" /></div></> : null}</section></div>
<aside className="flex-[1_1_320px] min-w-0 flex flex-col gap-4">{v.notDone ? <><section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-3 karte"><div className="flex justify-between items-baseline"><span className="text-[14px] font-semibold">Prüfung</span>
<span className="text-[12px] text-mute">{v.summaryLine}</span></div>
<div className="text-[13px] text-ink-2 bg-paper rounded-xl py-2.5 px-3 leading-[1.5] flex flex-col gap-1"><span>{v.recap}</span>
{v.hasNote ? <><span className="[overflow-wrap:anywhere]"><b className="font-semibold">Bemerkung:</b>
{" "}{v.noteText}</span></> : null}</div>
{liste(v.checks).map((c: any, i0: number) => (<div key={i0} style={css(c?.box)}><span style={css(c?.tagStyle)}>{c?.tag}</span>
{" "}
<span className="flex flex-col gap-0.5 min-w-0"><span className="text-[13px] font-medium">{c?.title}</span>
{c?.hasText ? <><span className="text-[12px] leading-[1.45] opacity-[0.9]">{c?.text}</span></> : null}</span></div>))}
<div className="border-t border-t-line pt-3 flex flex-col gap-2.5"><div className="text-[13px]">Wird angelegt als{" "}
<span style={css(v.outStyle)}>{v.outStatus}</span></div>
<div className="text-[12px] text-mute leading-[1.45]">{v.outWhy}</div>
<button style={css(v.submitStyle)} onClick={v.submit}>{v.submitLabel}</button>
{v.hasToast ? <><div className="text-[12px] text-bad-ink bg-bad-soft rounded-xl py-2 px-2.5">{v.toast}</div></> : null}</div></section></> : null}
{v.done ? <><section className="bg-white border border-sky-line rounded-2xl p-4.5 flex flex-col gap-2.5"><div className="text-[12px] text-mute">Erledigt</div>
<div className="text-[17px] font-semibold">{v.doneTitle}</div>
<div className="text-[13px] text-ink-2 leading-[1.5]">{v.doneText}</div>
{v.hasNote ? <><div className="text-[13px] text-ink-2 bg-paper rounded-xl py-2.5 px-3 leading-[1.5] [overflow-wrap:anywhere]"><b className="font-semibold">Bemerkung:</b>
{" "}{v.noteText}</div></> : null}
<div className="flex gap-2 flex-wrap"><Verweis className="h-9 py-0 px-3.5 rounded-xl bg-night text-white text-[13px] font-medium inline-flex items-center no-underline" data-wahl="neu" href="/app/kalender">Im Kalender ansehen</Verweis>
<button className="h-9 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-[13px] cursor-pointer" onClick={v.again}>Noch eine Buchung</button></div></section></> : null}</aside></div></> : null}
{v.showConf ? <><div className="flex flex-wrap gap-5 items-start zeile-voll zeile-ruhig"><section className="flex-[3_1_520px] min-w-0 bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-3.5 karte"><div className="flex justify-between items-start gap-3 flex-wrap"><div><div className="text-[12px] text-mute">Anfrage von FOH · Frank Ohm · Charterpilot · gestellt Mi, 11.11., 19:12</div>
<div className="text-[18px] font-semibold mt-1">Charter D-EXMA · Do, 12.11. · 15:00–17:30</div>
<div className="text-[13px] text-ink-2 mt-1">Musterhafen – Nordinsel – Musterhafen</div>
<div className="text-[13px] text-ink-2 mt-2"><b className="font-semibold">Bemerkung von Frank:</b>
{" "}Bitte volltanken, ich fliege allein.</div></div>
<span style={css(v.reqStyle)}>{v.reqLabel}</span></div>
<div className="flex flex-col gap-2"><div className="flex gap-2 items-start py-2.5 px-3 rounded-xl bg-warn-soft text-warn-ink"><span className="flex-[0_0_auto] text-[10px] font-bold tracking-[0.04em] py-0.5 px-1.5 rounded-[4px] bg-warn text-white">VORSICHT</span>
<span className="text-[13px] leading-[1.45]">Landung nach Ende der bürgerlichen Dämmerung (17:07). FOH hat eine gültige Nachtflugberechtigung, darf nachts aber keine Passagiere mitnehmen: Eine Nachtlandung in den letzten 90 Tagen fehlt.</span></div>
<div className="flex gap-2 items-center py-2 px-3 rounded-xl bg-sky-faint text-sky-ink text-[13px]">Lizenz, Medical, Klassenberechtigung und Einweisung auf C172 gültig</div></div>
{v.reqOpen ? <><div className="flex gap-2 flex-wrap"><button className="h-9.5 py-0 px-4 border-0 rounded-xl bg-night text-white text-[13px] font-medium cursor-pointer" onClick={v.doConfirm}>Bestätigen</button>
<button className="h-9.5 py-0 px-4 border border-line-2 rounded-xl bg-white text-[13px] cursor-pointer" onClick={v.doReject}>Ablehnen</button></div></> : null}
{v.reqRejecting ? <><div className="flex flex-col gap-2.5 border-t border-t-line pt-3.5"><div className="flex items-center gap-2"><span className="text-[13px] font-semibold">Grund der Ablehnung</span></div>
<div className="flex flex-wrap gap-2">{liste(v.reasons).map((c: any, i0: number) => (<button key={i0} style={css(c?.style)} onClick={c?.pick}><span className="text-[13px] font-medium">{c?.label}</span></button>))}</div>
<label className="text-[12px] text-mute" htmlFor="frei">{v.rejLabel}</label>
<textarea className="border border-line-2 rounded-xl py-2 px-2.5 text-[13px] resize-y" id="frei" rows={2} value={v.rejText ?? ""} onChange={v.onRejText} placeholder="Zum Beispiel: Landung nach Dämmerung, D-EXMC ist ab 13:00 frei" />
<div className="text-[12px] text-mute">Den Hinweis sehen nur die Flugschulleitung und Frank Ohm.</div>
<div className="flex gap-2 flex-wrap"><button className="h-9.5 py-0 px-4 border-0 rounded-xl bg-night text-white text-[13px] font-medium cursor-pointer" onClick={v.doRejectFinal}>Ablehnen und benachrichtigen</button>
<button className="h-9.5 py-0 px-4 border border-line-2 rounded-xl bg-white text-[13px] cursor-pointer" onClick={v.doCancelReject}>Abbrechen</button></div>
{v.hasRejToast ? <><div className="text-[12px] text-bad-ink bg-bad-soft rounded-xl py-2 px-2.5">{v.rejErr}</div></> : null}</div></> : null}
{v.reqClosed ? <><div className="text-[13px] text-ink-2 bg-paper rounded-xl py-2.5 px-3 leading-[1.5]">{v.reqResult}</div>
<button className="self-start h-8.5 py-0 px-3 border border-line-2 rounded-xl bg-white text-[13px] cursor-pointer" onClick={v.resetReq}>Beispiel zurücksetzen</button></> : null}</section></div></> : null}</div>
</>
    );
  }
}
