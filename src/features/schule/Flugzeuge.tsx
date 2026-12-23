// @ts-nocheck – Prototyp-Logik aus den Entwürfen, bewusst ohne strenge Typen
"use client";

import { Fragment } from "react";
import { css, liste } from "./Seite";
import { Verweis } from "./Verweis";
import { Gemeinsam } from "./gemeinsam";

export default class Flugzeuge extends Gemeinsam {
  constructor(props) {
    super(props);
    this.state = { ich: this.rolleVon('SNO', { SNO: 'SNO', PWE: 'PWE' }), role: this.rolleVon('buero', { buero: 'buero', fi: 'fi', schueler: 'schueler', charter: 'charter' }), sel: this.wahlVon('EXMB', ['EXMA', 'EXMB', 'EXMC', 'MXMU', 'EXMD']), cb: null, cbQ: '', cbI: -1, fragen: false, q: null, v35: 'sperre', toast: '', up: null, upl: {}, docMsg: '' };
  }

  renderVals() {
    const S = this.state;
    this.ich = S.role === 'schueler' ? S.ich : ''; this.wahl = S.sel;
    const set = (o) => () => this.setState(Object.assign({ toast: '' }, o));
    const meMap = { buero: ['BLA', 'Birte Lange', 'Flugschulleitung'], fi: ['ABG', 'Anna Berg', 'Fluglehrerin'], schueler: S.ich === 'PWE' ? ['PWE', 'Paul Weber', 'Flugschüler'] : ['SNO', 'Sara Nolte', 'Flugschülerin'], charter: ['FOH', 'Frank Ohm', 'Charterpilot'] };
    const me = { code: meMap[S.role][0], name: meMap[S.role][1], role: meMap[S.role][2] };
    const buero = S.role === 'buero';
    const lvlC = { ok: 'var(--color-ok)', caution: 'var(--color-warn)', warning: 'var(--color-bad)', none: 'var(--color-grey-2)' };
    const pill = (lvl) => 'font-size:12px;font-weight:600;padding:3px 9px;border-radius:999px;white-space:nowrap;' + ({ ok: 'background:var(--color-sky-soft);color:var(--color-sky-ink);', caution: 'background:var(--color-warn-soft);color:var(--color-warn-ink);', warning: 'background:var(--color-bad-soft);color:var(--color-bad-ink);' }[lvl]);
    const st = S.v35 === 'status';

    const A = {
      EXMA: { label: 'D-EXMA', type: 'Cessna C172 · SEP', lvl: 'ok', pill: 'einsatzbereit', status: 'Einsatzbereit. Vier Buchungen heute.',
        defects: [['open', 'Leselampe links ohne Funktion', 'Gemeldet 05.11. von ABG · nicht sperrend']],
        counter: 'Tacho 4.812,3 h · Stand nach dem letzten Flug',
        maint: [['50-Stunden-Kontrolle', 'bei 4.850,0 h', 37.7, 50, 'h', '0 h'], ['100-Stunden-Kontrolle', 'bei 4.900,0 h', 87.7, 100, 'h', '5 h'], ['Jahresnachprüfung (ARC)', 'am 14.03.2027', 122, 365, 'Tage', '0 Tage']],
        docs: [['Versicherung', 'bis 31.12.2026', 'caution', '02.11.'], ['Lufttüchtigkeitsprüfschein (ARC)', 'bis 14.03.2027', 'ok', '02.11.'], ['Funkzulassung (BNetzA)', 'unbefristet', 'ok', '02.11.'], ['Lärmschutzzeugnis', 'unbefristet', 'ok', '02.11.'], ['Eintragungsschein', 'unbefristet', 'ok', '03.11.']],
        affected: [], next: 'Nächste Buchungen: heute 12:00 Schnupperflug (JKR), 15:00 Charter FOH (angefragt).',
        meter: [['Zählerart', 'Tacho'], ['Abgerechnet', 'je Flugart, siehe Einstellungen'], ['Preis je Stunde', '210 €']] },
      EXMB: { label: 'D-EXMB', type: 'Cessna C172 · SEP',
        defects: [['block', 'Bremse links schleift', 'Gemeldet heute 10:41 von JKR beim Rollen nach der Schulung mit SNO · sperrend · Werkstatt informiert'], ['open', 'Sitzschiene rechts schwergängig', 'Gemeldet 30.10. von ABG nach der Schulung mit SNO · nicht sperrend']],
        counter: 'Tacho 3.104,8 h · Stand nach dem letzten Flug',
        maint: [['50-Stunden-Kontrolle', 'bei 3.150,0 h', 45.2, 50, 'h', '0 h'], ['100-Stunden-Kontrolle', 'bei 3.200,0 h', 95.2, 100, 'h', '5 h'], ['Jahresnachprüfung (ARC)', 'am 04.06.2027', 204, 365, 'Tage', '0 Tage']],
        docs: [['Versicherung', 'bis 31.12.2026', 'caution', '02.11.'], ['Lufttüchtigkeitsprüfschein (ARC)', 'bis 04.06.2027', 'ok', '02.11.'], ['Funkzulassung (BNetzA)', 'unbefristet', 'ok', '02.11.'], ['Lärmschutzzeugnis', 'unbefristet', 'ok', '02.11.'], ['Eintragungsschein', 'unbefristet', 'ok', '03.11.']],
        affected: [['Heute 14:00–15:30', 'Schulung SNO / ABG', 'warning'], ['Fr, 13.11. 09:00–10:30', 'Schulung LHO / JKR', 'warning'], ['Fr, 13.11. 14:00–17:00', 'Charter FOH', 'warning'], ['Sa, 14.11. 08:00–09:30', 'Schulung PWE / ABG', 'warning']],
        meter: [['Zählerart', 'Tacho'], ['Abgerechnet', 'je Flugart, siehe Einstellungen'], ['Preis je Stunde', '210 €']] },
      EXMC: { label: 'D-EXMC', type: 'Piper PA-28 · SEP', lvl: 'caution', pill: 'Wartung in Toleranz', status: 'Buchbar bis zur Grenze der Toleranz. Danach automatisch gesperrt.',
        defects: [['open', 'Kratzer in der Frontscheibe, rechts unten', 'Gemeldet 23.10. von OPE · nicht sperrend']],
        counter: 'Hobbs 2.310,8 h · Stand nach dem letzten Flug',
        maint: [['50-Stunden-Kontrolle', 'bei 2.310,0 h (überschritten)', -0.8, 50, 'h', '5 h · sperrt bei 2.315,0 h'], ['100-Stunden-Kontrolle', 'bei 2.360,0 h', 49.2, 100, 'h', '5 h'], ['Jahresnachprüfung (ARC)', 'am 21.01.2027', 70, 365, 'Tage', '0 Tage']],
        docs: [['Versicherung', 'bis 31.12.2026', 'caution', '02.11.'], ['Lufttüchtigkeitsprüfschein (ARC)', 'bis 21.01.2027', 'ok', '02.11.'], ['Funkzulassung (BNetzA)', 'unbefristet', 'ok', '02.11.'], ['Lärmschutzzeugnis', 'unbefristet', 'ok', '02.11.'], ['Eintragungsschein', 'unbefristet', 'ok', '03.11.']],
        affected: [], next: 'Noch 4,2 h bis zur Sperre. Heute frei; passt als Ersatz für die Schulung 14:00 von D-EXMB (1,5 h). Werkstatttermin eintragen?',
        meter: [['Zählerart', 'Hobbs'], ['Abgerechnet', 'je Flugart, siehe Einstellungen'], ['Preis je Stunde', '225 €']] },
      MXMU: { label: 'D-MXMU', type: 'Ultraleicht · 600 kg', lvl: 'ok', pill: 'einsatzbereit', status: 'Einsatzbereit.',
        defects: [],
        counter: 'Betriebsstunden 1.204,5 h',
        maint: [['100-Stunden-Kontrolle (Motor)', 'bei 1.300,0 h', 95.5, 100, 'h', '0 h'], ['Jahresnachprüfung UL', 'am 03.12.2026', 21, 365, 'Tage', '0 Tage'], ['Rettungsgerät packen', 'am 17.04.2027', 156, 180, 'Tage', '0 Tage']],
        docs: [['Nachprüfschein UL', 'bis 03.12.2026', 'caution', '02.11.'], ['Versicherung', 'bis 31.12.2026', 'caution', '02.11.'], ['Funkzulassung (BNetzA)', 'unbefristet', 'ok', '02.11.'], ['Lärmschutzzeugnis', 'unbefristet', 'ok', '03.11.'], ['Eintragungsschein', 'unbefristet', 'ok', '03.11.']],
        affected: [], next: 'Nächste Buchung: heute 15:00 Charter JKR (privat).',
        meter: [['Zählerart', 'Betriebsstunden'], ['Abgerechnet', 'je Flugart, siehe Einstellungen'], ['Preis je Stunde', '140 €']] },
      EXMD: { label: 'D-EXMD', type: 'Piper PA-28 · SEP · neu übernommen', lvl: 'warning', pill: 'Angaben fehlen', status: 'Gesperrt, weil die letzte Durchführung der 100-Stunden-Kontrolle fehlt. Fehlende Angaben sind nie „grün“.',
        defects: [],
        counter: 'Hobbs 5.022,1 h',
        maint: [['50-Stunden-Kontrolle', 'bei 5.050,0 h', 27.9, 50, 'h', '0 h'], ['100-Stunden-Kontrolle', 'Angaben fehlen', null, 100, 'h', '–'], ['Jahresnachprüfung (ARC)', 'am 02.10.2027', 324, 365, 'Tage', '0 Tage']],
        docs: [['Versicherung', 'fehlt', 'warning', ''], ['Lufttüchtigkeitsprüfschein (ARC)', 'bis 02.10.2027', 'ok', '10.11.'], ['Funkzulassung (BNetzA)', 'unbefristet', 'ok', '10.11.'], ['Lärmschutzzeugnis', 'fehlt', 'warning', ''], ['Eintragungsschein', 'fehlt', 'warning', '']],
        affected: [], next: 'Keine Buchungen. Nach dem Nachtragen der Angaben ist das Flugzeug buchbar.',
        meter: [['Zählerart', 'Hobbs'], ['Abgerechnet', 'je Flugart, siehe Einstellungen'], ['Preis je Stunde', '225 €']] }
    };
    // Im Entwurf hochgeladene Dokumente übernehmen
    Object.keys(S.upl).forEach((k) => S.upl[k].forEach((n) => { const r = [n.name, n.until, n.lvl, 'heute'], at = A[k].docs.map((x) => x[0]).indexOf(n.name); if (at >= 0) A[k].docs[at] = r; else A[k].docs.push(r); }));
    A.EXMB.lvl = 'warning';
    A.EXMB.pill = st ? 'In Wartung' : 'Gesperrt';
    A.EXMB.status = st
      ? 'Status „in Wartung“ seit heute 10:41 · Grund: Bremse links schleift · erwartete Rückkehr Sa, 14.11., 12:00. Neue Buchungen und Flugantritt sind gesperrt.'
      : 'Sperre im Kalender: Do, 12.11., 11:00 bis Sa, 14.11., 12:00 · Zweck: Werkstatt · angelegt von BLA. Grund ist der sperrende Mangel unten.';
    A.EXMA.book = [3.25, 6, 8, 7, 4, 5, 6, 4, 6, 8, 7, 3, 5, 6, 4, 7, 8, 6, 3];
    A.EXMB.book = [0, 0, 2, 6, 5, 7, 4, 6, 5, 8, 6, 4, 6, 7, 5, 6, 4, 3, 7];
    A.EXMC.book = [0, 3, 4.5, 2, 5, 4, 3, 5, 2, 4, 6, 3, 2, 4, 5, 3, 2, 4, 3];
    A.MXMU.book = [2.5, 0, 3, 2, 0, 0, 1.5, 2, 0, 3, 4, 0, 0, 2, 1.5, 0, 3, 2, 0];
    A.EXMD.book = [];
    const FACTOR = 0.5;
    const fmtH = (x) => String(Math.round(x * 10) / 10).replace('.', ',');
    const WD = ['Do', 'Fr', 'Sa', 'So', 'Mo', 'Di', 'Mi'];
    const dayLabel = (i) => { let dd = 12 + i, mm = 11; if (dd > 30) { dd -= 30; mm = 12; } return WD[i % 7] + ', ' + String(dd).padStart(2, '0') + '.' + String(mm).padStart(2, '0') + '.'; };
    const fcast = (k, hrs) => {
      const b = A[k].book || [];
      if (!b.length) return { idx: -1, label: 'keine Buchungen', booked: 0, after: 0 };
      let cum = 0;
      for (let i = 0; i < b.length; i++) { cum += b[i]; if (cum * FACTOR >= hrs) return { idx: i, label: dayLabel(i), booked: cum, after: b.slice(i + 1).filter((x) => x > 0).length }; }
      return { idx: -1, label: 'nach ' + dayLabel(b.length - 1).slice(4), booked: cum, after: 0 };
    };

    const keys = ['EXMA', 'EXMB', 'EXMC', 'MXMU', 'EXMD'];
    const cardLine = (k) => {
      const a = A[k];
      const lines = [];
      const blockD = a.defects.filter((x) => x[0] === 'block').length;
      const openD = a.defects.length - blockD;
      if (blockD) lines.push(['warning', blockD + ' sperrender Mangel']);
      const worst = a.maint.filter((m) => m[2] === null || m[2] < 0)[0];
      if (worst) lines.push([worst[2] === null ? 'warning' : 'caution', worst[2] === null ? 'Wartung: Angaben fehlen' : 'Wartung: ' + worst[0].replace('-Kontrolle', '') + ' in Toleranz' + ((f0) => (f0.idx >= 0 ? ' · Sperre ca. ' + f0.label : ''))(fcast(k, parseFloat(worst[5]) + worst[2]))]);
      else { const n = a.maint.filter((m) => m[4] === 'h').sort((x, y) => x[2] - y[2])[0]; lines.push(['ok', 'Nächste Wartung in ' + String(n[2]).replace('.', ',') + ' h' + ((f0) => (f0.idx >= 0 ? ' · ca. ' + f0.label : ''))(fcast(k, n[2]))]); }
      const dc = a.docs.filter((x) => x[2] !== 'ok');
      if (dc.length) lines.push([dc.some((x) => x[2] === 'warning') ? 'warning' : 'caution', dc.length + (dc.every((x) => x[1] === 'fehlt') ? (dc.length === 1 ? ' Dokument fehlt' : ' Dokumente fehlen') : (dc.length === 1 ? ' Dokument läuft ab' : ' Dokumente laufen ab') + (dc.some((x) => x[1] === 'fehlt') ? ' oder fehlen' : ''))]);
      if (openD) lines.push(['none', openD + ' offener Mangel']);
      if (a.affected.length) lines.push(['warning', a.affected.length + ' Buchungen umbuchen']);
      return lines.map((l) => ({ text: l[1], dot: 'flex:0 0 7px;height:7px;border-radius:50%;background:' + lvlC[l[0]] + ';' }));
    };
    // Auswahl als Suchliste: Kennzeichen, Muster, wichtigster Punkt und Stand je Flugzeug
    const topLine = (k) => (cardLine(k).map((l) => l.text).filter((t) => t.indexOf(A[k].pill) < 0)[0] || '').replace('Nächste Wartung', 'Wartung').replace(/^Wartung: .* · Sperre/, 'Sperre');
    const cbSet = (o) => this.setState(Object.assign({ toast: '' }, o));
    const combos = [this.cbBuild({
      label: 'Flugzeug auswählen', choose: 'Flugzeug wählen', placeholder: 'Kennzeichen oder Muster suchen', codeW: 62, freeLabel: 'Buchbar', blockLabel: 'Nicht buchbar',
      open: S.cb === 'ac', query: S.cbQ, index: S.cbI, value: S.sel,
      items: keys.map((k) => ({ id: k, code: A[k].label, name: A[k].type, title: A[k].label + ' · ' + A[k].type.replace(' · neu übernommen', ''), sub: topLine(k), state: { ok: 'ok', caution: 'caution', warning: 'block' }[A[k].lvl], stateText: A[k].pill })),
      onOpen: (on) => cbSet({ cb: on ? 'ac' : null, cbQ: '', cbI: -1 }), onQuery: (x) => cbSet({ cbQ: x, cbI: 0 }), onIndex: (i) => cbSet({ cbI: i }),
      onPick: (id) => cbSet({ sel: id, cb: null, cbQ: '', cbI: -1, up: null, docMsg: '' })
    })];
    const nOk = keys.filter((k) => A[k].lvl === 'ok').length;
    const fleetLine = nOk + ' von ' + keys.length + ' einsatzbereit · 1 gesperrt · 1 mit Vorsicht · 1 mit fehlenden Angaben';

    const a = A[S.sel];
    const marker = (num) => ({ num: num, pick: () => this.setState({ fragen: true, q: num }), style: 'height:20px;padding:0 7px;border-radius:12px;border:0;background:' + (S.q === num ? 'var(--color-sky-600)' : 'var(--color-night)') + ';color:var(--color-white);font-size:11px;font-weight:600;cursor:pointer;font-family:inherit;' });
    const M = (arr) => (S.fragen ? arr.map(marker) : []);
    const primary = 'height:36px;padding:0 14px;border:0;border-radius:12px;background:var(--color-night);color:var(--color-white);font-size:13px;font-weight:500;cursor:pointer;';
    const second = 'height:36px;padding:0 14px;border:1px solid var(--color-line-2);border-radius:12px;background:var(--color-white);color:var(--color-ink);font-size:13px;cursor:pointer;';
    let acts = [];
    if (buero) {
      if (S.sel === 'EXMB') acts = [[st ? 'Rückkehr verschieben' : 'Sperre verlängern', primary], ['Mangel behoben', second]];
      else if (S.sel === 'EXMD') acts = [['Angaben nachtragen', primary]];
      else if (S.sel === 'EXMC') acts = [['Werkstatttermin eintragen', primary], ['Mangel melden', second]];
      else acts = [['Mangel melden', second], ['Flugzeug sperren', second]];
    } else acts = [['Mangel melden', second]];
    const tag = { block: ['SPERREND', 'var(--color-bad)', 'var(--color-bad-soft)', 'var(--color-bad-ink)'], open: ['OFFEN', 'var(--color-mute)', 'var(--color-paper)', 'var(--color-ink-2)'] };
    const defects = a.defects.map((x) => { const t = tag[x[0]]; return { tag: t[0], title: x[1], meta: x[2], tagStyle: 'flex:0 0 auto;font-size:10px;font-weight:700;letter-spacing:0.04em;padding:2px 6px;border-radius:4px;background:' + t[1] + ';color:var(--color-white);margin-top:1px;', box: 'display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border-radius:12px;background:' + t[2] + ';color:' + t[3] + ';' }; });
    const maint = a.maint.map((m) => {
      const rest = m[2];
      let fc = '–';
      if (m[4] === 'Tage') fc = 'fester Termin';
      else if (rest !== null) { const f = fcast(S.sel, rest < 0 ? parseFloat(m[5]) + rest : rest); fc = (rest < 0 ? 'Sperre ' : '') + (f.idx >= 0 ? 'ca. ' + f.label : f.label); }
      let lvl = 'ok', txt, pctv;
      if (rest === null) { lvl = 'warning'; txt = 'Angaben fehlen'; pctv = 100; }
      else if (rest < 0) { lvl = 'caution'; txt = 'überschritten · noch 4,2 h Toleranz'; pctv = 100; }
      else { pctv = Math.max(4, Math.round((1 - rest / m[3]) * 100)); txt = String(rest).replace('.', ',') + ' ' + m[4]; if (m[4] === 'Tage' && rest <= 30) lvl = 'caution'; if (m[4] === 'h' && rest <= 10) lvl = 'caution'; }
      const c = { ok: 'var(--color-ok)', caution: 'var(--color-warn)', warning: 'var(--color-bad)' }[lvl];
      return { name: m[0], due: m[1], tol: m[5], fc: fc, rest: txt, restStyle: 'font-size:12px;white-space:nowrap;font-weight:' + (lvl === 'ok' ? '400' : '600') + ';color:' + (lvl === 'ok' ? 'var(--color-ink-2)' : (lvl === 'caution' ? 'var(--color-warn-ink)' : 'var(--color-bad-ink)')) + ';', bar: 'height:100%;width:' + pctv + '%;background:' + (rest === null ? 'repeating-linear-gradient(135deg,var(--color-bad) 0 3px,var(--color-bad-line) 3px 6px)' : c) + ';' };
    });
    const upOpen = (o) => this.setState({ up: Object.assign({ kind: '', until: '', file: false }, o), docMsg: '' });
    const docs = a.docs.map((x, i) => {
      const has = !!x[3];
      return {
        name: x[0].replace('keitsprüf', 'keits­prüf'), until: has ? x[1] : 'Datei fehlt', info: x[3] === 'heute' ? ' · neu' : '', ext: has ? 'PDF' : '–',
        style: 'font-weight:' + (x[2] === 'ok' ? '400' : '600') + ';color:' + ({ ok: 'var(--color-ink-2)', caution: 'var(--color-warn-ink)', warning: 'var(--color-bad-ink)' }[x[2]]) + ';',
        row: 'display:flex;align-items:center;gap:10px;padding:8px 0;' + (i ? 'border-top:1px solid var(--color-line);' : ''),
        tile: 'flex:0 0 34px;height:38px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;letter-spacing:0.02em;' + (has ? 'background:var(--color-sky-soft);color:var(--color-sky-ink);' : 'background:var(--color-white);color:var(--color-bad-ink);border:1.5px dashed var(--color-bad-line);box-sizing:border-box;'),
        can: has || buero, cta: has ? 'Ansehen' : 'Hochladen', aria: x[0] + (has ? ' ansehen' : ' hochladen'),
        btn: 'flex:0 0 auto;min-height:32px;padding:0 10px;border-radius:12px;font-size:12px;font-weight:500;cursor:pointer;' + (has ? 'background:var(--color-white);border:1px solid var(--color-line-2);color:var(--color-ink);' : 'background:var(--color-night);border:1px solid var(--color-night);color:var(--color-white);'),
        pick: has ? () => this.setState({ docMsg: 'Im echten System öffnet sich hier die Datei „' + x[0] + '“ von ' + a.label + '.' }) : () => upOpen({ kind: x[0] })
      };
    });
    const nFile = a.docs.filter((x) => x[3]).length, nMiss = a.docs.length - nFile;
    const docCount = nFile + (nFile === 1 ? ' Datei' : ' Dateien') + (nMiss ? ' · ' + nMiss + ' fehlt' : '');
    const U = S.up, ready = !!(U && U.kind && U.file);
    const KINDS = (S.sel === 'MXMU' ? ['Nachprüfschein UL'] : ['Lufttüchtigkeitsprüfschein (ARC)']).concat(['Versicherung', 'Funkzulassung (BNetzA)', 'Lärmschutzzeugnis', 'Eintragungsschein', 'Wägebericht', 'Flughandbuch']);
    const up = {
      closed: buero && !U, open: buero && !!U, start: () => upOpen({}), cancel: () => this.setState({ up: null }),
      kinds: KINDS.map((k) => { const on = !!U && U.kind === k; return { label: k.replace(/ \(.*\)/, ''), on: on ? 'true' : 'false', pick: () => this.setState({ up: Object.assign({}, U, { kind: k }), docMsg: '' }), style: 'min-height:32px;padding:0 11px;border-radius:999px;font-size:12px;cursor:pointer;' + (on ? 'background:var(--color-night);color:var(--color-white);border:1px solid var(--color-night);font-weight:600;' : 'background:var(--color-white);color:var(--color-ink);border:1px solid var(--color-line-2);') }; }),
      until: U ? U.until : '', onUntil: (ev) => this.setState({ up: Object.assign({}, U, { until: ev && ev.target ? ev.target.value : '' }) }),
      pickFile: () => this.setState({ up: Object.assign({}, U, { file: true }), docMsg: '' }),
      fileText: U && U.file ? '✓ ' + (U.kind || 'Dokument').replace(/ \(.*\)/, '') + '_' + a.label + '.pdf' : 'Datei auswählen oder Foto aufnehmen',
      fileStyle: 'width:100%;box-sizing:border-box;min-height:44px;padding:8px 12px;border-radius:12px;font-size:13px;cursor:pointer;overflow-wrap:anywhere;' + (U && U.file ? 'background:var(--color-ok-soft);border:1px solid var(--color-ok-line);color:var(--color-ok-ink);font-weight:500;' : 'background:var(--color-white);border:1.5px dashed var(--color-sky-line);color:var(--color-sky-ink);'),
      saveStyle: 'height:36px;padding:0 14px;border-radius:12px;font-size:13px;font-weight:500;cursor:pointer;' + (ready ? 'background:var(--color-night);color:var(--color-white);border:1px solid var(--color-night);' : 'background:var(--color-well);color:var(--color-mute);border:1px solid var(--color-line-2);'),
      save: () => {
        if (!ready) { this.setState({ docMsg: U.kind ? 'Bitte noch eine Datei auswählen.' : 'Bitte zuerst die Art des Dokuments wählen.' }); return; }
        const m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(U.until.trim());
        if (U.until.trim() && !m) { this.setState({ docMsg: 'Bitte das Datum als TT.MM.JJJJ eingeben oder das Feld leer lassen.' }); return; }
        const days = m ? Math.round((Date.UTC(+m[3], +m[2] - 1, +m[1]) - Date.UTC(2026, 10, 12)) / 864e5) : 999;
        const rec = { name: U.kind, until: m ? (days < 0 ? 'abgelaufen am ' : 'bis ') + m[1].padStart(2, '0') + '.' + m[2].padStart(2, '0') + '.' + m[3] : 'unbefristet', lvl: days < 0 ? 'warning' : (days <= 60 ? 'caution' : 'ok') };
        this.setState({ up: null, upl: Object.assign({}, S.upl, { [S.sel]: (S.upl[S.sel] || []).filter((x) => x.name !== rec.name).concat([rec]) }), docMsg: rec.name + ' ist bei ' + a.label + ' abgelegt.' + (m && days >= 0 ? ' Vor dem Ablauf erinnert ClearDeck das Büro.' : '') });
      },
      hasMsg: !!S.docMsg, msg: S.docMsg,
      note: buero ? 'Ansehen können alle, hochladen und ersetzen nur das Büro.' : 'Hochladen und ersetzen kann nur das Büro.'
    };
    const affected = a.affected.map((b) => ({ when: b[0], what: b[1], box: 'display:flex;flex-direction:column;gap:2px;padding:9px 11px;border-radius:12px;background:var(--color-bad-soft);color:var(--color-bad-ink);' }));
    const hRowsP = a.maint.filter((m) => m[4] === 'h' && m[2] !== null);
    let prog = { has: false, title: '', text: '', box: '' };
    if (hRowsP.length && (a.book || []).length) {
      const cand = hRowsP.map((m) => { const target = m[2] < 0 ? parseFloat(m[5]) + m[2] : m[2]; return { m: m, target: target, f: fcast(S.sel, target) }; }).sort((x, y) => x.target - y.target)[0];
      const f = cand.f; const over = cand.m[2] < 0; const nm = cand.m[0];
      if (f.idx >= 0) prog = { has: true, lvl: over ? 'caution' : 'ok', title: (over ? 'Sperre wegen ' + nm + ' voraussichtlich ab ' : nm + ' voraussichtlich fällig ab ') + f.label, text: 'Bis dahin sind ' + fmtH(f.booked) + ' h gebucht. ClearDeck rechnet mit der Hälfte davon als Flugzeit, also etwa ' + fmtH(f.booked * FACTOR) + ' h, gegen ' + fmtH(cand.target) + ' h Rest' + (over ? ' in der Toleranz' : '') + '.' + (f.after ? ' Danach ist das Flugzeug an ' + f.after + ' weiteren Tagen gebucht: Werkstatttermin rechtzeitig planen, sonst müssen diese Buchungen umgebucht werden.' : '') + ' Der Faktor 50 % ist je Flugschule einstellbar. Die Prognose wird nach jedem eingetragenen Flug und jeder neuen Buchung neu berechnet. Idee: Später lernt ClearDeck den Faktor je Flugzeug aus den echten Flügen.' };
      else prog = { has: true, lvl: 'ok', title: nm + ': reicht über alle Buchungen hinaus', text: 'Alle Buchungen bis ' + f.label.replace('nach ', '') + ' zusammen (' + fmtH(f.booked) + ' h, also etwa ' + fmtH(f.booked * FACTOR) + ' h Flugzeit) bleiben unter ' + fmtH(cand.target) + ' h Rest. Fällig wird sie frühestens danach.' };
      prog.box = 'display:flex;flex-direction:column;gap:6px;padding:12px 14px;border-radius:12px;' + (prog.lvl === 'caution' ? 'background:var(--color-warn-faint);border:1px solid var(--color-warn-line);color:var(--color-warn-ink);' : 'background:var(--color-sky-faint);border:1px solid var(--color-sky-soft);color:var(--color-sky-ink);');
    }
    const statusBox = 'border-radius:16px;padding:18px;display:flex;flex-direction:column;gap:12px;' + ({ ok: 'background:var(--color-white);border:1px solid var(--color-line);', caution: 'background:var(--color-warn-faint);border:1px solid var(--color-warn-line);', warning: 'background:var(--color-bad-soft);border:1px solid var(--color-bad-line);' }[a.lvl]);

    const vbtn = (on) => 'height:30px;padding:0 10px;border-radius:6px;font-size:12px;cursor:pointer;' + (on ? 'background:var(--color-night);color:var(--color-white);border:1px solid var(--color-night);' : 'background:var(--color-white);color:var(--color-ink);border:1px solid var(--color-line-2);');
    const Q = [
      ['F35', 'Ein Konzept für Sperre und Status?', 'D-EXMB ist aus dem Betrieb. Variante A: Es gibt eine Sperre im Kalender mit Zeitraum. Variante B: Das Flugzeug hat den Status „in Wartung“ mit erwarteter Rückkehr. Was ist für euch natürlicher, und braucht ihr beides?', [['A: Sperre im Kalender', !st, { v35: 'sperre' }], ['B: Status am Flugzeug', st, { v35: 'status' }]]],
      ['F32', 'Wenn es länger dauert', 'Die Werkstatt braucht bis Montag. Wer verlängert die Sperre oder verschiebt die Rückkehr, und sollen betroffene Piloten automatisch benachrichtigt werden?', null],
      ['F01', 'Zähler und Abrechnung', 'Ist verständlich, welcher Zähler im Flugzeug abgelesen wird (Tacho, Hobbs, Betriebsstunden)? Welcher Zähler ist es bei euch je Flugzeug? Wonach abgerechnet wird, steht je Flugart in den Einstellungen.', null]
    ];
    const questions = Q.map((q) => ({ num: q[0], title: q[1], text: q[2], hasVariants: !!q[3], variants: (q[3] || []).map((v) => ({ label: v[0], style: vbtn(v[1]), pick: set(v[2]) })), pick: set({ q: q[0] }), boxStyle: 'display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:12px;border:1px solid ' + (S.q === q[0] ? 'var(--color-sky-600)' : 'var(--color-line)') + ';background:' + (S.q === q[0] ? 'var(--color-sky-faint)' : 'var(--color-white)') + ';' }));

    const dark = (on) => 'height:28px;padding:0 12px;border-radius:6px;font-size:12px;cursor:pointer;border:0;' + (on ? 'background:var(--color-white);color:var(--color-ink);font-weight:600;' : 'background:var(--color-night);color:var(--color-paper);');
    const roles = [['buero', 'Büro'], ['fi', 'Fluglehrer'], ['schueler', 'Sara (Schülerin)', 'SNO'], ['schueler', 'Paul (Schüler)', 'PWE'], ['charter', 'Charterpilot']].map((r) => ({ label: r[1], style: dark(S.role === r[0] && (!r[2] || S.ich === r[2])), pick: set({ role: r[0], ich: r[2] || S.ich }) }));

    const navStaff = typeof me !== 'undefined' && !!me && /Fluglehrer|leitung|Leitung|Büro/.test(me.role || '');
    return {
      navStaff: navStaff, navOffice: buero,
      roles: roles, me: me, up: up, combos: combos, fleetLine: fleetLine, isBuero: buero,
      d: {
        label: a.label, pill: a.pill, pillStyle: pill(a.lvl), statusText: a.status, statusBox: statusBox,
        statusMarkers: S.sel === 'EXMB' ? M(['F35', 'F32']) : [],
        actions: acts.map((x) => ({ label: x[0], style: x[1], pick: set({ toast: '„' + x[0] + '“ ist im Dummy ohne Wirkung.' }) })),
        defects: defects, noDefects: defects.length === 0, defectCount: defects.length ? defects.length + ' offen' : '',
        counter: a.counter, maint: maint, docs: docs, docCount: docCount, prog: prog,
        affected: affected, hasAffected: affected.length > 0, noAffected: affected.length === 0, affCount: affected.length ? affected.length + ' bis zur Rückkehr' : '', nextText: a.next || '',
        meter: a.meter.map((x) => ({ k: x[0], v: x[1] }))
      },
      f01: M(['F01']),
      hasToast: !!S.toast, toast: S.toast,
      fragen: S.fragen, toggleFragen: () => this.setState({ fragen: !S.fragen, q: null }),
      fragenLabel: S.fragen ? 'Fragen ausblenden' : 'Fragen einblenden', navLegacy: false, navStd: this.navStd('Flotte', me.role),
      fragenBtn: 'height:30px;padding:0 12px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;border:1px solid ' + (S.fragen ? 'var(--color-sky-line)' : 'var(--color-night-line)') + ';background:' + (S.fragen ? 'var(--color-sky-600)' : 'transparent') + ';color:var(--color-white);',
      questions: questions
    };
  }

