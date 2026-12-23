// @ts-nocheck – Prototyp-Logik aus den Entwürfen, bewusst ohne strenge Typen
"use client";

import { Fragment } from "react";
import { css, liste } from "./Seite";
import { Verweis } from "./Verweis";
import { Gemeinsam } from "./gemeinsam";
import { Pfeil } from "./Felder";

export default class Bordbuch extends Gemeinsam {
  constructor(props) {
    super(props);
    const rolle = this.rolleVon('buero', { buero: 'buero', fi: 'fi', schueler: 'schueler', charter: 'charter' }), ich = this.rolleVon('SNO', { SNO: 'SNO', PWE: 'PWE' }), wahl = this.wahlVon('', ['SNO', 'PWE']);
    // Öffnet gleich das Flugzeug, auf dem Sara oder Paul heute geflogen ist
    this.state = { ich: ich, role: rolle, sel: (rolle === 'schueler' ? ich : wahl || (rolle === 'fi' ? 'PWE' : 'SNO')) === 'PWE' ? 'EXMA' : 'EXMB', cb: null, cbQ: '', cbI: -1, month: 'nov', onlyOpen: false, query: '', row: null, st: {}, ov: {}, editing: false, draft: {}, reason: '', fixStep: 0, exportOpen: false, fragen: false, q: null, toast: '', editErr: '', newDef: null, addDef: {} };
  }

