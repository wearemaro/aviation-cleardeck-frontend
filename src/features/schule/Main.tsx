// @ts-nocheck – Prototyp-Logik aus den Entwürfen, bewusst ohne strenge Typen
"use client";

import { Fragment } from "react";
import { css, liste } from "./Seite";
import { Verweis } from "./Verweis";
import { Gemeinsam } from "./gemeinsam";
import { Auswahl, Pfeil, Schwebe } from "./Felder";

export default class Main extends Gemeinsam {
  // Kalendertage: eine Quelle für Tag, Woche und Monat
  kalNum(dk) { const p = dk.split('-').map((x) => parseInt(x, 10)); return Math.round(Date.UTC(p[0], p[1] - 1, p[2]) / 86400000); }

  kalSun(dk) {
    // Dämmerung am Platz (53,6° N, 10° O) in Ortszeit, geeicht auf 07:02 und 17:07 am 12.11.2026
    const calc = (n) => {
      const y = new Date(n * 86400000).getUTCFullYear();
      const g = 2 * Math.PI * (n - Math.round(Date.UTC(y, 0, 1) / 86400000) + 0.5) / 365;
      const eot = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
      const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
      const la = 53.6 * Math.PI / 180;
      const c = (Math.sin(-6 * Math.PI / 180) - Math.sin(la) * Math.sin(dec)) / (Math.cos(la) * Math.cos(dec));
      const h = Math.acos(Math.max(-1, Math.min(1, c))) * 12 / Math.PI;
      const lastSun = (m) => { const e = Math.round(Date.UTC(y, m, 0) / 86400000); return e - new Date(e * 86400000).getUTCDay(); };
      const noon = 12 + 5 / 15 - eot / 60 + (n >= lastSun(3) && n < lastSun(10) ? 1 : 0);
      return [noon - h, noon + h];
    };
    const r = calc(this.kalNum('2026-11-12')), x = calc(this.kalNum(dk));
    const min = (v) => Math.round(v * 60) / 60;
    return [min(x[0] + 7 + 2 / 60 - r[0]), min(x[1] + 17 + 7 / 60 - r[1])];
  }

  constructor(props) {
    super(props);
    this.state = { ich: this.rolleVon('SNO', { SNO: 'SNO', PWE: 'PWE' }), role: this.rolleVon('buero', { buero: 'buero', fi: 'fi', schueler: 'schueler', charter: 'charter' }), view: 'tag', day: '2026-11-12', mode: 'res', query: '', mine: false, sel: null, qb: null, added: [], fragen: false, q: null, toast: '', storno: {}, umb: {}, stF: null, stR: null, stT: '', stErr: false };
    // Eigene Buchungen aus dem Entwurf; nach dem Buchen gleich den passenden Tag und das Buchungsfenster zeigen
    const m = this.merk(), z = this.wahlVon('', ['neu']) ? m.list.filter((a) => a[0] === m.zuletzt)[0] : null;
    this.state.added = m.list; this.state.weg = m.weg;
    if (z) Object.assign(this.state, { day: z[12], sel: z[0], mode: z[1] ? 'res' : 'fi' });
    // Aus „Rundflüge“ gleich den gewählten Flug zeigen
    const rl = this.rundAlle(), rw = this.wahlVon('', rl.map((f) => 'rf-' + f.id)), rf = rl.filter((f) => 'rf-' + f.id === rw)[0];
    if (rf) Object.assign(this.state, { day: rf.dk, sel: rf.dk + '-' + rf.id });
  }