  render() {
    const v = this.renderVals();
    return (
<>
<div className="min-w-0 flex flex-col gap-4.5 seite-voll"><div className="flex flex-wrap items-end gap-3"><div><div className="text-[13px] text-mute">Do, 12.11.2026 · 11:20</div>
<h1 className="mx-0 mt-0.5 mb-0 text-[26px] sm:text-[30px] font-medium leading-tight tracking-tight">Flotte</h1></div>
<div className="ml-auto text-[13px] text-ink-2">{v.fleetLine}</div></div>
<div className="flex flex-wrap items-start gap-3 max-w-120">{liste(v.combos).map((c: any, i0: number) => (<div key={i0} style={css(c?.wrap)}><span className="text-[12px] font-medium text-mute">{c?.label}</span>
{" "}
<button className="feld" style={css(c?.field)} onClick={c?.toggle} aria-haspopup="listbox" aria-expanded={c?.expanded} aria-label={c?.aria}><span className="flex-1 min-w-0 flex flex-col gap-0.5"><span style={css(c?.titleStyle)}>{c?.title}</span>
{c?.hasSub ? <><span className="flex items-center gap-1.5 min-w-0">{c?.hasDot ? <><span style={css(c?.dot)} /></> : null}
<span style={css(c?.subStyle)}>{c?.sub}</span></span></> : null}</span>
{" "}
<svg className="flex-[0_0_14px]" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-mute)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg></button>
{" "}
{c?.open ? <><div className="aufklapp-liste animate-pop" style={css(c?.panel)}><label className="flex items-center gap-2 h-10 py-0 px-2.5 border border-line-2 rounded-xl bg-white text-mute"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" />
<path d="M20 20l-4-4" /></svg>
<input className="border-0 [outline:none] text-[14px] text-ink flex-1 min-w-0 bg-transparent" type="text" ref={c?.focus} value={c?.query ?? ""} onChange={c?.onQuery} onKeyDown={c?.onKey} placeholder={c?.placeholder} aria-label={c?.placeholder} /></label>
<div className="relative max-h-90 overflow-y-auto flex flex-col gap-0.5" ref={c?.list}>{liste(c?.rows).map((r: any, i1: number) => (<Fragment key={i1}>{r?.isHead ? <><div className="flex-[0_0_auto] px-2.5 pt-2 pb-1 text-[11px] font-semibold text-mute">{r?.title}</div></> : null}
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
<div className="flex flex-wrap gap-4.5 items-start zeile-voll"><div className="flex-[3_1_520px] min-w-0 flex flex-col gap-4"><section style={css(v.d?.statusBox)}><div className="flex flex-wrap justify-between gap-2.5 items-start"><div className="min-w-0"><div className="flex items-center gap-2"><span className="text-[22px] font-semibold">{v.d?.label}</span>
<span style={css(v.d?.pillStyle)}>{v.d?.pill}</span></div>
<div className="text-[13px] text-ink-2 mt-1.5 leading-[1.5]">{v.d?.statusText}</div></div>
<div className="flex gap-2 flex-wrap">{liste(v.d?.actions).map((a: any, i0: number) => (<button key={i0} style={css(a?.style)} onClick={a?.pick}>{a?.label}</button>))}</div></div>
{v.hasToast ? <><div className="text-[12px] text-ink-2 bg-well rounded-xl py-2 px-2.5">{v.toast}</div></> : null}</section>
<section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-2.5 karte"><div className="flex justify-between items-baseline"><span className="text-[14px] font-semibold">Offene Mängel</span>
<span className="text-[12px] text-mute">{v.d?.defectCount}</span></div>
{liste(v.d?.defects).map((m: any, i0: number) => (<div key={i0} style={css(m?.box)}><span style={css(m?.tagStyle)}>{m?.tag}</span>
{" "}
<span className="flex flex-col gap-0.5 min-w-0"><span className="text-[13px] font-medium">{m?.title}</span>
<span className="text-[12px] opacity-[0.85]">{m?.meta}</span></span></div>))}
{v.d?.noDefects ? <><div className="text-[13px] text-mute">Keine offenen Mängel.</div></> : null}</section>
<section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-2.5 karte"><div className="flex justify-between items-baseline gap-2 flex-wrap"><span className="text-[14px] font-semibold">Wartung</span>
<span className="text-[12px] text-mute">{v.d?.counter}</span></div>
<div className="overflow-x-auto"><table className="w-full min-w-160 border-collapse text-[13px]"><thead><tr className="text-left text-mute text-[12px]"><th className="font-medium pr-2 pl-0 pt-2 pb-2 border-b border-b-line">Intervall</th>
<th className="font-medium p-2 border-b border-b-line">Fällig</th>
<th className="font-medium p-2 border-b border-b-line w-[34%]">Rest</th>
<th className="font-medium p-2 border-b border-b-line">Toleranz</th>
<th className="font-medium pr-0 pl-2 pt-2 pb-2 border-b border-b-line">Voraussichtlich</th></tr></thead>
<tbody>{liste(v.d?.maint).map((w: any, i0: number) => (<tr key={i0}><td className="pr-2 pl-0 pt-2.5 pb-2.5 border-b border-b-line font-medium">{w?.name}</td>
<td className="py-2.5 px-2 border-b border-b-line text-ink-2">{w?.due}</td>
<td className="py-2.5 px-2 border-b border-b-line"><div className="flex items-center gap-2"><div className="flex-1 h-1.5 rounded-[3px] bg-well overflow-hidden min-w-15"><div style={css(w?.bar)} /></div>
<span style={css(w?.restStyle)}>{w?.rest}</span></div></td>
<td className="py-2.5 px-2 border-b border-b-line text-mute">{w?.tol}</td>
<td className="pr-0 pl-2 pt-2.5 pb-2.5 border-b border-b-line font-medium whitespace-nowrap">{w?.fc}</td></tr>))}</tbody></table></div>
{v.d?.prog?.has ? <><div style={css(v.d?.prog?.box)}><div className="flex items-center gap-2 flex-wrap"><span className="text-[14px] font-semibold">{v.d?.prog?.title}</span>
<span className="text-[11px] font-medium py-0.25 px-1.5 rounded-[4px] bg-white text-mute">Prognose · Vorschlag</span></div>
<div className="text-[13px] leading-[1.5]">{v.d?.prog?.text}</div></div></> : null}</section></div>
<div className="flex-[1_1_320px] min-w-0 flex flex-col gap-4"><section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-2.5 karte"><div className="flex justify-between items-baseline"><span className="text-[14px] font-semibold">Betroffene Buchungen</span>
<span className="text-[12px] text-mute">{v.d?.affCount}</span></div>
{liste(v.d?.affected).map((b: any, i0: number) => (<div key={i0} style={css(b?.box)}><span className="text-[13px] font-medium">{b?.when}</span>
{" "}
<span className="text-[12px] text-ink-2">{b?.what}</span></div>))}
{v.d?.hasAffected ? <>{v.isBuero ? <><Verweis className="self-start h-8.5 py-0 px-3 rounded-xl bg-night text-white text-[13px] font-medium inline-flex items-center no-underline" href="/app/buchung">Umbuchen</Verweis></> : null}</> : null}
{v.d?.noAffected ? <><div className="text-[13px] text-mute">{v.d?.nextText}</div></> : null}</section>
<section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-3 karte"><div className="flex justify-between items-baseline gap-2 flex-wrap"><span className="text-[14px] font-semibold">Dokumente</span>
<span className="text-[12px] text-mute">{v.d?.docCount}</span></div>
<div className="flex flex-col">{liste(v.d?.docs).map((x: any, i0: number) => (<div key={i0} style={css(x?.row)}><span style={css(x?.tile)} aria-hidden="true">{x?.ext}</span>
{" "}
<span className="flex-1 min-w-0 flex flex-col gap-0.5"><span className="text-[13px] font-medium leading-[1.3]">{x?.name}</span>
<span className="text-[12px] text-mute leading-[1.35]"><span style={css(x?.style)}>{x?.until}</span>
{x?.info}</span></span>
{" "}
{x?.can ? <>{" "}
<button style={css(x?.btn)} onClick={x?.pick} aria-label={x?.aria}>{x?.cta}</button>
{" "}</> : null}</div>))}</div>
{v.up?.closed ? <><button className="w-full flex items-center gap-3 p-3.5 border-[1.5px] border-dashed border-sky-line rounded-xl bg-sky-faint text-sky-ink text-left cursor-pointer" onClick={v.up?.start}><svg className="flex-[0_0_22px]" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4" /></svg>
<span className="min-w-0 flex flex-col gap-0.75"><span className="text-[13px] font-semibold">Dokument hochladen</span>
<span className="text-[12px] leading-[1.4] text-ink-2">PDF oder Foto, z. B. Versicherung, Funkzulassung oder Lärmschutzzeugnis</span></span></button></> : null}
{v.up?.open ? <><div className="flex flex-col gap-3 p-3.5 border border-sky-line rounded-xl bg-sky-faint"><div className="flex flex-col gap-1.5"><span className="text-[12px] font-medium text-ink-2">Welches Dokument?</span>
<div className="flex flex-wrap gap-1.5">{liste(v.up?.kinds).map((k: any, i0: number) => (<button key={i0} style={css(k?.style)} onClick={k?.pick} aria-pressed={k?.on}>{k?.label}</button>))}</div></div>
<label className="flex flex-col gap-1.5 text-[12px] font-medium text-ink-2"><span>Gültig bis (leer lassen, wenn unbefristet)</span>
<input className="h-9.5 border border-line-2 rounded-xl py-0 px-2.5 text-[14px] text-ink bg-white" type="text" inputMode="numeric" value={v.up?.until ?? ""} onChange={v.up?.onUntil} placeholder="TT.MM.JJJJ" /></label>
<button style={css(v.up?.fileStyle)} onClick={v.up?.pickFile}>{v.up?.fileText}</button>
<div className="flex gap-2 flex-wrap"><button style={css(v.up?.saveStyle)} onClick={v.up?.save}>Speichern</button>
<button className="h-9 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-ink text-[13px] cursor-pointer" onClick={v.up?.cancel}>Abbrechen</button></div></div></> : null}
{v.up?.hasMsg ? <><div className="text-[12px] text-ink-2 bg-well rounded-xl py-2 px-2.5 leading-[1.45]" role="status">{v.up?.msg}</div></> : null}
<span className="text-[12px] text-mute leading-[1.45]">{v.up?.note}</span></section>
<section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-2.5 karte"><div className="flex items-center gap-2"><span className="text-[14px] font-semibold">Zähler und Abrechnung</span></div>
{liste(v.d?.meter).map((x: any, i0: number) => (<div key={i0} className="flex justify-between gap-2.5 text-[13px]"><span className="text-mute">{x?.k}</span>
<span className="font-medium text-right">{x?.v}</span></div>))}</section></div></div></div>
</>
    );
  }
}
