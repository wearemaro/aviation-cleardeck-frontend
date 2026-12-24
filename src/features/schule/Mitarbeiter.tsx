// @ts-nocheck – Prototyp-Logik aus den Entwürfen, bewusst ohne strenge Typen
"use client";

import { Fragment } from "react";
import { css, istEng, liste } from "./Seite";
import { Verweis } from "./Verweis";
import { Gemeinsam } from "./gemeinsam";

export default class Mitarbeiter extends Gemeinsam {
  // Rolle beim Wechsel in einen anderen Reiter mitnehmen, damit das Menü gleich bleibt
  componentDidMount() {
    this.merken = (ev) => {
      const a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
      if (a) { try { sessionStorage.setItem('fo-rolle', (this.rolle || 'buero') + '|' + Date.now() + '|' + (this.ich || '') + '|' + (a.getAttribute('data-wahl') || this.wahl || '')); } catch (e) {} }
    };
    ['pointerdown', 'click'].forEach((k) => window.addEventListener(k, this.merken, true));
    window.addEventListener('resize', this.mess); this.mess();
  }

  componentWillUnmount() { ['pointerdown', 'click'].forEach((k) => window.removeEventListener(k, this.merken, true)); window.removeEventListener('resize', this.mess); }

  constructor(props) {
    super(props);
    const w = this.wahlVon('', ['ABG', 'JKR', 'OPE', 'MWI']);
    this.state = { sel: w || 'ABG', tab: 'ueb', month: 'nov', only: false, query: '', toast: '', fragen: false, q: null, narrow: typeof window !== 'undefined' && window.innerWidth < 760, list: !w, eng: istEng() };
    this.mess = () => { const k = window.innerWidth < 760, eng = istEng(); if (k !== this.state.narrow || eng !== this.state.eng) this.setState({ narrow: k, eng: eng }); };
  }