  renderVals() {
    const S = this.state;
    this.ich = S.role === 'schueler' ? S.ich : '';
    const set = (o) => () => this.setState(Object.assign({ toast: '' }, o));
    const TODAY = '2026-11-12', DAY = S.day, isToday = DAY === TODAY, isPast = DAY < TODAY;
    const SUN = this.kalSun(DAY);
    const H0 = 6, H1 = 22, DAWN = SUN[0], DUSK = SUN[1], CLOCK = 11 + 20 / 60, NOW = isToday ? CLOCK : (isPast ? H1 : H0);
    const WDS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'], WDF = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
    const MN = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
    const dayN = (dk) => this.kalNum(dk), addD = (dk, k) => this.kalKey(this.kalNum(dk) + k), wdi = (dk) => (dayN(dk) + 3) % 7;
    const dTx = (dk) => WDS[wdi(dk)] + ', ' + dk.slice(8) + '.' + dk.slice(5, 7) + '.';
    const dNo = (dk) => parseInt(dk.slice(8), 10) + '.', dMo = (dk) => MN[parseInt(dk.slice(5, 7), 10) - 1], dYr = (dk) => dk.slice(0, 4);
    const pct = (t) => ((t - H0) / (H1 - H0)) * 100;
    const fmt = (t) => String(Math.floor(t)).padStart(2, '0') + ':' + String(Math.round((t % 1) * 60)).padStart(2, '0');
    const dur = (m) => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') + ' h';

    const ME = { buero: ['BLA', 'Birte Lange', 'Flugschulleitung'], fi: ['ABG', 'Anna Berg', 'Fluglehrerin'], schueler: S.ich === 'PWE' ? ['PWE', 'Paul Weber', 'Flugschüler'] : ['SNO', 'Sara Nolte', 'Flugschülerin'], charter: ['FOH', 'Frank Ohm', 'Charterpilot'] };
    const me = { code: ME[S.role][0], name: ME[S.role][1], role: ME[S.role][2] };
    const office = S.role === 'buero', staff = office || S.role === 'fi';
    const N = { LHO: 'Lena Hoff', TBR: 'Tim Brandt', SNO: 'Sara Nolte', PWE: 'Paul Weber', MKA: 'Mira Kahl', FOH: 'Frank Ohm', ABG: 'Anna Berg', JKR: 'Jonas Kröger', OPE: 'Ole Peters', MWI: 'Malte Wiese' };
    this.leute().forEach((l) => { N[l.code] = l.name; });

    const RESF = {
      EXMB: DAY >= TODAY && DAY <= '2026-11-14' ? ['C172 · gesperrt bis Sa', 'warning'] : ['C172 · einsatzbereit', 'ok'],
      EXMC: DAY > '2026-11-15' ? ['PA-28 · Kontrolle fällig', 'caution'] : ['PA-28 · Wartung in Toleranz', 'caution'],
      MXMU: DAY > '2026-12-03' ? ['Ultraleicht · Prüfung fällig', 'caution'] : ['Ultraleicht · einsatzbereit', 'ok']
    };
    const RES = [
      ['h', 'FLUGZEUGE'],
      ['EXMA', 'D-EXMA', 'C172 · einsatzbereit', 'ok'], ['EXMB', 'D-EXMB'].concat(RESF.EXMB), ['EXMC', 'D-EXMC'].concat(RESF.EXMC), ['MXMU', 'D-MXMU'].concat(RESF.MXMU), ['EXMD', 'D-EXMD', 'PA-28 · Angaben fehlen', 'warning'],
      ['h', 'SIMULATOR UND RAUM'],
      ['SIM', 'SIM 1', 'Simulator', 'ok'], ['RAUM', 'Schulungsraum', '12 Plätze', 'ok']
    ];
    const FIS = [['h', 'FLUGLEHRER UND PILOTEN'], ['ABG', 'Anna Berg', 'Fluglehrerin · ABG', 'ok'], ['JKR', 'Jonas Kröger', 'Fluglehrer · JKR', 'ok'], ['OPE', 'Ole Peters', 'Fluglehrer · verfügbar 08–11, 17–20', 'ok'], ['MWI', 'Malte Wiese', 'Rundflugpilot · auf Anfrage', 'ok']];
    const OFF = { OPE: [[6, 8], [11, 17], [20, 22]] };

    // Alle Buchungen eines Tages: Beispieldaten plus eigene; mehrtägige eigene laufen am Folgetag weiter
    const dayList = (dk) => {
      const own = this.eigene(dk, S.added), sp = own.filter((b) => b[6] === 'sperre');
      return sp.concat(this.kalTag(dk).filter((b) => S.weg.indexOf(b[0]) < 0), own.filter((b) => sp.indexOf(b) < 0)).map((b) => (S.umb[b[0]] ? [b[0], S.umb[b[0]]].concat(b.slice(2, 9), ['bestätigt', '', 'Umgebucht von D-EXMB auf D-' + S.umb[b[0]] + ', Zeit und Fluglehrerin bleiben.'], b.slice(12)) : b)).map((b) => (S.storno[b[0]] ? b.slice(0, 9).concat(['storniert', '', 'Storniert: ' + S.storno[b[0]], b[12], b[13], b[14]]) : b)).map((b) => {
        // Von einer eigenen Sperre betroffene Buchungen markieren
        const z = b[6] !== 'sperre' && ['durchgeführt', 'storniert', 'in der Luft', 'betroffen durch Sperre'].indexOf(b[9]) < 0 && sp.filter((x) => x[1] === b[1] && x[4] < b[5] && x[5] > b[4])[0];
        return z ? b.slice(0, 9).concat(['betroffen durch Sperre', 'warning', 'Betroffen durch die ' + z[8].replace(' · ', ' (') + '). Das Büro bucht um oder storniert.', b[12], b[13], b[14]]) : b;
      });
    };
    const B = dayList(DAY);
    const isOwn = (id) => S.added.some((a) => a[0] === id);
    const ownSet = (id, f) => { const L = S.added.map((a) => (a[0] === id ? f(a) : a)); this.merk({ list: L, weg: S.weg, zuletzt: '' }); return L; };
    const span = (b) => (b[4] < 0 ? 'bis ' : fmt(b[4]) + '–') + (b[13] || (b[5] > 24 ? '+' + Math.floor(b[5] / 24) + (Math.floor(b[5] / 24) === 1 ? ' Tag ' : ' Tage ') + fmt(b[5] % 24) : fmt(b[5])));
    const KIND = { schulung: ['Schulung', 'var(--color-sky-soft)', 'var(--color-sky-line)', 'var(--color-sky-ink)'], allein: ['Alleinflug', 'var(--color-ok-soft)', 'var(--color-ok-line)', 'var(--color-ok-ink)'], charter: ['Charter', '#E7EEF8', '#A9C1E3', 'var(--color-info-ink)'], simulator: ['Simulator', '#EFEBF7', '#C5B8E3', '#47336E'], theorie: ['Theorie', '#F6EBF0', '#DDB7C8', '#6B2C47'], rundflug: ['Rund-/Schnupperflug', '#FDF1E7', '#E8C3A0', '#7A3E0E'], uebung: ['Übungsflug', 'var(--color-sky-soft)', 'var(--color-sky-line)', 'var(--color-sky-ink)'], sperre: ['Sperre', 'var(--color-paper)', 'var(--color-line-2)', 'var(--color-ink-2)'] };
    const legend = ['schulung', 'allein', 'charter', 'simulator', 'theorie', 'rundflug'].map((k) => ({ label: KIND[k][0], sw: 'width:12px;height:10px;border-radius:3px;background:' + KIND[k][1] + ';border:1px solid ' + KIND[k][2] + ';' }));

    const q = (S.query || '').trim().toLowerCase();
    const matchQ = (b) => !q || b[2].some((c) => (c + ' ' + (N[c] || '')).toLowerCase().indexOf(q) >= 0);
    const isMine = (b) => b[2].indexOf(me.code) >= 0;
    const visible = (b) => staff || isMine(b) || b[6] === 'sperre';
    const dim = (b) => (q && !matchQ(b)) || (S.mine && !isMine(b) && b[6] !== 'sperre');
    const LV = { warning: 'var(--color-bad)', caution: 'var(--color-warn)', advisory: 'var(--color-info)' };
    const block = (b) => {
      const k = KIND[b[6]] || KIND.schulung; const vis = visible(b); const sp = b[6] === 'sperre';
      const req = b[9] === 'angefragt'; const done = b[9] === 'durchgeführt'; const sto = b[9] === 'storniert';
      return {
        title: vis ? (sto ? 'Storniert · ' + b[7] : b[7]) : 'Belegt', sub: span(b), mehr: vis ? b[8] : '', hasWarn: vis && !!b[10], warnDot: 'flex:0 0 7px;height:7px;border-radius:50%;background:' + (LV[b[10]] || 'var(--color-mute)') + ';',
        pick: set({ sel: b[0], qb: null }),
        style: 'position:absolute;top:5px;bottom:5px;left:' + pct(Math.max(H0, b[4])) + '%;width:calc(' + (pct(Math.min(H1, b[5])) - pct(Math.max(H0, b[4]))) + '% - 3px);z-index:2;box-sizing:border-box;padding:4px 7px;border-radius:12px;display:flex;flex-direction:column;justify-content:center;gap:1px;text-align:left;cursor:pointer;overflow:hidden;font-family:inherit;color:' + k[3] + ';'
          + (sp ? 'background:repeating-linear-gradient(135deg,var(--color-well) 0 5px,var(--color-paper) 5px 10px);border:1px solid var(--color-line-2);' : (vis ? 'background:' + (done ? 'var(--color-paper)' : k[1]) + ';border:' + (req ? '1.5px dashed var(--color-mute)' : '1px solid ' + k[2]) + ';' : 'background:var(--color-well);border:1px solid var(--color-line-2);color:var(--color-mute);'))
          + (S.sel === b[0] ? 'box-shadow:0 0 0 2px var(--color-sky-600);' : '') + (dim(b) ? 'opacity:0.3;' : '') + (sto ? 'background:var(--color-paper);border:1px dashed var(--color-grey-2);color:var(--color-mute);text-decoration:line-through;' : '')
      };
    };
    const freeAt = (list, t) => !list.some((b) => b[4] < t + 0.25 && b[5] > t);
    const mkRow = (r, mode) => {
      if (r[0] === 'h') return { isHeader: true, isRes: false, title: r[1], markers: [] };
      const list = B.filter((b) => b[5] > H0 && (mode === 'res' ? b[1] === r[0] : b[3].indexOf(r[0]) >= 0));
      const off = OFF[r[0]] && mode === 'fi' ? OFF[r[0]] : [];
      const slots = [];
      if ((mode === 'res' && ['EXMA', 'EXMB', 'EXMC', 'MXMU'].indexOf(r[0]) >= 0) || (mode === 'fi' && staff && r[0] !== 'MWI')) {
        for (let t = H0; t < H1; t += 0.25) {
          if (t < NOW) continue;
          if (!freeAt(list.filter((b) => b[9] !== 'storniert'), t)) continue;
          if (off.some((o) => t >= o[0] && t < o[1])) continue;
          const tt = t;
          slots.push({ t: fmt(tt), style: 'left:' + pct(tt) + '%;width:' + (pct(tt + 1) - pct(tt)) + '%;', pick: () => this.setState({ qb: { mode: mode, row: r[0], t: tt, art: null, person: null, fi: null, ac: null, d: 90, bisOpen: false, bisView: DAY.slice(0, 7) }, sel: null, toast: '' }) });
        }
      }
      return {
        isHeader: false, isRes: true, label: r[1], sub: r[2],
        dot: 'width:7px;height:7px;border-radius:50%;background:' + ({ ok: 'var(--color-ok)', caution: 'var(--color-warn)', warning: 'var(--color-bad)' }[r[3]]) + ';',
        blocks: list.map(block), slots: slots,
        off: off.map((o) => ({ style: 'position:absolute;top:0;bottom:0;left:' + pct(o[0]) + '%;width:' + (pct(o[1]) - pct(o[0])) + '%;background:repeating-linear-gradient(135deg,var(--color-well) 0 4px,var(--color-paper) 4px 8px);' }))
      };
    };
    const rows = (S.mode === 'res' ? RES.map((r) => (B.some((b) => b[1] === r[0] && b[6] === 'sperre' && isOwn(b[0])) ? [r[0], r[1], r[2].split(' · ')[0] + ' · gesperrt', 'warning'] : r)) : FIS).map((r) => mkRow(r, S.mode));
    const hours = []; for (let h = H0; h <= H1; h++) hours.push({ label: String(h).padStart(2, '0'), style: 'position:absolute;top:8px;left:' + pct(h) + '%;transform:translateX(' + (h === H0 ? '2px' : (h === H1 ? '-100%' : '-50%')) + ');font-size:11px;color:var(--color-mute);' });
    const nightL = 'position:absolute;top:0;bottom:0;left:0;width:' + pct(Math.max(H0, DAWN)) + '%;background:var(--color-well);';
    const nightR = 'position:absolute;top:0;bottom:0;left:' + pct(Math.min(H1, DUSK)) + '%;right:0;background:var(--color-well);';
    const nowStyle = !isToday ? 'display:none;' : 'position:absolute;top:0;bottom:0;left:' + pct(NOW) + '%;width:2px;background:var(--color-bad);z-index:3;';

    // Schnellbuchung
    let qb = null;
    if (S.qb) {
      const Q = S.qb;
      const ARTS = office ? ['schulung', 'allein', 'charter', 'uebung'] : (S.role === 'fi' ? ['schulung', 'charter'] : (S.role === 'schueler' ? (S.ich === 'PWE' ? ['schulung', 'allein'] : ['schulung']) : ['charter', 'uebung']));
      const art = Q.art || ARTS[0];
      const chipS = (on) => 'min-height:34px;padding:0 12px;border-radius:999px;font-size:13px;cursor:pointer;' + (on ? 'background:var(--color-night);color:var(--color-white);border:1px solid var(--color-night);' : 'background:var(--color-white);color:var(--color-ink);border:1px solid var(--color-line-2);');
      const upd = (o) => () => this.setState({ qb: Object.assign({}, Q, o) });
      const AN = { schulung: 'Schulung', allein: 'Alleinflug', charter: 'Charter', uebung: 'Übungsflug mit Fluglehrer' };
      const arts = ARTS.map((a) => ({ label: AN[a], style: chipS(a === art), pick: upd({ art: a, person: null, fi: null }) }));
      const needFi = art === 'schulung' || art === 'uebung';
      const studentArt = art === 'schulung' || art === 'allein';
      let personOpts = studentArt ? this.leute().map((l) => l.code) : ['FOH', 'ABG', 'JKR'];
      if (S.role === 'schueler') personOpts = [S.ich];
      if (S.role === 'charter') personOpts = ['FOH'];
      if (S.role === 'fi' && art === 'charter') personOpts = ['ABG'];
      // Alleinflugfreigaben mit Ablauftag
      const FREI = { PWE: '2026-11-17', TBR: '2026-12-02' }, frei = (p) => FREI[p] >= DAY;
      const person = Q.person || (personOpts.length === 1 ? personOpts[0] : null);
      const fiOpts = ['ABG', 'JKR', 'OPE'];
      const fi = needFi ? (Q.fi || (Q.mode === 'fi' && fiOpts.indexOf(Q.row) >= 0 ? Q.row : (S.role === 'fi' ? 'ABG' : null))) : null;
      const ac = Q.ac || (Q.mode === 'res' ? Q.row : null);
      const s = Q.t, e = Q.t + Q.d / 60;
      const endOff = Math.floor(e / 24), endTod = e - endOff * 24, endDay = addD(DAY, endOff);
      const spanT = endOff ? dTx(DAY) + ', ' + fmt(s) + ' bis ' + dTx(endDay) + ', ' + fmt(endTod) : dTx(DAY) + ' · ' + fmt(s) + '–' + fmt(e);
      // Buchungen aller berührten Tage, damit auch mehrtägige Buchungen richtig geprüft werden
      const BX = [];
      for (let k = 0; k <= endOff; k++) dayList(addD(DAY, k)).forEach((b) => { if (b[9] !== 'storniert' && (k === 0 || b[4] >= 0)) BX.push(k ? b.slice(0, 4).concat([b[4] + 24 * k, b[5] + 24 * k], b.slice(6)) : b); });
      const tAt = (t) => (t < 24 ? fmt(Math.max(0, t)) : dTx(addD(DAY, Math.floor(t / 24))) + ', ' + fmt(t % 24));
      // Schüler oder Pilot, Fluglehrer und Flugzeug als Suchlisten, mit Stand für den gewählten Zeitraum
      const hits = (f) => BX.filter((b) => f(b) && b[4] < e && b[5] > s).sort((x, y) => x[4] - y[4])[0];
      const until = (b) => 'belegt ' + tAt(b[4]) + '–' + tAt(b[5]);
      const pState = (p) => { const b = hits((x) => x[6] !== 'sperre' && (x[2].indexOf(p) >= 0 || x[3].indexOf(p) >= 0)); if (b) return ['block', until(b)]; return OFF[p] && OFF[p].some((x) => x[0] < e && x[1] > s) ? ['block', 'nicht verfügbar'] : ['ok', 'frei']; };
      const acState = (k) => {
        const lock = hits((x) => x[1] === k && x[6] === 'sperre'); if (lock) return ['block', 'gesperrt'];
        const b = hits((x) => x[1] === k); if (b) return ['block', until(b)];
        if (k === 'EXMC') return ['caution', DAY > '2026-11-15' ? 'frei · Kontrolle fällig' : 'frei · Wartung in Toleranz'];
        return k === 'MXMU' && DAY > '2026-12-03' ? ['caution', 'frei · Prüfung fällig'] : ['ok', 'frei'];
      };
      const combos = [];
      const combo = (key, o) => {
        const done = o.onPick, put = (x) => this.setState({ qb: Object.assign({}, Q, x) });
        combos.push(this.cbBuild(Object.assign({ open: Q.cb === key, query: Q.cbQ, index: Q.cbI }, o, {
          onOpen: (on) => put({ cb: on ? key : null, cbQ: '', cbI: -1, bisOpen: false }), onQuery: (x) => put({ cbQ: x, cbI: 0 }), onIndex: (i) => put({ cbI: i }),
          onPick: (id) => put(Object.assign({ cb: null, cbQ: '', cbI: -1 }, done(id)))
        })));
      };
      const LE = {}; this.leute().forEach((l) => { LE[l.code] = l; });
      combo('person', {
        label: studentArt ? 'Flugschüler' : 'Pilot', choose: studentArt ? 'Flugschüler wählen' : 'Pilot wählen', value: person, fixed: personOpts.length === 1, recent: studentArt ? ['SNO', 'PWE', 'LHO', 'TBR'] : null,
        items: personOpts.map((p) => { const st = pState(p), bad = st[0] === 'block'; return { id: p, code: p, name: N[p] || p, badge: p, sub: studentArt ? LE[p].info + (frei(p) ? ' · Alleinflugfreigabe' : '') : (p === 'FOH' ? 'Charterpilot' : 'Fluglehrer, chartert privat'), fieldSub: studentArt ? LE[p].info : '', state: bad ? 'block' : '', stateText: bad ? st[1] : '' }; }),
        onPick: (id) => ({ person: id })
      });
      if (needFi) combo('fi', { label: 'Fluglehrer', choose: 'Fluglehrer wählen', value: fi, items: fiOpts.map((p) => { const st = pState(p); return { id: p, code: p, name: N[p], badge: p, state: st[0], stateText: st[1] }; }), onPick: (id) => ({ fi: id }) });
      combo('ac', { label: 'Flugzeug', choose: 'Flugzeug wählen', placeholder: 'Kennzeichen oder Muster', codeW: 62, right: true, value: ac, items: [['EXMA', 'C172'], ['EXMB', 'C172'], ['EXMC', 'PA-28'], ['MXMU', 'Ultraleicht'], ['EXMD', 'PA-28']].map((k) => { const st = acState(k[0]); return { id: k[0], code: 'D-' + k[0], name: k[1], title: 'D-' + k[0], fieldSub: k[1], state: st[0], stateText: st[1] }; }), onPick: (id) => ({ ac: id }) });
      const R = [];
      const add = (lvl, text) => R.push([lvl, text]);
      const isRoom = ac === 'SIM' || ac === 'RAUM';
      if (ac) {
        const nxt = BX.filter((b) => b[1] === ac && b[4] < e && b[5] > s).sort((x, y) => x[4] - y[4])[0];
        if (nxt) add('warning', nxt[4] <= s ? 'D-' + ac + ' ist bis ' + tAt(nxt[5]) + ' belegt.' : 'D-' + ac + ' ist ab ' + tAt(nxt[4]) + ' belegt. Bis dahin passen ' + dur(Math.round((nxt[4] - s) * 60)) + '.');
        if (ac === 'EXMC') add('caution', DAY > '2026-11-15' ? 'Der Termin liegt nach der voraussichtlichen Sperre von D-EXMC (ca. So, 15.11., 50-Stunden-Kontrolle). ClearDeck warnt nur.' : 'D-EXMC ist in der Wartungstoleranz, noch 4,2 h bis zur Sperre.');
        if (ac === 'MXMU' && DAY > '2026-12-03') add('caution', 'Die Jahresnachprüfung von D-MXMU ist am 03.12. fällig und muss vorher erledigt sein.');
        if (ac === 'MXMU' && person && ['ABG', 'JKR'].indexOf(person) < 0 && !studentArt) add('warning', (N[person] || person) + ' hat keine UL-Befähigung.');
      } else add('info', 'Bitte ein Flugzeug wählen.');
      if (fi) {
        const fb = BX.filter((b) => b[3].indexOf(fi) >= 0 && b[4] < e && b[5] > s)[0];
        if (fb) add('warning', N[fi] + ' ist von ' + tAt(fb[4]) + ' bis ' + tAt(fb[5]) + ' schon eingeteilt.');
        if (OFF[fi] && OFF[fi].some((o) => o[0] < e && o[1] > s)) add('warning', N[fi] + ' ist nur 08–11 und 17–20 Uhr verfügbar.');
      } else if (needFi) add('info', 'Bitte einen Fluglehrer wählen.');
      if (person) {
        const pb = BX.filter((b) => b[2].indexOf(person) >= 0 && b[4] < e && b[5] > s && b[6] !== 'sperre')[0];
        if (pb) add('warning', (N[person] || person) + ' ist von ' + tAt(pb[4]) + ' bis ' + tAt(pb[5]) + ' schon gebucht.');
        if (art === 'allein' && !frei(person)) add('warning', FREI[person] ? 'Die Alleinflugfreigabe von ' + N[person] + ' ist am ' + (person === 'PWE' ? '17.11.' : '02.12.') + ' abgelaufen. Ein Fluglehrer muss sie erst erneuern.' : (N[person] || person) + ' hat keine Alleinflugfreigabe.');
        if (art === 'allein' && person === 'PWE' && frei(person) && ac && ac !== 'MXMU') add('caution', 'Alleinflugfreigabe „Überland“ gilt noch bis 17.11.');
        if (person === 'FOH' && art === 'charter' && !isRoom && (endOff || e > DUSK)) add('caution', 'Nach der Dämmerung darf Frank keine Passagiere mitnehmen: Eine Nachtlandung in den letzten 90 Tagen fehlt.');
      } else add('info', 'Bitte ' + (studentArt ? 'einen Schüler' : 'einen Piloten') + ' wählen.');
      if (endOff && !isRoom) add('caution', 'Läuft über Nacht bis ' + dTx(endDay) + ', ' + fmt(endTod) + '. Flüge in der Dunkelheit nur mit Nachtflugberechtigung; ClearDeck warnt nur.');
      else if (e > DUSK && !isRoom) add('caution', 'Landung nach der Dämmerung (' + fmt(DUSK) + '). ClearDeck warnt nur.');
      if (s < DAWN && !isRoom) add('caution', 'Start vor der Dämmerung (' + fmt(DAWN) + '). ClearDeck warnt nur.');
      if ((art === 'schulung' || art === 'allein' || art === 'uebung') && Q.d > 720) add('warning', 'Länger als 12 h: Schulungen und Übungsflüge dauern höchstens 12 h.');
      if (art === 'charter' && Q.d > 10080) add('warning', 'Länger als 7 Tage: Charter dauern höchstens 7 Tage.');
      const hasW = R.some((x) => x[0] === 'warning'), hasI = R.some((x) => x[0] === 'info'), hasC = R.some((x) => x[0] === 'caution');
      const asks = S.role === 'schueler' || S.role === 'charter';
      const verdict = hasW ? 'So geht es nicht' : (hasI ? 'Noch nicht vollständig' : (hasC ? 'Kann stattfinden, mit Hinweis' : 'Kann stattfinden'));
      const lvl = hasW ? 'warning' : (hasI ? 'none' : (hasC ? 'caution' : 'ok'));
      const BOX = { warning: 'background:var(--color-bad-soft);border:1px solid var(--color-bad-line);color:var(--color-bad-ink);', caution: 'background:var(--color-warn-faint);border:1px solid var(--color-warn-line);color:var(--color-warn-ink);', ok: 'background:var(--color-sky-faint);border:1px solid var(--color-sky-line);color:var(--color-sky-ink);', none: 'background:var(--color-paper);border:1px solid var(--color-line);color:var(--color-ink-2);' };
      const DOT = { warning: 'var(--color-bad)', caution: 'var(--color-warn)', info: 'var(--color-grey)' };
      if (!R.length) R.push(['ok', asks ? 'Wird als Anfrage gespeichert; das Büro oder ein Fluglehrer bestätigt.' : 'Alle Prüfungen passen.']);
      const can = !hasW && !hasI;
      qb = {
        where: spanT,
        note: Q.note || '', onNote: (ev) => this.setState({ qb: Object.assign({}, Q, { note: ev && ev.target ? ev.target.value : '' }) }), notePh: { schulung: 'z. B. Treffpunkt am Hangar, eigenes Headset mitbringen', allein: 'z. B. nur Platzrunden', charter: 'z. B. bitte volltanken, Rückkehr eventuell etwas später', uebung: 'z. B. Schwerpunkt Seitenwindlandungen' }[art],
        arts: arts, combos: combos, dur: dur(Q.d),
        vonTag: dTx(DAY) + dYr(DAY) + (isToday ? ' · heute' : ''),
        vonOpts: (() => { const out = []; for (let q = Math.ceil(NOW * 4); q < H1 * 4; q++) out.push({ v: String(q / 4), label: fmt(q / 4) }); if (!out.some((o) => Math.abs(parseFloat(o.v) - s) < 0.01)) out.unshift({ v: String(s), label: fmt(s) }); return out; })(),
        vonVal: String(s),
        onVon: (ev) => { const v = parseFloat(ev && ev.target ? ev.target.value : ''); if (isNaN(v)) return; const nd = Math.round((e - v) * 60); this.setState({ qb: Object.assign({}, Q, { t: v, d: nd >= 15 ? nd : Q.d }) }); },
        bp: this.dpBuild({
          value: endDay, today: TODAY, min: DAY, view: Q.bisView || endDay.slice(0, 7), open: !!Q.bisOpen, fieldLabel: 'Bis', noDots: true,
          onToggle: () => this.setState({ qb: Object.assign({}, Q, { bisOpen: !Q.bisOpen, bisView: endDay.slice(0, 7) }) }),
          onPick: (dk) => { let ne = (dayN(dk) - dayN(DAY)) * 24 + endTod; if (ne <= s) ne = s + 1.5; this.setState({ qb: Object.assign({}, Q, { d: Math.round((ne - s) * 60), bisOpen: false }) }); },
          onView: (ym) => this.setState({ qb: Object.assign({}, Q, { bisView: ym }) }),
          dayFree: () => true, legend: 'Tage vor dem Beginn sind nicht wählbar.'
        }),
        bisOpts: (() => { const out = []; const q0 = endOff ? H0 * 4 : Math.floor(s * 4) + 1; for (let q = q0; q <= H1 * 4; q++) out.push({ v: String(q / 4), label: fmt(q / 4) }); if (!out.some((o) => Math.abs(parseFloat(o.v) - endTod) < 0.01)) out.push({ v: String(endTod), label: fmt(endTod) }); return out; })(),
        bisVal: String(endTod),
        onBis: (ev) => { const v = parseFloat(ev && ev.target ? ev.target.value : ''); if (isNaN(v)) return; this.setState({ qb: Object.assign({}, Q, { d: Math.max(15, Math.round((endOff * 24 + v - s) * 60)) }) }); },
        durText: 'Dauer ' + (Q.d >= 1440 ? Math.floor(Q.d / 1440) + (Math.floor(Q.d / 1440) === 1 ? ' Tag ' : ' Tage ') + dur(Q.d % 1440) : dur(Q.d)),
        minus: upd({ d: Math.max(30, Q.d - 15) }), plus: upd({ d: Math.min(600, Q.d + 15) }),
        verdict: verdict, verdictBox: 'display:flex;flex-direction:column;gap:6px;padding:12px 14px;border-radius:12px;' + BOX[lvl],
        reasons: R.map((x) => ({ text: x[1], dot: 'flex:0 0 7px;height:7px;border-radius:50%;transform:translateY(-1px);background:' + (DOT[x[0]] || 'var(--color-ok)') + ';' })),
        bookLabel: asks ? 'Anfragen' : 'Buchen',
        bookStyle: 'height:40px;padding:0 18px;border:0;border-radius:12px;font-size:14px;font-weight:500;cursor:' + (can ? 'pointer' : 'not-allowed') + ';' + (can ? 'background:var(--color-night);color:var(--color-white);' : 'background:var(--color-well);color:var(--color-mute);'),
        book: () => {
          if (!can) return;
          const people = [person].concat(fi ? [fi] : []);
          const short = (art === 'allein' ? person + ' allein' : (fi ? person + ' · ' + fi : person));
          const nb = ['n' + Date.now(), ac, people, fi ? [fi] : (person && ['ABG', 'JKR', 'OPE', 'MWI'].indexOf(person) >= 0 ? [person] : []), s, e, art, short, AN[art] + ' ' + (N[person] || person) + (fi ? ' mit ' + N[fi] : ''), asks ? 'angefragt' : 'bestätigt', hasC ? 'caution' : '', '', DAY, '', String(Q.note || '').trim()];
          this.setState({ added: this.merk({ list: S.added.concat([nb]), weg: S.weg, zuletzt: nb[0] }).list, qb: null, toast: (asks ? 'Angefragt: ' : 'Gebucht: ') + nb[8] + ', ' + spanT + '.' });
        }
      };
    }

    // Seitenleiste
    const selB = B.filter((b) => b[0] === S.sel)[0];
    let det = null;
    // Bemerkungen zu den Beispielbuchungen; eigene Buchungen bringen ihre Bemerkung selbst mit (Feld 14)
    const BEM = { b5: 'Schlüssel liegt in der Werkstatt, Rückfragen an Birte.', b7: 'Sara bringt ihr Flugbuch zum Abzeichnen mit.', b9: 'Bitte volltanken, ich fliege allein.', b10: 'Kursbuch und Rechenscheibe mitbringen.' };
    if (selB) {
      const bem = selB[14] || BEM[selB[0]] || '';
      const vis = visible(selB);
      const k = KIND[selB[6]] || KIND.schulung;
      const prim = 'height:36px;padding:0 14px;border:0;border-radius:12px;background:var(--color-night);color:var(--color-white);font-size:13px;font-weight:500;cursor:pointer;';
      const sec = 'height:36px;padding:0 14px;border:1px solid var(--color-line-2);border-radius:12px;background:var(--color-white);font-size:13px;cursor:pointer;';
      let acts = [];
      const sto = selB[9] === 'storniert';
      if (vis && staff && !sto) {
        const um0 = S.umb[selB[0]] || isOwn(selB[0]) ? '' : (selB[0] === 'b7' ? 'EXMC' : (selB[9] === 'betroffen durch Sperre' && selB[2][0] === 'PWE' && selB[1] === 'EXMB' ? 'EXMA' : ''));
        const um = um0 && !B.some((b) => b[1] === um0 && b[9] !== 'storniert' && isOwn(b[0]) && b[4] < selB[5] && b[5] > selB[4]) ? um0 : '';
        if (um) acts = [['Auf D-' + um + ' umbuchen', prim, um], ['Stornieren', sec]];
        else if (selB[9] === 'betroffen durch Sperre') acts = [['Umbuchen', prim], ['Stornieren', sec]];
        else if (selB[6] === 'rundflug' && selB[9] !== 'durchgeführt') acts = selB[3][0] ? [['Pilot wechseln', sec]] : [];
        else if (selB[6] === 'sperre') acts = office ? [['Sperre verlängern', prim]] : [];
        else if (selB[9] === 'angefragt') acts = [['Bestätigen', prim], ['Ablehnen', sec]];
        else if (selB[9] !== 'durchgeführt') acts = [['Öffnen', sec]];
        if (office && selB[6] !== 'sperre' && selB[9] !== 'angefragt' && !acts.some((a) => a[0] === 'Stornieren')) acts.push([selB[9] === 'durchgeführt' ? 'Flug stornieren' : 'Stornieren', sec]);
      }
      const TXT = { 'Pilot wechseln': 'Der neue Pilot muss zusagen; bis dahin bleibt ' + (selB[3][0] || 'der bisherige') + ' eingetragen.', 'Umbuchen': 'Das Büro wählt ein freies Flugzeug, alle Beteiligten bekommen eine Nachricht.' };
      det = {
        kind: vis ? k[0] : 'Belegt', title: vis ? selB[8] : 'Belegt', when: dTx(DAY) + ' · ' + span(selB),
        verdict: vis ? (selB[6] === 'sperre' ? 'Flugzeug ist in dieser Zeit gesperrt.' : sto ? 'Storniert. Der Eintrag bleibt mit Grund im Protokoll.' : selB[10] === 'warning' ? 'Kann so nicht stattfinden.' : (selB[9] === 'durchgeführt' ? (selB[6] === 'theorie' || selB[6] === 'simulator' ? 'Durchgeführt.' : 'Geflogen und eingetragen.') : (selB[9] === 'Pilot offen' ? 'Wartet auf die Zusage eines Piloten.' : (selB[10] === 'caution' && selB[6] === 'allein' ? 'Kann stattfinden, aber der Wind liegt am Limit.' : 'Kann stattfinden.')))) : 'Diese Zeit ist belegt.',
        verdictStyle: 'font-size:15px;font-weight:600;line-height:1.4;color:' + (vis && selB[10] === 'warning' ? 'var(--color-bad-ink)' : 'var(--color-sky-ink)') + ';',
        facts: (vis ? [['Stand', selB[9]], ['Hinweis', selB[11] || '–'], ['Ressource', selB[1] === 'SIM' ? 'SIM 1' : (selB[1] === 'RAUM' ? 'Schulungsraum' : (selB[1] ? 'D-' + selB[1] : 'ohne Raum'))]].concat(bem ? [['Bemerkung', bem]] : []) : [['Sichtbarkeit', 'Schüler und Charterpiloten sehen fremde Buchungen nur als „Belegt“ (Einstellung)']]).map((f) => ({ k: f[0], v: f[1] })),
        stOpen: S.stF === selB[0] && !sto,
        stReasons: ['Wetter', 'Persönliche Gründe', 'Technik', 'Organisatorisch', 'Sonstiges'].map((r) => ({ label: r, pick: () => this.setState({ stR: r, stErr: false }), style: 'min-height:32px;padding:0 12px;border-radius:999px;font-size:13px;cursor:pointer;font-family:inherit;' + (S.stR === r ? 'background:var(--color-sky-soft);border:1.5px solid var(--color-sky-600);color:var(--color-sky-ink);font-weight:600;' : 'background:var(--color-white);border:1px solid var(--color-line-2);color:var(--color-ink);') })),
        stLabel: S.stR === 'Persönliche Gründe' ? 'Begründung (freiwillig)' : 'Begründung (Pflicht)',
        stText: S.stT || '', onStText: (ev) => this.setState({ stT: ev && ev.target ? ev.target.value : '', stErr: false }),
        stNote: selB[9] === 'durchgeführt' ? 'Der eingetragene Flug wird nicht gelöscht, sondern storniert: Er bleibt mit Grund im Bordbuch und im Protokoll sichtbar, die Zählerkette bleibt geschlossen.' : 'Die Buchung wird nicht gelöscht, sondern bleibt mit Grund im Protokoll. Alle Beteiligten bekommen eine Nachricht.',
        stHasErr: !!S.stErr, stErr: !S.stR ? 'Bitte einen Grund wählen.' : 'Bitte kurz begründen.',
        stDo: () => { const tx = String(S.stT || '').trim(); if (!S.stR || (S.stR !== 'Persönliche Gründe' && !tx)) { this.setState({ stErr: true }); return; } const why = S.stR + (tx ? ', ' + tx : ''); const mine = isOwn(selB[0]); this.setState(Object.assign(mine ? { added: ownSet(selB[0], (a) => a.slice(0, 9).concat(['storniert', '', 'Storniert: ' + why], a.slice(12))) } : { storno: Object.assign({}, S.storno, { [selB[0]]: why }) }, { stF: null, stErr: false, toast: 'Storniert (' + why + '). Die Beteiligten bekommen eine Nachricht, der Eintrag steht im Protokoll.' + (mine ? '' : ' Im Dummy nur bis zum Neuladen.') })); },
        stCancel: () => this.setState({ stF: null, stErr: false }),
        actions: acts.map((a) => ({ label: a[0], style: a[1], pick: (a[0] === 'Stornieren' || a[0] === 'Flug stornieren') ? () => this.setState({ stF: selB[0], stR: null, stT: '', stErr: false, toast: '' }) : (a[0] === 'Bestätigen' && isOwn(selB[0])) ? () => this.setState({ added: ownSet(selB[0], (x) => x.slice(0, 9).concat(['bestätigt'], x.slice(10))), toast: 'Bestätigt. ' + (N[selB[2][0]] || '').split(' ')[0] + ' bekommt eine Nachricht.' }) : a[2] ? () => this.setState({ umb: Object.assign({}, S.umb, { [selB[0]]: a[2] }), toast: 'Umgebucht auf D-' + a[2] + '. ' + N[selB[2][0]].split(' ')[0] + ' und ' + N[selB[3][0]].split(' ')[0] + ' bekommen eine Nachricht. Im Dummy nur bis zum Neuladen.' }) : set({ toast: '„' + a[0] + '“ ist im Dummy ohne Wirkung. ' + (TXT[a[0]] || '') }) })),
        hasFlight: vis && (selB[9] === 'durchgeführt' ? ['sperre', 'theorie'].indexOf(selB[6]) < 0 : staff && selB[6] === 'rundflug' && !sto),
        flightLabel: selB[9] === 'durchgeführt' ? 'Flug öffnen ›' : 'In Rundflüge öffnen ›', flightHref: selB[9] === 'durchgeführt' ? '/app/bordbuch' : '/app/rundfluege', wahl: selB[6] === 'rundflug' && selB[9] !== 'durchgeführt' ? 'rf-' + selB[0].slice(11) : selB[2][0] || ''
      };
    }

    // Woche: Montag bis Sonntag um den gewählten Tag, aus denselben Buchungen wie der Tag
    const MON = addD(DAY, -wdi(DAY)), SUND = addD(MON, 6);
    const kw = (mon) => { const th = dayN(mon) + 3; return Math.floor((th - dayN(this.kalKey(th).slice(0, 4) + '-01-01')) / 7) + 1; };
    // Ansicht wechseln und oben beginnen, auch wenn vorher nach unten gescrollt war
    const jump = (view, dk) => (ev) => { let n = ev && ev.currentTarget; while (n) { if (n.scrollTop) n.scrollTop = 0; n = n.parentElement; } this.setState({ view: view, day: dk, sel: null, qb: null, toast: '' }); };
    const live = (dk) => dayList(dk).filter((b) => b[9] !== 'storniert' && b[5] > H0).sort((x, y) => x[4] - y[4]);
    const WK = [0, 1, 2, 3, 4, 5, 6].map((i) => addD(MON, i));
    const WKB = S.view === 'woche' ? WK.map((dk) => live(dk)) : [];
    const WL = [['EXMA', 'D-EXMA', 'C172'], ['EXMB', 'D-EXMB', 'C172'], ['EXMC', 'D-EXMC', 'PA-28'], ['MXMU', 'D-MXMU', 'UL'], ['EXMD', 'D-EXMD', 'PA-28'], ['SIM', 'SIM 1', 'Simulator'], ['RAUM', 'Schulungsraum', 'Raum']];
    const weekRows = S.view !== 'woche' ? [] : WL.map((w) => ({ label: w[1], sub: w[2], cells: WK.map((dk, i) => {
      const list = WKB[i].filter((b) => b[1] === w[0]);
      const sp = list.filter((b) => b[6] === 'sperre')[0], c = list.filter((b) => b[6] !== 'sperre');
      const td = 'padding:6px;border-bottom:1px solid var(--color-line);border-left:1px solid var(--color-line);vertical-align:top;height:58px;' + (sp ? 'background:repeating-linear-gradient(135deg,var(--color-well) 0 5px,var(--color-paper) 5px 10px);' : (dk === TODAY ? 'background:var(--color-sky-faint);' : ''));
      const chips = (sp ? [{ t: 'gesperrt' + (sp[4] > H0 ? ' ab ' + fmt(sp[4]) : '') + (sp[5] < H1 ? ' bis ' + fmt(sp[5]) : ''), style: 'font-size:11px;color:var(--color-ink-2);' }] : []).concat(c.slice(0, 5).map((b) => {
        const k = KIND[b[6]] || KIND.schulung, vis = visible(b), bad = vis && b[10] === 'warning';
        return { t: (b[4] < 0 ? 'bis ' + fmt(b[5]) : fmt(b[4])) + ' ' + (vis ? b[7].split(' ')[0] : 'Belegt'), style: 'font-size:11px;padding:2px 6px;border-radius:5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:' + (bad ? 'var(--color-bad-soft)' : (vis ? k[1] : 'var(--color-well)')) + ';color:' + (bad ? 'var(--color-bad-ink)' : (vis ? k[3] : 'var(--color-mute)')) + ';' + (dim(b) ? 'opacity:0.3;' : '') };
      }));
      return { td: td, chips: chips, hasMore: c.length > 5, more: '+' + (c.length - 5) + ' weitere' };
    }) }));
    const weekDays = WK.map((dk, i) => ({ label: WDS[i] + ' ' + dNo(dk), th: 'padding:6px;border-bottom:1px solid var(--color-line);' + (dk === TODAY ? 'background:var(--color-sky-faint);' : ''), btn: 'all:unset;cursor:pointer;font-size:12px;font-weight:' + (dk === TODAY ? '600' : '500') + ';color:' + (dk === TODAY ? 'var(--color-sky-ink)' : 'var(--color-ink-2)') + ';', pick: jump('tag', dk) }));

    // Monat: je Tag Belegung, freie Flugzeuge und das Wichtigste; Klick öffnet den Tag
    const YM = DAY.slice(0, 7), M1 = YM + '-01', G0 = addD(M1, -wdi(M1));
    const mShift = (k) => { const i = parseInt(YM.slice(0, 4), 10) * 12 + parseInt(YM.slice(5), 10) - 1 + k; const ym = Math.floor(i / 12) + '-' + String((i % 12) + 1).padStart(2, '0'); return ym === TODAY.slice(0, 7) ? TODAY : ym + '-01'; };
    const mWeeks = Math.ceil((wdi(M1) + new Date(Date.UTC(parseInt(YM.slice(0, 4), 10), parseInt(YM.slice(5), 10), 0)).getUTCDate()) / 7);
    const freeCount = (dk, list) => {
      const sun = this.kalSun(dk), a = Math.max(H0, sun[0], dk === TODAY ? CLOCK : 0), z = Math.min(H1, sun[1]);
      return ['EXMA', 'EXMB', 'EXMC', 'MXMU'].filter((ac) => {
        let t = a, ok = false;
        list.filter((b) => b[1] === ac && b[5] > a).forEach((b) => { if (Math.min(b[4], z) - t >= 1.499) ok = true; t = Math.max(t, b[5]); });
        return ok || z - t >= 1.499;
      }).length;
    };
    const resName = (r) => (r === 'SIM' ? 'SIM 1' : (r === 'RAUM' ? 'Raum' : 'D-' + r));
    const NOTE = { bad: 'background:var(--color-bad-soft);color:var(--color-bad-ink);', ask: 'background:var(--color-warn-soft);color:var(--color-warn-ink);', own: 'background:var(--color-sky-soft);color:var(--color-sky-ink);font-weight:600;', gray: 'background:var(--color-well);color:var(--color-ink-2);' };
    const monthRows = S.view !== 'monat' ? [] : Array.from({ length: mWeeks }, (_, r) => {
      const mon = addD(G0, r * 7), last = addD(mon, 6), no = kw(mon);
      return {
        kw: String(no), aria: 'Woche ' + no + ' öffnen',
        pick: jump('woche', TODAY >= mon && TODAY <= last ? TODAY : (mon < M1 ? M1 : mon)),
        cells: [0, 1, 2, 3, 4, 5, 6].map((c) => {
          const dk = addD(mon, c), outside = dk.slice(0, 7) !== YM, today = dk === TODAY, past = dk < TODAY;
          const all = live(dk), real = all.filter((b) => b[6] !== 'sperre'), own = real.filter(isMine);
          const fr = past ? -1 : freeCount(dk, all);
          const notes = [];
          if (office) {
            const bad = real.filter((b) => b[9] === 'betroffen durch Sperre').length, noP = real.filter((b) => b[9] === 'Pilot offen' || b[9] === 'kein Pilot frei').length, ask = real.filter((b) => b[9] === 'angefragt').length;
            if (bad) notes.push([bad + ' betroffen', 'bad']);
            if (noP) notes.push([noP + ' ohne Pilot', 'ask']);
            if (ask) notes.push([ask + ' angefragt', 'ask']);
          } else {
            own.slice(0, own.length > 2 ? 1 : 2).forEach((b) => notes.push([(b[4] < 0 ? 'bis ' + fmt(b[5]) : fmt(b[4])) + ' ' + (S.role === 'fi' && b[2][0] !== me.code ? b[7].split(' ')[0] : resName(b[1])), 'own']));
            if (own.length > 2) notes.push(['+' + (own.length - 1) + ' weitere', 'own']);
          }
          all.filter((b) => b[6] === 'sperre' && b[1] !== 'EXMD').forEach((b) => notes.push([resName(b[1]) + ' gesperrt', 'gray']));
          const hits = real.filter((b) => !dim(b)).length, filtered = !!q || S.mine;
          const cnt = !real.length ? '' : (filtered ? hits + ' von ' + real.length : real.length + (real.length === 1 ? ' Buchung' : ' Buchungen'));
          return {
            num: dk.slice(8) === '01' ? '1. ' + dMo(dk).slice(0, 3) : String(parseInt(dk.slice(8), 10)),
            numStyle: 'font-size:13px;font-weight:600;display:inline-flex;align-items:center;white-space:nowrap;' + (today ? 'justify-content:center;min-width:24px;height:24px;border-radius:16px;background:var(--color-night);color:var(--color-white);' : 'color:' + (outside || past ? 'var(--color-mute)' : 'var(--color-ink)') + ';'),
            hasFree: fr >= 0, free: fr === 0 ? 'voll' : fr + ' frei',
            freeStyle: 'display:inline-flex;align-items:center;gap:5px;font-size:11px;white-space:nowrap;color:' + (fr === 0 ? 'var(--color-mute)' : 'var(--color-ok-ink)') + ';',
            freeDot: 'flex:0 0 6px;height:6px;border-radius:50%;background:' + (fr === 0 ? 'var(--color-grey)' : 'var(--color-ok)') + ';',
            pills: real.map((b) => { const k = KIND[b[6]] || KIND.schulung, vis = visible(b); return { style: 'width:14px;height:9px;box-sizing:border-box;border-radius:3px;background:' + (!vis ? 'var(--color-well)' : (b[9] === 'angefragt' ? k[1] : k[2])) + ';border:' + (vis && b[9] === 'angefragt' ? '1.5px dashed var(--color-mute)' : '1px solid ' + (vis ? k[2] : 'var(--color-line-2)')) + ';' + (dim(b) ? 'opacity:0.25;' : '') }; }),
            count: cnt,
            notes: notes.slice(0, 2).map((x) => ({ t: x[0], style: 'font-size:11px;line-height:17px;padding:0 6px;border-radius:5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;box-sizing:border-box;' + NOTE[x[1]] })),
            aria: WDF[c] + ', ' + dNo(dk) + ' ' + dMo(dk) + ', ' + (cnt || 'keine Buchung') + (fr < 0 ? '' : (fr === 0 ? ', voll' : ', ' + fr + ' Flugzeuge frei')) + ', Tag öffnen',
            pick: jump('tag', dk),
            style: 'display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;gap:5px;min-width:0;min-height:106px;box-sizing:border-box;padding:7px 9px;border:0;border-left:1px solid var(--color-line);text-align:left;cursor:pointer;font-family:inherit;color:var(--color-ink);background:' + (today ? 'var(--color-sky-faint)' : (outside || past ? 'var(--color-paper)' : 'var(--color-white)')) + ';'
          };
        })
      };
    });

    const QS = [
      ['F35', 'Sperre oder Status „in Wartung“?', 'D-EXMB hat einen sperrenden Mangel und steht als Sperre im Kalender. Reicht euch das, oder braucht ihr zusätzlich einen Status am Flugzeug?'],
      ['F32', 'Sperre verlängern', 'Die Werkstatt braucht länger. Wer verlängert die Sperre, und sollen Betroffene automatisch eine Nachricht bekommen?'],
      ['F36', 'Eine Buchung, mehrere Beteiligte', 'Über „Flugzeuge | Fluglehrer“ steht jede Schulung nur noch einmal da. Plant ihr eher nach Flugzeug oder nach Fluglehrer?'],
      ['F37', 'Theorie im Kalender', 'Die Theoriestunde steht beim Schulungsraum und beim Fluglehrer. Passt das?'],
      ['F14', 'Fluglehrer: frei oder eingetragen?', 'Ole trägt Verfügbarkeiten ein (08–11, 17–20), sonst ist er grau. Die anderen sind immer buchbar, außer bei Abwesenheit.']
    ];
    const questions = QS.map((x) => ({ num: x[0], title: x[1], text: x[2], pick: set({ q: x[0] }), boxStyle: 'display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:12px;border:1px solid ' + (S.q === x[0] ? 'var(--color-sky-600)' : 'var(--color-line)') + ';background:' + (S.q === x[0] ? 'var(--color-sky-faint)' : 'var(--color-white)') + ';' }));

    const seg = (on) => 'height:28px;padding:0 12px;border:0;border-radius:6px;font-size:13px;cursor:pointer;' + (on ? 'background:var(--color-white);color:var(--color-ink);font-weight:500;box-shadow:0 1px 2px rgba(0,0,0,0.08);' : 'background:transparent;color:var(--color-mute);');
    const dark = (on) => 'height:28px;padding:0 12px;border-radius:6px;font-size:12px;cursor:pointer;border:0;' + (on ? 'background:var(--color-white);color:var(--color-ink);font-weight:600;' : 'background:var(--color-night);color:var(--color-paper);');
    const roles = [['buero', 'Büro'], ['fi', 'Fluglehrerin'], ['schueler', 'Sara (Schülerin)', 'SNO'], ['schueler', 'Paul (Schüler)', 'PWE'], ['charter', 'Charterpilot']].map((r) => ({ label: r[1], style: dark(S.role === r[0] && (!r[2] || S.ich === r[2])), pick: set({ role: r[0], ich: r[2] || S.ich, sel: null, qb: null, mode: r[0] === 'buero' || r[0] === 'fi' ? S.mode : 'res' }) }));
    return {
      navStd: this.navStd('Kalender', me.role), roles: roles, me: me, isBuero: office,
      heading: S.view === 'tag' ? WDF[wdi(DAY)] + ', ' + dNo(DAY) + ' ' + dMo(DAY) + ' ' + dYr(DAY) : (S.view === 'monat' ? dMo(DAY) + ' ' + dYr(DAY) : dNo(MON) + (dMo(MON) === dMo(SUND) ? '' : ' ' + dMo(MON) + (dYr(MON) === dYr(SUND) ? '' : ' ' + dYr(MON))) + ' bis ' + dNo(SUND) + ' ' + dMo(SUND) + ' ' + dYr(SUND)),
      isMonat: S.view === 'monat', monatBtn: seg(S.view === 'monat'), showMonat: set({ view: 'monat', sel: null, qb: null }),
      monthHead: WDS.map((w) => ({ w: w })), monthRows: monthRows, weekNo: 'Woche ' + kw(MON),
      showHeute: set({ day: TODAY, sel: null, qb: null }),
      isTag: S.view === 'tag', isWoche: S.view === 'woche', tagBtn: seg(S.view === 'tag'), wocheBtn: seg(S.view === 'woche'),
      showTag: set({ view: 'tag' }), showWoche: set({ view: 'woche', sel: null, qb: null }),
      prev: set({ day: S.view === 'monat' ? mShift(-1) : addD(DAY, S.view === 'woche' ? -7 : -1), sel: null, qb: null }), next: set({ day: S.view === 'monat' ? mShift(1) : addD(DAY, S.view === 'woche' ? 7 : 1), sel: null, qb: null }),
      resBtn: seg(S.mode === 'res'), fiBtn: seg(S.mode === 'fi'), showRes: set({ mode: 'res', qb: null }), showFi: () => { if (staff) this.setState({ mode: 'fi', qb: null, toast: '' }); else this.setState({ toast: 'Die Ansicht nach Fluglehrern sehen Büro und Fluglehrer.' }); },
      query: S.query, onQuery: (ev) => this.setState({ query: ev && ev.target ? ev.target.value : '' }),
      mineOn: S.mine ? 'true' : 'false', toggleMine: () => this.setState({ mine: !S.mine }),
      mineBtn: 'height:34px;padding:0 12px;border-radius:12px;font-size:13px;cursor:pointer;' + (S.mine ? 'background:var(--color-night);color:var(--color-white);border:1px solid var(--color-night);' : 'background:var(--color-white);color:var(--color-ink);border:1px solid var(--color-line-2);'),
      legend: legend, hours: hours, rows: rows, nightL: nightL, nightR: nightR, nowStyle: nowStyle,
      dayHint: '06–22 Uhr · änderbar',
      tagFoot: isPast ? 'Vergangener Tag: nur zum Ansehen, keine neuen Buchungen.' : 'Freie Zeit anklicken für eine neue Buchung. Grau: vor der Dämmerung (' + fmt(DAWN) + ') und danach (' + fmt(DUSK) + '); Buchungen dort warnen nur.',
      weekRows: weekRows, weekDays: weekDays,
      mob: { DAY: DAY, TODAY: TODAY, CLOCK: CLOCK, DAWN: DAWN, DUSK: DUSK, B: B, RES: RES, FIS: FIS, OFF: OFF, WK: WK, KIND: KIND, staff: staff, office: office, visible: visible, isMine: isMine, fmt: fmt, dTx: dTx, dNo: dNo, dMo: dMo, dYr: dYr, addD: addD, mode: S.mode },
      hasSel: !!det, det: det || { kind: '', title: '', when: '', verdict: '', verdictStyle: '', facts: [], actions: [], hasFlight: false, flightLabel: '', flightHref: '#', stOpen: false, stReasons: [], stHasErr: false },
      closeSel: set({ sel: null }), showDrawer: !!det || S.fragen,
      qbOpen: !!qb, qb: qb || { where: '', arts: [], combos: [], dur: '', verdict: '', verdictBox: '', reasons: [], bookLabel: '', bookStyle: '' },
      qbClose: set({ qb: null }),
      hasToast: !!S.toast, toast: S.toast,
      hasOwn: this.hatEigenes(), resetOwn: () => { this.leeren(); this.setState({ added: [], weg: [], sel: null, qb: null, stF: null, toast: 'Zurückgesetzt: Kalender und Rundflüge zeigen wieder nur die Beispieldaten.' }); },
      fragen: S.fragen, questions: questions,
      toggleFragen: () => this.setState({ fragen: !S.fragen, q: null }),
      fragenLabel: S.fragen ? 'Fragen ausblenden' : 'Fragen einblenden',
      fragenBtn: 'height:30px;padding:0 12px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;border:1px solid ' + (S.fragen ? 'var(--color-sky-line)' : 'var(--color-night-line)') + ';background:' + (S.fragen ? 'var(--color-sky-600)' : 'transparent') + ';color:var(--color-white);'
    };
  }

