// @ts-nocheck – Prototyp-Logik aus den Entwürfen, bewusst ohne strenge Typen
"use client";

import { Fragment } from "react";
import { css, liste } from "./Seite";
import { Verweis } from "./Verweis";
import { Gemeinsam } from "./gemeinsam";
import { Auswahl, Pfeil, Schwebe } from "./Felder";

export default class Rundfluege extends Gemeinsam {
  rundfl() {
    // Rund- und Schnupperflüge in Ortszeit, die eine Quelle. Steht wortgleich in Kalender, Buchung und Rundflüge.
    return [
      { id: 'r1', dk: '2026-11-12', s: 12, e: 12.75, kind: 'Schnupperflug', gast: 'K. Sommer', pax: 1, dur: 30, prov: 'mydays', code: 'MD-49011-SO', phone: '0151 0000001', mail: 'k.sommer@example.com', art: 'Schnupperflug 30 Minuten', ac: 'EXMA', pilot: 'JKR', asked: ['JKR'], st: 'kommend' },
      { id: 'r2', dk: '2026-11-13', s: 15, e: 16, kind: 'Rundflug', gast: 'Fam. Petersen', pax: 2, dur: 30, prov: 'mydays', code: 'MD-48990-PE', phone: '0160 0000000', mail: 'petersen@example.com', art: 'Rundflug 30 Minuten', note: 'Überraschung zum 60. Geburtstag, bitte nichts verraten.', ac: 'EXMA', pilot: 'JKR', asked: ['JKR'], st: 'kommend', wx: true },
      { id: 'r3', dk: '2026-11-14', s: 10, e: 11.5, kind: 'Rundflug', gast: 'Fam. Neumann', pax: 3, dur: 60, prov: 'js', code: 'JS-82A1-5521', phone: '0172 0000002', mail: 'neumann@example.com', art: 'Rundflug 60 Minuten', ac: 'EXMC', pilot: null, asked: ['JKR', 'OPE', 'MWI'], st: 'kommend' },
      { id: 'r4', dk: '2026-11-14', s: 13.5, e: 14.5, kind: 'Schnupperflug', gast: 'L. Winter', pax: 1, dur: 30, prov: 'direkt', code: '–', phone: '0176 0000003', mail: 'l.winter@example.com', art: 'Schnupperflug im Ultraleicht', price: 109, ac: 'MXMU', pilot: null, asked: ['ABG', 'OPE'], st: 'kommend' },
      { id: 'r5', dk: '2026-11-15', s: 14.5, e: 15.5, kind: 'Rundflug', gast: 'Fam. Albers', pax: 2, dur: 30, prov: 'mydays', code: 'MD-49120-AL', phone: '0157 0000004', mail: '', art: 'Rundflug 30 Minuten', ac: 'EXMA', pilot: null, asked: [], st: 'kommend' },
      { id: 'd', dk: '2026-11-10', s: 14, e: 15, kind: 'Rundflug', gast: 'Fam. Lorenz', pax: 2, dur: 30, prov: 'js', code: 'JS-80M1-2207', phone: '0171 0000005', mail: 'lorenz@example.com', art: 'Rundflug 30 Minuten', ac: 'EXMC', pilot: 'OPE', asked: ['OPE'], st: 'geflogen',
        fd: { ab: '13:00', start: '13:06', land: '13:38', an: '13:42', block: '0:42', flight: '0:32', ldg: '1', route: 'EDXX–EDXX', ctrFrom: '2.310,1', ctrTo: '2.310,8', brief: '0:30', fuelL: '', fuelWo: '', fuelRest: '' } },
      { id: 'b', dk: '2026-11-06', s: 14, e: 15, kind: 'Rundflug', gast: 'T. Hansen', pax: 1, dur: 30, prov: 'mydays', code: 'MD-48550-HA', phone: '0152 0000006', mail: 't.hansen@example.com', art: 'Rundflug 30 Minuten', ac: 'MXMU', pilot: 'OPE', asked: ['OPE'], st: 'geflogen',
        fd: { ab: '13:00', start: '13:06', land: '13:36', an: '13:40', block: '0:40', flight: '0:30', ldg: '1', route: 'EDXX–EDXX', ctrFrom: '', ctrTo: '', brief: '0:30', fuelL: '', fuelWo: '', fuelRest: '' } },
      { id: 'e1', dk: '2026-10-25', s: 13, e: 14, kind: 'Rundflug', gast: 'H. Brandt', pax: 1, dur: 30, prov: 'mydays', code: 'MD-47702-BR', phone: '0159 0000007', mail: 'h.brandt@example.com', art: 'Rundflug 30 Minuten', ac: 'MXMU', pilot: 'OPE', asked: ['OPE'], st: 'eingeloest', redeemedOn: 'am 27.10. von BLA',
        fd: { ab: '12:00', start: '12:06', land: '12:36', an: '12:40', block: '0:40', flight: '0:30', ldg: '1', route: 'EDXX–EDXX', ctrFrom: '', ctrTo: '', brief: '0:30', fuelL: '', fuelWo: '', fuelRest: '' } }
    ];
  }

  constructor(props) {
    super(props);
    this.state = { role: this.rolleVon('buero', { buero: 'buero', fi: 'pilot' }), filter: 'kommend', kind: 'alle', query: '', row: null, exportOpen: false, fragen: false, q: null, toast: '', redeemed: {}, pz: {}, moved: false, informed: false, newOpen: false, nf: null, added: [] };
    const R = this.rundStand(), w = this.wahlVon('', this.rundAlle().map((f) => 'rf-' + f.id));
    Object.assign(this.state, { added: R.added, pz: R.pz, redeemed: R.redeemed, moved: !!R.moved, informed: !!R.informed, row: w ? w.slice(3) : null });
  }

  blankNew() {
    return { kind: 'Rundflug', art: '', prov: 'mydays', code: '', name: '', phone: '', mail: '', note: '', pax: '2', dur: '', day: '2026-11-14', bisDay: '2026-11-14', ac: 'EXMA', von: '', bis: '', sel: [], err: '', dpOpen: false, dpView: '2026-11', bisOpen: false, bisView: '2026-11', cb: null, cbQ: '', cbI: -1 };
  }