  renderVals() {
    const S = this.state;
    const set = (o) => () => this.setState(Object.assign({ toast: '' }, o));
    const hm = (m) => (m ? Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') : '–');
    this.wahl = S.sel;

    // months: [Flüge, Flug, Block, Briefing, Unterricht ohne Flugzeug] in Minuten · valid: [Name, gültig bis, kurz, Hinweis zum Verlängern]
    // today: [Uhrzeit, was, wo, Stand, Farbe] · todo: [Farbe, Titel, Text, Seite, Knopf, kurz, Auswahl dort]
    const CPL = ['CPL(A)', 'unbefristet'], UL = ['UL-Lizenz', 'unbefristet'], FI = 'Lehrberechtigung FI(A)', SEP = 'Klassenberechtigung SEP (Land)';
    const T = {
      ABG: {
        name: 'Anna Berg', grp: 'fi', tags: ['Fluglehrerin', 'FI(A)', 'UL-Lizenz', 'Minijob', 'seit 2021'],
        go: ['Darf heute fliegen und unterrichten', 'Kein CPL, deshalb Rundflüge nur im UL.'], avail: 'verfügbar 07:30–17:00',
        valid: [[FI, '30.04.2028'], [SEP, '31.07.2027', 'SEP'], ['Medical', '15.06.2027'], ['PPL(A)', 'unbefristet'], UL],
        uses: [['Schulung', 1], ['Schnupperflug', 1], ['Rundflug UL', 1], ['Rundflug Flugzeug', 0]],
        months: { nov: [10, 549, 693, 370, 0], okt: [6, 366, 450, 245, 0], sep: [6, 370, 445, 245, 0] },
        today: [['08:30', 'Schulung PWE', 'D-EXMA', 'Debriefing offen', 'caution'], ['14:00', 'Schulung SNO', 'D-EXMB, in der Werkstatt', 'Tausch offen', 'caution']],
        todo: [['ab', 'Flugzeug für 14:00 Uhr tauschen', 'Schulung SNO: D-EXMB ist wegen Werkstatt gesperrt.', '/app/kalender', 'Im Kalender ›', 'Flugzeugtausch offen', '']],
        contact: [['E-Mail', 'anna.berg@beispiel.de'], ['Telefon', '+49 152 0000 0000'], ['Notfallkontakt', 'Tom Berg · +49 160 0000 0001']]
      },
      JKR: {
        name: 'Jonas Kröger', grp: 'fi', tags: ['Fluglehrer', 'CPL(A)', 'FI(A)', 'UL-Lizenz', 'Minijob', 'seit 2023'],
        go: ['Darf heute fliegen und unterrichten', 'Ohne Einschränkung, auch Rundflüge.'], avail: 'verfügbar 08:00–17:00',
        valid: [CPL, [FI, '31.01.2027'], [SEP, '30.09.2027', 'SEP'], ['Medical Klasse 1', '28.02.2027'], UL],
        uses: [['Schulung', 1], ['Schnupperflug', 1], ['Rundflug UL', 1], ['Rundflug Flugzeug', 1]],
        months: { nov: [4, 203, 256, 150, 0], okt: [9, 470, 585, 330, 0], sep: [11, 560, 700, 400, 0] },
        today: [['09:30', 'Schulung SNO', 'D-EXMB, Mangel gemeldet um 10:41', 'eingetragen', 'none'], ['12:00', 'Schnupperflug', 'D-EXMA', 'zugesagt', 'ok']],
        todo: [],
        contact: [['E-Mail', 'jonas.kroeger@beispiel.de'], ['Telefon', '+49 152 0000 0001'], ['Notfallkontakt', 'Lea Kröger · +49 160 0000 0007']]
      },
      OPE: {
        name: 'Ole Peters', grp: 'fi', tags: ['Fluglehrer', 'CPL(A)', 'FI(A)', 'UL-Lizenz', 'Minijob', 'seit 2019'],
        go: ['Darf heute fliegen und unterrichten', 'Ohne Einschränkung, auch Rundflüge.'], avail: 'verfügbar 08–11 und 17–20 Uhr',
        valid: [CPL, [FI, '31.10.2027'], [SEP, '30.11.2026', 'SEP', 'Verlängern per Übungsflug mit Fluglehrer oder über die Flugerfahrung.'], ['Medical Klasse 1', '31.03.2027'], UL],
        uses: [['Schulung', 1], ['Schnupperflug', 1], ['Rundflug UL', 1], ['Rundflug Flugzeug', 1]],
        months: { nov: [6, 174, 409, 200, 300], okt: [6, 300, 370, 210, 360], sep: [7, 340, 420, 240, 270] },
        today: [['08:30', 'Simulator LHO', 'SIM 1', 'eingetragen', 'none'], ['18:00', 'Theorie Meteorologie', 'Schulungsraum', '6 Schüler', 'none']],
        todo: [],
        contact: [['E-Mail', 'ole.peters@beispiel.de'], ['Telefon', '+49 152 0000 0002'], ['Notfallkontakt', 'Ina Peters · +49 160 0000 0008']]
      },
      MWI: {
        name: 'Malte Wiese', grp: 'rf', tags: ['Pilot für Rundflüge', 'CPL(A)', 'Minijob', 'seit 2025'],
        go: ['Darf heute Rundflüge im Flugzeug fliegen', 'Eingewiesen auf C172 und PA-28. Kein Fluglehrer, keine UL-Lizenz.'], avail: 'auf Anfrage für Rundflüge',
        valid: [CPL, [SEP, '31.05.2027', 'SEP'], ['Medical Klasse 1', '31.08.2027']],
        uses: [['Rundflug Flugzeug', 1], ['Rundflug UL', 0], ['Schulung', 0], ['Schnupperflug', 0]],
        months: { nov: [2, 75, 97, 60, 0], okt: [4, 150, 196, 120, 0], sep: [7, 260, 340, 210, 0] },
        today: [],
        todo: [],
        contact: [['E-Mail', 'malte.wiese@beispiel.de'], ['Telefon', '+49 152 0000 0003'], ['Notfallkontakt', 'Kai Wiese · +49 160 0000 0009']]
      }
    };
    const ORDER = ['ABG', 'JKR', 'OPE', 'MWI'];
    // Bezahlte Zeit im November nach der Regel aus den Einstellungen; abgeschlossene Monate bleiben bei Blockzeit
    const PS = this.pilotStd(), aR = this.abrRegeln(), nurBlock = Object.keys(aR.pilot).every((x) => aR.pilot[x] === 'Blockzeit');
    const zeit = (e) => this.pilotMin(e[1], e[3], e[4]), bz = (e) => zeit(e) + e[5], sum = (L, f) => L.reduce((a, e) => a + f(e), 0);
    const totNov = (id) => sum(PS[id], bz);

    // Farben wie unter „Dokumente“: grün in Ordnung, gelb bald, Ring wartet auf andere, blau vom Büro zu prüfen
    const COLOR = { ok: 'var(--color-ok)', ab: 'var(--color-warn)', wait: 'var(--color-white)', pruef: 'var(--color-info)', none: 'var(--color-grey)' }, INK = { ok: 'var(--color-mute)', ab: 'var(--color-warn-ink)', wait: 'var(--color-warn-ink)', pruef: 'var(--color-info-ink)', none: 'var(--color-mute)' };
    const TINT = { ab: ['var(--color-warn-faint)', 'var(--color-warn-line)'], wait: ['var(--color-white)', 'var(--color-warn-line)'], pruef: ['var(--color-info-soft)', 'var(--color-info-line)'] };
    const dot = (k) => 'flex:0 0 9px;width:9px;height:9px;box-sizing:border-box;border-radius:50%;background:' + COLOR[k] + ';' + (k === 'wait' ? 'border:2px solid var(--color-warn);' : '');
    const NOW = Date.UTC(2026, 10, 12), SOON = 60;
    const daysTo = (t) => { const m = /(\d\d)\.(\d\d)\.(\d{4})/.exec(t); return m ? Math.round((Date.UTC(+m[3], +m[2] - 1, +m[1]) - NOW) / 864e5) : null; };
    const rest = (n) => (n === null ? '' : (n <= 90 ? 'in ' + n + ' Tagen' : (n < 365 ? 'noch ' + Math.floor(n / 30.44) + ' Monate' : (n < 730 ? 'noch über 1 Jahr' : 'noch ' + Math.floor(n / 365.25) + ' Jahre'))));
    const OFFEN = ['buero', 'schueler', 'debrief'], unb = (id) => PS[id].filter((e) => OFFEN.indexOf(e[6]) >= 0);

    // Offene Anfragen für Rund- und Schnupperflüge, wie unter „Rundflüge“: [Flug, Art, Uhrzeit, Flugzeug, angefragt], alle am Sa, 14.11.
    const ANFR = [['r3', 'Rundflug', '10:00', 'D-EXMC', ['JKR', 'OPE', 'MWI']], ['r4', 'Schnupperflug', '13:30', 'D-MXMU', ['ABG', 'OPE']]];
    // Was Aufmerksamkeit braucht: abgesprochene Aufgaben, bald ablaufende Berechtigungen, unbestätigte Flüge
    const todoOf = (id) => {
      const x = T[id], out = x.todo.map((t) => ({ k: t[0], t: t[1], sub: t[2], href: t[3], cta: t[4], short: t[5], wahl: t[6] }));
      x.valid.forEach((v) => { const n = daysTo(v[1]); if (n !== null && n <= SOON) out.push({ k: 'ab', t: v[0] + ' läuft in ' + n + ' Tagen ab', sub: 'Gültig bis ' + v[1] + '. ' + (v[3] || ''), href: '/app/dokumente', cta: 'Dokumente ›', short: (v[2] || v[0]) + ' läuft in ' + n + ' Tagen ab', wahl: id }); });
      const U = unb(id), c = (s) => U.filter((e) => e[6] === s).length, b = c('buero'), s = c('schueler'), d = c('debrief');
      if (U.length) out.push({
        k: b ? 'pruef' : 'wait', t: (U.length === 1 ? '1 Flug' : U.length + ' Flüge') + ' noch unbestätigt, ' + hm(sum(U, bz)) + ' h', short: (U.length === 1 ? '1 Flug' : U.length + ' Flüge') + ' unbestätigt',
        sub: U.length === 1 ? (b ? 'Wartet auf die Bestätigung durch das Büro.' : (s ? 'Wartet auf die Bestätigung durch den Schüler.' : 'Das Debriefing ist noch offen.')) : [b ? b + '× wartet auf das Büro' : '', s ? s + '× wartet auf den Schüler' : '', d ? d + '× Debriefing offen' : ''].filter((q) => q).join(', ') + '.',
        std: true, cta: 'Ansehen'
      });
      const A = ANFR.filter((a) => a[4].indexOf(id) >= 0), vor = (a) => a[4].map((z) => T[z].name.split(' ')[0]);
      if (A.length === 1) out.push({ k: 'wait', t: 'Zusage offen: ' + A[0][1] + ' am Sa, 14.11., ' + A[0][2] + ' Uhr', sub: A[0][3] + '. Angefragt sind ' + vor(A[0]).join(', ').replace(/, ([^,]*)$/, ' und $1') + '. Wer zuerst zusagt, fliegt.', href: '/app/rundfluege', cta: 'Zum Flug ›', short: 'Zusage offen, Sa 14.11.', wahl: 'rf-' + A[0][0] });
      if (A.length > 1) out.push({ k: 'wait', t: A.length + ' Zusagen offen am Sa, 14.11.', sub: A.map((a) => a[1] + ' ' + a[2] + ' Uhr (' + a[3] + ')').join(' und ') + '. Wer zuerst zusagt, fliegt.', href: '/app/rundfluege', cta: 'Zu den Rundflügen ›', short: A.length + ' Zusagen offen, Sa 14.11.', wahl: '' });
      return out;
    };

    // Links: Auswahl
    const q = S.query.trim().toLowerCase(), fits = (id) => !q || (id + ' ' + T[id].name + ' ' + T[id].tags.join(' ')).toLowerCase().indexOf(q) >= 0;
    const groups = [['fi', 'Fluglehrer'], ['rf', 'Piloten für Rundflüge']].map((g) => {
      const ids = ORDER.filter((id) => T[id].grp === g[0] && fits(id));
      return {
        n: ids.length, title: g[1] + ' · ' + ids.length, col: 'November',
        rows: ids.map((id) => {
          const on = S.sel === id, td = todoOf(id), k = td.length ? td[0].k : 'ok';
          return {
            code: id, name: T[id].name, total: hm(totNov(id)) + ' h', on: on ? 'true' : 'false', hint: td.length ? td[0].short + (td.length > 1 ? ' · +' + (td.length - 1) : '') : 'alles in Ordnung', dot: dot(k),
            hintStyle: 'display:flex;align-items:center;gap:7px;min-width:0;font-size:12px;line-height:1.35;color:' + INK[k] + ';' + (k === 'ok' ? '' : 'font-weight:500;'),
            avatar: 'flex:0 0 36px;height:36px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:600;' + (on ? 'background:var(--color-night);color:var(--color-white);' : 'background:var(--color-well);color:var(--color-ink-2);'),
            style: 'flex:0 0 auto;display:flex;width:100%;box-sizing:border-box;text-align:left;gap:11px;align-items:center;min-height:58px;padding:9px 10px;border-radius:12px;cursor:pointer;color:var(--color-ink);font-family:inherit;' + (on ? 'background:var(--color-sky-soft);border:1px solid var(--color-sky-line);' : 'border:1px solid transparent;'),
            pick: set({ sel: id, only: false, list: false })
          };
        })
      };
    }).filter((g) => g.n);

    // Rechts: die gewählte Person
    const p = T[S.sel], PL = PS[S.sel], U = unb(S.sel);
    const card = 'background:var(--color-white);border:1px solid var(--color-line);border-radius:16px;padding:16px 18px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px;min-width:0;';
    const uses = p.uses.map((u) => ({ t: (u[1] ? '✓ ' : '✕ ') + u[0], style: 'font-size:12px;padding:4px 10px;border-radius:999px;white-space:nowrap;' + (u[1] ? 'background:var(--color-white);border:1px solid var(--color-sky-line);color:var(--color-sky-ink);font-weight:500;' : 'background:transparent;border:1px solid var(--color-line-2);color:var(--color-mute);') }));
    const tabs = [['ueb', 'Überblick'], ['std', 'Stunden']].map((t) => { const on = S.tab === t[0]; return { label: t[1], on: on ? 'true' : 'false', pick: set({ tab: t[0], only: false }), style: 'min-height:46px;padding:0 14px;border:0;border-bottom:2px solid ' + (on ? 'var(--color-sky-600)' : 'transparent') + ';border-top:2px solid transparent;background:transparent;font-size:14px;cursor:pointer;font-family:inherit;' + (on ? 'color:var(--color-sky-ink);font-weight:600;' : 'color:var(--color-ink-2);') }; });
    const btn = (main) => 'flex:0 0 auto;min-height:38px;box-sizing:border-box;padding:0 14px;border-radius:12px;font-size:13px;font-weight:500;text-decoration:none;display:inline-flex;align-items:center;cursor:pointer;font-family:inherit;' + (main ? 'background:var(--color-night);border:1px solid var(--color-night);color:var(--color-white);' : 'background:var(--color-white);border:1px solid var(--color-line-2);color:var(--color-ink);');
    const opens = todoOf(S.sel).map((o) => ({
      t: o.t, sub: o.sub, isLink: !o.std, isBtn: !!o.std, href: o.href || '', wahl: o.wahl || '', cta: o.cta, dot: dot(o.k), btn: btn(o.k === 'ab' && o.href === '/app/kalender'), pick: set({ tab: 'std', month: 'nov', only: true }),
      box: 'display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;padding:11px 14px;border-radius:12px;border:1px ' + (o.k === 'wait' ? 'dashed ' : 'solid ') + TINT[o.k][1] + ';background:' + TINT[o.k][0] + ';'
    }));
    const PILL = { ok: 'background:var(--color-sky-soft);color:var(--color-sky-ink);', caution: 'background:var(--color-warn-soft);color:var(--color-warn-ink);', none: 'background:var(--color-well);color:var(--color-ink-2);' };
    const today = p.today.map((d) => ({ time: d[0], what: d[1], where: d[2], state: d[3], pill: 'flex:0 0 auto;font-size:12px;font-weight:500;padding:3px 9px;border-radius:999px;white-space:nowrap;' + PILL[d[4]] }));
    const nA = sum(PL, zeit), nB = sum(PL, (e) => e[5]), seg = (n, c, r) => 'flex:' + n + ' 1 0;height:12px;background:' + c + ';border-radius:' + r + ';', lA = nurBlock ? 'Block ' : 'Flüge ';
    const nov = { total: hm(nA + nB) + ' h', n: PL.length + ' Flüge', la: lA + hm(nA), lb: 'Briefing ' + hm(nB), a: seg(nA, 'var(--color-link)', '4px 0 0 4px'), b: seg(nB, 'var(--color-sky-line)', '0 4px 4px 0'), aria: lA + hm(nA) + ' und Briefing ' + hm(nB) };
    const valid = p.valid.map((v) => ({ v: v, n: daysTo(v[1]) })).sort((a, b) => (a.n === null ? 1e9 : a.n) - (b.n === null ? 1e9 : b.n)).map((x) => {
      const soon = x.n !== null && x.n <= SOON;
      return { name: x.v[0].replace('Klassenb', 'Klassen\u00ADb').replace('Lehrb', 'Lehr\u00ADb'), until: x.n === null ? 'unbefristet' : 'bis ' + x.v[1], rest: rest(x.n), dot: dot(soon ? 'ab' : 'ok'), ink: soon ? 'font-weight:600;color:var(--color-warn-ink);' : '', box: 'min-width:0;box-sizing:border-box;display:flex;flex-direction:column;gap:5px;padding:11px 12px;border-radius:12px;border:1px solid ' + (soon ? 'var(--color-warn-line);background:var(--color-warn-faint);' : 'var(--color-well);') };
    });

    // Stunden je Monat
    const ML = [['nov', 'November', ', bis heute'], ['okt', 'Oktober', ''], ['sep', 'September', '']], totM = (m) => (m === 'nov' ? totNov(S.sel) : p.months[m][2] + p.months[m][3]);
    const max = Math.max.apply(null, ML.map((m) => totM(m[0]))), mv = p.months[S.month], isNov = S.month === 'nov', mName = ML.filter((m) => m[0] === S.month)[0][1];
    const months = ML.map((m) => { const on = S.month === m[0]; return {
      label: m[1], total: hm(totM(m[0])) + ' h', n: p.months[m[0]][0] + ' Flüge' + m[2], on: on ? 'true' : 'false', pick: set({ month: m[0], only: false }),
      bar: 'display:block;height:6px;border-radius:3px;background:' + (on ? 'var(--color-sky-600)' : 'var(--color-sky-line)') + ';width:' + Math.round(totM(m[0]) / max * 100) + '%;',
      style: 'min-width:0;box-sizing:border-box;display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:12px 14px;border-radius:12px;text-align:left;cursor:pointer;font-family:inherit;color:var(--color-ink);' + (on ? 'background:var(--color-sky-faint);border:1.5px solid var(--color-sky-600);' : 'background:var(--color-white);border:1px solid var(--color-line-2);')
    }; });
    const facts = [['Flugzeit', hm(mv[1])], ['Blockzeit', hm(mv[2])], ['Briefing', hm(mv[3])]].concat(mv[4] ? [['Unterricht ohne Flugzeug', hm(mv[4])]] : []).concat(isNov && U.length ? [['Davon unbestätigt', hm(sum(U, bz))]] : []).map((f) => ({ k: f[0], v: f[1] + ' h' }));
    const monthNote = 'Bezahlt wird ' + (isNov ? this.pilotSatz() : 'Blockzeit plus Briefingzeit') + '. Alleinflüge der Schüler und private Charterflüge zählen nicht.' + (mv[4] ? ' Ob Unterricht ohne Flugzeug mitzählt, ist noch offen, er steht deshalb getrennt.' : '') + (S.sel === 'OPE' && isNov ? ' Beim Simulator zählt die Gerätezeit als Block.' : '') + (isNov && U.length ? ' Unbestätigte Flüge sind hier schon mitgezählt, ausgezahlt werden sie erst nach der Bestätigung.' : '');
    const ST = { ok: ['bestätigt', 'ok'], buero: ['wartet auf Büro', 'pruef'], schueler: ['wartet auf Schüler', 'wait'], debrief: ['Debriefing offen', 'ab'], in: ['eingetragen', 'none'] };
    const entries = (S.only ? U : PL).map((e) => { const s = ST[e[6]]; return { date: e[0], art: e[1], ac: e[2], block: hm(zeit(e)), brief: hm(e[5]), total: hm(bz(e)), state: s[0], dot: dot(s[1]), ink: 'color:' + (s[1] === 'ok' || s[1] === 'none' ? 'var(--color-ink-2)' : INK[s[1]] + ';font-weight:500') + ';' }; });

    const marker = (num) => ({ num: num, pick: () => this.setState({ fragen: true, q: num }), style: 'height:20px;padding:0 7px;border-radius:12px;border:0;background:' + (S.q === num ? 'var(--color-sky-600)' : 'var(--color-night)') + ';color:var(--color-white);font-size:11px;font-weight:600;cursor:pointer;' });
    const Q = [
      ['F60', 'Zählen Theorie und Simulator zur bezahlten Zeit?', 'Bezahlt werden Schulungs-, Rund- und Schnupperflüge, je Flugart einstellbar. Wie bezahlt ihr Theoriestunden, Briefings am Boden und Simulatorstunden: mit demselben Stundensatz, anders oder gar nicht?'],
      ['R11', 'Reicht das als Arbeitszeitnachweis im Minijob?', 'Die Fluglehrer sind meist Minijobber. Reicht diese Stundenübersicht mit Datum, Block- und Briefingzeit als Aufzeichnung der Arbeitszeit, oder braucht es Beginn und Ende jedes Arbeitstags? Wer muss sie bestätigen?']
    ];
    const questions = Q.map((x) => ({ num: x[0], title: x[1], text: x[2], pick: () => this.setState({ q: x[0] }), boxStyle: 'display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:12px;border:1px solid ' + (S.q === x[0] ? 'var(--color-sky-600)' : 'var(--color-line)') + ';background:' + (S.q === x[0] ? 'var(--color-sky-faint)' : 'var(--color-white)') + ';' }));

    return {
      navStd: this.navStd('Mitarbeiter', 'Flugschulleitung'), narrow: S.narrow, eng: S.eng, showList: !S.eng || S.list, showDetail: !S.eng || !S.list, toList: set({ list: true }),
      query: S.query, onQuery: (ev) => this.setState({ query: ev && ev.target ? ev.target.value : '' }), groups: groups, noRows: !groups.length, teamTotal: hm(ORDER.reduce((a, id) => a + totNov(id), 0)) + ' h',
      card: card, cardHalf: card + 'flex:1 1 320px;', grid: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;',
      sel: { code: S.sel, name: p.name, tags: p.tags.map((t) => ({ t: t })) },
      go: { chips: 'flex:1 1 100%;box-sizing:border-box;display:flex;flex-wrap:wrap;gap:6px;padding-left:' + (S.narrow ? '0' : '50px') + ';', title: p.go[0], sub: p.go[1], icon: 'M5 12l5 5 9-10', box: 'display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;padding:14px 18px;background:var(--color-sky-faint);border-top:1px solid var(--color-sky-soft);color:var(--color-sky-ink);', iconWrap: 'flex:0 0 36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:var(--color-white);background:var(--color-night);' },
      uses: uses, tabs: tabs, isUeb: S.tab === 'ueb', isStd: S.tab === 'std', toStd: set({ tab: 'std', month: 'nov', only: false }),
      hasOpen: opens.length > 0, opens: opens, avail: p.avail, today: today, noToday: !today.length, nov: nov, valid: valid, contact: p.contact.map((c) => ({ k: c[0], v: c[1] })),
      months: months, facts: facts, monthNote: monthNote, flTitle: 'Flüge im ' + mName, colA: nurBlock ? 'Block' : 'Zeit', entries: entries, hasFl: isNov, noFl: !isNov,
      // Am Handy steht der Stand unter dem Flug statt in einer eigenen Spalte
      tbl: 'width:100%;border-collapse:collapse;font-size:13px;' + (S.narrow ? '' : 'min-width:600px;'), onlyNarrow: S.narrow ? 'display:flex;align-items:center;gap:7px;margin-top:4px;font-size:12px;' : 'display:none;',
      thWide: S.narrow ? 'display:none;' : 'width:62px;font-weight:500;padding:6px 8px 8px;text-align:right;', tdWide: S.narrow ? 'display:none;' : 'padding:11px 8px;border-top:1px solid var(--color-line);text-align:right;',
      thStand: S.narrow ? 'display:none;' : 'width:146px;font-weight:500;padding:6px 0 8px 24px;', tdStand: S.narrow ? 'display:none;' : 'padding:11px 0 11px 24px;border-top:1px solid var(--color-line);white-space:nowrap;',
      hasFilter: isNov && U.length > 0, nUnb: String(U.length), toggleOnly: set({ only: !S.only }), onlyOn: S.only ? 'true' : 'false',
      onlyStyle: 'min-height:36px;padding:0 12px;border-radius:12px;font-size:13px;cursor:pointer;font-family:inherit;white-space:nowrap;' + (S.only ? 'background:var(--color-sky-soft);border:1.5px solid var(--color-sky-600);color:var(--color-sky-ink);font-weight:600;' : 'background:var(--color-white);border:1px solid var(--color-line-2);color:var(--color-ink);'),
      hasToast: !!S.toast, toast: S.toast, exportSheet: () => this.setState({ toast: 'Im echten System entsteht hier der Stundenzettel für ' + mName + ' als PDF für die Lohnabrechnung.' }),
      mHours: S.fragen ? ['F60', 'R11'].map(marker) : [], fragen: S.fragen, toggleFragen: () => this.setState({ fragen: !S.fragen, q: null }), fragenLabel: S.fragen ? 'Fragen ausblenden' : 'Fragen einblenden',
      fragenBtn: 'height:30px;padding:0 12px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;border:1px solid ' + (S.fragen ? 'var(--color-sky-line)' : 'var(--color-night-line)') + ';background:' + (S.fragen ? 'var(--color-sky-600)' : 'transparent') + ';color:var(--color-white);',
      questions: questions
    };
  }

  render() {
    const v = this.renderVals();
    return (
<>
<div className="min-w-0 flex flex-col gap-4.5 seite-voll"><div><div className="text-[13px] text-mute">Nur für das Büro · Do, 12.11.2026</div>
<h1 className="mx-0 mt-0.5 mb-0 text-[26px] sm:text-[30px] font-medium leading-tight tracking-tight">Mitarbeiter</h1>
<div className="text-[14px] text-ink-2 mt-1 leading-[1.45]">Wer für die Flugschule fliegt: Einsatz heute, Berechtigungen und bezahlte Stunden.</div></div>
<div className="flex flex-wrap gap-5 items-start zeile-voll">{v.showList ? <><section className="flex-[1_1_330px] min-w-0 bg-white border border-line rounded-2xl p-3 flex flex-col gap-2.5 karte liste-links" aria-label="Auswahl"><label className="flex items-center gap-2 h-10 py-0 px-3 border border-line-2 rounded-xl bg-white text-mute"><svg className="flex-[0_0_14px]" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" />
<path d="M20 20l-4-4" /></svg>
<input className="flex-1 min-w-0 border-0 [outline:none] text-[14px] bg-transparent text-ink" type="text" aria-label="Name oder Kürzel suchen" placeholder="Name oder Kürzel suchen" value={v.query ?? ""} onChange={v.onQuery} /></label>
<div className="flex flex-col gap-1 max-h-172.5 overflow-y-auto -m-0.75 p-0.75">{liste(v.groups).map((g: any, i0: number) => (<Fragment key={i0}><div className="flex-[0_0_auto] flex items-center justify-between gap-2 min-h-8.5 py-1 px-2.5 text-[13px] font-semibold text-ink-2"><span>{g?.title}</span>
<span className="text-[12px] font-normal text-mute">{g?.col}</span></div>
{liste(g?.rows).map((r: any, i1: number) => (<button key={i1} className="mtpick" style={css(r?.style)} onClick={r?.pick} aria-pressed={r?.on}><span style={css(r?.avatar)}>{r?.code}</span>
{" "}
<span className="flex-1 min-w-0 flex flex-col gap-0.75"><span className="flex justify-between gap-2 items-baseline"><span className="text-[14px] font-medium">{r?.name}</span>
<span className="text-[13px] text-ink-2 whitespace-nowrap">{r?.total}</span></span>
<span style={css(r?.hintStyle)}><span style={css(r?.dot)} />
<span className="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap">{r?.hint}</span></span></span></button>))}</Fragment>))}
{v.noRows ? <><div className="text-[13px] text-mute p-2.5">Niemand gefunden.</div></> : null}</div>
<div className="border-t border-t-line px-2.5 pt-2.5 pb-0.5 flex justify-between items-baseline gap-2.5 text-[13px]"><span className="text-mute">Zusammen im November</span>
<span className="font-semibold">{v.teamTotal}</span></div>
<Verweis className="text-link hover:text-sky-ink text-[13px] font-medium no-underline px-2.5 pt-0 pb-1.5" data-wahl="auszahlung" href="/app/abrechnung">Zur Auszahlung ›</Verweis></section></> : null}
{v.showDetail ? <><div className="flex-[3_1_560px] min-w-0 flex flex-col gap-4">{v.eng ? <><button className="self-start min-h-10 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-ink text-[14px] font-medium cursor-pointer" onClick={v.toList}>‹ Zur Liste</button></> : null}
<section className="bg-white border border-line rounded-2xl flex flex-col karte"><div className="flex flex-wrap items-center gap-3.5 px-4.5 pt-4.5 pb-4"><div className="flex-[0_0_52px] h-13 rounded-full bg-sky-soft text-sky-ink flex items-center justify-center text-[14px] font-semibold">{v.sel?.code}</div>
<div className="flex-[1_1_220px] min-w-0"><h2 className="m-0 text-[20px] font-semibold">{v.sel?.name}</h2>
<div className="flex gap-1.5 mt-1.5 flex-wrap">{liste(v.sel?.tags).map((t: any, i0: number) => (<span key={i0} className="text-[12px] py-0.5 px-2 rounded-full bg-well text-ink-2">{t?.t}</span>))}</div></div></div>
<div style={css(v.go?.box)}><span style={css(v.go?.iconWrap)}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={v.go?.icon} /></svg></span>
<div className="flex-[1_1_240px] min-w-0"><div className="text-[16px] font-semibold leading-[1.3]">{v.go?.title}</div>
<div className="text-[13px] leading-[1.45] mt-0.5">{v.go?.sub}</div></div>
<div style={css(v.go?.chips)} role="group" aria-label="Einsetzbar für">{liste(v.uses).map((u: any, i0: number) => (<span key={i0} style={css(u?.style)}>{u?.t}</span>))}</div></div>
<div className="flex gap-1 py-0 px-3 border-t border-t-line" role="tablist" aria-label="Ansicht">{liste(v.tabs).map((t: any, i0: number) => (<button key={i0} style={css(t?.style)} role="tab" aria-selected={t?.on} onClick={t?.pick}>{t?.label}</button>))}</div></section>
{v.isUeb ? <><div className="flex flex-col gap-4">{v.hasOpen ? <><section style={css(v.card)}><h3 className="m-0 text-[15px] font-semibold">Braucht Aufmerksamkeit</h3>
<div className="flex flex-col gap-2">{liste(v.opens).map((o: any, i0: number) => (<div key={i0} style={css(o?.box)}><span style={css(o?.dot)} />
{" "}
<span className="flex-[1_1_220px] min-w-0 flex flex-col gap-0.5"><span className="text-[14px] font-semibold leading-[1.3]">{o?.t}</span>
<span className="text-[12px] leading-[1.4] text-mute">{o?.sub}</span></span>
{" "}
{o?.isLink ? <>{" "}
<Verweis className="text-link hover:text-sky-ink" style={css(o?.btn)} data-wahl={o?.wahl} href={o?.href}>{o?.cta}</Verweis>
{" "}</> : null}
{" "}
{o?.isBtn ? <>{" "}
<button style={css(o?.btn)} onClick={o?.pick}>{o?.cta}</button>
{" "}</> : null}</div>))}</div></section></> : null}
<div className="flex flex-wrap gap-4 items-stretch"><section style={css(v.cardHalf)}><div className="flex flex-wrap justify-between items-baseline gap-y-0.5 gap-x-3"><h3 className="m-0 text-[15px] font-semibold">Heute</h3>
<span className="text-[12px] text-mute">{v.avail}</span></div>
<div className="flex flex-col">{liste(v.today).map((d: any, i0: number) => (<div key={i0} className="flex gap-3 items-start py-2.5 px-0 border-t border-t-line"><span className="flex-[0_0_42px] text-[14px] font-semibold leading-[1.3]">{d?.time}</span>
<span className="flex-1 min-w-0 flex flex-col gap-0.5"><span className="text-[14px] leading-[1.3]">{d?.what}</span>
<span className="text-[12px] leading-[1.4] text-mute">{d?.where}</span></span>
<span style={css(d?.pill)}>{d?.state}</span></div>))}
{v.noToday ? <><div className="text-[14px] text-mute py-2.5 px-0 border-t border-t-line">Heute nichts geplant.</div></> : null}</div></section>
<section style={css(v.cardHalf)}><div className="flex flex-wrap justify-between items-baseline gap-y-0.5 gap-x-3"><h3 className="m-0 text-[15px] font-semibold">Stunden im November</h3>
<span className="text-[12px] text-mute">bis heute</span></div>
<div className="flex items-baseline gap-2.5 border-t border-t-line pt-2.5"><span className="text-[26px] font-semibold tracking-[-0.01em]">{v.nov?.total}</span>
<span className="text-[13px] text-mute">{v.nov?.n}</span></div>
<div className="flex gap-0.5" role="img" aria-label={v.nov?.aria}><span style={css(v.nov?.a)} />
<span style={css(v.nov?.b)} /></div>
<div className="flex flex-wrap gap-y-1.5 gap-x-4.5 text-[13px] text-ink-2"><span className="inline-flex items-center gap-1.75"><span className="w-2.25 h-2.25 rounded-[2px] bg-sky-600" />
{v.nov?.la}</span>
<span className="inline-flex items-center gap-1.75"><span className="w-2.25 h-2.25 rounded-[2px] bg-sky-line" />
{v.nov?.lb}</span></div>
<button className="self-start mt-auto min-h-8 p-0 border-0 bg-transparent text-link text-[13px] font-medium cursor-pointer" onClick={v.toStd}>Alle Flüge und Monate ansehen ›</button></section></div>
<section style={css(v.card)}><div className="flex flex-wrap justify-between items-baseline gap-y-0.5 gap-x-3"><h3 className="m-0 text-[15px] font-semibold">Berechtigungen</h3>
<Verweis className="text-link hover:text-sky-ink text-[13px] font-medium no-underline" data-wahl={v.sel?.code} href="/app/dokumente">Dokumente ansehen ›</Verweis></div>
<div style={css(v.grid)}>{liste(v.valid).map((v: any, i0: number) => (<div key={i0} style={css(v?.box)}><span className="text-[13px] font-medium leading-[1.35]">{v?.name}</span>
{" "}
<span className="flex items-center gap-1.75 text-[13px]"><span style={css(v?.dot)} />
<span style={css(v?.ink)}>{v?.until}</span></span>
{" "}
<span className="text-[12px] text-mute">{v?.rest}</span></div>))}</div></section>
<section style={css(v.card)}><h3 className="m-0 text-[15px] font-semibold">Kontakt</h3>
<div style={css(v.grid)}>{liste(v.contact).map((c: any, i0: number) => (<div key={i0} className="min-w-0 flex flex-col gap-0.75 py-2.5 px-3 rounded-xl bg-paper"><span className="text-[12px] text-mute">{c?.k}</span>
<span className="text-[13px] leading-[1.4] [overflow-wrap:anywhere]">{c?.v}</span></div>))}</div></section></div></> : null}
{v.isStd ? <><div className="flex flex-col gap-4"><section style={css(v.card)}><div className="flex flex-wrap items-center gap-y-2 gap-x-3"><h3 className="m-0 text-[15px] font-semibold">Bezahlte Stunden</h3>
<button className="ml-auto min-h-9.5 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-ink text-[13px] font-medium cursor-pointer" onClick={v.exportSheet}>Stundenzettel als PDF</button></div>
{v.hasToast ? <><div className="text-[12px] leading-[1.45] text-ink-2 bg-well rounded-xl py-2 px-2.5" role="status">{v.toast}</div></> : null}
<div style={css(v.grid)} role="group" aria-label="Monat">{liste(v.months).map((m: any, i0: number) => (<button key={i0} style={css(m?.style)} onClick={m?.pick} aria-pressed={m?.on}><span className="text-[13px] text-ink-2">{m?.label}</span>
{" "}
<span className="text-[20px] font-semibold tracking-[-0.01em]">{m?.total}</span>
{" "}
<span className="block w-full h-1.5 rounded-[3px] bg-well overflow-hidden"><span style={css(m?.bar)} /></span>
{" "}
<span className="text-[12px] text-mute">{m?.n}</span></button>))}</div>
<div className="flex flex-wrap border-t border-t-line pt-3 gap-y-2.5 gap-x-8">{liste(v.facts).map((f: any, i0: number) => (<div key={i0} className="flex flex-col gap-0.5"><span className="text-[12px] text-mute">{f?.k}</span>
<span className="text-[15px] font-semibold">{f?.v}</span></div>))}</div>
<div className="text-[12px] text-mute leading-[1.5]">{v.monthNote}</div></section>
<section style={css(v.card)}><div className="flex flex-wrap items-center justify-between gap-y-2 gap-x-3 min-h-9"><h3 className="m-0 text-[15px] font-semibold">{v.flTitle}</h3>
{v.hasFilter ? <><button style={css(v.onlyStyle)} onClick={v.toggleOnly} aria-pressed={v.onlyOn}>{"Nur unbestätigte · "}{v.nUnb}</button></> : null}</div>
{v.hasFl ? <><div className="overflow-x-auto"><table style={css(v.tbl)}><thead><tr className="text-left text-mute text-[12px]"><th className="w-15.5 font-medium pr-2 pl-0 pt-1.5 pb-2">Datum</th>
<th className="font-medium px-2 pt-1.5 pb-2">Flug</th>
<th style={css(v.thWide)}>{v.colA}</th>
<th style={css(v.thWide)}>Briefing</th>
<th className="w-15.5 font-medium px-2 pt-1.5 pb-2 text-right">Gesamt</th>
<th style={css(v.thStand)}>Stand</th></tr></thead>
<tbody>{liste(v.entries).map((e: any, i0: number) => (<tr key={i0}><td className="pr-2 pl-0 pt-2.75 pb-2.75 border-t border-t-line text-ink-2">{e?.date}</td>
<td className="py-2.75 px-2 border-t border-t-line"><span className="font-medium">{e?.art}</span>
<span className="text-mute">{"· "}{e?.ac}</span>
<span style={css(v.onlyNarrow)}><span style={css(e?.dot)} />
<span style={css(e?.ink)}>{e?.state}</span></span></td>
<td style={css(v.tdWide)}>{e?.block}</td>
<td style={css(v.tdWide)}>{e?.brief}</td>
<td className="py-2.75 px-2 border-t border-t-line text-right font-semibold">{e?.total}</td>
<td style={css(v.tdStand)}><span className="inline-flex items-center gap-1.75"><span style={css(e?.dot)} />
<span style={css(e?.ink)}>{e?.state}</span></span></td></tr>))}</tbody></table></div></> : null}
{" "}
{v.noFl ? <><div className="text-[13px] leading-[1.5] text-mute">Der Dummy zeigt einzelne Flüge nur für November. Im echten System stehen sie hier für jeden Monat.</div></> : null}</section></div></> : null}</div></> : null}</div></div>
</>
    );
  }
}