  render() {
    const v = this.renderVals();
    return (
<div className="flex min-w-0 flex-1 gap-4">
<div className="min-w-0 flex flex-col gap-3.5 seite-voll"><div className="flex flex-wrap items-center gap-y-2.5 gap-x-3.5"><div className="flex items-center gap-1.5"><button className="w-8.5 h-8.5 border border-line-2 rounded-xl bg-white cursor-pointer text-[16px]" onClick={v.prev} aria-label="Zurück">‹</button>
<button className="w-8.5 h-8.5 border border-line-2 rounded-xl bg-white cursor-pointer text-[16px]" onClick={v.next} aria-label="Weiter">›</button>
<button className="h-8.5 py-0 px-3 border border-line-2 rounded-xl bg-white text-[13px] cursor-pointer" onClick={v.showHeute}>Heute</button></div>
<h1 className="m-0 text-[26px] sm:text-[30px] font-medium leading-tight tracking-tight">{v.heading}</h1>
<div className="ml-auto flex gap-2 flex-wrap">{v.isBuero ? <><Verweis className="h-9 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-[13px] text-ink inline-flex items-center no-underline" data-wahl="sperre" href="/app/buchung">Flugzeug sperren</Verweis>
<Verweis className="h-9 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-[13px] text-ink inline-flex items-center no-underline" href="/app/rundfluege">Neuer Rundflug</Verweis></> : null}
<Verweis className="h-9 py-0 px-4 rounded-xl bg-night text-white text-[13px] font-medium inline-flex items-center no-underline" href="/app/buchung">Neue Buchung</Verweis></div></div>
<div className="flex flex-wrap items-center gap-y-2 gap-x-3"><div className="flex bg-well rounded-xl p-0.75 gap-0.5" role="group" aria-label="Zeitraum"><button style={css(v.tagBtn)} onClick={v.showTag}>Tag</button>
<button style={css(v.wocheBtn)} onClick={v.showWoche}>Woche</button>
<button style={css(v.monatBtn)} onClick={v.showMonat}>Monat</button></div>
{v.isTag ? <><div className="flex bg-well rounded-xl p-0.75 gap-0.5" role="group" aria-label="Zeilen"><button style={css(v.resBtn)} onClick={v.showRes}>Flugzeuge</button>
<button style={css(v.fiBtn)} onClick={v.showFi}>Fluglehrer</button></div></> : null}
<label className="flex items-center gap-2 h-8.5 py-0 px-2.5 border border-line-2 rounded-xl bg-white text-[13px] text-mute min-w-55"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" />
<path d="M20 20l-4-4" /></svg>
<input className="border-0 [outline:none] text-[13px] text-ink flex-1 min-w-0 bg-transparent" type="text" aria-label="Person suchen" placeholder="Person oder Kürzel suchen" value={v.query ?? ""} onChange={v.onQuery} /></label>
<button style={css(v.mineBtn)} onClick={v.toggleMine} aria-pressed={v.mineOn}>Nur meine</button>
<div className="ml-auto flex flex-wrap items-center gap-y-1.5 gap-x-3 text-[12px] text-mute">{liste(v.legend).map((l: any, i0: number) => (<span key={i0} className="inline-flex items-center gap-1.25"><span style={css(l?.sw)} />
{l?.label}</span>))}
<span className="inline-flex items-center gap-1.25"><span className="w-3 h-2.5 rounded-[3px] border-[1.5px] border-dashed border-mute" />
angefragt</span></div></div>
{v.isTag ? <><div className="kal-flaeche bg-white border border-line rounded-2xl overflow-x-auto karte"><div className="kal-innen min-w-190"><div className="flex border-b border-b-line h-7.5"><div className="flex-[0_0_170px] border-r border-r-line flex items-center py-0 px-3 text-[11px] text-mute">{v.dayHint}</div>
<div className="flex-1 relative">{liste(v.hours).map((h: any, i0: number) => (<span key={i0} style={css(h?.style)}>{h?.label}</span>))}</div></div>
{liste(v.rows).map((row: any, i0: number) => (<Fragment key={i0}>{" "}
{row?.isHeader ? <><div className="flex items-center gap-2 h-6.5 py-0 px-3 bg-paper border-b border-b-line text-[11px] font-semibold tracking-[0.06em] text-mute"><span>{row?.title}</span></div></> : null}
{" "}
{row?.isRes ? <><div className="kal-zeile flex border-b border-b-line"><div className="flex-[0_0_170px] border-r border-r-line py-1.75 px-3 flex flex-col justify-center gap-0.5 min-w-0"><span className="flex items-center gap-1.5"><span className="text-[13px] font-semibold">{row?.label}</span>
<span style={css(row?.dot)} /></span>
<span className="text-[11px] text-mute whitespace-nowrap overflow-hidden text-ellipsis">{row?.sub}</span></div>
<div className="flex-1 relative overflow-hidden"><span style={css(v.nightL)} />
{" "}
<span style={css(v.nightR)} />
{liste(row?.off).map((o: any, i1: number) => (<span key={i1} style={css(o?.style)} />))}
{liste(row?.slots).map((s: any, i1: number) => (<button key={i1} className="slot" style={css(s?.style)} data-t={s?.t} aria-label={`Neue Buchung um ${s?.t}`} onClick={s?.pick} />))}
{liste(row?.blocks).map((b: any, i1: number) => (<button key={i1} className="kal-block" style={css(b?.style)} onClick={b?.pick}><span className="flex items-center gap-1.25 min-w-0">{b?.hasWarn ? <><span style={css(b?.warnDot)} /></> : null}
<span className="text-[12px] font-semibold whitespace-nowrap overflow-hidden text-ellipsis">{b?.title}</span></span>
{" "}
<span className="text-[11px] whitespace-nowrap overflow-hidden text-ellipsis opacity-[0.8]">{b?.sub}</span>
{" "}
<span className="kal-mehr">{b?.mehr}</span></button>))}
<span style={css(v.nowStyle)} /></div></div></> : null}
{" "}</Fragment>))}</div></div>
<div className="text-[12px] text-mute">{v.tagFoot}</div></> : null}
{v.isWoche ? <><div className="kal-flaeche bg-white border border-line rounded-2xl overflow-x-auto karte"><table className="kal-woche w-full min-w-190 border-collapse text-[12px] [table-layout:fixed]"><thead><tr><th className="text-left py-2 px-3 w-37.5 text-[12px] text-mute font-medium border-b border-b-line">{v.weekNo}</th>
{liste(v.weekDays).map((d: any, i0: number) => (<th key={i0} style={css(d?.th)}><button style={css(d?.btn)} onClick={d?.pick}>{d?.label}</button></th>))}</tr></thead>
<tbody>{liste(v.weekRows).map((w: any, i0: number) => (<tr key={i0}><td className="py-2 px-3 border-b border-b-line [vertical-align:top]"><div className="font-semibold text-[13px]">{w?.label}</div>
<div className="text-[11px] text-mute">{w?.sub}</div></td>
{liste(w?.cells).map((c: any, i1: number) => (<td key={i1} style={css(c?.td)}><div className="flex flex-col gap-0.75">{liste(c?.chips).map((x: any, i2: number) => (<span key={i2} style={css(x?.style)}>{x?.t}</span>))}
{c?.hasMore ? <><span className="text-[11px] text-mute">{c?.more}</span></> : null}</div></td>))}</tr>))}</tbody></table></div>
<div className="text-[12px] text-mute">Klick auf einen Tag öffnet die Tagesansicht.</div></> : null}
{v.isMonat ? <><div className="kal-flaeche bg-white border border-line rounded-2xl overflow-x-auto karte"><div className="kal-innen min-w-190"><div className="grid [grid-template-columns:44px_repeat(7,_minmax(0,_1fr))] items-center h-7.5 border-b border-b-line"><span className="text-center text-[11px] text-mute">KW</span>
{liste(v.monthHead).map((h: any, i0: number) => (<span key={i0} className="py-0 px-2.25 text-[12px] font-medium text-mute">{h?.w}</span>))}</div>
{liste(v.monthRows).map((w: any, i0: number) => (<div key={i0} className="kal-monat grid [grid-template-columns:44px_repeat(7,_minmax(0,_1fr))] border-b border-b-line"><button className="mkw" onClick={w?.pick} aria-label={w?.aria}>{w?.kw}</button>
{liste(w?.cells).map((d: any, i1: number) => (<button key={i1} className="mday" style={css(d?.style)} onClick={d?.pick} aria-label={d?.aria}><span className="flex items-center justify-between gap-1.5 h-6"><span style={css(d?.numStyle)}>{d?.num}</span>
{d?.hasFree ? <><span style={css(d?.freeStyle)}><span style={css(d?.freeDot)} />
{d?.free}</span></> : null}</span>
{" "}
<span className="flex flex-wrap gap-0.75">{liste(d?.pills).map((p: any, i2: number) => (<span key={i2} style={css(p?.style)} />))}</span>
{" "}
<span className="text-[11px] text-mute whitespace-nowrap">{d?.count}</span>
{" "}
<span className="flex flex-wrap gap-0.75 min-w-0">{liste(d?.notes).map((x: any, i2: number) => (<span key={i2} style={css(x?.style)}>{x?.t}</span>))}</span></button>))}</div>))}</div></div>
<div className="text-[12px] text-mute leading-[1.5]">Klick auf einen Tag öffnet die Tagesansicht, dort auf eine freie Zeit klicken und buchen. „3 frei“ heißt: So viele Flugzeuge haben bei Tageslicht noch mindestens 1:30 h am Stück frei. Klick auf die KW öffnet die Woche.</div></> : null}
{v.hasToast ? <><div className="text-[12px] text-ink-2 bg-well rounded-xl py-2 px-2.5">{v.toast}</div></> : null}</div>
{this.fenster(v)}
</div>
    );
  }