  renderVals() {
    const S = this.state;
    this.ich = S.role === 'schueler' ? S.ich : '';
    const set = (o) => () => this.setState(Object.assign({ toast: '' }, o));
    const ME = { buero: ['BLA', 'Birte Lange', 'Flugschulleitung'], fi: ['ABG', 'Anna Berg', 'Fluglehrerin'], schueler: S.ich === 'PWE' ? ['PWE', 'Paul Weber', 'Flugschüler'] : ['SNO', 'Sara Nolte', 'Flugschülerin'], charter: ['FOH', 'Frank Ohm', 'Charterpilot'] };
    const me = { code: ME[S.role][0], name: ME[S.role][1], role: ME[S.role][2] };
    const buero = S.role === 'buero';
    const C = { ok: 'var(--color-ok)', caution: 'var(--color-warn)', warning: 'var(--color-bad)', info: 'var(--color-mute)' };
    const exmbFixed = S.fixStep >= 2;
    const toMin = (s) => { const p = s.split(':'); return parseInt(p[0], 10) * 60 + parseInt(p[1], 10); };
    const hm = (m) => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
    const de = (x) => x.toFixed(1).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');

    // [id, Datum, Block UTC, Besatzung, Strecke, Block, Flug, Landungen, Kraftstoff, Art, Stand, Monat, Lücke, Hinweis]
    // Stand: debrief = Debriefing noch nicht abgezeichnet, offen = wartet auf Schüler, schueler = Schüler hat bestätigt, buero = Büro bestätigt, eingetragen = keine Bestätigung nötig
    const P = {
      EXMA: { label: 'D-EXMA', type: 'Cessna C172 · Tacho', end: 4812.3, unit: 'Tacho', basis: 'flight', perFlight: 0.15,
        lvl: 'ok', tag: 'EINSATZBEREIT', answer: 'Darf fliegen. Tim ist gerade in der Luft (Alleinflug, noch nicht eingetragen).',
        tiles: [['Tacho', '4.812,3 h', ''], ['Landungen gesamt', '15.930', ''], ['Nächste Wartung', '37,7 h · ca. Mi, 25.11.', 'ok']],
        rows: [
          ['a1', '12.11.', '07:30–08:45', 'PWE / ABG', 'EDXX–EDXH–EDXX', '1:15', '1:01', 3, '45 l', 'schulung', 'debrief', 'nov', 0, 'Flugstunde 28, Debriefing noch nicht abgezeichnet'],
          ['a2', '11.11.', '12:00–14:10', 'JKR (privat)', 'EDXX–EDHK–EDXX', '2:10', '1:52', 2, '–', 'charter', 'eingetragen', 'nov', 0, ''],
          ['a12', '11.11.', '08:00–09:15', 'LHO / ABG', 'EDXX–EDXX', '1:15', '1:01', 9, '–', 'schulung', 'buero', 'nov', 0, ''],
          ['a3', '09.11.', '13:00–13:54', 'TBR allein', 'EDXX–EDXX', '0:54', '0:40', 6, '–', 'allein', 'eingetragen', 'nov', 0, 'Freigabe „Platzrunden“ von ABG'],
          ['a4', '09.11.', '08:00–09:05', 'MKA / JKR', 'EDXX–EDXX', '1:05', '0:52', 6, '30 l', 'schulung', 'buero', 'nov', 0, ''],
          ['a5', '07.11.', '09:00–10:02', 'TBR / OPE', 'EDXX–EDXX', '1:02', '0:50', 7, '–', 'schulung', 'buero', 'nov', 0, ''],
          ['a6', '05.11.', '10:00–11:16', 'LHO / ABG', 'EDXX–EDXX', '1:16', '1:01', 8, '–', 'schulung', 'buero', 'nov', 0, ''],
          ['a7', '05.11.', '08:00–09:15', 'TBR / ABG', 'EDXX–EDXX', '1:15', '1:00', 8, '40 l', 'schulung', 'buero', 'nov', 0, ''],
          ['a8', '04.11.', '13:00–14:55', 'FOH', 'EDXX–EDXF–EDXX', '1:55', '1:40', 2, '–', 'charter', 'eingetragen', 'nov', 0, ''],
          ['a9', '02.11.', '09:00–10:04', 'MKA / ABG', 'EDXX–EDXX', '1:04', '0:50', 7, '–', 'schulung', 'buero', 'nov', 0, ''],
          ['a10', '31.10.', '08:00–09:10', 'LHO / ABG', 'EDXX–EDXX', '1:10', '0:57', 8, '–', 'schulung', 'buero', 'okt', 0, ''],
          ['a11', '28.10.', '12:30–14:10', 'PWE / ABG', 'EDXX–EDXH–EDXX', '1:40', '1:25', 3, '50 l', 'schulung', 'buero', 'okt', 0, '']
        ],
        defects: [['open', 'Leselampe links ohne Funktion', 'Gemeldet 05.11. von ABG · nicht sperrend']],
        maint: [['50-Stunden-Kontrolle', 'noch 37,7 h', 'ok', 'voraussichtlich ab Mi, 25.11.'], ['100-Stunden-Kontrolle', 'noch 87,7 h', 'ok', ''], ['Jahresnachprüfung (ARC)', 'am 14.03.2027', 'ok', 'fester Termin']] },
      EXMB: { label: 'D-EXMB', type: 'Cessna C172 · Tacho', end: 3104.8, unit: 'Tacho', basis: 'flight', perFlight: 0.15,
        lvl: exmbFixed ? 'ok' : 'warning', tag: exmbFixed ? 'FREIGEGEBEN' : 'GESPERRT',
        answer: exmbFixed ? 'Darf wieder fliegen: Mangel behoben und freigegeben.' : 'Darf nicht fliegen: sperrender Mangel „Bremse links schleift“.',
        tiles: [['Tacho', '3.104,8 h', ''], ['Landungen gesamt', '12.207', ''], ['Nächste Wartung', '45,2 h · ca. Mo, 30.11.', 'ok']],
        rows: [
          ['b1', '12.11.', '08:35–09:41', 'SNO / JKR', 'EDXX–EDXX', '1:06', '0:48', 5, '–', 'schulung', 'offen', 'nov', 0, 'Mangel gemeldet: Bremse links schleift'],
          ['b2', '10.11.', '10:00–11:08', 'SNO / ABG', 'EDXX–EDXX', '1:08', '0:55', 7, '40 l', 'schulung', 'schueler', 'nov', 0.3, 'Zähler schließt nicht an den Vorflug an'],
          ['b3', '08.11.', '13:15–15:00', 'FOH', 'EDXX–EDXX', '1:45', '1:30', 1, '–', 'charter', 'eingetragen', 'nov', 0, ''],
          ['b4', '03.11.', '09:00–10:10', 'SNO / ABG', 'EDXX–EDXX', '1:10', '0:57', 6, '–', 'schulung', 'buero', 'nov', 0, ''],
          ['b5', '30.10.', '14:00–15:20', 'SNO / ABG', 'EDXX–EDXX', '1:20', '1:05', 8, '–', 'schulung', 'buero', 'okt', 0, 'Mangel gemeldet: Sitzschiene rechts']
        ],
        defects: [['block', 'Bremse links schleift', 'Gemeldet 12.11. 09:41 UTC von JKR · sperrend'], ['open', 'Sitzschiene rechts schwergängig', 'Gemeldet 30.10. von ABG · nicht sperrend']],
        maint: [['50-Stunden-Kontrolle', 'noch 45,2 h', 'ok', 'voraussichtlich ab Mo, 30.11.'], ['100-Stunden-Kontrolle', 'noch 95,2 h', 'ok', ''], ['Jahresnachprüfung (ARC)', 'am 04.06.2027', 'ok', 'fester Termin']] },
      EXMC: { label: 'D-EXMC', type: 'Piper PA-28 · Hobbs', end: 2310.8, unit: 'Hobbs', basis: 'block', perFlight: 0,
        lvl: 'caution', tag: 'VORSICHT', answer: 'Darf fliegen, aber nur noch 4,2 h bis zur Sperre wegen der 50-Stunden-Kontrolle.',
        tiles: [['Hobbs', '2.310,8 h', ''], ['Landungen gesamt', '9.412', ''], ['Sperre', 'in 4,2 h · ca. So, 15.11.', 'caution']],
        rows: [
          ['c1', '10.11.', '13:00–13:42', 'OPE · Rundflug', 'EDXX–EDXX', '0:42', '0:32', 1, '–', 'rundflug', 'eingetragen', 'nov', 0, 'Gutschein Jochen Schweizer'],
          ['c2', '10.11.', '07:30–08:55', 'LHO / OPE', 'EDXX–EDXX', '1:25', '1:02', 6, '38 l', 'schulung', 'buero', 'nov', 0, ''],
          ['c3', '09.11.', '13:10–14:35', 'PWE / JKR', 'EDXX–EDXX', '1:25', '1:12', 5, '42 l', 'schulung', 'buero', 'nov', 0, ''],
          ['c4', '07.11.', '07:45–09:05', 'PWE / ABG', 'EDXX–EDXH–EDXX', '1:20', '0:58', 3, '–', 'schulung', 'buero', 'nov', 0, ''],
          ['c5', '05.11.', '12:30–13:40', 'SNO / ABG', 'EDXX–EDXX', '1:10', '0:55', 7, '35 l', 'schulung', 'korr', 'nov', 0, 'Korrigiert von BLA: Landungen 6 → 7'],
          ['c6', '27.10.', '09:00–10:30', 'TBR / ABG', 'EDXX–EDXX', '1:30', '1:14', 6, '–', 'schulung', 'buero', 'okt', 0, ''],
          ['c7', '23.10.', '08:00–10:05', 'PWE allein', 'EDXX–EDHK–EDXX', '2:05', '1:50', 2, '–', 'allein', 'eingetragen', 'okt', 0, 'Freigabe „Überland“ von ABG']
        ],
        defects: [['open', 'Kratzer in der Frontscheibe, rechts unten', 'Gemeldet 23.10. von OPE · nicht sperrend']],
        maint: [['50-Stunden-Kontrolle', 'überschritten · noch 4,2 h Toleranz', 'caution', 'Sperre voraussichtlich ab So, 15.11.'], ['100-Stunden-Kontrolle', 'noch 49,2 h', 'ok', ''], ['Jahresnachprüfung (ARC)', 'am 21.01.2027', 'ok', 'fester Termin']] },
      MXMU: { label: 'D-MXMU', type: 'Ultraleicht · kein Zähler', end: 1204.5, unit: null, basis: null, perFlight: 0,
        lvl: 'ok', tag: 'EINSATZBEREIT', answer: 'Darf fliegen. Die Jahresnachprüfung ist in 21 Tagen fällig.',
        tiles: [['Motorstunden aus Blockzeiten', '1.204,5 h', ''], ['Landungen gesamt', '4.388', ''], ['Jahresnachprüfung', 'am 03.12.2026', 'caution']],
        rows: [
          ['m1', '08.11.', '10:00–11:30', 'JKR (privat)', 'EDXX–EDXQ–EDXX', '1:30', '1:15', 2, '–', 'charter', 'eingetragen', 'nov', 0, ''],
          ['m2', '06.11.', '13:00–13:40', 'OPE · Rundflug', 'EDXX–EDXX', '0:40', '0:30', 1, '–', 'rundflug', 'eingetragen', 'nov', 0, 'Gutschein mydays'],
          ['m3', '01.11.', '12:00–13:10', 'ABG (privat)', 'EDXX–EDXX', '1:10', '0:58', 4, '–', 'charter', 'eingetragen', 'nov', 0, '']
        ],
        defects: [],
        maint: [['100-Stunden-Kontrolle (Motor)', 'noch 95,5 h', 'ok', 'reicht über alle Buchungen'], ['Jahresnachprüfung UL', 'am 03.12.2026', 'caution', 'in 21 Tagen'], ['Rettungsgerät packen', 'am 17.04.2027', 'ok', 'fester Termin']] },
      EXMD: { label: 'D-EXMD', type: 'Piper PA-28 · Hobbs · neu übernommen', end: 5022.1, unit: 'Hobbs', basis: 'block', perFlight: 0,
        lvl: 'warning', tag: 'GESPERRT', answer: 'Darf nicht fliegen: Die letzte 100-Stunden-Kontrolle fehlt noch.',
        tiles: [['Hobbs', '5.022,1 h', ''], ['Übernommen', 'am 06.11.2026', ''], ['Versicherung', 'fehlt', 'warning']],
        rows: [],
        defects: [],
        maint: [['50-Stunden-Kontrolle', 'noch 27,9 h', 'ok', ''], ['100-Stunden-Kontrolle', 'Angaben fehlen', 'warning', 'sperrt, bis nachgetragen'], ['Jahresnachprüfung (ARC)', 'am 02.10.2027', 'ok', 'fester Termin']] }
    };
    const KEYS = ['EXMA', 'EXMB', 'EXMC', 'MXMU', 'EXMD'];
    const stOf = (r) => S.st[r[0]] || r[10];
    const code0 = (r) => r[3].split(/[ /·(]/)[0];
    const confirmer = (r) => code0(r);
    const KORRBASE = { schulung: 'buero', allein: 'eingetragen', charter: 'eingetragen', rundflug: 'eingetragen' };
    const pending = (r) => stOf(r) === 'schueler';
    // Auswahl als Suchliste: Kennzeichen, Muster, offene Bestätigungen und Stand je Flugzeug
    const cbSet = (o) => this.setState(Object.assign({ toast: '' }, o));
    const combos = [this.cbBuild({
      label: 'Flugzeug auswählen', choose: 'Flugzeug wählen', placeholder: 'Kennzeichen oder Muster suchen', codeW: 62, freeLabel: 'Buchbar', blockLabel: 'Nicht buchbar',
      open: S.cb === 'ac', query: S.cbQ, index: S.cbI, value: S.sel,
      items: KEYS.map((k) => {
        const w = buero ? P[k].rows.filter(pending).length : 0, ty = P[k].type.split(' · ')[0], tag = P[k].tag;
        const blk = P[k].lvl === 'warning' ? P[k].defects.filter((d) => d[0] === 'block')[0] : null, next = P[k].tiles[2], due = blk ? blk[1] : next[0] + ': ' + next[1];
        return { id: k, code: P[k].label, name: ty, title: P[k].label + ' · ' + ty, sub: w ? w + (w === 1 ? ' Flug zu bestätigen' : ' Flüge zu bestätigen') : due, state: { ok: 'ok', caution: 'caution', warning: 'block' }[P[k].lvl], stateText: { EINSATZBEREIT: 'einsatzbereit', FREIGEGEBEN: 'freigegeben', GESPERRT: 'gesperrt', VORSICHT: 'Wartung in Toleranz' }[tag] || tag };
      }),
      onOpen: (on) => cbSet({ cb: on ? 'ac' : null, cbQ: '', cbI: -1, exportOpen: false }), onQuery: (x) => cbSet({ cbQ: x, cbI: 0 }), onIndex: (i) => cbSet({ cbI: i }),
      onPick: (id) => cbSet({ sel: id, row: null, exportOpen: false, cb: null, cbQ: '', cbI: -1 })
    })];

    const a0 = P[S.sel];
    const nbDef = a0.rows.reduce((acc, r) => acc.concat((S.addDef[r[0]] || []).filter((x) => x.sperrend === 'ja')), [])[0];
    const a = nbDef ? Object.assign({}, a0, { lvl: 'warning', tag: 'GESPERRT', answer: 'Darf nicht fliegen: sperrender Mangel „' + nbDef.text + '“, nachgetragen bei einer Korrektur.' }) : a0;
    // Zählerstände rückwärts aus dem letzten Stand berechnen
    let cur = a.end;
    const ctr = {};
    a.rows.forEach((r) => { const d = a.basis === 'block' ? Math.round(toMin(r[5]) / 60 * 10) / 10 : Math.round((toMin(r[6]) / 60 + a.perFlight) * 10) / 10; const from = Math.round((cur - d) * 10) / 10; ctr[r[0]] = [from, cur]; cur = Math.round((from - r[12]) * 10) / 10; });

    const clkMin = (s) => { const p = s.split(':'); return parseInt(p[0], 10) * 60 + parseInt(p[1], 10); };
    const clkFmt = (m) => { const x = ((m % 1440) + 1440) % 1440; return String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'); };
    const BRIEF = { schulung: '0:45', rundflug: '0:20', schnupper: '0:30' };
    const BRIEF_ROW = { a1: '' };
    const hasBriefOf = (r) => !!BRIEF[r[9]];
    const dfl = (r) => {
      const t = r[2].split('–');
      const stm = clkMin(t[0]) + Math.round((toMin(r[5]) - toMin(r[6])) * 0.6);
      const c = ctr[r[0]];
      const fuelL = r[8] === '–' ? '' : r[8].replace(/\s*l$/, '');
      return { ab: t[0], start: clkFmt(stm), land: clkFmt(stm + toMin(r[6])), an: t[1], block: r[5], flight: r[6], ldg: String(r[7]), route: r[4],
        ctrFrom: a.unit ? de(c[0]) : '', ctrTo: a.unit ? de(c[1]) : '',
        brief: hasBriefOf(r) ? (BRIEF_ROW[r[0]] !== undefined ? BRIEF_ROW[r[0]] : BRIEF[r[9]]) : '',
        fuelL: fuelL, fuelWo: fuelL ? 'EDXX, Flugschul-Tankstelle' : '', fuelRest: '' };
    };
    const curOf = (r) => Object.assign(dfl(r), S.ov[r[0]] || {});

    const todos = [];
    if (!buero) KEYS.forEach((k) => P[k].rows.filter((r) => stOf(r) === 'offen' && confirmer(r) === me.code).forEach((r) => todos.push({ text: 'Dein Flug vom ' + r[1] + ' auf ' + P[k].label + ' mit Jonas ist eingetragen und abgezeichnet. Bitte prüfen und bestätigen.', pick: set({ sel: k, row: r[0], month: r[11] }) })));
    if (!buero) KEYS.forEach((k) => P[k].rows.filter((r) => stOf(r) === 'korr' && confirmer(r) === me.code).forEach((r) => todos.push({ text: 'Das Büro hat deinen Flug vom ' + r[1] + ' auf ' + P[k].label + ' korrigiert' + (r[13] ? ' (' + r[13].replace('Korrigiert von BLA: ', '') + ')' : '') + '. Bitte prüfen und bestätigen.', pick: set({ sel: k, row: r[0], month: r[11] }) })));
    if (buero) KEYS.forEach((k) => P[k].rows.filter(pending).forEach((r) => todos.push({ text: 'Schulung ' + r[3] + ' auf ' + P[k].label + ' (' + r[1] + ')' + (r[12] ? ', Zählerlücke ' + String(r[12]).replace('.', ',') + ' h' : '') + ': vom Schüler bestätigt, wartet auf dich.', pick: set({ sel: k, row: r[0], month: r[11], onlyOpen: false, query: '' }) })));

    const ST = {
      debrief: ['Debriefing noch offen', 'background:var(--color-well);color:var(--color-ink-2);'],
      offen: ['wartet auf Schüler', 'background:var(--color-well);color:var(--color-ink-2);'],
      schueler: ['Schüler hat bestätigt', 'background:var(--color-warn-soft);color:var(--color-warn-ink);'],
      buero: ['Büro bestätigt', 'background:var(--color-sky-soft);color:var(--color-sky-ink);'],
      eingetragen: ['eingetragen', 'background:var(--color-paper);color:var(--color-mute);'],
      korr: ['korrigiert · wartet auf Bestätigung', 'background:var(--color-info-soft);color:var(--color-info-ink);']
    };
    const q = (S.query || '').trim().toLowerCase();
    const vis = a.rows.filter((r) => r[11] === S.month && (!S.onlyOpen || ['schueler', 'offen', 'korr', 'debrief'].indexOf(stOf(r)) >= 0) && (!q || r[3].toLowerCase().indexOf(q) >= 0));
    const setSt = (id, v, toast) => { const st = Object.assign({}, S.st); st[id] = v; this.setState({ st: st, toast: toast || '' }); };
    const confirm = (id) => (e) => { if (e && e.stopPropagation) e.stopPropagation(); setSt(id, 'buero', 'Bestätigt von BLA. Bordbuch, Flugbücher und Ausbildungsnachweis gelten jetzt als bestätigt; der Eintrag geht an die Abrechnung.'); };
    const rows = vis.map((r) => {
      const ov = S.ov[r[0]] || {};
      const st = ST[stOf(r)];
      const cv = curOf(r);
      const gap = r[12] && stOf(r) !== 'buero';
      return {
        date: r[1], time: cv.ab + '–' + cv.an, crew: r[3], bf: cv.block + ' / ' + cv.flight, ldg: cv.ldg,
        ctr: a.unit ? cv.ctrFrom + ' → ' + cv.ctrTo : '–', ctrStyle: gap ? 'color:var(--color-warn-ink);font-weight:600;background:var(--color-warn-soft);padding:2px 4px;border-radius:4px;' : '',
        st: (stOf(r) === 'korr' ? 'korrigiert · wartet auf ' + confirmer(r) : st[0]) + (gap ? ' · Zählerlücke' : ''), stStyle: 'font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;white-space:nowrap;' + st[1],
        canConfirm: buero && pending(r), confirm: confirm(r[0]),
        pick: set({ row: r[0], editing: false, draft: {}, reason: '', editErr: '', newDef: null }),
        rowStyle: 'cursor:pointer;' + (S.row === r[0] ? 'background:var(--color-sky-faint);' : (buero && pending(r) ? 'background:var(--color-warn-faint);' : ''))
      };
    });
    const mRows = a.rows.filter((r) => r[11] === S.month);
    const sb = mRows.reduce((x, r) => x + toMin(curOf(r).block), 0), sf = mRows.reduce((x, r) => x + toMin(curOf(r).flight), 0), sl = mRows.reduce((x, r) => x + parseInt(curOf(r).ldg, 10), 0);
    const MN = { nov: 'November', okt: 'Oktober' };
        const sum = { label: 'Summe ' + MN[S.month] + ' · ' + mRows.length + ' Flüge', bf: hm(sb) + ' / ' + hm(sf), ldg: sl, ctr: !mRows.length ? '' : (a.unit ? a.unit + ' ' + curOf(mRows[mRows.length - 1]).ctrFrom + ' → ' + curOf(mRows[0]).ctrTo : 'kein Zähler · Wartung aus den Blockzeiten') };
    const mb = (on) => 'height:32px;padding:0 12px;border-radius:12px;font-size:13px;cursor:pointer;' + (on ? 'background:var(--color-night);color:var(--color-white);border:1px solid var(--color-night);' : 'background:var(--color-white);color:var(--color-ink);border:1px solid var(--color-line-2);');
    const months = [['nov', 'November 2026'], ['okt', 'Oktober 2026']].map((m) => ({ label: m[1], style: mb(S.month === m[0]), pick: set({ month: m[0], row: null }) }));

    const sr = a.rows.filter((r) => r[0] === S.row)[0];
    let det = null, fdObj = null;
    if (sr) {
      const KN = { schulung: 'Schulungsflug', charter: 'Charter', allein: 'Alleinflug', rundflug: 'Rundflug' };
      const ov = S.ov[sr[0]] || {};
      const d0 = dfl(sr);
      const cv = curOf(sr);
      const stc = stOf(sr);
      const isTraining = sr[9] === 'schulung';
      const seeDeb = isTraining && (buero || S.role === 'fi' || (S.role === 'schueler' && sr[3].indexOf(me.code) >= 0));
      const EX = {
        a1: [['Übung 18c · Standlinie mit VOR', 'erreicht'], ['Übung 18c · Standlinie mit NDB', 'noch nicht bewertet'], ['Übung 18c · GPS als Hilfe', 'sicher']],
        a11: [['Übung 18b · Navigation in geringer Höhe', 'erreicht'], ['Übung 18b · Umkehrentscheidung', 'sicher']],
        a12: [['Übung 13 · Seitenwind', 'geübt'], ['Übung 13 · Kurzstart und Kurzlandung', 'geübt']],
        b1: [['Übung 12 · Start und Steigflug', 'erreicht'], ['Übung 13 · Platzrunde, Anflug und Landung', 'geübt'], ['Übung 10b · Überziehen', 'nicht geübt']],
        b2: [['Übung 12 · Start und Steigflug', 'geübt'], ['Übung 13 · Platzrunde, Anflug und Landung', 'geübt']],
        b4: [['Übung 12/13 · Startabbruch', 'erreicht'], ['Übung 12/13 · Motorausfall nach dem Start', 'geübt']],
        b5: [['Übung 13 · Seitenwind', 'sicher'], ['Übung 13 · Kurzstart und Kurzlandung', 'erreicht'], ['Übung 10b · Überziehen', 'geübt']],
        c2: [['Übung 13 · Landung ohne Klappen', 'erreicht'], ['Übung 13 · Durchstarten', 'sicher']],
        c3: [['Übung 13 · Ziellandung', 'sicher'], ['Übung 13 · Platzrunde, Anflug und Landung', 'sicher']],
        c4: [['Übung 18c · Standlinie mit VOR', 'geübt'], ['Übung 18c · GPS als Hilfe', 'sicher']],
        c5: [['Übung 12/13 · Startabbruch', 'sicher'], ['Übung 12/13 · Motorausfall nach dem Start', 'sicher']]
      };
      const CM = { a1: 'Noch nicht abgezeichnet. Bewertung und Bemerkungen stehen auf der Flug-Seite.', a11: 'Höhe und Abstand zu Hindernissen gut gehalten.', a12: 'Seitenwindlandung noch unsicher, Vorhaltewinkel zu spät gesetzt.', b1: 'Gute Platzrunden, Funk sicher. Beim Ausschweben noch zu früh gezogen. Beim Rollen Mangel an der Bremse links gemeldet.', b2: 'Ausschweben zu früh gezogen, Anflüge noch unruhig.', b4: 'Motorausfall nach dem Start: Landefeld zu spät gewählt.', b5: 'Seitenwind bis 10 kt sicher.', c2: 'Durchstarten zügig und sauber.', c3: 'Ziellandungen sauber, Fahrt im Anflug konstant.', c4: 'Standlinie mit VOR noch unsicher.', c5: 'Startabbruch sauber, Motorausfall nach dem Start jetzt sicher.' };
      const RS = { erreicht: 'var(--color-sky-ink)', sicher: 'var(--color-sky-ink)', geübt: 'var(--color-warn-ink)' };
      const draft = S.draft;
      const DEF = {
        b1: [[exmbFixed ? 'fixed' : 'block', 'Bremse links schleift', 'Gemeldet 12.11. 09:41 UTC von JKR · ' + (exmbFixed ? 'behoben und freigegeben' : 'sperrend')]],
        b5: [['open', 'Sitzschiene rechts schwergängig', 'Gemeldet 30.10. von ABG · nicht sperrend']]
      };
      const added = S.addDef[sr[0]] || [];
      const flightDefs = (DEF[sr[0]] || []).concat(added.map((x) => [x.sperrend === 'ja' ? 'block' : 'open', x.text, 'Nachgetragen von BLA bei der Korrektur · ' + (x.sperrend === 'ja' ? 'sperrend' : 'nicht sperrend')])).map((x) => ({ kind: x[0], title: x[1], meta: x[2] }));
      const own = flightDefs.map((x) => x.title);
      const others = a.defects.filter((x) => own.indexOf(x[1]) < 0).map((x) => x[1] + ' (' + (x[0] === 'block' ? 'sperrend' : 'nicht sperrend') + ')');
      const mine = sr[3].indexOf(me.code) >= 0;
      const canConfirmKorr = stc === 'korr' && confirmer(sr) === me.code, canSign = stc === 'offen' && confirmer(sr) === me.code;
      // Wonach dieser Flug abgerechnet wird, nach der Regel je Flugart
      const abR = this.abrRegeln().kunde[sr[9]], rund = sr[9] === 'rundflug';
      const abrTxt = rund ? 'Rundflug zum Festpreis. Gezählt wird nach ' + (abR === 'Flugzeit' ? 'Flugminuten: ' + toMin(cv.flight) + ' Minuten in der Luft.' : 'Blockzeit: ' + toMin(cv.block) + ' Minuten.')
        : 'Abgerechnet als ' + { schulung: 'Schulung', allein: 'Alleinflug', charter: 'Charter' }[sr[9]] + ' nach ' + (abR === 'Flugzeit' ? 'Flugzeit: ' + cv.flight + ' h.' : (abR === 'Zähler' && a.unit ? 'Zähler (' + a.unit + ').' : 'Blockzeit: ' + cv.block + ' h' + (abR === 'Zähler' ? ', weil das Flugzeug keinen Zähler hat.' : '.')));
      const val = (k) => (S.editing && draft[k] !== undefined ? draft[k] : cv[k]);
      fdObj = this.fdBuild({
        title: 'Flugdaten', editing: S.editing, val: val,
        set: (k) => (ev) => { const x = ev && ev.target ? ev.target.value : ''; this.setState({ draft: Object.assign({}, this.state.draft, { [k]: x }), editErr: '' }); },
        changed: (k) => !S.editing && ov[k] !== undefined && ov[k] !== d0[k],
        unit: a.unit, basis: a.basis, perFlight: a.perFlight, canEditPrev: buero, hasBrief: hasBriefOf(sr),
        gap: sr[12] && stc !== 'buero' ? sr[12] : 0,
        hint: S.editing ? 'Korrektur durch das Büro. Jede Änderung steht mit vorher und nachher im Protokoll; danach bestätigt ' + confirmer(sr) + ' neu.' : abrTxt,
        briefNote: 'Reine Arbeitszeit von Fluglehrer bzw. Pilot. Bezahlt wird ' + (this.pilotMin(KN[sr[9]], 1, 0) ? 'Flugzeit' : 'Blockzeit') + ' plus Briefingzeit.',
        defects: flightDefs,
        newDefect: S.editing && S.newDef ? {
          text: S.newDef.text, sperrend: S.newDef.sperrend, meta: 'Wird beim Speichern nachgetragen; Werkstatt und Büro bekommen eine Meldung.',
          onText: (ev) => this.setState({ newDef: Object.assign({}, this.state.newDef, { text: ev && ev.target ? ev.target.value : '' }), editErr: '' }),
          pickNo: () => this.setState({ newDef: Object.assign({}, this.state.newDef, { sperrend: 'nein' }), editErr: '' }),
          pickYes: () => this.setState({ newDef: Object.assign({}, this.state.newDef, { sperrend: 'ja' }), editErr: '' })
        } : null,
        canAddDefect: S.editing, addDefect: () => this.setState({ newDef: { text: '', sperrend: null }, editErr: '' }), defectLabel: 'Mangel nachtragen',
        noDefectText: 'Keine Mängel aus diesem Flug.' + (others.length ? ' Offen am Flugzeug: ' + others.join(', ') + '.' : '')
      });
      const fdo = fdObj;
      det = {
        kind: KN[sr[9]] + ' · ' + sr[1] + '2026 · ' + a.label, title: sr[3],
        st: stc === 'korr' ? 'korrigiert · wartet auf Bestätigung durch ' + confirmer(sr) : ST[stc][0], stStyle: 'font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;' + ST[stc][1],
        editing: S.editing, reading: !S.editing,
        reason: S.reason, onReason: (ev) => this.setState({ reason: ev && ev.target ? ev.target.value : '' }),
        hasErr: !!S.editErr, err: S.editErr || '',
        isTraining: isTraining, canSeeDebrief: seeDeb, noDebrief: isTraining && !seeDeb,
        ex: (EX[sr[0]] || [['Übungen laut Ausbildungsprogramm', 'bewertet']]).map((x) => ({ t: x[0], r: x[1], style: 'font-weight:600;color:' + (RS[x[1]] || 'var(--color-mute)') + ';' })),
        comment: CM[sr[0]] || 'Kommentar des Fluglehrers zur Flugstunde.',
        canEdit: buero, editLabel: S.editing ? 'Korrektur speichern' : 'Korrigieren',
        editStyle: S.editing ? 'height:38px;padding:0 14px;border:0;border-radius:12px;background:var(--color-night);color:var(--color-white);font-size:13px;font-weight:500;cursor:pointer;' : 'height:38px;padding:0 14px;border:1px solid var(--color-line-2);border-radius:12px;background:var(--color-white);font-size:13px;cursor:pointer;',
        edit: () => {
          if (!S.editing) { this.setState({ editing: true, draft: {}, reason: '', toast: '', editErr: '', newDef: null }); return; }
          const ch = Object.keys(S.draft).filter((k) => S.draft[k] !== cv[k]);
          if (!ch.length && !S.newDef) { this.setState({ editing: false, editErr: '', newDef: null, toast: 'Nichts geändert.' }); return; }
          if (fdo.errors.length) { this.setState({ editErr: 'Nicht gespeichert: ' + fdo.errors.join(' · ') + '.' }); return; }
          const nov = Object.assign({}, S.ov); const nv = Object.assign({}, ov); ch.forEach((k) => { nv[k] = S.draft[k]; }); nov[sr[0]] = nv;
          const st = Object.assign({}, S.st); if (ch.length) st[sr[0]] = 'korr';
          const ad = Object.assign({}, S.addDef);
          if (S.newDef) ad[sr[0]] = (ad[sr[0]] || []).concat([{ text: S.newDef.text.trim(), sperrend: S.newDef.sperrend }]);
          const defNote = S.newDef ? (S.newDef.sperrend === 'ja' ? ' Mangel nachgetragen: ' + a.label + ' ist ab jetzt gesperrt.' : ' Mangel nachgetragen.') : '';
          this.setState({ ov: nov, st: st, addDef: ad, editing: false, draft: {}, newDef: null, editErr: '', toast: ch.length ? 'Korrigiert von BLA' + (S.reason ? ' (' + S.reason + ')' : '') + '. Im Protokoll mit vorher und nachher. ' + confirmer(sr) + ' bekommt eine Nachricht und muss die Korrektur bestätigen.' + defNote : 'Von BLA nachgetragen, steht im Protokoll. Die Flugdaten sind unverändert, deshalb ist keine neue Bestätigung nötig.' + defNote });
        },
        canConfirm: (buero && stc === 'schueler') || canConfirmKorr || canSign,
        confirmLabel: canConfirmKorr ? 'Korrektur bestätigen' : (canSign ? 'Bestätigen (digitale Unterschrift)' : 'Geprüft, bestätigen'),
        confirm: canSign ? () => setSt(sr[0], 'schueler', 'Bestätigt, das gilt als deine Unterschrift. Jetzt prüft das Büro den Flug.') : canConfirmKorr ? () => setSt(sr[0], KORRBASE[sr[9]], 'Bestätigt. Die Korrektur gilt jetzt, das Büro sieht deine Bestätigung.') : confirm(sr[0]),
        canReport: !buero && mine && !canConfirmKorr, wahl: code0(sr), debHref: ['a1', 'b1'].indexOf(sr[0]) >= 0 ? '/app/debriefing' : '/app/debriefings',
        report: set({ toast: 'Im Dummy ohne Wirkung. Das Büro bekommt eine Nachricht mit deinem Hinweis und korrigiert den Flug.' }),
        rule: 'Alle sehen alle Flüge. Ändern kann nur das Büro, protokolliert; danach bestätigt ' + (isTraining || sr[9] === 'allein' ? 'der Schüler' : 'der Pilot') + ' die Korrektur. Das Debriefing sehen nur Fluglehrer, der Schüler und das Büro.'
      };
    }

    const tagS = { nblock: ['SPERREND', 'var(--color-bad)', 'var(--color-bad-soft)', 'var(--color-bad-ink)'], block: ['SPERREND', 'var(--color-bad)', 'var(--color-bad-soft)', 'var(--color-bad-ink)'], open: ['OFFEN', 'var(--color-mute)', 'var(--color-paper)', 'var(--color-ink-2)'], fixed: ['FREIGEGEBEN', 'var(--color-link)', 'var(--color-sky-faint)', 'var(--color-sky-ink)'] };
    const stepDot = (done) => 'flex:0 0 9px;height:9px;margin-top:3px;border-radius:50%;' + (done ? 'background:var(--color-sky-600);' : 'background:var(--color-white);border:1.5px solid var(--color-grey-2);box-sizing:border-box;');
    const addedDefs = a.rows.reduce((acc, r) => acc.concat((S.addDef[r[0]] || []).map((x) => [x.sperrend === 'ja' ? 'nblock' : 'open', x.text, 'Nachgetragen von BLA bei der Korrektur des Flugs vom ' + r[1] + ' · ' + (x.sperrend === 'ja' ? 'sperrend' : 'nicht sperrend')])), []);
    const defects = addedDefs.concat(a.defects).map((d) => {
      const isBlock = d[0] === 'block';
      const t = tagS[isBlock && exmbFixed ? 'fixed' : d[0]];
      const steps = isBlock ? [
        { k: 'Gemeldet', v: 'JKR · 12.11. 09:41 UTC · aus dem Flug SNO / JKR', dot: stepDot(true) },
        { k: 'Behoben', v: S.fixStep >= 1 ? 'Werkstatt Muster · Bremsbelag links getauscht' : 'noch offen', dot: stepDot(S.fixStep >= 1) },
        { k: 'Freigegeben', v: S.fixStep >= 2 ? 'durch die Werkstatt · Flugzeug wieder buchbar' : 'durch eine berechtigte Person', dot: stepDot(S.fixStep >= 2) }
      ] : [];
      return {
        tag: t[0], title: d[1], meta: d[2], box: 'display:flex;flex-direction:column;gap:8px;padding:10px 12px;border-radius:12px;background:' + t[2] + ';color:' + t[3] + ';',
        tagStyle: 'flex:0 0 auto;font-size:10px;font-weight:700;letter-spacing:0.04em;padding:2px 6px;border-radius:4px;background:' + t[1] + ';color:var(--color-white);margin-top:1px;',
        hasSteps: isBlock, steps: steps, canAct: isBlock && S.fixStep < 2 && buero,
        actLabel: S.fixStep === 0 ? 'Behebung eintragen' : 'Freigeben',
        act: () => this.setState({ fixStep: S.fixStep + 1, toast: S.fixStep === 1 ? 'Freigegeben. Die Piloten der umgebuchten Buchungen bekommen eine Nachricht.' : '' })
      };
    });
    const maint = a.maint.map((w) => ({ k: w[0], v: w[1], fc: w[3], style: 'white-space:nowrap;font-weight:' + (w[2] === 'ok' ? '400' : '600') + ';color:' + ({ ok: 'var(--color-ink-2)', caution: 'var(--color-warn-ink)', warning: 'var(--color-bad-ink)' }[w[2]]) + ';' }));
    const answerBox = 'border-radius:16px;padding:14px 16px;' + ({ ok: 'background:var(--color-white);border:1px solid var(--color-line);', caution: 'background:var(--color-warn-faint);border:1px solid var(--color-warn-line);', warning: 'background:var(--color-bad-soft);border:1px solid var(--color-bad-line);' }[a.lvl]);
    const answerTagStyle = 'flex:0 0 auto;font-size:10px;font-weight:700;letter-spacing:0.04em;padding:3px 7px;border-radius:4px;color:var(--color-white);margin-top:2px;background:' + C[a.lvl] + ';';
    const tiles = a.tiles.map((t) => ({ k: t[0], v: t[1], vStyle: 'font-weight:600;color:' + ({ caution: 'var(--color-warn-ink)', warning: 'var(--color-bad-ink)' }[t[2]] || 'var(--color-ink)') + ';' }));

    const marker = (num) => ({ num: num, pick: () => this.setState({ q: num }), style: '' });
    const Q = [
      ['F40', 'Bordbuch heute', 'Wie führt ihr das Bordbuch heute: Papier, Excel, Programm? Wer trägt ein, wer kontrolliert, und was braucht die Werkstatt?'],
      ['F43', 'Was bestätigt das Büro?', 'Heute nur Schulungsflüge, jeden einzeln. Sollen Alleinflüge und Charter auch bestätigt werden?'],
      ['F42', 'Mangel freigeben', 'Wer darf einen behobenen Mangel freigeben: Werkstatt, Büro, Prüfer?'],
      ['R06', 'Nur digital?', 'Frage an den Anwalt: Reicht ein digitales Bordbuch, oder muss ein Papier-Bordbuch an Bord bleiben?']
    ];
    const questions = Q.map((x) => ({ num: x[0], title: x[1], text: x[2], pick: set({ q: x[0] }), boxStyle: 'display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:12px;border:1px solid ' + (S.q === x[0] ? 'var(--color-sky-600)' : 'var(--color-line)') + ';background:' + (S.q === x[0] ? 'var(--color-sky-faint)' : 'var(--color-white)') + ';' }));
    const dark = (on) => 'height:28px;padding:0 12px;border-radius:6px;font-size:12px;cursor:pointer;border:0;' + (on ? 'background:var(--color-white);color:var(--color-ink);font-weight:600;' : 'background:var(--color-night);color:var(--color-paper);');
    const roles = [['buero', 'Büro'], ['fi', 'Fluglehrer'], ['schueler', 'Sara (Schülerin)', 'SNO'], ['schueler', 'Paul (Schüler)', 'PWE'], ['charter', 'Charterpilot']].map((r) => ({ label: r[1], style: dark(S.role === r[0] && (!r[2] || S.ich === r[2])), pick: set(Object.assign({ role: r[0], ich: r[2] || S.ich, row: null, editing: false }, r[2] ? { sel: r[2] === 'PWE' ? 'EXMA' : 'EXMB' } : {})) }));
    return {
      navStd: this.navStd('Bordbuch', me.role), roles: roles, me: me,
      a: { label: a.label, type: a.type, tag: a.tag, answer: a.answer }, answerBox: answerBox, answerTagStyle: answerTagStyle, tiles: tiles,
      combos: combos,
      hasTodo: todos.length > 0, todos: todos, todoTitle: todos.length + (todos.length === 1 ? ' Eintrag wartet' : ' Einträge warten') + ' auf deine Bestätigung',
      months: months, onlyOpen: S.onlyOpen, openOn: S.onlyOpen ? 'true' : 'false', toggleOpen: () => this.setState({ onlyOpen: !S.onlyOpen }),
      openBtn: mb(S.onlyOpen),
      query: S.query, onQuery: (ev) => this.setState({ query: ev && ev.target ? ev.target.value : '' }),
      rows: rows, empty: rows.length === 0, sum: sum,
      hasDet: !!det, det: det || { kind: '', title: '', st: '', stStyle: '', editing: false, reading: true, fields: [], defects: [], isTraining: false, canSeeDebrief: false, noDebrief: false, ex: [], comment: '', canEdit: false, canConfirm: false, canReport: false, rule: '' },
      closeDet: set({ row: null, editing: false, editErr: '', newDef: null }),
      fd: fdObj || {},
      defects: defects, noDefects: defects.length === 0, defectCount: defects.length ? defects.length + ' offen' : '',
      maint: maint,
      exportOpen: S.exportOpen, toggleExport: () => this.setState({ exportOpen: !S.exportOpen }),
      expWerkstatt: set({ exportOpen: false, toast: 'Export für Werkstatt oder CAMO (PDF/Excel) mit Stunden, Landungen und Mängeln, im Dummy ohne Wirkung.' }),
      expPapier: set({ exportOpen: false, toast: 'PDF des Monats zum Einlegen ins Papier-Bordbuch, im Dummy ohne Wirkung.' }),
      hasToast: !!S.toast, toast: S.toast,
      fragen: S.fragen, questions: questions,
      toggleFragen: () => this.setState({ fragen: !S.fragen, q: null }),
      fragenLabel: S.fragen ? 'Fragen ausblenden' : 'Fragen einblenden',
      fragenBtn: 'height:30px;padding:0 12px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;border:1px solid ' + (S.fragen ? 'var(--color-sky-line)' : 'var(--color-night-line)') + ';background:' + (S.fragen ? 'var(--color-sky-600)' : 'transparent') + ';color:var(--color-white);'
    };
  }

  render() {
    const v = this.renderVals();
    return (
<>
<div className="min-w-0 flex flex-col gap-3.5 seite-voll"><div className="flex flex-wrap items-end gap-y-2.5 gap-x-4"><div><div className="text-[13px] text-mute">Bordbuch · Do, 12.11.2026</div>
<h1 className="mx-0 mt-0.5 mb-0 text-[26px] sm:text-[30px] font-medium leading-tight tracking-tight">{v.a?.label}</h1>
<div className="text-[13px] text-ink-2 mt-0.5">{v.a?.type}</div></div>
<div className="ml-auto relative"><button className="h-9 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-[13px] cursor-pointer" onClick={v.toggleExport}>Export <Pfeil className="ml-1 inline" /></button>
{" "}
{v.exportOpen ? <><div className="absolute right-0 top-10.5 z-[5] w-65 bg-white border border-line rounded-xl [box-shadow:0_8px_24px_rgba(22,25,29,0.12)] p-1.5 flex flex-col"><button className="flex flex-col items-start gap-0.5 py-2 px-2.5 border-0 rounded-xl bg-transparent cursor-pointer text-left" onClick={v.expWerkstatt}><span className="text-[13px] font-medium">Für Werkstatt oder CAMO</span>
<span className="text-[12px] text-mute">PDF oder Excel mit Stunden, Landungen, Mängeln</span></button>
<button className="flex flex-col items-start gap-0.5 py-2 px-2.5 border-0 rounded-xl bg-transparent cursor-pointer text-left" onClick={v.expPapier}><span className="text-[13px] font-medium">Monat als PDF drucken</span>
<span className="text-[12px] text-mute">Zum Einlegen ins Papier-Bordbuch</span></button></div></> : null}</div></div>
<div className="max-w-120"><div className="flex flex-wrap items-start gap-3">{liste(v.combos).map((c: any, i0: number) => (<div key={i0} style={css(c?.wrap)}><div className="flex items-center gap-2"><span className="text-[12px] font-medium text-mute">{c?.label}</span></div>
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
{" "}</> : null}</div>))}</div></div>
{v.hasTodo ? <><section className="bg-warn-faint border border-warn-line rounded-2xl py-3 px-4 flex flex-col gap-2"><div className="text-[15px] font-semibold text-warn-ink">{v.todoTitle}</div>
{liste(v.todos).map((t: any, i0: number) => (<div key={i0} className="flex items-center gap-2.5 flex-wrap text-[13px] text-ink-2"><span className="flex-[1_1_300px]">{t?.text}</span>
<button className="h-7.5 py-0 px-3 border border-warn rounded-xl bg-white text-warn-ink text-[12px] font-medium cursor-pointer" onClick={t?.pick}>Ansehen</button></div>))}</section></> : null}
<section style={css(v.answerBox)}><div className="flex items-start gap-2.5 flex-wrap"><span style={css(v.answerTagStyle)}>{v.a?.tag}</span>
<div className="flex-[1_1_320px] min-w-0"><div className="text-[16px] font-semibold leading-[1.35]">{v.a?.answer}</div>
<div className="flex flex-wrap gap-y-1 gap-x-4.5 mt-1.5 text-[13px] text-ink-2">{liste(v.tiles).map((t: any, i0: number) => (<span key={i0}><span className="text-mute">{t?.k}</span>
{" "}
<span style={css(t?.vStyle)}>{t?.v}</span></span>))}</div></div></div></section>
<div className="flex flex-wrap gap-4 items-start zeile-voll"><div className="flex-[3_1_600px] min-w-0 flex flex-col gap-3"><section className="bg-white border border-line rounded-2xl py-3.5 px-4 flex flex-col gap-2.5 karte"><div className="flex flex-wrap items-center gap-2">{liste(v.months).map((m: any, i0: number) => (<button key={i0} style={css(m?.style)} onClick={m?.pick}>{m?.label}</button>))}
<button style={css(v.openBtn)} onClick={v.toggleOpen} aria-pressed={v.openOn}>Nur offene</button>
<label className="ml-auto flex items-center gap-2 h-8 py-0 px-2.5 border border-line-2 rounded-xl bg-white text-[13px] text-mute min-w-50"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" />
<path d="M20 20l-4-4" /></svg>
<input className="border-0 [outline:none] text-[13px] text-ink flex-1 min-w-0 bg-transparent" type="text" aria-label="Person suchen" placeholder="Person oder Kürzel" value={v.query ?? ""} onChange={v.onQuery} /></label></div>
<div className="text-[12px] text-mute">Jede Zeile ist ein eingetragener Flug; ein Klick öffnet ihn. Schulungsflüge bestätigt das Büro hier, jeden einzeln.</div>
<div className="overflow-x-auto"><table className="w-full min-w-190 border-collapse text-[13px]"><thead><tr className="text-left text-mute text-[12px]"><th className="font-medium pr-2 pl-0 pt-2 pb-2 border-b border-b-line">Datum · Block</th>
<th className="font-medium p-2 border-b border-b-line">Besatzung</th>
<th className="font-medium p-2 border-b border-b-line text-right">Block / Flug</th>
<th className="font-medium p-2 border-b border-b-line text-right">Ldg</th>
<th className="font-medium p-2 border-b border-b-line">Zähler</th>
<th className="font-medium p-2 border-b border-b-line">Stand</th>
<th className="font-medium pr-0 pl-2 pt-2 pb-2 border-b border-b-line" /></tr></thead>
<tbody>{liste(v.rows).map((r: any, i0: number) => (<tr key={i0} style={css(r?.rowStyle)} onClick={r?.pick}><td className="pr-2 pl-0 pt-2.25 pb-2.25 border-b border-b-line whitespace-nowrap"><span className="font-medium">{r?.date}</span>
{" "}
<span className="text-mute">{r?.time}</span></td>
<td className="py-2.25 px-2 border-b border-b-line whitespace-nowrap">{r?.crew}</td>
<td className="py-2.25 px-2 border-b border-b-line text-right whitespace-nowrap">{r?.bf}</td>
<td className="py-2.25 px-2 border-b border-b-line text-right">{r?.ldg}</td>
<td className="py-2.25 px-2 border-b border-b-line whitespace-nowrap"><span style={css(r?.ctrStyle)}>{r?.ctr}</span></td>
<td className="py-2.25 px-2 border-b border-b-line"><span style={css(r?.stStyle)}>{r?.st}</span></td>
<td className="pr-0 pl-2 pt-2.25 pb-2.25 border-b border-b-line text-right whitespace-nowrap">{r?.canConfirm ? <>{" "}
<button className="h-7.5 py-0 px-3 border-0 rounded-xl bg-night text-white text-[12px] font-medium cursor-pointer" onClick={r?.confirm}>Bestätigen</button>
{" "}</> : null}</td></tr>))}</tbody>
<tfoot><tr className="text-[13px]"><td className="pr-2 pl-0 pt-2.5 pb-1 font-semibold" colSpan={2}>{v.sum?.label}</td>
<td className="px-2 pt-2.5 pb-1 text-right font-semibold whitespace-nowrap">{v.sum?.bf}</td>
<td className="px-2 pt-2.5 pb-1 text-right font-semibold">{v.sum?.ldg}</td>
<td className="px-2 pt-2.5 pb-1 text-mute whitespace-nowrap" colSpan={3}>{v.sum?.ctr}</td></tr></tfoot></table></div>
{v.empty ? <><div className="text-[13px] text-mute py-2 px-0">Keine Einträge für diesen Filter.</div></> : null}</section>
{v.hasToast ? <><div className="text-[12px] text-ink-2 bg-well rounded-xl py-2 px-2.5">{v.toast}</div></> : null}</div>
<div className="flex-[1_1_320px] min-w-0 flex flex-col gap-3"><section className="bg-white border border-line rounded-2xl p-4 flex flex-col gap-2.5 karte"><div className="flex justify-between items-baseline gap-2"><span className="text-[14px] font-semibold">Mängel</span>
<span className="text-[12px] text-mute">{v.defectCount}</span></div>
{liste(v.defects).map((d: any, i0: number) => (<div key={i0} style={css(d?.box)}><div className="flex gap-2 items-start"><span style={css(d?.tagStyle)}>{d?.tag}</span>
<div className="flex flex-col gap-0.5"><span className="text-[13px] font-semibold">{d?.title}</span>
<span className="text-[12px]">{d?.meta}</span></div></div>
{d?.hasSteps ? <><div className="flex flex-col gap-1.5 pl-1">{liste(d?.steps).map((s: any, i1: number) => (<div key={i1} className="flex gap-2 text-[12px]"><span style={css(s?.dot)} />
<span><span className="font-semibold">{s?.k}:</span>
{" "}{s?.v}</span></div>))}</div></> : null}
{" "}
{d?.canAct ? <>{" "}
<button className="self-start h-8 py-0 px-3 border-0 rounded-xl bg-night text-white text-[12px] font-medium cursor-pointer" onClick={d?.act}>{d?.actLabel}</button>
{" "}</> : null}</div>))}
{v.noDefects ? <><span className="text-[13px] text-mute">Keine offenen Mängel.</span></> : null}</section>
<section className="bg-white border border-line rounded-2xl p-4 flex flex-col gap-2 karte"><span className="text-[14px] font-semibold">Wartung</span>
{liste(v.maint).map((w: any, i0: number) => (<div key={i0} className="flex justify-between gap-2.5 text-[13px] py-1 px-0 border-b border-b-line"><span className="text-ink-2">{w?.k}</span>
<span className="flex flex-col items-end gap-0.25"><span style={css(w?.style)}>{w?.v}</span>
<span className="text-[11px] text-mute">{w?.fc}</span></span></div>))}
<Verweis className="text-link hover:text-sky-ink text-[13px]" href="/app/flugzeuge">Zur Flugzeug-Übersicht ›</Verweis></section></div></div></div>
{v.hasDet ? <><div className="fixed inset-0 [background:rgba(22,25,29,0.35)] flex items-start justify-center pt-12 z-50 overflow-y-auto"><section className="w-180 max-w-[calc(100%_-_32px)] bg-white rounded-3xl [box-shadow:0_20px_60px_rgba(22,25,29,0.25)] flex flex-col mb-10" role="dialog" aria-label="Flug"><div className="py-4.5 px-5.5 border-b border-b-line flex items-start gap-2.5"><div className="flex-1 min-w-0"><div className="text-[12px] text-mute">{v.det?.kind}</div>
<div className="text-[18px] font-semibold mt-0.5">{"Flug · "}{v.det?.title}</div>
<div className="mt-1.5"><span style={css(v.det?.stStyle)}>{v.det?.st}</span></div></div>
<button className="w-8 h-8 border-0 rounded-xl bg-well cursor-pointer" onClick={v.closeDet} aria-label="Schließen">×</button></div>
<div className="py-4.5 px-5.5 flex flex-col gap-3 border-b border-b-line"><div className="flex flex-col gap-3.5"><div className="flex justify-between items-baseline gap-2 flex-wrap"><span className="text-[15px] font-semibold">{v.fd?.title}</span>
<span className="text-[12px] text-mute">Alle Zeiten in UTC</span></div>
{v.fd?.hasHint ? <><div className="text-[12px] text-ink-2 bg-paper rounded-xl py-2 px-2.5 leading-[1.45]">{v.fd?.hint}</div></> : null}
<div className="grid [grid-template-columns:repeat(auto-fit,_minmax(120px,_1fr))] gap-2.5">{liste(v.fd?.times).map((f: any, i0: number) => (<label key={i0} className="flex flex-col gap-1 text-[12px] text-mute min-w-0"><span>{f?.k}</span>
{f?.edit ? <><input style={css(f?.inStyle)} type="text" value={f?.v ?? ""} placeholder={f?.ph} onChange={f?.onChange} /></> : null}
{f?.show ? <><span style={css(f?.vStyle)}>{f?.vShow}</span></> : null}</label>))}</div>
<div className="grid [grid-template-columns:repeat(auto-fit,_minmax(120px,_1fr))] gap-2.5">{liste(v.fd?.main).map((f: any, i0: number) => (<label key={i0} className="flex flex-col gap-1 text-[12px] text-mute min-w-0"><span>{f?.k}</span>
{f?.edit ? <><input style={css(f?.inStyle)} type="text" value={f?.v ?? ""} placeholder={f?.ph} onChange={f?.onChange} /></> : null}
{f?.show ? <><span style={css(f?.vStyle)}>{f?.vShow}</span></> : null}</label>))}</div>
{v.fd?.hasCtr ? <><div className="grid [grid-template-columns:repeat(auto-fit,_minmax(150px,_1fr))] gap-2.5">{liste(v.fd?.ctr).map((f: any, i0: number) => (<label key={i0} className="flex flex-col gap-1 text-[12px] text-mute min-w-0"><span>{f?.k}</span>
{f?.edit ? <><input style={css(f?.inStyle)} type="text" value={f?.v ?? ""} placeholder={f?.ph} onChange={f?.onChange} /></> : null}
{f?.show ? <><span style={css(f?.vStyle)}>{f?.vShow}</span></> : null}</label>))}</div></> : null}
{v.fd?.hasBrief ? <><div className="flex flex-col gap-1.5 max-w-90">{liste(v.fd?.brief).map((f: any, i0: number) => (<label key={i0} className="flex flex-col gap-1 text-[12px] text-mute min-w-0"><span>{f?.k}</span>
{f?.edit ? <><input style={css(f?.inStyle)} type="text" value={f?.v ?? ""} placeholder={f?.ph} onChange={f?.onChange} /></> : null}
{f?.show ? <><span style={css(f?.vStyle)}>{f?.vShow}</span></> : null}</label>))}
<span className="text-[12px] text-mute leading-[1.45]">{v.fd?.briefNote}</span></div></> : null}
<div className="flex flex-wrap gap-y-2 gap-x-5.5 text-[13px] bg-paper rounded-xl py-2.5 px-3">{liste(v.fd?.sum).map((s: any, i0: number) => (<span key={i0}>{s?.k}{" "}
<strong className="font-semibold">{s?.v}</strong></span>))}</div>
{liste(v.fd?.checks).map((c: any, i0: number) => (<div key={i0} style={css(c?.box)}><span style={css(c?.tagStyle)}>{c?.tag}</span>
<span className="leading-[1.45]">{c?.text}</span></div>))}
<div className="border-t border-t-line pt-3 flex flex-col gap-2"><div className="flex items-center gap-2 flex-wrap"><span className="text-[13px] font-semibold">Kraftstoff</span>
<span className="text-[10px] font-bold tracking-[0.04em] py-0.5 px-1.5 rounded-[4px] border border-dashed border-info bg-info-soft text-info-ink">VORSCHLAG</span></div>
<div className="grid [grid-template-columns:repeat(auto-fit,_minmax(150px,_1fr))] gap-2.5">{liste(v.fd?.fuel).map((f: any, i0: number) => (<label key={i0} className="flex flex-col gap-1 text-[12px] text-mute min-w-0"><span>{f?.k}</span>
{f?.edit ? <><input style={css(f?.inStyle)} type="text" value={f?.v ?? ""} placeholder={f?.ph} onChange={f?.onChange} /></> : null}
{f?.show ? <><span style={css(f?.vStyle)}>{f?.vShow}</span></> : null}</label>))}</div></div>
<div className="border-t border-t-line pt-3 flex flex-col gap-2"><div className="flex items-center gap-2 flex-wrap"><span className="text-[13px] font-semibold">Mängel aus diesem Flug</span>
{v.fd?.canAddDefect ? <><button className="ml-auto h-8 py-0 px-3 border border-line-2 rounded-xl bg-white text-ink text-[13px] cursor-pointer" onClick={v.fd?.addDefect}>{v.fd?.defectLabel}</button></> : null}</div>
{liste(v.fd?.defects).map((d: any, i0: number) => (<div key={i0} style={css(d?.box)}><div className="flex gap-2.5 items-start"><span style={css(d?.tagStyle)}>{d?.tag}</span>
<div className="flex flex-col gap-0.5 min-w-0"><span className="text-[13px] font-medium">{d?.title}</span>
<span className="text-[12px] opacity-[0.85]">{d?.meta}</span></div></div></div>))}
{v.fd?.hasNew ? <><div style={css(v.fd?.nd?.box)}><div className="flex gap-2.5 items-start flex-wrap"><span style={css(v.fd?.nd?.tagStyle)}>{v.fd?.nd?.tag}</span>
<div className="flex-[1_1_220px] min-w-0 flex flex-col gap-1">{v.fd?.nd?.edit ? <><label className="flex flex-col gap-1 text-[12px]">Was ist aufgefallen?
<input className="h-9.5 w-full border border-line-2 rounded-xl py-0 px-2.5 text-[14px] text-ink bg-white" type="text" value={v.fd?.nd?.text ?? ""} onChange={v.fd?.nd?.onText} placeholder="z. B. Funkgerät 2 rauscht beim Senden" /></label></> : null}
{v.fd?.nd?.show ? <><span className="text-[13px] font-medium">{v.fd?.nd?.text}</span></> : null}
<span className="text-[12px] opacity-[0.85]">{v.fd?.nd?.meta}</span></div></div>
{v.fd?.nd?.edit ? <><div className="flex gap-1.5 flex-wrap"><span className="text-[12px] self-center">Darf das Flugzeug weiter fliegen?</span>
<button style={css(v.fd?.nd?.noStyle)} onClick={v.fd?.nd?.pickNo}>Ja, nicht sperrend</button>
<button style={css(v.fd?.nd?.yesStyle)} onClick={v.fd?.nd?.pickYes}>Nein, sperrend</button></div></> : null}</div></> : null}
{v.fd?.noDefects ? <><div className="text-[13px] text-mute leading-[1.45]">{v.fd?.noDefectText}</div></> : null}</div></div>
{v.det?.editing ? <><label className="flex flex-col gap-1 text-[12px] text-mute">Grund der Korrektur (steht im Protokoll)
<input className="h-9.5 border border-line-2 rounded-xl py-0 px-2.5 text-[14px]" value={v.det?.reason ?? ""} onChange={v.det?.onReason} placeholder="z. B. Landungen laut Rückfrage beim Fluglehrer" /></label></> : null}
{v.det?.hasErr ? <><div className="text-[13px] text-bad-ink bg-bad-soft rounded-xl py-2 px-2.5 leading-[1.45]" role="alert">{v.det?.err}</div></> : null}</div>
{v.det?.isTraining ? <><div className="py-4 px-5.5 flex flex-col gap-2 border-b border-b-line bg-paper"><div className="flex items-center gap-2 flex-wrap"><span className="text-[14px] font-semibold">Debriefing</span>
<span className="text-[10px] font-semibold py-0.25 px-1.5 rounded-[4px] bg-well text-mute">privat: Fluglehrer, Schüler, Büro</span></div>
{v.det?.canSeeDebrief ? <>{liste(v.det?.ex).map((x: any, i0: number) => (<div key={i0} className="flex justify-between gap-2.5 text-[13px]"><span>{x?.t}</span>
<span style={css(x?.style)}>{x?.r}</span></div>))}
<div className="text-[13px] text-ink-2 leading-[1.5] bg-white border border-line rounded-xl py-2.5 px-3">{v.det?.comment}</div>
<Verweis className="text-link hover:text-sky-ink text-[13px] font-medium" data-wahl={v.det?.wahl} href={v.det?.debHref}>Ganzes Debriefing öffnen ›</Verweis></> : null}
{v.det?.noDebrief ? <><span className="text-[13px] text-mute">Das Debriefing sehen nur Fluglehrer, der Schüler dieses Flugs und das Büro.</span></> : null}</div></> : null}
<div className="py-3.5 px-5.5 flex gap-2 flex-wrap items-center">{v.det?.canEdit ? <><button style={css(v.det?.editStyle)} onClick={v.det?.edit}>{v.det?.editLabel}</button></> : null}
{v.det?.canConfirm ? <><button className="h-9.5 py-0 px-3.5 border-0 rounded-xl bg-night text-white text-[13px] font-medium cursor-pointer" onClick={v.det?.confirm}>{v.det?.confirmLabel}</button></> : null}
{v.det?.canReport ? <><button className="h-9.5 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-[13px] cursor-pointer" onClick={v.det?.report}>Fehler ans Büro melden</button></> : null}
<Verweis className="text-link hover:text-sky-ink ml-auto text-[13px]" href="/app/protokoll">Verlauf im Protokoll ›</Verweis></div>
<div className="px-5.5 pt-0 pb-4 text-[12px] text-mute leading-[1.45]">{v.det?.rule}</div></section></div></> : null}
</>
    );
  }
}