  renderVals() {
    const S = this.state;
    const set = (o) => () => this.setState(Object.assign({ toast: '' }, o));
    const ME = { buero: ['BLA', 'Birte Lange', 'Flugschulleitung'], pilot: ['JKR', 'Jonas Kröger', 'Fluglehrer und Rundflugpilot'] };
    const me = { code: ME[S.role][0], name: ME[S.role][1], role: ME[S.role][2] };
    const buero = S.role === 'buero';
    const C = { ok: 'var(--color-ok)', caution: 'var(--color-warn)', warning: 'var(--color-bad)', info: 'var(--color-mute)' };
    const dotS = (c) => 'flex:0 0 7px;height:7px;border-radius:50%;background:' + c + ';';
    const fmt = (h) => { const m = Math.round(h * 60); const d = Math.floor(m / 1440); const r = m - d * 1440; return String(Math.floor(r / 60)).padStart(2, '0') + ':' + String(r % 60).padStart(2, '0') + (d > 0 ? ' (+' + d + (d === 1 ? ' Tag)' : ' Tage)') : ''); };
    const hm = (h) => { const m = Math.round(h * 60); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') + ' h'; };
    const parse = (s) => { const m = /^([01]?\d|2[0-3])[:.]([0-5]\d)$/.exec(String(s || '').trim()); return m ? parseInt(m[1], 10) + parseInt(m[2], 10) / 60 : null; };
    const DAYS = { '2026-10-25': 'So 25.10.', '2026-11-06': 'Fr 06.11.', '2026-11-10': 'Di 10.11.', '2026-11-12': 'Heute', '2026-11-13': 'Morgen, Fr 13.11.', '2026-11-14': 'Sa 14.11.', '2026-11-15': 'So 15.11.', '2026-11-21': 'Sa 21.11.', '2026-11-22': 'So 22.11.' };
    const WDS = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
    const dl = (dk) => { if (DAYS[dk]) return DAYS[dk]; const p = dk.split('-').map((x) => parseInt(x, 10)); return WDS[new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay()] + ' ' + String(p[2]).padStart(2, '0') + '.' + String(p[1]).padStart(2, '0') + '.'; };
    const AC = { EXMA: ['D-EXMA', 'C172', 'Tacho'], EXMB: ['D-EXMB', 'C172', 'Tacho'], EXMC: ['D-EXMC', 'PA-28', 'Hobbs'], MXMU: ['D-MXMU', 'Ultraleicht', null] };
    const PN = { JKR: ['Jonas Kröger', ['CPL', 'FI', 'UL']], ABG: ['Anna Berg', ['FI', 'UL']], MWI: ['Malte Wiese', ['CPL']], OPE: ['Ole Peters', ['CPL', 'FI', 'UL']] };
    const PR = { mydays: 'mydays', js: 'Jochen Schweizer', direkt: 'Direkt bei uns', cleardeck: 'ClearDeck-Marktplatz' };
    const DAY0 = 8, DAY1 = 17;

    // Änderungen für Kalender und Buchung merken
    const RS = JSON.stringify({ added: S.added, pz: S.pz, redeemed: S.redeemed, moved: S.moved, informed: S.informed });
    if (this.rsAlt !== undefined && RS !== this.rsAlt) { try { sessionStorage.setItem('fo-rundfluege', RS); } catch (e) {} }
    this.rsAlt = RS;
    // Rund- und Schnupperflüge (Termine in Ortszeit)
    const BASE = this.rundfl();
    const flights = BASE.concat(S.added, this.marktplatz()).map((f0) => {
      const f = Object.assign({}, f0);
      if (f.id === 'r2' && S.moved) { f.dk = '2026-11-15'; f.s = 11; f.e = 12; }
      const z = S.pz[f.id]; if (z) { f.pilot = z.pilot; f.asked = z.asked; }
      if (f.st === 'geflogen' && S.redeemed[f.id]) { f.st = 'eingeloest'; f.redeemedOn = 'heute von BLA'; }
      return f;
    });

    // Belegung: alle anderen Buchungen aus dem Kalender plus Rundflüge; kein Puffer (E31)
    const KL = { schulung: 'Schulung', allein: 'Alleinflug', charter: 'Charter', simulator: 'Simulator', theorie: 'Theorie', uebung: 'Übungsflug', sperre: 'Sperre' };
    const MK = this.merk();
    const other = (dk) => this.kalBase(dk).filter((b) => b[6] !== 'rundflug' && MK.weg.indexOf(b[0]) < 0).concat(this.eigene(dk, MK.list).filter((b) => b[9] !== 'storniert').map((b) => b.slice(0, 4).concat([Math.max(0, b[4]), Math.min(24, b[5])], b.slice(6))));
    const AWAY = { '2026-11-15': { OPE: [[8, 17, 'abwesend']] } };
    const kommend = flights.filter((f) => f.st === 'kommend');
    const acBusy = (dk, ac, except) => other(dk).filter((b) => b[1] === ac).map((b) => [b[4], b[5], KL[b[6]]]).concat(kommend.filter((f) => f.dk === dk && f.ac === ac && f.id !== except).map((f) => [f.s, f.e, f.kind + ' ' + f.gast]));
    const pBusy = (dk, p, except) => ((AWAY[dk] || {})[p] || []).concat(other(dk).filter((b) => b[2].indexOf(p) >= 0).map((b) => [b[4], b[5], KL[b[6]]])).concat(kommend.filter((f) => f.dk === dk && f.pilot === p && f.id !== except).map((f) => [f.s, f.e, f.kind]));
    const hit = (L, s, e) => L.filter((b) => b[0] < e && b[1] > s).sort((x, y) => x[0] - y[0])[0] || null;
    const needOf = (kind, ac) => (kind === 'Schnupperflug' ? 'FI' : (ac === 'MXMU' ? 'UL' : 'CPL'));
    const elig = (p, kind, ac) => {
      const L = PN[p][1];
      if (ac === 'MXMU' && L.indexOf('UL') < 0) return 'keine UL-Lizenz';
      if (kind === 'Schnupperflug' && L.indexOf('FI') < 0) return 'Schnupperflug nur mit Fluglehrer';
      if (kind === 'Rundflug' && ac !== 'MXMU' && L.indexOf('CPL') < 0) return 'Rundflug nur mit CPL';
      return '';
    };
    const pStat = (p, kind, ac, dk, s, e, except) => {
      const why = elig(p, kind, ac);
      if (why) return ['none', why];
      const b = hit(pBusy(dk, p, except), s, e);
      if (b) return ['block', b[2] === 'abwesend' ? 'abwesend' : 'nicht frei ' + fmt(b[0]) + '–' + fmt(b[1])];
      return ['ok', 'frei'];
    };
    const freeWins = (dk, ac, need) => {
      const L = acBusy(dk, ac).slice().sort((x, y) => x[0] - y[0]);
      const out = []; let t = DAY0;
      L.forEach((b) => { if (b[0] - t >= need - 1e-6) out.push([t, b[0]]); t = Math.max(t, b[1]); });
      if (DAY1 - t >= need - 1e-6) out.push([t, DAY1]);
      return out;
    };

    // Stand je Flug
    const STS = { ok: 'background:var(--color-sky-soft);color:var(--color-sky-ink);', caution: 'background:var(--color-warn-soft);color:var(--color-warn-ink);', warning: 'background:var(--color-bad-soft);color:var(--color-bad-ink);', done: 'background:var(--color-paper);color:var(--color-mute);' };
    const gesp = (f) => f.st === 'kommend' && this.eigene(f.dk, MK.list).some((b) => b[6] === 'sperre' && b[1] === f.ac && b[4] < f.e && b[5] > f.s);
    const standOf = (f) => {
      if (f.st === 'eingeloest') return ['eingelöst', 'done'];
      if (gesp(f)) return ['Flugzeug gesperrt', 'warning'];
      if (f.st === 'geflogen') return ['geflogen · einlösen', 'caution'];
      if (f.wx && !S.moved) return ['Wetter prüfen', 'caution'];
      if (!f.pilot) return f.asked.length ? ['Pilot offen', 'caution'] : ['kein Pilot frei', 'warning'];
      return ['geplant', 'ok'];
    };
    const pill = (lvl) => 'font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;white-space:nowrap;' + STS[lvl];
    const KS = { Rundflug: 'background:#FDF1E7;color:#7A3E0E;', Schnupperflug: 'background:#EEF5EC;color:#2E5A27;' };
    const pilotTxt = (f) => (f.pilot ? f.pilot + (f.st === 'kommend' ? ' zugesagt' : '') : (f.asked.length ? 'offen · angefragt ' + f.asked.join(', ') : 'offen · niemand frei'));
    const guests = (n) => n + (n === 1 ? ' Gast' : ' Gäste');

    // Angebot mit Dauer, wenn die Dauer nicht schon im Namen steht
    const artTxt = (f) => (f.art || f.kind) + (String(f.art || '').indexOf(String(f.dur)) >= 0 ? '' : ' · ' + f.dur + ' Min.');
    const euro = (x) => String(x).replace('.', ',').replace(/,(\d)$/, ',$10') + ' €';
    const FA = this.flugArten();
    // Gezählte Minuten: nach Flugzeit sind es Flugminuten, sonst Blockzeit (Einstellungen, Abrechnung)
    const nachFlug = (kind) => this.abrRegeln().kunde[kind === 'Schnupperflug' ? 'schnupper' : 'rundflug'] === 'Flugzeit';
    const minT = (m, kind) => m + (nachFlug(kind) ? ' Flugminuten' : ' Min. Blockzeit');
    const flown = (f) => { const x = String(f.fd[nachFlug(f.kind) ? 'flight' : 'block']).split(':'), m = parseInt(x[0], 10) * 60 + parseInt(x[1], 10); return minT(m, f.kind) + (m < f.dur ? ', ' + (f.dur - m) + ' weniger als gebucht' : ''); };
    const mine = (f) => f.pilot === me.code || (!f.pilot && f.asked.indexOf(me.code) >= 0);
    const scope = buero ? flights : flights.filter(mine);
    const inFilter = (f, k) => (k === 'kommend' ? f.st === 'kommend' : (k === 'offen' ? f.st === 'geflogen' : f.st === 'eingeloest'));
    const q = (S.query || '').trim().toLowerCase();
    const vis = scope.filter((f) => inFilter(f, S.filter) && (S.kind === 'alle' || f.kind === S.kind) && (!q || (f.gast + ' ' + f.code).toLowerCase().indexOf(q) >= 0))
      .sort((a, b) => (S.filter === 'kommend' ? 1 : -1) * ((a.dk + fmt(a.s)) < (b.dk + fmt(b.s)) ? -1 : 1));
    const redeemFn = (f) => (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); const r = Object.assign({}, S.redeemed); r[f.id] = true; this.setState({ redeemed: r, toast: 'Eingelöst: ' + f.code + ' bei ' + PR[f.prov] + '. Das Geld kommt vom Anbieter; der Flug steht jetzt unter „Erledigt“.' }); };
    const rows = vis.map((f) => {
      const sd = standOf(f);
      return {
        date: dl(f.dk), time: fmt(f.s) + '–' + fmt(f.e), kind: f.kind, kindStyle: 'font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;white-space:nowrap;' + KS[f.kind],
        gast: f.gast, sub: guests(f.pax) + ' · ' + artTxt(f), prov: PR[f.prov], code: f.code, ac: AC[f.ac][0],
        pilot: pilotTxt(f), pilotStyle: 'font-size:12px;font-weight:600;color:' + (f.pilot ? 'var(--color-sky-ink)' : (f.asked.length ? 'var(--color-warn-ink)' : 'var(--color-bad-ink)')) + ';',
        st: sd[0], stStyle: pill(sd[1]),
        canRedeem: buero && f.st === 'geflogen', redeem: redeemFn(f),
        pick: set({ row: f.id, exportOpen: false }),
        rowStyle: 'cursor:pointer;' + (S.row === f.id ? 'background:var(--color-sky-faint);' : (buero && f.st === 'geflogen' ? 'background:var(--color-warn-faint);' : ''))
      };
    });
    const cnt = (k) => scope.filter((f) => inFilter(f, k)).length;
    const seg = (on) => 'height:32px;padding:0 12px;border-radius:12px;font-size:13px;cursor:pointer;' + (on ? 'background:var(--color-night);color:var(--color-white);border:1px solid var(--color-night);' : 'background:var(--color-white);color:var(--color-ink);border:1px solid var(--color-line-2);');
    const filters = [['kommend', 'Kommend'], ['offen', 'Geflogen, nicht eingelöst'], ['erledigt', 'Erledigt']].map((m) => ({ label: m[1] + ' · ' + cnt(m[0]), on: S.filter === m[0] ? 'true' : 'false', style: seg(S.filter === m[0]), pick: set({ filter: m[0], row: null }) }));
    const kinds = [['alle', 'Alle'], ['Rundflug', 'Rundflug'], ['Schnupperflug', 'Schnupperflug']].map((m) => ({ label: m[1], on: S.kind === m[0] ? 'true' : 'false', style: seg(S.kind === m[0]), pick: set({ kind: m[0] }) }));

    // Zu erledigen
    const todos = [];
    const open = (f, flt) => set({ row: f.id, filter: flt, kind: 'alle', query: '' });
    if (buero) {
      kommend.filter(gesp).forEach((f) => todos.push({ lvl: 'warning', text: dl(f.dk) + ' ' + fmt(f.s) + ', ' + f.kind + ' ' + f.gast + ': ' + AC[f.ac][0] + ' ist dann gesperrt. Anderes Flugzeug oder neuen Termin finden.', pick: open(f, 'kommend') }));
      flights.filter((f) => f.wx && !S.moved && f.st === 'kommend').forEach((f) => todos.push({ lvl: 'caution', text: dl(f.dk) + ' ' + fmt(f.s) + ', ' + f.gast + ': Wetter fraglich (Böen bis 28 kt). Anrufen und einen neuen Termin anbieten.', pick: open(f, 'kommend') }));
      kommend.filter((f) => !f.pilot).forEach((f) => todos.push({ lvl: f.asked.length ? 'caution' : 'warning', text: dl(f.dk) + ' ' + fmt(f.s) + ', ' + f.kind + ' ' + f.gast + ': ' + (f.asked.length ? 'noch keine Zusage (angefragt ' + f.asked.join(', ') + ').' : 'kein Pilot frei. Mit dem Kunden einen neuen Termin finden.'), pick: open(f, 'kommend') }));
      flights.filter((f) => f.st === 'geflogen').forEach((f) => todos.push({ lvl: 'caution', text: 'Gutschein ' + f.code + ' (' + f.gast + ', geflogen ' + dl(f.dk) + ') im Portal von ' + PR[f.prov] + ' einlösen. Erst dann kommt das Geld.', pick: open(f, 'offen') }));
    } else {
      kommend.filter((f) => !f.pilot && f.asked.indexOf(me.code) >= 0).forEach((f) => todos.push({ lvl: 'caution', text: 'Anfrage an dich: ' + f.kind + ' ' + dl(f.dk) + ' ' + fmt(f.s) + '–' + fmt(f.e) + ' auf ' + AC[f.ac][0] + ', ' + guests(f.pax) + '. Wer zuerst zusagt, fliegt.', pick: open(f, 'kommend') }));
    }
    const todoList = todos.map((t) => ({ text: t.text, pick: t.pick, dot: dotS(C[t.lvl]) }));

    // Antwort oben
    const nRedeem = flights.filter((f) => f.st === 'geflogen').length;
    const nNoPilot = kommend.filter((f) => !f.pilot).length;
    const nWx = flights.filter((f) => f.wx && !S.moved && f.st === 'kommend').length;
    const week = kommend.filter((f) => f.dk <= '2026-11-15').length;
    let answer, lvl, tag, tiles;
    if (buero) {
      const parts = [], nGe = kommend.filter(gesp).length;
      if (nGe) parts.push(nGe + (nGe === 1 ? ' Flug ist' : ' Flüge sind') + ' von einer Sperre betroffen');
      if (nRedeem) parts.push(nRedeem + (nRedeem === 1 ? ' Gutschein ist' : ' Gutscheine sind') + ' geflogen, aber nicht eingelöst');
      if (nNoPilot) parts.push(nNoPilot + (nNoPilot === 1 ? ' Flug hat' : ' Flüge haben') + ' noch keinen Piloten');
      if (nWx) parts.push(nWx === 1 ? '1 Anruf wegen Wetter' : nWx + ' Anrufe wegen Wetter');
      answer = parts.length ? parts.join(', ') + '.' : 'Alles im Plan: Jeder Flug hat einen Piloten, alle Gutscheine sind eingelöst.';
      lvl = nGe || kommend.some((f) => !f.pilot && !f.asked.length) ? 'warning' : (parts.length ? 'caution' : 'ok');
      tag = lvl === 'ok' ? 'IM PLAN' : 'ZU ERLEDIGEN';
      tiles = [['Bis Sonntag', week + ' Flüge'], ['Ohne Pilot', String(nNoPilot)], ['Nicht eingelöst', String(nRedeem)]];
    } else {
      const req = todos.length;
      const next = kommend.filter((f) => f.pilot === me.code).sort((a, b) => (a.dk + fmt(a.s) < b.dk + fmt(b.s) ? -1 : 1))[0];
      answer = req ? (req === 1 ? 'Eine Anfrage wartet auf deine Zusage.' : req + ' Anfragen warten auf deine Zusage.') : 'Keine offenen Anfragen.';
      lvl = req ? 'caution' : 'ok'; tag = req ? 'ANFRAGE' : 'IM PLAN';
      tiles = [['Deine Rundflüge', String(kommend.filter((f) => f.pilot === me.code).length)], ['Nächster', next ? dl(next.dk) + ' ' + fmt(next.s) + ' · ' + AC[next.ac][0] : '–']];
    }
    const answerBox = 'border-radius:16px;padding:14px 16px;' + ({ ok: 'background:var(--color-white);border:1px solid var(--color-line);', caution: 'background:var(--color-white);border:1px solid var(--color-line);', warning: 'background:var(--color-bad-soft);border:1px solid var(--color-bad-line);' }[lvl]);
    const answerTagStyle = 'flex:0 0 auto;font-size:10px;font-weight:700;letter-spacing:0.04em;padding:3px 7px;border-radius:4px;color:var(--color-white);margin-top:2px;background:' + C[lvl] + ';';

    // Fenster „Rundflug“
    const sf = flights.filter((f) => f.id === S.row)[0];
    let det = null, fdObj = null;
    if (sf) {
      const sd = standOf(sf);
      const kom = sf.st === 'kommend';
      const showPhone = buero || sf.pilot === me.code;
      const boxOf = (l) => 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:12px;border-radius:12px;' + ({ ok: 'background:var(--color-sky-faint);border:1px solid var(--color-sky-line);', caution: 'background:var(--color-warn-faint);border:1px solid var(--color-warn-line);', warning: 'background:var(--color-bad-soft);border:1px solid var(--color-bad-line);', done: 'background:var(--color-paper);border:1px solid var(--color-line);' }[l]);
      let pilotText, pLvl;
      if (sf.pilot) { pilotText = sf.pilot + ' · ' + PN[sf.pilot][0] + (kom ? ' hat zugesagt. Das Büro kann den Piloten wechseln, bis der Flug eingetragen ist; der neue Pilot muss zusagen, bis dahin bleibt der bisherige eingetragen.' : ' ist geflogen.'); pLvl = kom ? 'ok' : 'done'; }
      else if (sf.asked.length) { pilotText = 'Pilot offen. Angefragt bei ' + sf.asked.join(', ') + ' per App und E-Mail. Wer zuerst zusagt, ist eingetragen; für die anderen ist der Flug dann weg.'; pLvl = 'caution'; }
      else { pilotText = 'Kein Pilot mit ' + needOf(sf.kind, sf.ac) + ' ist zu dieser Zeit frei. Vorschlag: mit dem Kunden einen neuen Termin finden.'; pLvl = 'warning'; }
      const canAccept = !buero && kom && !sf.pilot && sf.asked.indexOf(me.code) >= 0;
      const cands = kom && !sf.pilot && buero ? Object.keys(PN).map((p) => {
        const st = pStat(p, sf.kind, sf.ac, sf.dk, sf.s, sf.e, sf.id);
        const asked = sf.asked.indexOf(p) >= 0;
        return { label: p + ' · ' + (asked && st[0] === 'ok' ? 'angefragt' : st[1]), dot: 'width:7px;height:7px;border-radius:50%;background:' + ({ ok: 'var(--color-ok)', block: 'var(--color-bad)', none: 'var(--color-grey-2)' }[st[0]]) + ';',
          style: 'display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border-radius:999px;font-size:12px;border:1px solid var(--color-line);background:' + (st[0] === 'ok' ? 'var(--color-white)' : 'var(--color-paper)') + ';color:' + (st[0] === 'ok' ? 'var(--color-ink)' : 'var(--color-mute)') + ';' };
      }) : [];
      if (sf.fd) {
        const unit = AC[sf.ac][2];
        fdObj = this.fdBuild({
          title: 'Flugdaten', editing: false, val: (k) => sf.fd[k], set: () => () => {}, changed: () => false,
          unit: unit, basis: unit === 'Hobbs' ? 'block' : 'flight', perFlight: unit === 'Tacho' ? 0.15 : 0, canEditPrev: false, hasBrief: true, gap: 0,
          hint: 'Eingetragen von ' + sf.pilot + ' nach dem Flug. Ändern kann nur das Büro, im Bordbuch.',
          briefNote: 'Reine Arbeitszeit des Piloten, keine Unterschrift des Gasts. Bezahlt wird ' + (this.pilotMin(sf.kind, 1, 0) ? 'Flugzeit' : 'Blockzeit') + ' plus Briefingzeit.',
          defects: [], newDefect: null, canAddDefect: false, noDefectText: 'Keine Mängel aus diesem Flug.'
        });
      }
      const extras = sf.extras || ((FA.list.filter((a) => a.name === sf.art)[0] || {}).note || '');
      // Automatische E-Mails an den Kunden: was schon raus ist und was noch kommt
      const before = this.kalKey(this.kalNum(sf.dk) - 1), after = this.kalKey(this.kalNum(sf.dk) + 1), NOWD = '2026-11-12';
      const tag = (dk) => { if (dk === NOWD) return 'heute'; const p = dk.split('-').map((x) => parseInt(x, 10)); return 'am ' + WDS[new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay()] + ' ' + String(p[2]).padStart(2, '0') + '.' + String(p[1]).padStart(2, '0') + '.'; };
      const mailsAbs = !!sf.mail && FA.mails.absage;
      const mails = [
        ['termin', 'Terminbestätigung', sf.pilot ? 'gesendet' : 'geht raus, sobald ein Pilot zugesagt hat', !!sf.pilot],
        ['erinnerung', 'Erinnerung', before < NOWD ? 'gesendet ' + tag(before) : (sf.pilot ? 'geht ' + tag(before) + ' raus' : 'einen Tag vorher, sobald ein Pilot feststeht'), before < NOWD && !!sf.pilot],
        ['absage', 'Absage oder neuer Termin', sf.id === 'r2' && S.moved ? 'gesendet: So 15.11. 11:00' : 'nur bei Bedarf, z. B. schlechtes Wetter', sf.id === 'r2' && S.moved],
        ['danke', 'Danke nach dem Flug', kom ? 'geht ' + tag(after) + ' raus' : 'gesendet ' + tag(after), !kom]
      ].map((m) => { const on = FA.mails[m[0]], sent = on && m[3]; return { name: m[1], when: on ? m[2] : 'ausgeschaltet in den Einstellungen', dot: 'flex:0 0 8px;height:8px;margin-top:6px;border-radius:50%;box-sizing:border-box;' + (sent ? 'background:var(--color-ok);' : (on ? 'background:var(--color-white);border:2px solid var(--color-sky-600);' : 'background:var(--color-well);')), whenStyle: 'font-size:13px;color:' + (sent ? 'var(--color-ok-ink)' : 'var(--color-mute)') + ';' }; });
      det = {
        kind: sf.kind + ' · ' + dl(sf.dk) + ' · ' + fmt(sf.s) + '–' + fmt(sf.e) + ' Ortszeit · ' + AC[sf.ac][0], title: sf.gast, st: sd[0], stStyle: pill(sd[1]), acLabel: AC[sf.ac][0],
        facts: [['Art', sf.kind], ['Angebot', sf.art || '–'], ['Termin', dl(sf.dk) + ' · ' + fmt(sf.s) + '–' + fmt(sf.e)], ['Flugzeug', AC[sf.ac][0] + ' · ' + (gesp(sf) ? 'gesperrt' : AC[sf.ac][1])], ['Gäste', String(sf.pax)], ['Gebucht', minT(sf.dur, sf.kind)]].concat(sf.fd ? [['Geflogen', flown(sf)]] : []).concat([['Anbieter', PR[sf.prov]]]).concat(sf.prov === 'direkt' ? [['Festpreis', sf.price ? euro(sf.price) : 'noch offen']] : (sf.prov === 'cleardeck' ? [['Buchung', sf.code], ['Bezahlt', sf.price ? euro(sf.price) + ' über ClearDeck' : 'mit Gutschein']] : [['Gutschein', sf.code]])).concat([['Telefon', showPhone ? sf.phone : 'nur Büro und Pilot'], ['E-Mail', showPhone ? sf.mail || 'nicht angegeben' : 'nur Büro und Pilot']]).map((x) => ({ k: x[0], v: x[1] })),
        calWahl: 'rf-' + sf.id,
        hasNotes: !!(sf.note || extras), notes: [['Extras dieser Art', extras], ['Bemerkung zu diesem Flug', sf.note]].filter((x) => x[1]).map((x) => ({ k: x[0], v: x[1] })),
        showMails: buero, hasMail: !!sf.mail, noMail: !sf.mail, noMailText: 'Für ' + sf.gast + ' ist keine E-Mail hinterlegt. Termin, Erinnerung und Absage klärt das Büro am Telefon: ' + sf.phone + '.', mailTo: sf.mail || '', mails: mails,
        isWx: !!sf.wx && kom,
        wxText: S.moved ? 'Umgebucht auf So 15.11. 11:00, gleicher Pilot und gleiches Flugzeug. ' + (mailsAbs ? sf.gast + ' hat den neuen Termin per E-Mail bekommen' : 'Den neuen Termin bekommt der Kunde von uns am Telefon') + ', das Portal erfährt davon nichts.' : 'Wetter fraglich: Böen bis 28 kt vorhergesagt. Ruf die Gäste an und biete einen neuen Termin an.' + (mailsAbs ? ' Beim Umbuchen geht der neue Termin zusätzlich per E-Mail raus.' : ''),
        moveLabel: S.moved ? 'Zurück auf Fr 15:00' : 'Umbuchen auf So 15.11. 11:00',
        moveStyle: 'min-height:40px;padding:0 14px;border-radius:12px;font-size:13px;cursor:pointer;' + (S.moved ? 'background:var(--color-white);border:1px solid var(--color-line-2);color:var(--color-ink-2);' : 'background:var(--color-warn);border:0;color:var(--color-white);font-weight:500;'),
        move: () => this.setState({ moved: !S.moved, informed: !S.moved && mailsAbs, toast: S.moved ? '' : 'Umgebucht auf So 15.11. 11:00. JKR und D-EXMA sind dort frei; JKR bekommt eine Nachricht' + (mailsAbs ? ', der Kunde eine E-Mail.' : '.') }),
        informed: S.informed, inform: () => this.setState({ informed: !S.informed }),
        pilotText: pilotText, pilotBox: boxOf(pLvl),
        canAccept: canAccept,
        accept: () => { const pz = Object.assign({}, S.pz); pz[sf.id] = { pilot: me.code, asked: sf.asked }; const others = sf.asked.filter((p) => p !== me.code); this.setState({ pz: pz, toast: 'Zugesagt. Du bist eingetragen' + (others.length ? '; ' + others.join(', ') + ' sehen die Anfrage nicht mehr' : '') + '. Das Büro bekommt eine Nachricht' + (sf.mail && FA.mails.termin ? ', der Kunde die Terminbestätigung per E-Mail.' : '.') }); },
        decline: () => { const pz = Object.assign({}, S.pz); pz[sf.id] = { pilot: null, asked: sf.asked.filter((p) => p !== me.code) }; this.setState({ pz: pz, row: null, toast: 'Abgelehnt. Das Büro sieht das an der Anfrage.' }); },
        canSim: buero && kom && !sf.pilot && sf.asked.length > 0, simLabel: 'Im Dummy: ' + (sf.asked[0] || '') + ' sagt zu',
        sim: () => { const pz = Object.assign({}, S.pz); pz[sf.id] = { pilot: sf.asked[0], asked: sf.asked }; this.setState({ pz: pz, toast: sf.asked[0] + ' hat zugesagt und ist eingetragen.' + (sf.mail && FA.mails.termin ? ' Die Terminbestätigung geht an ' + sf.mail + '.' : '') + ' Für ' + (sf.asked.slice(1).join(', ') || 'niemanden sonst') + ' ist der Flug nicht mehr zu haben.' }); },
        canSwap: buero && kom && !!sf.pilot,
        swap: set({ toast: 'Im Dummy ohne Wirkung: Das Büro wählt einen anderen Piloten; ' + (sf.pilot || '') + ' bleibt eingetragen, bis der neue zusagt.' }),
        hasCands: cands.length > 0, cands: cands,
        isFlown: !!sf.fd,
        canRedeem: buero && (sf.st === 'geflogen' || !!S.redeemed[sf.id]), redeemLabel: sf.st === 'eingeloest' ? 'Einlösen rückgängig' : 'Im Portal eingelöst',
        redeemStyle: 'height:38px;padding:0 14px;border-radius:12px;font-size:13px;font-weight:500;cursor:pointer;' + (sf.st === 'eingeloest' ? 'background:var(--color-white);border:1px solid var(--color-line-2);color:var(--color-ink-2);' : 'background:var(--color-night);border:0;color:var(--color-white);'),
        redeem: sf.st === 'eingeloest' ? () => { const r = Object.assign({}, S.redeemed); delete r[sf.id]; this.setState({ redeemed: r, toast: 'Zurückgesetzt: wieder „geflogen, nicht eingelöst“.' }); } : redeemFn(sf),
        redeemNote: sf.st === 'eingeloest' ? 'Eingelöst ' + (sf.redeemedOn || '') : (sf.st === 'geflogen' ? 'Erst nach dem Einlösen im Portal zahlt der Anbieter.' : ''),
        rule: 'Termine in Ortszeit, Flugdaten in UTC. Telefon und E-Mail sehen nur Büro und der Pilot des Flugs. Rundflug: Piloten mit CPL, im UL mit UL-Lizenz; Schnupperflug: nur Fluglehrer. Ein Schnupperflug kann später einem Schüler angerechnet werden.'
      };
    }

    // Fenster „Neuer Rundflug“
    let nw = null;
    if (S.newOpen && S.nf) {
      const n = S.nf;
      const setNf = (patch) => this.setState({ nf: Object.assign({}, this.state.nf, patch, { err: '' }) });
      const inp = (k) => (ev) => setNf({ [k]: ev && ev.target ? ev.target.value : '' });
      const chipS = (on) => 'min-height:36px;padding:0 12px;border-radius:999px;font-size:13px;cursor:pointer;' + (on ? 'background:var(--color-sky-soft);border:1.5px solid var(--color-sky-600);color:var(--color-sky-ink);font-weight:600;' : 'background:var(--color-white);border:1px solid var(--color-line-2);color:var(--color-ink-2);');
      const isSch = n.kind === 'Schnupperflug';
      const artL = FA.list.filter((a) => a.kind === n.kind), art = artL.filter((a) => a.id === n.art)[0] || null;
      const durM = art ? art.dur : null;
      const fits = (k) => !art || art.ac.indexOf(k) >= 0;
      // Art gewählt: Dauer, Gäste und Flugzeug ziehen mit
      const pickArt = (a) => () => { const nd = Math.ceil((a.dur + 30) / 15) * 0.25, ac = a.ac.indexOf(n.ac) >= 0 ? n.ac : a.ac[0], v = parse(n.von); setNf({ art: a.id, ac: ac, sel: [], cb: null, pax: String(Math.min(a.pax, ac === 'MXMU' ? 1 : a.pax, parseInt(n.pax, 10) || 1)), bis: v === null ? n.bis : fmt((v + nd) % 24), bisDay: v === null ? n.bisDay : n.day }); };
      const paxN = /^\d+$/.test(String(n.pax).trim()) ? parseInt(n.pax, 10) : null;
      const need = durM ? Math.ceil((durM + 30) / 15) * 0.25 : 1;
      const dayN = (dk) => { const p = dk.split('-').map((x) => parseInt(x, 10)); return Math.round(Date.UTC(p[0], p[1] - 1, p[2]) / 86400000); };
      const addD = (dk, k) => { const d = new Date((dayN(dk) + k) * 86400000); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0'); };
      const bisDay = !n.bisDay || n.bisDay < n.day ? n.day : n.bisDay;
      const dOff = dayN(bisDay) - dayN(n.day);
      const s = parse(n.von), eTod = parse(n.bis);
      const e = eTod === null ? null : dOff * 24 + eTod;
      const timeOk = s !== null && e !== null && e > s;
      const clash = timeOk ? (hit(acBusy(n.day, n.ac), s, e) || (dOff > 0 ? hit(acBusy(bisDay, n.ac), 0, eTod) : null)) : null;
      const tOpts = (cur) => { const out = []; if (!cur) out.push({ v: '', label: '– wählen –' }); for (let q = 24; q <= 88; q++) { const v = fmt(q / 4); out.push({ v: v, label: v }); } if (cur && !out.some((o) => o.v === cur)) out.push({ v: cur, label: cur }); return out; };
      const wins = freeWins(n.day, n.ac, need);
      const nextFree = timeOk && clash ? (wins.filter((w) => w[0] >= s - 1e-6)[0] || wins[wins.length - 1]) : null;
      let tl, tt, msg;
      if (!n.von && !n.bis) { tl = 'info'; tt = 'TIPP'; msg = 'Freie Zeit antippen oder Von und Bis selbst wählen. Vorschlag für die Dauer: ' + hm(need) + ' (' + (nachFlug(n.kind) ? 'Flugminuten' : 'Blockzeit') + ' plus 30 Min. für Briefing' + (nachFlug(n.kind) ? ', Einsteigen und Rollen' : ' und Einsteigen') + ').'; }
      else if (!timeOk) { tl = 'caution'; tt = 'PRÜFEN'; msg = s === null || e === null ? 'Bitte Von und Bis wählen.' : 'Bis muss nach Von liegen.'; }
      else if (clash) { tl = 'warning'; tt = 'BELEGT'; msg = AC[n.ac][0] + ' ist ' + fmt(clash[0]) + '–' + fmt(clash[1]) + ' belegt (' + clash[2] + ').' + (nextFree ? ' Frei ist zum Beispiel ' + fmt(nextFree[0]) + '–' + fmt(nextFree[1]) + '.' : ' An diesem Tag ist nichts mehr frei.'); }
      else {
        const warn = [];
        if (s < DAY0 || e > DAY1) warn.push('außerhalb 08:00–17:00, auf Tageslicht achten');
        if (durM && (e - s) * 60 < durM) warn.push('kürzer als die Flugdauer');
        if (dOff > 0) warn.push('endet erst am ' + dl(bisDay));
        tl = warn.length ? 'caution' : 'ok'; tt = warn.length ? 'PRÜFEN' : 'FREI';
        msg = AC[n.ac][0] + ' ist ' + fmt(s) + '–' + fmt(e) + ' frei.' + (warn.length ? ' Achtung: ' + warn.join(', ') + '.' : '');
      }
      const TB = { info: ['var(--color-mute)', 'var(--color-paper)', 'var(--color-ink-2)'], ok: ['var(--color-ok)', 'var(--color-ok-soft)', 'var(--color-ok-ink)'], caution: ['var(--color-warn)', 'var(--color-warn-faint)', 'var(--color-warn-ink)'], warning: ['var(--color-bad)', 'var(--color-bad-soft)', 'var(--color-bad-ink)'] }[tl];
      const waits = !timeOk || !!clash;
      const pilots = Object.keys(PN).map((p) => {
        const why = elig(p, n.kind, n.ac), st = why ? ['none', why] : (waits ? ['wait', ''] : pStat(p, n.kind, n.ac, n.day, s, e, null));
        return { code: p, ok: st[0] === 'ok', item: { id: p, code: p, name: PN[p][0], sub: PN[p][1].join(' · '), state: st[0] === 'ok' ? 'ok' : (st[0] === 'wait' ? '' : 'block'), stateText: st[1], dis: st[0] !== 'ok' } };
      });
      const avail = pilots.filter((p) => p.ok).map((p) => p.code);
      const sel = n.sel.filter((p) => avail.indexOf(p) >= 0);
      const cbOpen = (key) => (on) => setNf({ cb: on ? key : null, cbQ: '', cbI: -1, dpOpen: false, bisOpen: false });
      const errs = [], tel = String(n.phone).trim(), mail = String(n.mail).trim(), mailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail);
      if (!art) errs.push('Art des ' + n.kind + 's wählen');
      if (!String(n.name).trim()) errs.push('Name fehlt');
      if (!tel && !mail) errs.push('Telefon oder E-Mail fehlt');
      if (mail && !mailOk) errs.push('E-Mail bitte prüfen');
      if (n.prov !== 'direkt' && !String(n.code).trim()) errs.push('Gutscheincode fehlt');
      if (!paxN) errs.push('Gäste bitte als Zahl');
      if (paxN && n.ac === 'MXMU' && paxN > 1) errs.push('im UL ist nur 1 Gast möglich');
      if (paxN && art && paxN > art.pax) errs.push('bei dieser Art höchstens ' + guests(art.pax));
      if (!timeOk) errs.push('Termin fehlt');
      else if (clash) errs.push(AC[n.ac][0] + ' ist zu dieser Zeit belegt');
      if (!sel.length) errs.push('mindestens einen Piloten anfragen');
      nw = {
        kinds: ['Rundflug', 'Schnupperflug'].map((k) => ({ label: k, on: n.kind === k ? 'true' : 'false', style: chipS(n.kind === k), pick: () => (n.kind === k ? null : setNf({ kind: k, art: '', sel: [], pax: k === 'Schnupperflug' ? '1' : '2' })) })),
        artTitle: 'Welcher ' + n.kind + '?', arts: artL.map((a) => { const on = n.art === a.id; return { name: a.name, info: [minT(a.dur, a.kind), (a.pax > 1 ? 'bis ' : '') + guests(a.pax)].concat(n.prov === 'direkt' ? [a.price ? euro(a.price) : 'Preis offen'] : []).join(' · '), note: a.note, hasNote: !!a.note, on: on ? 'true' : 'false', pick: pickArt(a), style: 'min-height:58px;padding:10px 12px;border-radius:12px;cursor:pointer;text-align:left;font-family:inherit;display:flex;flex-direction:column;gap:3px;justify-content:flex-start;color:var(--color-ink);' + (on ? 'background:var(--color-sky-faint);border:1.5px solid var(--color-sky-600);' : 'background:var(--color-white);border:1px solid var(--color-line-2);') }; }), noArts: !artL.length, isBuero: buero,
        provs: Object.keys(PR).filter((k) => k !== 'cleardeck').map((k) => ({ label: PR[k], on: n.prov === k ? 'true' : 'false', style: chipS(n.prov === k), pick: () => setNf({ prov: k }) })),
        kindNote: isSch ? 'Schnupperflug: nur Fluglehrer, der Gast sitzt vorn. Kann später einem Schüler angerechnet werden.' : 'Rundflug: Piloten mit CPL, im UL Piloten mit UL-Lizenz.',
        fields: [['code', n.prov === 'direkt' ? 'Gutscheincode (entfällt)' : 'Gutscheincode', n.prov === 'js' ? 'z. B. JS-81K2-3304' : 'z. B. MD-49102-RT'], ['name', 'Name', 'z. B. Familie Krause'], ['pax', 'Gäste' + (art ? ' (höchstens ' + (n.ac === 'MXMU' ? 1 : art.pax) + ')' : ''), '2'], ['phone', 'Telefon', 'z. B. 0170 0000000'], ['mail', 'E-Mail', 'z. B. krause@example.com']].map((x) => ({ k: x[1], v: String(n[x[0]] || ''), ph: x[2], onChange: inp(x[0]) })),
        note: String(n.note || ''), onNote: inp('note'),
        contact: mail && !mailOk ? 'Die E-Mail-Adresse sieht noch nicht vollständig aus.' : (mail ? 'Automatisch per E-Mail: ' + ([['termin', 'Terminbestätigung nach der Zusage'], ['erinnerung', 'Erinnerung am Tag vorher'], ['absage', 'Absage oder neuer Termin'], ['danke', 'Danke nach dem Flug']].filter((m) => FA.mails[m[0]]).map((m) => m[1]).join(', ') || 'nichts, alles ist ausgeschaltet') + '.' : (tel ? 'Ohne E-Mail bekommt der Kunde nichts automatisch, das Büro ruft an.' : 'Telefon oder E-Mail genügt. Mit E-Mail schickt ClearDeck Terminbestätigung, Erinnerung und Absagen automatisch.')),
        dp: this.dpBuild({
          value: n.day, today: '2026-11-12', view: n.dpView || n.day.slice(0, 7), open: n.dpOpen, fieldLabel: 'Von',
          onToggle: () => setNf({ dpOpen: !n.dpOpen, bisOpen: false, dpView: n.day.slice(0, 7) }), onPick: (dk) => setNf({ day: dk, bisDay: addD(dk, dOff), dpOpen: false, sel: [] }), onView: (ym) => setNf({ dpView: ym }),
          dayFree: (dk) => freeWins(dk, n.ac, need).length > 0,
          legend: 'Grüner Punkt: ' + AC[n.ac][0] + ' hat an dem Tag noch ' + hm(need) + ' am Stück frei · grauer Punkt: voll'
        }),
        bp: this.dpBuild({
          value: bisDay, today: '2026-11-12', min: n.day, view: n.bisView || bisDay.slice(0, 7), open: n.bisOpen, fieldLabel: 'Bis', noDots: true,
          onToggle: () => setNf({ bisOpen: !n.bisOpen, dpOpen: false, bisView: bisDay.slice(0, 7) }), onPick: (dk) => setNf({ bisDay: dk, bisOpen: false, sel: [] }), onView: (ym) => setNf({ bisView: ym }),
          dayFree: () => true, legend: 'Tage vor dem Beginn sind nicht wählbar.'
        }),
        vonOpts: tOpts(n.von), vonVal: String(n.von || ''), onVon: (ev) => setNf({ von: ev && ev.target ? ev.target.value : '', sel: [] }),
        bisOpts: tOpts(n.bis), bisVal: String(n.bis || ''), onBis: (ev) => setNf({ bis: ev && ev.target ? ev.target.value : '', sel: [] }),
        acList: [this.cbBuild({
          label: 'Flugzeug', choose: 'Flugzeug wählen', placeholder: 'Kennzeichen oder Muster', codeW: 62, value: n.ac, open: n.cb === 'ac', query: n.cbQ, index: n.cbI,
          freeLabel: timeOk ? 'Frei zu dieser Zeit' : 'An diesem Tag frei', blockLabel: timeOk ? 'Nicht frei' : 'An diesem Tag voll',
          items: Object.keys(AC).map((k) => {
            const c = timeOk ? hit(acBusy(n.day, k), s, e) : null, fw = freeWins(n.day, k, need).length;
            const st = timeOk ? (c ? ['block', c[2] === 'Sperre' ? 'gesperrt' : 'belegt ' + fmt(c[0]) + '–' + fmt(c[1])] : ['ok', 'frei']) : (fw ? ['ok', fw + (fw === 1 ? ' freie Zeit' : ' freie Zeiten')] : ['block', 'voll']);
            if (!fits(k)) return { id: k, code: AC[k][0], name: AC[k][1], title: AC[k][0], fieldSub: AC[k][1], state: 'block', stateText: 'nicht für diese Art', dis: true };
            return { id: k, code: AC[k][0], name: AC[k][1], title: AC[k][0], fieldSub: AC[k][1], state: st[0], stateText: st[1] };
          }),
          onOpen: cbOpen('ac'), onQuery: (x) => setNf({ cbQ: x, cbI: 0 }), onIndex: (i) => setNf({ cbI: i }),
          onPick: (k) => fits(k) && setNf({ ac: k, sel: [], pax: k === 'MXMU' ? '1' : n.pax, cb: null, cbQ: '', cbI: -1 })
        })],
        winLabel: wins.length ? 'Frei für ' + hm(need) + ':' : 'An diesem Tag ist ' + AC[n.ac][0] + ' für ' + hm(need) + ' nicht mehr frei.',
        wins: wins.map((w) => { const on = timeOk && !clash && s >= w[0] - 1e-6 && e <= w[1] + 1e-6; return { label: fmt(w[0]) + '–' + fmt(w[1]), style: 'height:32px;padding:0 12px;border-radius:999px;font-size:13px;cursor:pointer;font-family:inherit;' + (on ? 'background:var(--color-sky-soft);border:1.5px solid var(--color-sky-600);color:var(--color-sky-ink);font-weight:500;' : 'background:var(--color-white);border:1px solid var(--color-line-2);color:var(--color-ink);'), pick: () => setNf({ von: fmt(w[0]), bis: fmt(w[0] + need), bisDay: n.day, sel: [] }) }; }),
        durText: timeOk ? 'Dauer ' + (e - s >= 24 ? Math.floor((e - s) / 24) + (Math.floor((e - s) / 24) === 1 ? ' Tag ' : ' Tage ') + hm((e - s) % 24) : hm(e - s)) : '',
        timeBox: 'display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border-radius:12px;font-size:13px;background:' + TB[1] + ';color:' + TB[2] + ';',
        timeTag: 'flex:0 0 auto;font-size:10px;font-weight:700;letter-spacing:0.04em;padding:2px 6px;border-radius:4px;background:' + TB[0] + ';color:var(--color-white);margin-top:1px;', timeTagText: tt, timeMsg: msg,
        pList: [this.cbBuild({
          label: 'Piloten', choose: 'Piloten auswählen', multi: true, value: sel, open: n.cb === 'pilot', query: n.cbQ, index: n.cbI,
          hint: waits ? 'Erst eine freie Zeit wählen' : (avail.length ? avail.length + ' verfügbar, mehrere möglich' : 'Zu dieser Zeit ist niemand verfügbar'),
          freeLabel: waits ? 'Erst eine freie Zeit wählen' : 'Verfügbar', blockLabel: 'Nicht möglich', items: pilots.map((p) => p.item),
          onOpen: cbOpen('pilot'), onQuery: (x) => setNf({ cbQ: x, cbI: 0 }), onIndex: (i) => setNf({ cbI: i }),
          onPick: (p) => setNf({ sel: sel.indexOf(p) >= 0 ? sel.filter((x) => x !== p) : sel.concat([p]) })
        })],
        hasPicked: sel.length > 0, picked: sel.map((p) => ({ label: p + ' · ' + PN[p][0], aria: PN[p][0] + ' entfernen', pick: () => setNf({ sel: sel.filter((x) => x !== p) }) })),
        pickAllLabel: avail.length ? 'Alle verfügbaren auswählen (' + avail.length + ')' : '',
        pickAll: () => setNf({ sel: avail.slice() }),
        pilotNote: 'Zur Auswahl steht nur, wer die nötige Berechtigung hat und zur gewählten Zeit frei ist. Die Anfrage geht per App und E-Mail raus. Bis jemand zusagt, steht beim Piloten „offen“; wer zuerst zusagt, ist eingetragen.',
        summary: (art ? art.name : n.kind + ' (Art offen)') + ' · ' + (String(n.name).trim() || 'Name offen') + ' · ' + (paxN ? guests(paxN) : 'Gäste offen') + ' · ' + (durM ? minT(durM, n.kind) : 'Dauer offen') + ' · ' + PR[n.prov] + (n.prov !== 'direkt' ? (String(n.code).trim() ? ' ' + String(n.code).trim() : '') : (art && art.price ? ' ' + euro(art.price) : '')) + ' · ' + dl(n.day) + ' ' + (timeOk ? fmt(s) + '–' + fmt(e) : 'Zeit offen') + ' · ' + AC[n.ac][0] + ' · Pilot: ' + (sel.length ? 'Anfrage an ' + sel.join(', ') : 'noch niemand ausgewählt'),
        hasErr: !!n.err, err: n.err || '',
        saveLabel: sel.length ? 'Anlegen und ' + (sel.length === 1 ? sel[0] : sel.length + ' Piloten') + ' anfragen' : 'Anlegen und anfragen',
        save: () => {
          if (errs.length) { this.setState({ nf: Object.assign({}, n, { err: 'Noch nicht angelegt: ' + errs.join(' · ') + '.' }) }); return; }
          const nf = { id: 'n' + (S.added.length + 1), dk: n.day, s: s, e: e, kind: n.kind, gast: String(n.name).trim(), pax: paxN, dur: durM, prov: n.prov, code: n.prov === 'direkt' ? '–' : String(n.code).trim(), phone: tel || '–', mail: mail, note: String(n.note || '').trim(), art: art.name, extras: art.note, price: n.prov === 'direkt' ? art.price : null, ac: n.ac, pilot: null, asked: sel.slice(), st: 'kommend' };
          this.setState({ added: S.added.concat([nf]), newOpen: false, nf: null, filter: 'kommend', kind: 'alle', query: '', toast: 'Angelegt: ' + nf.art + ' ' + dl(nf.dk) + ' ' + fmt(s) + '–' + fmt(e) + ' auf ' + AC[nf.ac][0] + '. Anfrage an ' + sel.join(', ') + ' ist raus; wer zuerst zusagt, ist eingetragen.' + (mail && FA.mails.termin ? ' Danach bekommt der Kunde die Terminbestätigung per E-Mail.' : '') });
        }
      };
    }

    // Freie Zeiten fürs Portal (nächste zwei Wochenenden, 60 Min. je Rundflug)
    const slotText = ['2026-11-21', '2026-11-22'].map((d) => dl(d) + ': ' + ['EXMC', 'MXMU'].map((k) => AC[k][0] + ' ' + (freeWins(d, k, 1).map((w) => fmt(w[0]) + '–' + fmt(w[1])).join(', ') || 'voll')).join(' · ')).join(' | ');

    const Q = [
      ['E51', 'Wer darf fliegen?', 'Entschieden: Rundflug alle Piloten mit CPL, im UL alle mit UL-Lizenz, Schnupperflug nur Fluglehrer; jeweils mit Einweisung auf dem Muster.'],
      ['E52', 'Wer zuerst zusagt', 'Entschieden: Das Büro fragt einen oder mehrere Piloten an, wer zuerst zusagt, ist eingetragen. Wechseln kann nur das Büro; der neue Pilot muss zusagen.'],
      ['E53', 'Bezahlung der Piloten', 'Entschieden: ' + this.pilotSatz() + ' (vor und nach dem Flug zusammen), vom Piloten selbst eingetragen; keine Unterschrift des Gasts. Je Flugart änderbar in den Einstellungen.'],
      ['E55', 'Schnupperflug anrechnen', 'Entschieden: Ein Schnupperflug kann später einem Schüler zugeordnet und angerechnet werden.'],
      ['Frage', 'Anbindung an mydays und Jochen Schweizer', 'Reicht als erster Schritt eine E-Mail-Weiterleitung der Buchungsbestätigungen an ClearDeck („Schnittstelle ohne Schnittstelle“)? Gibt es einen Partnerzugang mit Schnittstelle?'],
      ['R05', 'Gewicht der Gäste', 'Frage an den Anwalt: Dürfen Gäste ihr Gewicht freiwillig über einen Link zur Buchung angeben?']
    ];
    const questions = Q.map((x) => ({ num: x[0], title: x[1], text: x[2], pick: set({ q: x[0] }), boxStyle: 'display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:12px;border:1px solid ' + (S.q === x[0] ? 'var(--color-sky-600)' : 'var(--color-line)') + ';background:' + (S.q === x[0] ? 'var(--color-sky-faint)' : 'var(--color-white)') + ';' }));
    const dark = (on) => 'height:28px;padding:0 12px;border-radius:6px;font-size:12px;cursor:pointer;border:0;' + (on ? 'background:var(--color-white);color:var(--color-ink);font-weight:600;' : 'background:var(--color-night);color:var(--color-paper);');
    const roles = [['buero', 'Büro'], ['pilot', 'Pilot (JKR)']].map((r) => ({ label: r[1], style: dark(S.role === r[0]), pick: set({ role: r[0], row: null, newOpen: false, nf: null, exportOpen: false, filter: 'kommend' }) }));
    return {
      navStd: this.navStd('Rundflüge', me.role), roles: roles, me: me, isBuero: buero,
      answer: answer, answerTag: tag, answerBox: answerBox, answerTagStyle: answerTagStyle, tiles: tiles.map((t) => ({ k: t[0], v: t[1] })),
      hasTodo: todoList.length > 0, todos: todoList, todoTitle: buero ? 'Zu erledigen · ' + todoList.length : (todoList.length === 1 ? 'Eine Anfrage an dich' : todoList.length + ' Anfragen an dich'),
      filters: filters, kinds: kinds, query: S.query, onQuery: (ev) => this.setState({ query: ev && ev.target ? ev.target.value : '' }),
      listHint: buero ? 'Jede Zeile ist ein Rund- oder Schnupperflug; ein Klick öffnet ihn. Gutscheine löst das Büro einzeln ein, sobald sie im Portal eingelöst sind.' : 'Du siehst deine Rundflüge und die Anfragen an dich. Ein Klick öffnet den Flug.',
      rows: rows, empty: rows.length === 0,
      hasDet: !!det, det: det || { kind: '', title: '', st: '', stStyle: '', acLabel: '', facts: [], isWx: false, pilotText: '', pilotBox: '', canAccept: false, canSim: false, canSwap: false, hasCands: false, cands: [], isFlown: false, canRedeem: false, redeemNote: '', rule: '' },
      fd: fdObj || {},
      closeDet: set({ row: null }),
      hasNew: !!nw, nw: nw || {}, closeNew: set({ newOpen: false, nf: null }),
      openNew: () => this.setState({ newOpen: true, nf: this.blankNew(), row: null, exportOpen: false, toast: '' }),
      exportOpen: S.exportOpen, toggleExport: () => this.setState({ exportOpen: !S.exportOpen }),
      expSlots: set({ exportOpen: false, toast: 'Kopiert, jetzt bei mydays und Jochen Schweizer eintragen. ' + slotText + '. Eine direkte Anbindung gibt es noch nicht.' }),
      expList: set({ exportOpen: false, toast: 'Gutscheine als Excel-Liste mit Code, Anbieter, Flugdatum und Stand; im Dummy ohne Wirkung.' }),
      hasToast: !!S.toast, toast: S.toast, hasNeu: S.toast.indexOf('Angelegt: ') === 0 && S.added.length > 0, neuWahl: 'rf-' + (S.added.length ? S.added[S.added.length - 1].id : ''),
      hasOwn: this.hatEigenes(), resetOwn: () => { this.leeren(); this.setState({ added: [], pz: {}, redeemed: {}, moved: false, informed: false, row: null, newOpen: false, nf: null, toast: 'Zurückgesetzt: Kalender und Rundflüge zeigen wieder nur die Beispieldaten.' }); },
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
<div className="min-w-0 flex flex-col gap-3.5 seite-voll"><div className="flex flex-wrap items-end gap-y-2.5 gap-x-4"><div><div className="text-[13px] text-mute">Rund- und Schnupperflüge · Do, 12.11.2026</div>
<h1 className="mx-0 mt-0.5 mb-0 text-[26px] sm:text-[30px] font-medium leading-tight tracking-tight">Rundflüge</h1>
<div className="text-[13px] text-ink-2 mt-0.5">Gutscheine von mydays und Jochen Schweizer, direkt bei uns und über den ClearDeck-Marktplatz</div></div>
{v.isBuero ? <><div className="ml-auto flex gap-2 items-center relative"><button className="h-9 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-[13px] cursor-pointer" onClick={v.toggleExport}>Export <Pfeil className="ml-1 inline" /></button>
<button className="h-9 py-0 px-3.5 border-0 rounded-xl bg-night text-white text-[13px] font-medium cursor-pointer" onClick={v.openNew}>+ Neuer Rundflug</button>
{v.exportOpen ? <><div className="absolute right-0 top-10.5 z-[5] w-75 bg-white border border-line rounded-xl [box-shadow:0_8px_24px_rgba(22,25,29,0.12)] p-1.5 flex flex-col"><button className="flex flex-col items-start gap-0.5 py-2 px-2.5 border-0 rounded-xl bg-transparent cursor-pointer text-left" onClick={v.expSlots}><span className="text-[13px] font-medium">Freie Zeiten fürs Portal kopieren</span>
<span className="text-[12px] text-mute">Für mydays und Jochen Schweizer, die nächsten zwei Wochenenden</span></button>
<button className="flex flex-col items-start gap-0.5 py-2 px-2.5 border-0 rounded-xl bg-transparent cursor-pointer text-left" onClick={v.expList}><span className="text-[13px] font-medium">Gutscheine als Liste</span>
<span className="text-[12px] text-mute">Excel mit Code, Anbieter, Flugdatum und Stand</span></button></div></> : null}</div></> : null}</div>
<section style={css(v.answerBox)}><div className="flex items-start gap-2.5 flex-wrap"><span style={css(v.answerTagStyle)}>{v.answerTag}</span>
<div className="flex-[1_1_320px] min-w-0"><div className="text-[16px] font-semibold leading-[1.35]">{v.answer}</div>
<div className="flex flex-wrap gap-y-1 gap-x-4.5 mt-1.5 text-[13px] text-ink-2">{liste(v.tiles).map((t: any, i0: number) => (<span key={i0}><span className="text-mute">{t?.k}</span>
{" "}
<span className="font-semibold">{t?.v}</span></span>))}</div></div></div></section>
{v.hasTodo ? <><section className="bg-warn-faint border border-warn-line rounded-2xl py-3 px-4 flex flex-col gap-2"><div className="text-[15px] font-semibold text-warn-ink">{v.todoTitle}</div>
{liste(v.todos).map((t: any, i0: number) => (<div key={i0} className="flex items-center gap-2.5 flex-wrap text-[13px] text-ink-2"><span style={css(t?.dot)} />
<span className="flex-[1_1_300px] min-w-0">{t?.text}</span>
<button className="h-7.5 py-0 px-3 border border-warn rounded-xl bg-white text-warn-ink text-[12px] font-medium cursor-pointer" onClick={t?.pick}>Ansehen</button></div>))}</section></> : null}
<section className="bg-white border border-line rounded-2xl py-3.5 px-4 flex flex-col gap-2.5 karte"><div className="flex flex-wrap items-center gap-2">{liste(v.filters).map((m: any, i0: number) => (<button key={i0} style={css(m?.style)} onClick={m?.pick} aria-pressed={m?.on}>{m?.label}</button>))}
<span className="w-0.25 h-5 bg-well my-0 mx-0.5" />
{liste(v.kinds).map((m: any, i0: number) => (<button key={i0} style={css(m?.style)} onClick={m?.pick} aria-pressed={m?.on}>{m?.label}</button>))}
<label className="ml-auto flex items-center gap-2 h-8 py-0 px-2.5 border border-line-2 rounded-xl bg-white text-[13px] text-mute min-w-50"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" />
<path d="M20 20l-4-4" /></svg>
<input className="border-0 [outline:none] text-[13px] text-ink flex-1 min-w-0 bg-transparent" type="text" aria-label="Gast oder Gutschein suchen" placeholder="Gast oder Gutschein" value={v.query ?? ""} onChange={v.onQuery} /></label></div>
<div className="text-[12px] text-mute">{v.listHint}</div>
<div className="overflow-x-auto"><table className="w-full min-w-205 border-collapse text-[13px]"><thead><tr className="text-left text-mute text-[12px]"><th className="font-medium pr-2 pl-0 pt-2 pb-2 border-b border-b-line">Termin</th>
<th className="font-medium p-2 border-b border-b-line">Art</th>
<th className="font-medium p-2 border-b border-b-line">Gast</th>
<th className="font-medium p-2 border-b border-b-line">Gutschein</th>
<th className="font-medium p-2 border-b border-b-line">Flugzeug</th>
<th className="font-medium p-2 border-b border-b-line">Pilot</th>
<th className="font-medium p-2 border-b border-b-line">Stand</th>
<th className="font-medium pr-0 pl-2 pt-2 pb-2 border-b border-b-line" /></tr></thead>
<tbody>{liste(v.rows).map((r: any, i0: number) => (<tr key={i0} style={css(r?.rowStyle)} onClick={r?.pick}><td className="pr-2 pl-0 pt-2.25 pb-2.25 border-b border-b-line whitespace-nowrap"><span className="font-medium">{r?.date}</span>
{" "}
<span className="text-mute">{r?.time}</span></td>
<td className="py-2.25 px-2 border-b border-b-line"><span style={css(r?.kindStyle)}>{r?.kind}</span></td>
<td className="py-2.25 px-2 border-b border-b-line"><span className="flex flex-col gap-0.25"><span className="font-medium">{r?.gast}</span>
<span className="text-[12px] text-mute">{r?.sub}</span></span></td>
<td className="py-2.25 px-2 border-b border-b-line whitespace-nowrap"><span className="flex flex-col gap-0.25"><span>{r?.prov}</span>
<span className="text-[12px] text-mute [font-family:ui-monospace,_Menlo,_monospace]">{r?.code}</span></span></td>
<td className="py-2.25 px-2 border-b border-b-line whitespace-nowrap">{r?.ac}</td>
<td className="py-2.25 px-2 border-b border-b-line"><span style={css(r?.pilotStyle)}>{r?.pilot}</span></td>
<td className="py-2.25 px-2 border-b border-b-line"><span style={css(r?.stStyle)}>{r?.st}</span></td>
<td className="pr-0 pl-2 pt-2.25 pb-2.25 border-b border-b-line text-right whitespace-nowrap">{r?.canRedeem ? <>{" "}
<button className="h-7.5 py-0 px-3 border-0 rounded-xl bg-night text-white text-[12px] font-medium cursor-pointer" onClick={r?.redeem}>Eingelöst</button>
{" "}</> : null}</td></tr>))}</tbody></table></div>
{v.empty ? <><div className="text-[13px] text-mute py-2 px-0">Keine Einträge für diesen Filter.</div></> : null}</section>
{v.hasToast ? <><div className="text-[12px] text-ink-2 bg-well rounded-xl py-2 px-2.5 leading-[1.45] flex flex-wrap items-center gap-y-1.5 gap-x-3.5"><span className="flex-[1_1_260px] min-w-0">{v.toast}</span>
{v.hasNeu ? <><Verweis className="h-8.5 py-0 px-3 rounded-xl bg-night text-white text-[13px] font-medium inline-flex items-center no-underline" data-wahl={v.neuWahl} href="/app/kalender">Im Kalender ansehen</Verweis></> : null}</div></> : null}</div>
{v.hasDet ? <><div className="fixed inset-0 [background:rgba(22,25,29,0.35)] flex items-start justify-center pt-12 z-50 overflow-y-auto"><section className="w-190 max-w-[calc(100%_-_32px)] bg-white rounded-3xl [box-shadow:0_20px_60px_rgba(22,25,29,0.25)] flex flex-col mb-10" role="dialog" aria-label="Rundflug"><div className="py-4.5 px-5.5 border-b border-b-line flex items-start gap-2.5"><div className="flex-1 min-w-0"><div className="text-[12px] text-mute">{v.det?.kind}</div>
<div className="text-[18px] font-semibold mt-0.5">{v.det?.title}</div>
<div className="mt-1.5"><span style={css(v.det?.stStyle)}>{v.det?.st}</span></div></div>
<button className="w-8 h-8 border-0 rounded-xl bg-well cursor-pointer" onClick={v.closeDet} aria-label="Schließen">×</button></div>
<div className="py-4 px-5.5 flex flex-col gap-2.5 border-b border-b-line"><span className="text-[15px] font-semibold">Buchung</span>
<div className="grid [grid-template-columns:repeat(auto-fit,_minmax(160px,_1fr))] gap-y-2.5 gap-x-4">{liste(v.det?.facts).map((x: any, i0: number) => (<div key={i0} className="flex flex-col gap-0.5 min-w-0"><span className="text-[12px] text-mute">{x?.k}</span>
<span className="text-[14px]">{x?.v}</span></div>))}</div></div>
{v.det?.hasNotes ? <><div className="py-4 px-5.5 flex flex-col gap-2 border-b border-b-line"><span className="text-[15px] font-semibold">Bemerkungen</span>
{liste(v.det?.notes).map((x: any, i0: number) => (<div key={i0} className="flex flex-col gap-0.5"><span className="text-[12px] text-mute">{x?.k}</span>
<span className="text-[14px] leading-[1.5]">{x?.v}</span></div>))}</div></> : null}
{v.det?.isWx ? <><div className="py-3.5 px-5.5 border-b border-b-line"><div className="flex flex-wrap gap-2.5 items-center bg-warn-soft rounded-xl py-2.5 px-3 text-[13px] text-warn-ink"><span className="flex-[1_1_280px] min-w-0 leading-[1.45]">{v.det?.wxText}</span>
<button style={css(v.det?.moveStyle)} onClick={v.det?.move}>{v.det?.moveLabel}</button>
<label className="flex items-center gap-1.5 cursor-pointer min-h-11"><input className="w-4.5 h-4.5" type="checkbox" checked={v.det?.informed} onChange={v.det?.inform} />
<span>Kunde informiert</span></label></div></div></> : null}
<div className="py-4 px-5.5 flex flex-col gap-2.5 border-b border-b-line"><span className="text-[15px] font-semibold">Pilot</span>
<div style={css(v.det?.pilotBox)}><span className="flex-[1_1_280px] min-w-0 text-[13px] leading-[1.5]">{v.det?.pilotText}</span>
{" "}
{v.det?.canAccept ? <>{" "}
<button className="h-9.5 py-0 px-3.5 border-0 rounded-xl bg-night text-white text-[13px] font-medium cursor-pointer" onClick={v.det?.accept}>Zusagen</button>
{" "}
<button className="h-9.5 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-[13px] cursor-pointer" onClick={v.det?.decline}>Ablehnen</button>
{" "}</> : null}
{" "}
{v.det?.canSim ? <>{" "}
<button className="h-9.5 py-0 px-3.5 rounded-xl border border-dashed border-info bg-info-soft text-info-ink text-[13px] font-medium cursor-pointer" onClick={v.det?.sim}>{v.det?.simLabel}</button>
{" "}</> : null}
{" "}
{v.det?.canSwap ? <>{" "}
<button className="h-9.5 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-[13px] cursor-pointer" onClick={v.det?.swap}>Pilot wechseln</button>
{" "}</> : null}</div>
{v.det?.hasCands ? <><div className="flex flex-wrap gap-1.5">{liste(v.det?.cands).map((c: any, i0: number) => (<span key={i0} style={css(c?.style)}><span style={css(c?.dot)} />
<span>{c?.label}</span></span>))}</div></> : null}</div>
{v.det?.showMails ? <><div className="py-4 px-5.5 flex flex-col gap-2.5 border-b border-b-line"><div className="flex justify-between items-baseline gap-2 flex-wrap"><span className="text-[15px] font-semibold">E-Mails an den Kunden</span>
<span className="text-[12px] text-mute">{v.det?.mailTo}</span></div>
{v.det?.hasMail ? <><div className="flex flex-col gap-2">{liste(v.det?.mails).map((m: any, i0: number) => (<div key={i0} className="flex items-start gap-2.5"><span style={css(m?.dot)} />
<span className="flex-1 min-w-0 flex flex-wrap justify-between gap-y-0 gap-x-3.5"><span className="text-[14px]">{m?.name}</span>
<span style={css(m?.whenStyle)}>{m?.when}</span></span></div>))}</div></> : null}
{v.det?.noMail ? <><div className="text-[13px] leading-[1.5] text-warn-ink bg-warn-faint border border-warn-line rounded-xl py-2.5 px-3">{v.det?.noMailText}</div></> : null}</div></> : null}
{v.det?.isFlown ? <><div className="py-4.5 px-5.5 flex flex-col gap-3 border-b border-b-line"><div className="flex flex-col gap-3.5"><div className="flex justify-between items-baseline gap-2 flex-wrap"><span className="text-[15px] font-semibold">{v.fd?.title}</span>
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
<Verweis className="text-link hover:text-sky-ink text-[13px] font-medium" href="/app/bordbuch">{"Flug im Bordbuch "}{v.det?.acLabel}{" öffnen ›"}</Verweis></div></> : null}
<div className="py-3.5 px-5.5 flex gap-2 flex-wrap items-center">{v.det?.canRedeem ? <><button style={css(v.det?.redeemStyle)} onClick={v.det?.redeem}>{v.det?.redeemLabel}</button></> : null}
<span className="text-[12px] text-mute">{v.det?.redeemNote}</span>
<Verweis className="text-link hover:text-sky-ink ml-auto text-[13px]" data-wahl={v.det?.calWahl} href="/app/kalender">Im Kalender ›</Verweis></div>
<div className="px-5.5 pt-0 pb-4 text-[12px] text-mute leading-[1.45]">{v.det?.rule}</div></section></div></> : null}
{v.hasNew ? <><div className="fixed inset-0 [background:rgba(22,25,29,0.35)] flex items-start justify-center pt-10 z-50 overflow-y-auto"><section className="w-195 max-w-[calc(100%_-_32px)] bg-white rounded-3xl [box-shadow:0_20px_60px_rgba(22,25,29,0.25)] flex flex-col mb-10" role="dialog" aria-label="Neuer Rundflug"><div className="py-4.5 px-5.5 border-b border-b-line flex items-start gap-2.5"><div className="flex-1 min-w-0"><div className="text-[12px] text-mute">Rund- oder Schnupperflug anlegen</div>
<div className="text-[18px] font-semibold mt-0.5">Neuer Rundflug</div></div>
<button className="w-8 h-8 border-0 rounded-xl bg-well cursor-pointer" onClick={v.closeNew} aria-label="Schließen">×</button></div>
<div className="py-4 px-5.5 flex flex-col gap-2.5 border-b border-b-line"><span className="text-[14px] font-semibold">1 · Art und Gutschein</span>
<div className="flex flex-wrap gap-1.5">{liste(v.nw?.kinds).map((c: any, i0: number) => (<button key={i0} style={css(c?.style)} onClick={c?.pick} aria-pressed={c?.on}>{c?.label}</button>))}
<span className="w-0.25 h-6 bg-well mx-1 mt-1.5 mb-0" />
{liste(v.nw?.provs).map((c: any, i0: number) => (<button key={i0} style={css(c?.style)} onClick={c?.pick} aria-pressed={c?.on}>{c?.label}</button>))}</div>
<div className="text-[12px] text-mute">{v.nw?.kindNote}</div>
<div className="flex justify-between items-baseline gap-2 flex-wrap mt-1"><span className="text-[13px] font-semibold">{v.nw?.artTitle}</span>
{v.nw?.isBuero ? <><Verweis className="text-link hover:text-sky-ink text-[12px] font-medium no-underline" data-wahl="flugarten" href="/app/einstellungen">Arten verwalten ›</Verweis></> : null}</div>
<div className="grid [grid-template-columns:repeat(auto-fit,_minmax(210px,_1fr))] gap-2" role="group" aria-label={v.nw?.artTitle}>{liste(v.nw?.arts).map((a: any, i0: number) => (<button key={i0} style={css(a?.style)} onClick={a?.pick} aria-pressed={a?.on}><span className="text-[14px] font-semibold leading-[1.3]">{a?.name}</span>
{" "}
<span className="text-[12px] text-ink-2">{a?.info}</span>
{" "}
{a?.hasNote ? <><span className="text-[12px] leading-[1.4] text-mute">{a?.note}</span></> : null}</button>))}</div>
{v.nw?.noArts ? <><div className="text-[13px] text-warn-ink bg-warn-soft rounded-xl py-2 px-2.5">Noch keine Art angelegt. Das geht in den Einstellungen unter „Rund- und Schnupperflüge“.</div></> : null}
<div className="grid [grid-template-columns:repeat(auto-fit,_minmax(200px,_1fr))] gap-2.5">{liste(v.nw?.fields).map((f: any, i0: number) => (<label key={i0} className="flex flex-col gap-1 text-[12px] text-mute min-w-0"><span>{f?.k}</span>
<input className="h-10 w-full border border-line-2 rounded-xl py-0 px-2.5 text-[15px] text-ink bg-white" type="text" value={f?.v ?? ""} placeholder={f?.ph} onChange={f?.onChange} /></label>))}</div>
<div className="text-[12px] leading-[1.45] text-mute">{v.nw?.contact}</div>
<label className="flex flex-col gap-1 text-[12px] text-mute"><span>Bemerkung zu diesem Flug (freiwillig)</span>
<textarea className="w-full border border-line-2 rounded-xl py-2.25 px-2.5 text-[14px] leading-[1.45] text-ink bg-white resize-y" rows={2} value={v.nw?.note ?? ""} onChange={v.nw?.onNote} placeholder="z. B. Geburtstag, vegetarisches Essen, Gast hat Höhenangst" /></label></div>
<div className="py-4 px-5.5 flex flex-col gap-2.5 border-b border-b-line"><div className="flex justify-between items-baseline gap-2 flex-wrap"><span className="text-[14px] font-semibold">2 · Termin und Flugzeug</span>
<span className="text-[12px] text-mute">Ortszeit · kein Puffer zwischen Buchungen</span></div>
<div className="flex flex-wrap items-start gap-y-2.5 gap-x-3.5"><div className="zeit-paar flex items-start gap-2"><div className="relative flex flex-col gap-1.5"><span className="text-[12px] font-medium text-mute">{v.nw?.dp?.fieldLabel}</span>
<button className="feld" style={css(v.nw?.dp?.fieldStyle)} onClick={v.nw?.dp?.toggle} aria-expanded={v.nw?.dp?.expanded}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-sky-600)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 6h16v14H4zM4 10h16M9 3v4M15 3v4" /></svg>
{" "}
<span>{v.nw?.dp?.label}</span>
{" "}
<Pfeil className="ml-auto" /></button>
{v.nw?.dp?.open ? <><Schwebe zu={v.nw?.dp?.toggle}><div className="flex items-center gap-2"><button style={css(v.nw?.dp?.prevStyle)} onClick={v.nw?.dp?.prev} aria-label="Voriger Monat">‹</button>
<span className="flex-1 text-center text-[14px] font-semibold">{v.nw?.dp?.title}</span>
<button className="w-8 h-8 border border-line-2 rounded-xl bg-white text-[15px] cursor-pointer" onClick={v.nw?.dp?.next} aria-label="Nächster Monat">›</button></div>
<div className="grid [grid-template-columns:repeat(7,_minmax(0,_1fr))] gap-0.5">{liste(v.nw?.dp?.weekdays).map((w: any, i0: number) => (<span key={i0} className="text-center text-[11px] text-mute py-0.5 px-0">{w?.w}</span>))}
{liste(v.nw?.dp?.cells).map((d: any, i0: number) => (<Fragment key={i0}>{d?.isDay ? <><button style={css(d?.style)} onClick={d?.pick} aria-label={d?.aria} aria-disabled={d?.dis}><span>{d?.label}</span>
<span style={css(d?.dot)} /></button></> : null}
{d?.blank ? <><span /></> : null}</Fragment>))}</div>
<span className="text-[11px] text-mute leading-[1.4]">{v.nw?.dp?.legend}</span></Schwebe></> : null}</div>
<label className="flex flex-col gap-1.5 text-[12px] font-medium text-mute">Uhrzeit
<Auswahl value={v.nw?.vonVal ?? ""} onChange={v.nw?.onVon} optionen={v.nw?.vonOpts} /></label></div>
<span className="hidden h-10 mt-5.5 items-center text-mute text-[16px] 2xl:flex" aria-hidden="true">→</span>
<div className="zeit-paar flex items-start gap-2"><div className="relative flex flex-col gap-1.5"><span className="text-[12px] font-medium text-mute">{v.nw?.bp?.fieldLabel}</span>
<button className="feld" style={css(v.nw?.bp?.fieldStyle)} onClick={v.nw?.bp?.toggle} aria-expanded={v.nw?.bp?.expanded}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-sky-600)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 6h16v14H4zM4 10h16M9 3v4M15 3v4" /></svg>
{" "}
<span>{v.nw?.bp?.label}</span>
{" "}
<Pfeil className="ml-auto" /></button>
{v.nw?.bp?.open ? <><Schwebe zu={v.nw?.bp?.toggle}><div className="flex items-center gap-2"><button style={css(v.nw?.bp?.prevStyle)} onClick={v.nw?.bp?.prev} aria-label="Voriger Monat">‹</button>
<span className="flex-1 text-center text-[14px] font-semibold">{v.nw?.bp?.title}</span>
<button className="w-8 h-8 border border-line-2 rounded-xl bg-white text-[15px] cursor-pointer" onClick={v.nw?.bp?.next} aria-label="Nächster Monat">›</button></div>
<div className="grid [grid-template-columns:repeat(7,_minmax(0,_1fr))] gap-0.5">{liste(v.nw?.bp?.weekdays).map((w: any, i0: number) => (<span key={i0} className="text-center text-[11px] text-mute py-0.5 px-0">{w?.w}</span>))}
{liste(v.nw?.bp?.cells).map((d: any, i0: number) => (<Fragment key={i0}>{d?.isDay ? <><button style={css(d?.style)} onClick={d?.pick} aria-label={d?.aria} aria-disabled={d?.dis}><span>{d?.label}</span>
<span style={css(d?.dot)} /></button></> : null}
{d?.blank ? <><span /></> : null}</Fragment>))}</div>
<span className="text-[11px] text-mute leading-[1.4]">{v.nw?.bp?.legend}</span></Schwebe></> : null}</div>
<label className="flex flex-col gap-1.5 text-[12px] font-medium text-mute">Uhrzeit
<Auswahl value={v.nw?.bisVal ?? ""} onChange={v.nw?.onBis} optionen={v.nw?.bisOpts} /></label></div>
<span className="h-10 mt-5.5 flex items-center text-[13px] text-ink-2">{v.nw?.durText}</span></div>
<div className="max-w-100"><div className="flex flex-wrap items-start gap-3">{liste(v.nw?.acList).map((c: any, i0: number) => (<div key={i0} style={css(c?.wrap)}><div className="flex items-center gap-2"><span className="text-[12px] font-medium text-mute">{c?.label}</span></div>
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
<div className="flex flex-wrap items-center gap-1.5"><span className="text-[12px] text-mute mr-0.5">{v.nw?.winLabel}</span>
{liste(v.nw?.wins).map((w: any, i0: number) => (<button key={i0} style={css(w?.style)} onClick={w?.pick}>{w?.label}</button>))}</div>
<div style={css(v.nw?.timeBox)}><span style={css(v.nw?.timeTag)}>{v.nw?.timeTagText}</span>
<span className="leading-[1.45]">{v.nw?.timeMsg}</span></div></div>
<div className="py-4 px-5.5 flex flex-col gap-2.5 border-b border-b-line"><div className="flex justify-between items-baseline gap-2 flex-wrap"><span className="text-[14px] font-semibold">3 · Pilot anfragen</span>
<button style={css("all: unset; cursor: pointer; font-size: 13px; color: var(--color-link); font-weight: 500")} onClick={v.nw?.pickAll}>{v.nw?.pickAllLabel}</button></div>
<div className="max-w-100"><div className="flex flex-wrap items-start gap-3">{liste(v.nw?.pList).map((c: any, i0: number) => (<div key={i0} style={css(c?.wrap)}><div className="flex items-center gap-2"><span className="text-[12px] font-medium text-mute">{c?.label}</span></div>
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
{v.nw?.hasPicked ? <><div className="flex flex-wrap gap-1.5">{liste(v.nw?.picked).map((c: any, i0: number) => (<button key={i0} className="min-h-8.5 py-0 px-3 rounded-full border border-sky-line bg-sky-soft text-sky-ink text-[13px] font-medium cursor-pointer" onClick={c?.pick} aria-label={c?.aria}>{c?.label}{" ×"}</button>))}</div></> : null}
<span className="text-[12px] text-mute leading-[1.45]">{v.nw?.pilotNote}</span></div>
<div className="py-3.5 px-5.5 flex flex-col gap-2.5"><div className="text-[13px] text-ink-2 bg-paper rounded-xl py-2.5 px-3 leading-[1.45]">{v.nw?.summary}</div>
{v.nw?.hasErr ? <><div className="text-[13px] text-bad-ink bg-bad-soft rounded-xl py-2 px-2.5 leading-[1.45]" role="alert">{v.nw?.err}</div></> : null}
<div className="flex gap-2 flex-wrap"><button className="h-10 py-0 px-4 border-0 rounded-xl bg-night text-white text-[14px] font-medium cursor-pointer" onClick={v.nw?.save}>{v.nw?.saveLabel}</button>
<button className="h-10 py-0 px-4 border border-line-2 rounded-xl bg-white text-ink-2 text-[14px] cursor-pointer" onClick={v.closeNew}>Abbrechen</button></div></div></section></div></> : null}
</>
    );
  }
}