  fenster(v) {
    return (
<>
{v.showDrawer ? <><aside className="kal-seite max-w-full bg-white border border-line p-5 flex flex-col gap-3.5">{v.hasSel ? <><div className="flex items-start gap-2"><div className="flex-1 min-w-0"><div className="text-[12px] text-mute">{v.det?.kind}</div>
<div className="text-[18px] font-semibold mt-0.5">{v.det?.title}</div>
<div className="text-[13px] text-ink-2 mt-1">{v.det?.when}</div></div>
<button className="w-8 h-8 border-0 rounded-xl bg-well cursor-pointer" onClick={v.closeSel} aria-label="Schließen">×</button></div>
<div style={css(v.det?.verdictStyle)}>{v.det?.verdict}</div>
<div className="border-t border-t-line pt-3 flex flex-col gap-2">{liste(v.det?.facts).map((f: any, i0: number) => (<div key={i0} className="flex gap-3 text-[13px]"><span className="flex-[0_0_92px] text-mute">{f?.k}</span>
<span className="flex-1 min-w-0">{f?.v}</span></div>))}</div>
<div className="flex flex-wrap gap-2">{liste(v.det?.actions).map((a: any, i0: number) => (<button key={i0} style={css(a?.style)} onClick={a?.pick}>{a?.label}</button>))}
{v.det?.hasFlight ? <><Verweis className="h-9 py-0 px-3.5 rounded-xl bg-night text-white text-[13px] font-medium no-underline inline-flex items-center" data-wahl={v.det?.wahl} href={v.det?.flightHref}>{v.det?.flightLabel}</Verweis></> : null}</div>
{v.det?.stOpen ? <><div className="flex flex-col gap-2.5 border-t border-t-line pt-3"><span className="text-[13px] font-semibold">Grund der Stornierung</span>
<div className="flex flex-wrap gap-1.5">{liste(v.det?.stReasons).map((c: any, i0: number) => (<button key={i0} style={css(c?.style)} onClick={c?.pick}>{c?.label}</button>))}</div>
<label className="text-[12px] text-mute" htmlFor="stx">{v.det?.stLabel}</label>
<textarea className="border border-line-2 rounded-xl py-2 px-2.5 text-[13px] resize-y" id="stx" rows={2} value={v.det?.stText ?? ""} onChange={v.det?.onStText} placeholder="Zum Beispiel: Wetter, Termin auf Sa verschoben" />
<div className="text-[12px] text-mute leading-[1.45]">{v.det?.stNote}</div>
{v.det?.stHasErr ? <><div className="text-[12px] text-bad-ink bg-bad-soft rounded-xl py-2 px-2.5">{v.det?.stErr}</div></> : null}
<div className="flex gap-2 flex-wrap"><button className="h-9 py-0 px-3.5 border-0 rounded-xl bg-night text-white text-[13px] font-medium cursor-pointer" onClick={v.det?.stDo}>Stornieren und benachrichtigen</button>
<button className="h-9 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-[13px] cursor-pointer" onClick={v.det?.stCancel}>Abbrechen</button></div></div></> : null}</> : null}</aside></> : null}
{v.qbOpen ? <><div className="fixed inset-0 [background:rgba(22,25,29,0.35)] flex items-start justify-center px-0 pt-10 pb-6 overflow-y-auto z-50"><section className="w-180 max-w-[calc(100%_-_32px)] bg-white rounded-3xl [box-shadow:0_20px_60px_rgba(22,25,29,0.25)] p-5 flex flex-col gap-3.5" role="dialog" aria-label="Neue Buchung"><div className="flex items-start gap-2"><div className="flex-1"><div className="text-[17px] font-semibold">Neue Buchung</div>
<div className="text-[13px] text-ink-2 mt-0.5">{v.qb?.where}</div></div>
<button className="w-8 h-8 border-0 rounded-xl bg-well cursor-pointer" onClick={v.qbClose} aria-label="Schließen">×</button></div>
<div className="flex flex-col gap-1.5"><span className="text-[12px] text-mute">Art</span>
<div className="flex flex-wrap gap-1.5">{liste(v.qb?.arts).map((c: any, i0: number) => (<button key={i0} style={css(c?.style)} onClick={c?.pick}>{c?.label}</button>))}</div></div>
<div className="flex flex-wrap items-start gap-3">{liste(v.qb?.combos).map((c: any, i0: number) => (<div key={i0} style={css(c?.wrap)}><div className="flex items-center gap-2"><span className="text-[12px] font-medium text-mute">{c?.label}</span></div>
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
<div className="flex flex-wrap items-start gap-y-2.5 gap-x-3.5"><div className="zeit-paar flex items-start gap-2"><div className="flex flex-col gap-1.5"><span className="text-[12px] font-medium text-mute">Von</span>
<span className="flex items-center gap-2 h-10 min-w-42.5 py-0 px-3 border border-line rounded-xl bg-paper text-[14px] font-semibold text-ink" title="Der angeklickte Tag aus dem Kalender"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-mute)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 6h16v14H4zM4 10h16M9 3v4M15 3v4" /></svg>
<span>{v.qb?.vonTag}</span></span></div>
<label className="flex flex-col gap-1.5 text-[12px] font-medium text-mute">Uhrzeit
<Auswahl value={v.qb?.vonVal ?? ""} onChange={v.qb?.onVon} optionen={v.qb?.vonOpts} /></label></div>
<span className="hidden h-10 mt-5.5 items-center text-mute text-[16px] 2xl:flex" aria-hidden="true">→</span>
<div className="zeit-paar flex items-start gap-2"><div className="relative flex flex-col gap-1.5"><span className="text-[12px] font-medium text-mute">{v.qb?.bp?.fieldLabel}</span>
<button className="feld" style={css(v.qb?.bp?.fieldStyle)} onClick={v.qb?.bp?.toggle} aria-expanded={v.qb?.bp?.expanded}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-sky-600)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 6h16v14H4zM4 10h16M9 3v4M15 3v4" /></svg>
{" "}
<span>{v.qb?.bp?.label}</span>
{" "}
<Pfeil className="ml-auto" /></button>
{v.qb?.bp?.open ? <><Schwebe zu={v.qb?.bp?.toggle}><div className="flex items-center gap-2"><button style={css(v.qb?.bp?.prevStyle)} onClick={v.qb?.bp?.prev} aria-label="Voriger Monat">‹</button>
<span className="flex-1 text-center text-[14px] font-semibold">{v.qb?.bp?.title}</span>
<button className="w-8 h-8 border border-line-2 rounded-xl bg-white text-[15px] cursor-pointer" onClick={v.qb?.bp?.next} aria-label="Nächster Monat">›</button></div>
<div className="grid [grid-template-columns:repeat(7,_minmax(0,_1fr))] gap-0.5">{liste(v.qb?.bp?.weekdays).map((w: any, i0: number) => (<span key={i0} className="text-center text-[11px] text-mute py-0.5 px-0">{w?.w}</span>))}
{liste(v.qb?.bp?.cells).map((d: any, i0: number) => (<Fragment key={i0}>{d?.isDay ? <><button style={css(d?.style)} onClick={d?.pick} aria-label={d?.aria} aria-disabled={d?.dis}><span>{d?.label}</span>
<span style={css(d?.dot)} /></button></> : null}
{d?.blank ? <><span /></> : null}</Fragment>))}</div>
<span className="text-[11px] text-mute leading-[1.4]">{v.qb?.bp?.legend}</span></Schwebe></> : null}</div>
<label className="flex flex-col gap-1.5 text-[12px] font-medium text-mute">Uhrzeit
<Auswahl value={v.qb?.bisVal ?? ""} onChange={v.qb?.onBis} optionen={v.qb?.bisOpts} /></label></div></div>
<div className="text-[12px] text-mute">{v.qb?.durText}{" · Standard 1:30 h aus den Einstellungen"}</div>
<label className="flex flex-col gap-1.5 text-[12px] font-medium text-mute"><span>Bemerkung (freiwillig)</span>
<textarea className="w-full border border-line-2 rounded-xl py-2.25 px-2.5 text-[14px] leading-[1.45] text-ink bg-white resize-y" rows={2} value={v.qb?.note ?? ""} onChange={v.qb?.onNote} placeholder={v.qb?.notePh} /></label>
<div style={css(v.qb?.verdictBox)}><span className="text-[14px] font-semibold">{v.qb?.verdict}</span>
{liste(v.qb?.reasons).map((r: any, i0: number) => (<span key={i0} className="flex gap-2 items-baseline text-[13px] leading-[1.45]"><span style={css(r?.dot)} />
<span>{r?.text}</span></span>))}</div>
<div className="flex gap-2 flex-wrap items-center"><button style={css(v.qb?.bookStyle)} onClick={v.qb?.book}>{v.qb?.bookLabel}</button>
<Verweis className="h-10 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-[13px] text-ink inline-flex items-center no-underline" href="/app/buchung">Mehr Optionen</Verweis>
<button className="h-10 py-0 px-3 border-0 bg-transparent text-[13px] text-mute cursor-pointer" onClick={v.qbClose}>Abbrechen</button></div></section></div></> : null}
</>
    );
  }
}
