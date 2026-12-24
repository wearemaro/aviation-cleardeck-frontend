// @ts-nocheck – Prototyp-Logik aus den Entwürfen, bewusst ohne strenge Typen
"use client";

import { Fragment } from "react";
import { css, istEng, liste } from "./Seite";
import { Verweis } from "./Verweis";
import { Gemeinsam } from "./gemeinsam";
import { Pfeil } from "./Felder";
import Flugbuch from "./Flugbuch";

export default class Schueler extends Gemeinsam {
  // Rolle beim Wechsel in einen anderen Reiter mitnehmen, damit das Menü gleich bleibt
  componentDidMount() {
    this.merken = (ev) => {
      const a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
      if (a) { try { sessionStorage.setItem('fo-rolle', (this.rolle || 'buero') + '|' + Date.now() + '|' + (this.ich || '') + '|' + (a.getAttribute('data-wahl') || this.wahl || '')); } catch (e) {} }
    };
    ['pointerdown', 'click'].forEach((k) => window.addEventListener(k, this.merken, true));
    window.addEventListener('resize', this.mess); this.mess();
    if (this.state.tab === 'dok') this.zeigDok();
  }

  componentWillUnmount() { ['pointerdown', 'click'].forEach((k) => window.removeEventListener(k, this.merken, true)); window.removeEventListener('resize', this.mess); }

  constructor(props) {
    super(props);
    // Auswahl aus einem anderen Reiter; mit „-dok“ öffnen sich gleich die Dokumente
    const ids = ['SNO', 'LHO', 'TBR', 'PWE', 'MKA', 'LUM', 'JEN', 'FOH', 'HSE'], w = this.wahlVon('', ids.concat(ids.map((x) => x + '-dok')));
    this.state = { role: this.rolleVon('buero', { buero: 'buero', fi: 'fi' }), sel: w.slice(0, 3) || 'SNO', tab: w.length > 3 ? 'dok' : 'ueb', list: !w, eng: istEng(), narrow: typeof window !== 'undefined' && window.innerWidth < 760, only: false, grp: {}, openP: {}, fragen: false, q: null, query: '', ovr: {}, adj: false, adjK: null, adjE: null, adjWhy: '', adjErr: '', up: null, upl: {}, pend: {}, back: {}, chk: null, docMsg: '' };
    if (w === 'PWE-dok') this.state.chk = 'Medical';
    // Auf schmalen Bildschirmen gleich zu den Dokumenten rollen
    this.zeigDok = () => { if (this.state.narrow) setTimeout(() => { if (this._dokEl && this._dokEl.scrollIntoView) this._dokEl.scrollIntoView({ block: 'end', behavior: 'smooth' }); }, 120); };
    this.mess = () => { const k = window.innerWidth < 760, eng = istEng(); if (k !== this.state.narrow || eng !== this.state.eng) this.setState({ narrow: k, eng: eng }); };
  }

  renderVals() {
    const S = this.state;
    this.wahl = S.sel;
    const set = (o) => () => this.setState(o);
    const ME = { buero: ['BLA', 'Birte Lange', 'Flugschulleitung'], fi: ['ABG', 'Anna Berg', 'Fluglehrerin'] };
    const me = { code: ME[S.role][0], name: ME[S.role][1], role: ME[S.role][2] };
    const office = S.role === 'buero';
    const fmt = (v) => String(v).replace('.', ',');
    const PPL = (t, d, s, sx, x, l) => [['Gesamt', t, 45], ['Mit Fluglehrer', d, 25], ['Allein', s, 10], ['Allein Überland', sx, 5], ['Überlandflug 270 km', x, 1], ['Landungen allein', l, 10]];

    const P = {
      SNO: {
        kind: 'student', name: 'Sara Nolte', sub: 'PPL(A) · vor dem Alleinflug', tags: ['Flugschülerin', 'PPL(A)', 'seit April 2026'],
        goTitle: 'Darf heute fliegen, mit Fluglehrer', goLvl: 'ok', goSub: 'Keine Alleinflugfreigabe: nur Schulungen mit Fluglehrer.',
        min: PPL(23.4, 23.4, 0, 0, 0, 0),
        theo: '4 von 9 Fächern bestanden · 62 von 102 h',
        tot: [['Gesamt', '23:24'], ['Mit Fluglehrer', '23:24'], ['Allein', '0:00'], ['Landungen', '142']],
        stamm: [['E-Mail', 'sara.nolte@beispiel.de'], ['Telefon', '+49 151 0000 0000'], ['Notfallkontakt', 'Jens Nolte (Vater) · +49 160 0000 0000'], ['Medical', 'Klasse 2 · Original gesehen von BLA am 14.05.2026 · keine Kopie']]
      },
      MKA: {
        kind: 'student', name: 'Mira Kahl', sub: 'PPL(A) · Beginn', tags: ['Flugschülerin', 'PPL(A)', 'seit Oktober 2026'],
        goTitle: 'Darf heute fliegen, mit Fluglehrer', goLvl: 'ok', goSub: 'Keine Alleinflugfreigabe: nur Schulungen mit Fluglehrer.',
        min: PPL(2.9, 2.9, 0, 0, 0, 0),
        theo: '0 von 9 Fächern bestanden · 8,5 von 102 h',
        tot: [['Gesamt', '2:51'], ['Mit Fluglehrer', '2:51'], ['Allein', '0:00'], ['Landungen', '14']],
        stamm: [['E-Mail', 'mira.kahl@beispiel.de'], ['Telefon', '+49 151 0000 0004'], ['Notfallkontakt', 'Eva Kahl (Mutter) · +49 160 0000 0004'], ['Medical', 'Klasse 2 · Original gesehen von BLA am 29.10.2026 · keine Kopie']]
      },
      LHO: {
        kind: 'student', name: 'Lena Hoff', sub: 'PPL(A) · Platzrunden', tags: ['Flugschülerin', 'PPL(A)', 'seit Juni 2026'],
        goTitle: 'Darf heute fliegen, mit Fluglehrer', goLvl: 'ok', goSub: 'Keine Alleinflugfreigabe: nur Schulungen mit Fluglehrer.',
        min: PPL(16.2, 16.2, 0, 0, 0, 0),
        theo: '1 von 9 Fächern bestanden · 77,5 von 102 h',
        tot: [['Gesamt', '16:12'], ['Mit Fluglehrer', '16:12'], ['Allein', '0:00'], ['Landungen', '98']],
        stamm: [['E-Mail', 'lena.hoff@beispiel.de'], ['Telefon', '+49 151 0000 0001'], ['Notfallkontakt', 'Mark Hoff · +49 160 0000 0002'], ['Medical', 'Klasse 2 · Original gesehen von BLA am 22.03.2026 · keine Kopie']]
      },
      TBR: {
        kind: 'student', name: 'Tim Brandt', sub: 'PPL(A) · Alleinflug-Phase', tags: ['Flugschüler', 'PPL(A)', 'seit Januar 2026'],
        goTitle: 'Darf heute allein fliegen, nur Platzrunden', goLvl: 'ok', goSub: 'Überland nur mit Fluglehrer, bis die Freigabe erweitert ist.',
        min: PPL(31.5, 27, 4.5, 0, 0, 22),
        theo: '6 von 9 Fächern bestanden · 90 von 102 h',
        tot: [['Gesamt', '31:30'], ['Mit Fluglehrer', '27:00'], ['Allein', '4:30'], ['Landungen', '186']],
        stamm: [['E-Mail', 'tim.brandt@beispiel.de'], ['Telefon', '+49 151 0000 0002'], ['Notfallkontakt', 'Jana Brandt · +49 160 0000 0003'], ['Medical', 'Klasse 2 · Original gesehen von BLA am 17.01.2026 · keine Kopie']]
      },
      PWE: {
        kind: 'student', name: 'Paul Weber', sub: 'PPL(A) · Navigation, Prüfung in Sicht', tags: ['Flugschüler', 'PPL(A)', 'seit Oktober 2025'],
        goTitle: 'Darf heute allein fliegen, auch Überland', goLvl: 'ok', goSub: 'Bis zur Prüfung fehlen noch 1,6 h Überland allein und der lange Überlandflug (270 km).',
        min: PPL(41.2, 29, 12.2, 3.4, 0, 38),
        theo: '7 von 9 Fächern bestanden · 100,5 von 102 h',
        tot: [['Gesamt', '41:12'], ['Mit Fluglehrer', '29:00'], ['Allein', '12:12'], ['Landungen', '244']],
        stamm: [['E-Mail', 'paul.weber@beispiel.de'], ['Telefon', '+49 151 0000 0003'], ['Notfallkontakt', 'Lisa Weber · +49 160 0000 0005'], ['Medical', 'Klasse 2 · Original gesehen von BLA am 30.11.2024 · keine Kopie']]
      },
      JEN: {
        kind: 'student', name: 'Jan Ens', sub: 'LAPL(A) · Theorie-Start', tags: ['Flugschüler', 'LAPL(A)', 'seit November 2026'],
        goTitle: 'Darf heute fliegen, mit Fluglehrer', goLvl: 'ok', goSub: 'Noch keine Flugstunden: die Ausbildung beginnt mit der Theorie, heute um 18:00 Uhr.',
        min: [['Gesamt', 0, 30], ['Mit Fluglehrer', 0, 15], ['Allein', 0, 6], ['Allein Überland', 0, 3], ['Überlandflug 150 km', 0, 1]],
        theo: '0 von 9 Fächern bestanden · 1,5 von 102 h',
        tot: [['Gesamt', '0:00'], ['Mit Fluglehrer', '0:00'], ['Allein', '0:00'], ['Landungen', '0']],
        stamm: [['E-Mail', 'jan.ens@beispiel.de'], ['Telefon', '+49 151 0000 0005'], ['Notfallkontakt', 'Petra Ens · +49 160 0000 0006'], ['Medical', 'LAPL · Original gesehen von BLA am 04.11.2026 · keine Kopie']]
      },
      LUM: {
        kind: 'student', name: 'Lukas Meier', sub: 'ATPL(A) integriert · Monat 15 von 39', tags: ['Flugschüler', 'ATPL(A) integriert', 'seit September 2025'],
        goTitle: 'Darf heute fliegen, auch allein Überland', goLvl: 'ok', goSub: 'Ohne Einschränkung, Medical Klasse 1 vorhanden.',
        min: [['Gesamt', 88.5, 195], ['Mit Fluglehrer', 52, 95], ['Als verantwortlicher Pilot', 31, 70], ['Überland als PIC', 12, 50]],
        theo: '5 von 13 Fächern bestanden · 2 von 6 Sitzungen',
        tot: [['Gesamt', '88:30'], ['Mit Fluglehrer', '52:00'], ['Als PIC', '31:00'], ['Landungen', '214']],
        stamm: [['E-Mail', 'lukas.meier@beispiel.de'], ['Telefon', '+49 151 0000 0007'], ['Notfallkontakt', 'Anke Meier (Mutter) · +49 160 0000 0007'], ['Medical', 'Klasse 1 · Original gesehen von BLA am 20.05.2026 · keine Kopie']]
      },
      FOH: {
        kind: 'charter', name: 'Frank Ohm', sub: 'PPL(A) · SEP · C172 und PA-28', tags: ['Charterpilot', 'PPL(A)', 'Mitglied seit 2019'],
        goTitle: 'Darf heute fliegen, nachts ohne Passagiere', goLvl: 'caution', goSub: 'Bei Tag sind Passagiere möglich. Mit der PA-28 wäre in 49 Tagen ein Checkflug fällig.',
        types: [['Cessna C172', 'Eingewiesen 2019 · letzter Flug vor 4 Tagen', 'aktuell', 'ok'], ['Piper PA-28', 'Eingewiesen 2021 · letzter Flug vor 41 Tagen', 'Checkflug in 49 Tagen', 'none'], ['Ultraleicht (D-MXMU)', 'Keine UL-Berechtigung', 'nicht buchbar', 'none']],
        tot: [['Gesamt', '412:36'], ['Bei uns', '186:05'], ['Letzte 90 Tage', '5:05'], ['Landungen 90 Tage', '4']],
        stamm: [['E-Mail', 'frank.ohm@beispiel.de'], ['Telefon', '+49 171 0000 0000'], ['Notfallkontakt', 'Ute Ohm · +49 172 0000 0000'], ['Medical', 'Klasse 2 · Original gesehen von BLA am 05.12.2025 · keine Kopie'], ['Lizenz', 'PPL(A) · Kopie hochgeladen']]
      },
      HSE: {
        kind: 'charter', name: 'Hanna Seidel', sub: 'PPL(A) · SEP · C172', tags: ['Charterpilotin', 'PPL(A)', 'Mitglied seit 2024'],
        goTitle: 'Darf heute fliegen, auch mit Passagieren', goLvl: 'ok', goSub: 'Buchbar ist nur die C172, für die PA-28 fehlt die Einweisung.',
        types: [['Cessna C172', 'Eingewiesen 2024 · letzter Flug vor 12 Tagen', 'aktuell', 'ok'], ['Piper PA-28', 'Nicht eingewiesen', 'Einweisung nötig', 'none'], ['Ultraleicht (D-MXMU)', 'Keine UL-Berechtigung', 'nicht buchbar', 'none']],
        tot: [['Gesamt', '268:40'], ['Bei uns', '54:15'], ['Letzte 90 Tage', '6:20'], ['Landungen 90 Tage', '9']],
        stamm: [['E-Mail', 'hanna.seidel@beispiel.de'], ['Telefon', '+49 171 0000 0002'], ['Notfallkontakt', 'Ole Seidel · +49 172 0000 0003'], ['Medical', 'Klasse 2 · Original gesehen von BLA am 07.05.2026 · keine Kopie'], ['Lizenz', 'PPL(A) · Kopie hochgeladen']]
      }
    };
    const PS = { SNO: { upTo: 12, tries: { 10: 2, 12: 2, 13: 2 }, rep: { 13: '1. Versuch am 10.11., 2. Versuch heute 09:30: Beim Ausschweben noch zu früh gezogen' } }, MKA: { upTo: 3 }, LHO: { upTo: 10, rep: { 11: '1. Versuch am 11.11.: Seitenwindlandung noch unsicher' } }, TBR: { upTo: 17, tries: { 14: 2 }, rep: { 18: '1. Versuch am 07.11.: Notlandefeld zu spät gewählt' } }, PWE: { upTo: 27, ok: [29, 30], tries: { 24: 2 }, rep: { 28: '1. Versuch am 07.11.: Standlinie mit VOR noch unsicher · 2. Versuch heute 08:30, Debriefing noch offen' } } };
    // Unterlagen einer Person im Rohformat: [Name, Gültigkeit, Stand, Ablage, Datum, eingereicht]
    const rawOf = (id) => this.dokBuild({ code: id, name: P[id].name }).raw;
    // Farben und 60-Tage-Regel wie unter „Dokumente“ und „Mitarbeiter“
    const COLOR = { ok: 'var(--color-ok)', ab: 'var(--color-warn)', wait: 'var(--color-white)', fehlt: 'var(--color-bad)', pruef: 'var(--color-info)', none: 'var(--color-grey)' }, INK = { ok: 'var(--color-mute)', ab: 'var(--color-warn-ink)', wait: 'var(--color-warn-ink)', fehlt: 'var(--color-bad-ink)', pruef: 'var(--color-info-ink)', none: 'var(--color-mute)' };
    const TINT = { ab: ['var(--color-warn-faint)', 'var(--color-warn-line)'], wait: ['var(--color-white)', 'var(--color-warn-line)'], fehlt: ['var(--color-bad-soft)', 'var(--color-bad-line)'], pruef: ['var(--color-info-soft)', 'var(--color-info-line)'], none: ['var(--color-white)', 'var(--color-well)'] };
    const dot = (k) => 'flex:0 0 9px;width:9px;height:9px;box-sizing:border-box;border-radius:50%;background:' + COLOR[k] + ';' + (k === 'wait' ? 'border:2px solid var(--color-warn);' : '');
    const NOW = Date.UTC(2026, 10, 12), SOON = 60;
    const daysTo = (t) => { const m = /(\d\d)\.(\d\d)\.(\d{4})/.exec(t || ''); return m ? Math.round((Date.UTC(+m[3], +m[2] - 1, +m[1]) - NOW) / 864e5) : null; };
    const dateIn = (t) => (/(\d\d\.\d\d\.\d{4})/.exec(t || '') || ['', ''])[1];
    const inTg = (n) => (n < 0 ? 'abgelaufen' : (n === 0 ? 'heute' : (n === 1 ? 'morgen' : 'in ' + n + ' Tagen')));
    const rest = (n) => (n < 0 ? 'abgelaufen' : (n <= 90 ? inTg(n) : (n < 365 ? 'noch ' + Math.floor(n / 30.44) + ' Monate' : (n < 730 ? 'noch über 1 Jahr' : 'noch ' + Math.floor(n / 365.25) + ' Jahre'))));
    const ZUP = 'Zuverlässigkeitsüberprüfung', SHORT = { 'Personalausweis oder Reisepass': 'Ausweis', [ZUP]: 'Überprüfung' }, sh = (n) => SHORT[n] || n;
    const FREI = { SNO: null, MKA: null, LHO: null, JEN: null, TBR: ['Platzrunden', '02.12.2026'], PWE: ['Überland', '17.11.2026'], LUM: ['Überland', '31.01.2027'] };
    const SEP = { FOH: '31.03.2027', HSE: '31.08.2027' };
    // Was nicht aus Unterlagen kommt: [Farbe, Titel, Text, kurz, Seite, Knopf, nur für diese Rolle, in wie vielen Tagen]
    const EXTRA = {
      SNO: [['ab', 'Flugzeug für heute 14:00 Uhr fehlt', 'D-EXMB ist in der Werkstatt. Frei wäre D-EXMC.', 'Flugzeug für 14:00 Uhr fehlt', '/app/kalender', 'Im Kalender ›', '', 0], ['pruef', '1 Flug wartet auf die Bestätigung durch das Büro', 'Schulung vom 10.11. auf D-EXMB. Am Zähler fehlen 0,3 h zum Vorflug.', '1 Flug zu bestätigen', '/app/bordbuch', 'Zum Flug ›', 'buero'], ['wait', '2 Flüge warten auf die Bestätigung durch Sara', 'Schulung von heute 09:30 und vom 05.11.', '2 Flüge unbestätigt', '/app/bordbuch', 'Zum Bordbuch ›', '']],
      PWE: [['ab', 'Debriefing von heute 08:30 Uhr ist noch offen', 'Flugstunde 28, 2. Versuch. Von dir eingetragen.', 'Debriefing offen', '/app/debriefings', 'Zum Debriefing ›', 'fi', 0], ['wait', 'Debriefing von heute 08:30 Uhr ist noch offen', 'Flugstunde 28, 2. Versuch. Wartet auf Anna Berg.', 'Debriefing offen', '/app/debriefings', 'Zum Debriefing ›', 'buero']],
      FOH: [['ab', 'Bei Nacht zurzeit keine Passagiere', 'In den letzten 90 Tagen fehlt ein Start mit Landung bei Nacht, zuletzt am 21.12.2024.', 'nachts keine Passagiere', '', '', '']]
    };
    const RANG = ['fehlt', 'pruef', 'ab', 'wait'];
    const zuDok = (patch) => () => { this.setState(Object.assign({ tab: 'dok', up: null, chk: null, docMsg: '' }, patch)); this.zeigDok(); };
    const aufOf = (id) => {
      const x = P[id], raw = rawOf(id), out = [], stu = x.kind === 'student', first = x.name.split(' ')[0];
      const miss = raw.filter((d) => !d[3] && !d[5] && !/beantragt/.test(d[1])).filter((d) => office || d[0] === ZUP);
      if (miss.length) out.push({ k: 'fehlt', t: miss.map((d) => d[0]).join(' und ') + (miss.length > 1 ? ' fehlen noch' : ' fehlt noch'), sub: miss.some((d) => d[0] === ZUP) ? 'Die Zuverlässigkeitsüberprüfung muss vor dem ersten Alleinflug vorliegen.' : '', short: miss.length === 1 ? sh(miss[0][0]) + ' fehlt' : miss.length + ' Dokumente fehlen', cta: office ? 'Hochladen' : '', main: true, pick: zuDok({ up: { kind: miss[0][0], until: '', file: false, orig: false } }) });
      raw.forEach((d) => {
        const n = /bis /.test(d[1]) ? daysTo(d[1]) : null, soon = n !== null && n <= SOON;
        if (d[5] && office) out.push({ k: 'pruef', t: 'Neues ' + d[0] + ' prüfen', sub: 'Eingereicht ' + d[5][1] + ', ' + d[5][0].replace(/^.* · /, 'gültig ') + '.' + (soon ? ' Das alte läuft ' + inTg(n) + ' ab.' : ''), short: 'Neues ' + sh(d[0]) + ' prüfen', cta: 'Prüfen', main: true, pick: zuDok({ chk: d[0] }) });
        else if (soon && (office || d[0] === 'Medical')) out.push({ k: 'ab', t: d[0] + (n < 0 ? ' ist abgelaufen' : ' läuft ' + inTg(n) + ' ab'), sub: 'Gültig bis ' + dateIn(d[1]) + '.' + (d[5] ? ' Ein neues liegt beim Büro zur Prüfung.' : ' ' + first + ' bekommt vorher Erinnerungen.'), short: sh(d[0]) + ' läuft ' + inTg(n) + ' ab', n: n, cta: office ? 'Neues hochladen' : '', pick: zuDok({ up: { kind: d[0], until: '', file: false, orig: false } }) });
        else if (/beantragt/.test(d[1]) && !d[5]) out.push({ k: 'wait', t: d[0] + ' ist beantragt', sub: 'Seit ' + dateIn(d[1]) + '. Sie muss vor dem ersten Alleinflug vorliegen.', short: sh(d[0]) + ' beantragt', cta: office ? 'Bescheid hochladen' : '', pick: zuDok({ up: { kind: d[0], until: '', file: false, orig: false } }) });
      });
      const f = FREI[id], fn = f ? daysTo(f[1]) : null;
      if (stu && f && fn <= SOON) out.push({ k: 'ab', t: 'Alleinflugfreigabe „' + f[0] + '“ läuft ' + inTg(fn) + ' ab', sub: 'Gültig bis ' + f[1] + '. ' + (office ? 'Verlängern kann sie Anna Berg.' : 'Verlängern kannst du sie als Fluglehrerin.'), short: 'Freigabe läuft ' + inTg(fn) + ' ab', cta: '', n: fn });
      (EXTRA[id] || []).filter((e) => !e[6] || e[6] === S.role).forEach((e) => out.push({ k: e[0], t: e[1], sub: e[2], short: e[3], href: e[4], cta: e[5], wahl: id, n: e[7] }));
      const tg = (o) => (o.n === undefined ? 999 : o.n);
      return out.map((o, i) => [o, i]).sort((a, b) => RANG.indexOf(a[0].k) - RANG.indexOf(b[0].k) || tg(a[0]) - tg(b[0]) || a[1] - b[1]).map((a) => a[0]);
    };

    // Links: Auswahl
    const qq = (S.query || '').trim().toLowerCase();
    const fits = (id) => (!qq || (id + ' ' + P[id].name + ' ' + P[id].tags.join(' ')).toLowerCase().indexOf(qq) >= 0) && (!S.only || aufOf(id).length > 0);
    const ORDER_S = ['SNO', 'PWE', 'LHO', 'TBR', 'MKA', 'JEN', 'LUM'], ORDER_C = ['FOH', 'HSE'];
    const reset = { fb: false, adj: false, adjErr: '', up: null, chk: null, docMsg: '', openP: {} };
    const groups = [['s', 'Flugschüler', ORDER_S], ['c', 'Charterpiloten', ORDER_C]].map((g) => {
      const ids = g[2].filter(fits), nOp = g[2].filter((id) => aufOf(id).length).length, open = !!qq || S.only || S.grp[g[0]] !== false;
      return {
        n: ids.length, title: g[1] + ' · ' + ids.length, exp: open ? 'true' : 'false', chev: open ? '▾' : '▸', toggle: () => this.setState({ grp: Object.assign({}, S.grp, { [g[0]]: !open }) }),
        nOpen: nOp + ' offen', badge: 'flex:0 0 auto;font-size:12px;font-weight:500;padding:2px 8px;border-radius:999px;background:var(--color-warn-soft);color:var(--color-warn-ink);' + (open || !nOp ? 'display:none;' : ''),
        rows: !open ? [] : ids.map((id) => {
          const x = P[id], on = S.sel === id, td = aufOf(id), k = td.length ? td[0].k : 'ok', pct = x.min ? Math.round(Math.min(1, x.min[0][1] / x.min[0][2]) * 100) : 0;
          return {
            code: id, name: x.name, on: on ? 'true' : 'false', dot: dot(k), right: x.min ? fmt(x.min[0][1]) + ' von ' + x.min[0][2] + ' h' : x.tot[0][1] + ' h',
            hint: td.length ? td[0].short + (td.length > 1 ? ' · +' + (td.length - 1) : '') : 'alles in Ordnung',
            hintStyle: 'display:flex;align-items:center;gap:7px;min-width:0;font-size:12px;line-height:1.35;color:' + INK[k] + ';' + (k === 'ok' ? '' : 'font-weight:500;'),
            track: x.min ? 'display:block;height:4px;border-radius:2px;background:' + (on ? 'var(--color-sky-line)' : 'var(--color-well)') + ';overflow:hidden;' : 'display:none;', bar: 'display:block;height:100%;width:' + pct + '%;background:var(--color-sky-600);',
            avatar: 'flex:0 0 36px;height:36px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:600;' + (on ? 'background:var(--color-night);color:var(--color-white);' : 'background:var(--color-well);color:var(--color-ink-2);'),
            style: 'flex:0 0 auto;display:flex;width:100%;box-sizing:border-box;text-align:left;gap:11px;align-items:center;min-height:58px;padding:9px 10px;border-radius:12px;cursor:pointer;color:var(--color-ink);font-family:inherit;' + (on ? 'background:var(--color-sky-soft);border:1px solid var(--color-sky-line);' : 'border:1px solid transparent;'),
            pick: set(Object.assign({ sel: id, list: false, tab: x.kind === 'charter' && (S.tab === 'plan' || S.tab === 'theo') ? 'ueb' : S.tab }, reset))
          };
        })
      };
    }).filter((g) => g.n);
    const nOffen = ORDER_S.concat(ORDER_C).filter((id) => aufOf(id).length).length;

    // Rechts: die gewählte Person
    const p = P[S.sel], isStudent = p.kind === 'student', dok = this.dokBuild({ code: S.sel, name: p.name });
    const goBg = { ok: ['var(--color-ok-soft)', 'var(--color-sky-soft)', 'var(--color-ok-ink)', 'var(--color-ok)', 'M5 12l5 5 9-10'], caution: ['var(--color-warn-faint)', 'var(--color-warn-line)', 'var(--color-warn-ink)', 'var(--color-warn)', 'M12 8v5M12 16v.5'] }[p.goLvl];
    const go = {
      title: p.goTitle, sub: p.goSub, icon: goBg[4], box: 'display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;padding:14px 18px;background:' + goBg[0] + ';border-top:1px solid ' + goBg[1] + ';color:' + goBg[2] + ';',
      iconWrap: 'flex:0 0 36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:var(--color-white);background:' + goBg[3] + ';'
    };
    const TABS = (isStudent ? [['ueb', 'Überblick'], ['log', 'Flüge'], ['plan', 'Ausbildungsplan'], ['theo', 'Theorie und Fristen']] : [['ueb', 'Überblick'], ['log', 'Flüge']]).concat(office ? [['dok', 'Dokumente und Kontakt']] : []);
    const tab = TABS.some((t) => t[0] === S.tab) ? S.tab : 'ueb', toTab = (k) => set({ tab: k, adj: false, adjErr: '', up: null, chk: null, docMsg: '' });
    const tabs = TABS.map((t) => { const on = tab === t[0]; return { label: t[1], on: on ? 'true' : 'false', pick: toTab(t[0]), style: 'flex:0 0 auto;min-height:46px;padding:0 12px;border:0;border-bottom:2px solid ' + (on ? 'var(--color-sky-600)' : 'transparent') + ';border-top:2px solid transparent;background:transparent;font-size:14px;white-space:nowrap;cursor:pointer;font-family:inherit;' + (on ? 'color:var(--color-sky-ink);font-weight:600;' : 'color:var(--color-ink-2);') }; });
    const btn = (main) => 'flex:0 0 auto;min-height:38px;box-sizing:border-box;padding:0 14px;border-radius:12px;font-size:13px;font-weight:500;text-decoration:none;display:inline-flex;align-items:center;cursor:pointer;font-family:inherit;' + (main ? 'background:var(--color-night);border:1px solid var(--color-night);color:var(--color-white);' : 'background:var(--color-white);border:1px solid var(--color-line-2);color:var(--color-ink);');
    const none = () => {};
    const auf = aufOf(S.sel).map((o) => ({
      t: o.t, sub: o.sub, dot: dot(o.k), isLink: !!o.href, isBtn: !o.href && !!o.cta, href: o.href || '', wahl: o.wahl || '', cta: o.cta || '', btn: btn(o.main), pick: o.pick || none,
      box: 'display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;padding:11px 14px;border-radius:12px;border:1px ' + (o.k === 'wait' ? 'dashed ' : 'solid ') + TINT[o.k][1] + ';background:' + TINT[o.k][0] + ';'
    }));
    const mins = (p.min || []).map((m) => ({ name: m[0], val: fmt(m[1]) + ' von ' + m[2] + (m[0].indexOf('Landungen') >= 0 || m[0].indexOf('Überlandflug') >= 0 ? '' : ' h'), bar: 'height:100%;width:' + Math.round(Math.min(1, m[1] / m[2]) * 100) + '%;background:' + (m[1] >= m[2] ? 'var(--color-ok)' : 'var(--color-sky-600)') + ';' }));

    // Gültigkeit: Medical, Berechtigungen, Überprüfung. Farbe folgt überall derselben 60-Tage-Regel.
    const raw = rawOf(S.sel), med = raw.filter((d) => d[0] === 'Medical')[0], zup = raw.filter((d) => d[0] === ZUP)[0];
    const tile = (name, until, note, k) => { const n = daysTo(until), kk = k || (n !== null && n <= SOON ? 'ab' : 'ok'); return { name: name, until: n === null ? until : 'bis ' + until, rest: (note || '') + (n === null ? '' : (note ? ' · ' : '') + rest(n)), dot: dot(kk), ink: kk === 'ab' || kk === 'fehlt' ? 'font-weight:600;color:' + INK[kk] + ';' : '', box: 'min-width:0;box-sizing:border-box;display:flex;flex-direction:column;gap:5px;padding:11px 12px;border-radius:12px;border:1px ' + (kk === 'wait' ? 'dashed ' : 'solid ') + (kk === 'ok' || kk === 'none' ? 'var(--color-line)' : TINT[kk][1] + ';background:' + TINT[kk][0]) + ';' }; };
    const gueltig = [];
    if (med) gueltig.push(tile('Medical', dateIn(med[1]) || med[1], (/^(Klasse \d|LAPL)/.exec(med[1]) || [''])[0]));
    if (isStudent) {
      const f = FREI[S.sel]; gueltig.push(f ? tile('Alleinflugfreigabe', f[1], f[0]) : tile('Alleinflugfreigabe', 'keine', 'fliegt nur mit Fluglehrer', 'none'));
      if (zup) gueltig.push(/bis /.test(zup[1]) ? tile('Zuverlässigkeits\u00ADüberprüfung', dateIn(zup[1])) : tile('Zuverlässigkeits\u00ADüberprüfung', /beantragt/.test(zup[1]) ? 'beantragt' : 'fehlt noch', /beantragt/.test(zup[1]) ? 'seit ' + dateIn(zup[1]) : 'nötig vor dem ersten Alleinflug', /beantragt/.test(zup[1]) ? 'wait' : 'fehlt'));
    } else {
      gueltig.push(tile('Klassen\u00ADberechtigung SEP (Land)', SEP[S.sel]));
      if (S.sel === 'FOH') { gueltig.push(tile('Passagiere bei Tag', '02.02.2027', '4 Landungen')); gueltig.push(tile('Passagiere bei Nacht', 'zurzeit nicht', 'Nachtlandung fehlt', 'ab')); }
      else gueltig.push(tile('Passagiere', 'möglich', '9 Landungen in 90 Tagen', 'ok'));
    }
    const TP = { ok: 'background:var(--color-sky-soft);color:var(--color-sky-ink);', none: 'background:var(--color-well);color:var(--color-ink-2);' };
    const types = (p.types || []).map((t) => ({ name: t[0], meta: t[1], state: t[2], pill: 'flex:0 0 auto;font-size:12px;font-weight:500;padding:3px 9px;border-radius:999px;white-space:nowrap;' + TP[t[3]] }));
    const tiles = p.tot.map((t) => ({ k: t[0], v: t[1] + (t[0].indexOf('Landungen') >= 0 ? '' : ' h') }));
    const stamm = p.stamm.filter((c) => c[0] !== 'Medical' && c[0] !== 'Lizenz').map((c) => ({ k: c[0], v: c[1] }));

    // Ausbildungsplan: Phasen zum Aufklappen, offen ist die laufende Phase
    const plan = this.planBuild(PS[S.sel]);
    const phasen = plan.phases.map((ph, i) => {
      const nOk = ph.rows.filter((r) => r.kind === 'ok').length, cur = ph.rows.some((r) => r.n === plan.next), open = S.openP[i] === undefined ? cur : S.openP[i];
      return { name: ph.title, count: nOk + ' von ' + ph.rows.length, rows: ph.rows, open: open, exp: open ? 'true' : 'false', chev: open ? '▾' : '▸', toggle: () => this.setState({ openP: Object.assign({}, S.openP, { [i]: !open }) }), bar: 'height:100%;width:' + Math.round(nOk / ph.rows.length * 100) + '%;background:var(--color-ok);', box: 'border-radius:12px;border:1px solid ' + (cur ? 'var(--color-sky-line)' : 'var(--color-line)') + ';background:var(--color-white);' };
    });
    const kurs = p.sub.split(' · ')[0], log3 = this.logBuild(S.sel, false);

    const marker = (num) => ({ num: num, pick: () => this.setState({ fragen: true, q: num }), style: 'height:20px;padding:0 7px;border-radius:12px;border:0;background:' + (S.q === num ? 'var(--color-sky-600)' : 'var(--color-night)') + ';color:var(--color-white);font-size:11px;font-weight:600;cursor:pointer;' });
    const Q = [
      ['F59', 'Was sehen Fluglehrer von Schülern und Charterpiloten?', 'Fluglehrer sehen hier nur Ausbildungsdaten und bei Medical und Berechtigungen nur, bis wann sie gültig sind. Kontakt, Notfallkontakt und die Nachweise im Detail sieht nur das Büro. Reicht das euren Fluglehrern, oder brauchen sie zum Beispiel den Notfallkontakt am Flugtag?']
    ];
    const questions = Q.map((x) => ({ num: x[0], title: x[1], text: x[2], pick: set({ q: x[0] }), boxStyle: 'display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:12px;border:1px solid ' + (S.q === x[0] ? 'var(--color-sky-600)' : 'var(--color-line)') + ';background:' + (S.q === x[0] ? 'var(--color-sky-faint)' : 'var(--color-white)') + ';' }));
    const dark = (on) => 'height:28px;padding:0 12px;border-radius:6px;font-size:12px;cursor:pointer;border:0;' + (on ? 'background:var(--color-white);color:var(--color-ink);font-weight:600;' : 'background:var(--color-night);color:var(--color-paper);');
    const roles = [['fi', 'Anna (Fluglehrerin)'], ['buero', 'Birte (Büro)']].map((r) => ({ label: r[1], style: dark(S.role === r[0]), pick: set({ role: r[0], up: null, chk: null, docMsg: '' }) }));

    const fr0 = this.fristBuild(S.sel, { ovr: S.ovr[S.sel], docs: [] });
    const curK = S.adjK || fr0.k;
    const curE = S.adjE !== null && S.adjE !== undefined ? S.adjE : fr0.ext;
    const chipA = (on) => 'min-height:34px;padding:0 12px;border-radius:999px;font-size:13px;cursor:pointer;font-family:inherit;' + (on ? 'background:var(--color-sky-soft);border:1.5px solid var(--color-sky-600);color:var(--color-sky-ink);font-weight:600;' : 'background:var(--color-white);border:1px solid var(--color-line-2);color:var(--color-ink);');
    const adjKs = fr0.has ? Object.keys(fr0.K).filter((k) => fr0.K[k].subj === fr0.family).map((k) => ({ label: fr0.K[k].name + ' · ' + fr0.K[k].org, style: chipA(curK === k), pick: () => this.setState({ adjK: k, adjErr: '' }) })) : [];
    const adjEs = [0, 3, 6, 12].map((n) => ({ label: n ? '+' + n + ' Monate' : 'keine', style: chipA(curE === n), pick: () => this.setState({ adjE: n, adjErr: '' }) }));
    const adjSave = () => { const changed = curK !== fr0.k || curE !== fr0.ext; if (!changed) { this.setState({ adj: false, adjErr: '' }); return; } if (!String(S.adjWhy || '').trim()) { this.setState({ adjErr: 'Bitte kurz begründen, warum die Fristen abweichen.' }); return; } this.setState({ ovr: Object.assign({}, S.ovr, { [S.sel]: { k: curK, ext: curE, why: String(S.adjWhy).trim() } }), adj: false, adjErr: '' }); };
    return {
      navStd: this.navStd('Schüler', me.role), roles: roles, me: me, office: office, narrow: S.narrow, eng: S.eng, showList: !S.eng || S.list, showDetail: !S.eng || !S.list, toList: set({ list: true }),
      query: S.query, onQuery: (ev) => this.setState({ query: ev && ev.target ? ev.target.value : '' }), groups: groups, noRows: !groups.length, nOffen: String(nOffen), onlyOn: S.only ? 'true' : 'false', toggleOnly: set({ only: !S.only }),
      onlyStyle: 'flex:0 0 auto;height:40px;padding:0 12px;border-radius:12px;font-size:13px;cursor:pointer;font-family:inherit;white-space:nowrap;' + (S.only ? 'background:var(--color-sky-soft);border:1.5px solid var(--color-sky-600);color:var(--color-sky-ink);font-weight:600;' : 'background:var(--color-white);border:1px solid var(--color-line-2);color:var(--color-ink);'),
      sel: { code: S.sel, name: p.name, tags: p.tags.map((t) => ({ t: t })) }, isStudent: isStudent, isCharter: !isStudent, go: go, tabs: tabs, grid: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;',
      fbShow: !!S.fb && isStudent, fbCode: S.sel, fbOpen: () => this.setState({ fb: true }), fbClose: () => this.setState({ fb: false }),
      vUeb: tab === 'ueb', vLog: tab === 'log', vPlan: tab === 'plan', vTheo: tab === 'theo', vDok: tab === 'dok', notDok: tab !== 'dok', toLog: toTab('log'), toPlan: toTab('plan'), toTheo: toTab('theo'),
      hatAuf: auf.length > 0, auf: auf, wegT: 'Weg zum ' + kurs.replace(' integriert', ''), mins: mins, gueltig: gueltig, types: types, tiles: tiles, stamm: stamm,
      plan: plan, phasen: phasen, hasPlan: !!PS[S.sel], noPlan: isStudent && !PS[S.sel], noPlanText: 'Für ' + kurs + ' ist noch kein Ausbildungsplan hinterlegt. Die Flugschule lädt ihn in den Einstellungen hoch.', theo: p.theo || '',
      log3: { title: isStudent ? 'Zuletzt' : 'Letzte Flüge', rows: log3.rows, empty: log3.empty }, log3Btn: 'min-height:32px;padding:0;border:0;background:transparent;color:var(--color-link);font-size:13px;font-weight:500;cursor:pointer;font-family:inherit;' + (log3.hasMore ? '' : 'display:none;'),
      log: this.logBuild(S.sel, true, isStudent ? 'Ein Klick öffnet das Debriefing mit allen Bewertungen und Bemerkungen.' : 'Ein Klick öffnet den Flug im Bordbuch.'),
      fr: fr0, hasFr: isStudent && fr0.has,
      adjOpen: office && S.adj, adjBtnLabel: S.adj ? 'Schließen' : 'Fristen anpassen', toggleAdj: () => this.setState({ adj: !S.adj, adjK: null, adjE: null, adjWhy: '', adjErr: '' }),
      adjKs: adjKs, adjEs: adjEs, adjHasCourse: !!(fr0.K[curK] && fr0.K[curK].course), adjWhy: S.adjWhy, onAdjWhy: (ev) => this.setState({ adjWhy: ev && ev.target ? ev.target.value : '', adjErr: '' }),
      adjSave: adjSave, adjCancel: () => this.setState({ adj: false, adjErr: '' }), adjHasErr: !!S.adjErr, adjErr: S.adjErr,
      dok: dok, footNote: office ? 'Fluglehrer sehen hier dieselben Ausbildungsdaten, aber keine Dokumente und keinen Kontakt.' : 'Du siehst Ausbildungsdaten und bis wann Medical und Berechtigungen gültig sind. Kontakt und Dokumente pflegt das Büro.',
      mF59: S.fragen ? ['F59'].map(marker) : [], fragen: S.fragen, toggleFragen: () => this.setState({ fragen: !S.fragen, q: null }), fragenLabel: S.fragen ? 'Fragen ausblenden' : 'Fragen einblenden',
      fragenBtn: 'height:30px;padding:0 12px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;border:1px solid ' + (S.fragen ? 'var(--color-sky-line)' : 'var(--color-night-line)') + ';background:' + (S.fragen ? 'var(--color-sky-600)' : 'transparent') + ';color:var(--color-white);',
      questions: questions
    };
  }

  render() {
    const v = this.renderVals();
    return (
<>
<div className="min-w-0 flex flex-col gap-4.5 seite-voll"><div><div className="text-[13px] text-mute">Ausbildung · Do, 12.11.2026</div>
<h1 className="mx-0 mt-0.5 mb-0 text-[26px] sm:text-[30px] font-medium leading-tight tracking-tight">Schüler und Charterpiloten</h1>
<div className="text-[14px] text-ink-2 mt-1 leading-[1.45]">Wer darf heute fliegen, wie weit ist die Ausbildung und was steht an.</div></div>
<div className="flex flex-wrap gap-5 items-start zeile-voll">{v.showList ? <><section className="flex-[1_1_330px] min-w-0 bg-white border border-line rounded-2xl p-3 flex flex-col gap-2.5 karte liste-links" aria-label="Auswahl"><div className="flex gap-2 items-center"><label className="flex-1 min-w-0 flex items-center gap-2 h-10 py-0 px-3 border border-line-2 rounded-xl bg-white text-mute"><svg className="flex-[0_0_14px]" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" />
<path d="M20 20l-4-4" /></svg>
<input className="flex-1 min-w-0 border-0 [outline:none] text-[14px] bg-transparent text-ink" type="text" aria-label="Name oder Kürzel suchen" placeholder="Name suchen" value={v.query ?? ""} onChange={v.onQuery} /></label>
<button style={css(v.onlyStyle)} onClick={v.toggleOnly} aria-pressed={v.onlyOn}>{"Nur offene · "}{v.nOffen}</button></div>
<div className="flex flex-col gap-1 max-h-190 overflow-y-auto -m-0.75 p-0.75">{liste(v.groups).map((g: any, i0: number) => (<Fragment key={i0}><button className="flex-[0_0_auto] flex items-center gap-2 w-full min-h-9.5 py-1 px-2.5 border-0 bg-transparent cursor-pointer text-[13px] font-semibold text-ink-2 text-left" onClick={g?.toggle} aria-expanded={g?.exp}><span className="flex-1 min-w-0">{g?.title}</span>
<span style={css(g?.badge)}>{g?.nOpen}</span>
<Pfeil zu={g?.chev === "▸"} /></button>
{liste(g?.rows).map((r: any, i1: number) => (<button key={i1} className="scpick" style={css(r?.style)} onClick={r?.pick} aria-pressed={r?.on}><span style={css(r?.avatar)}>{r?.code}</span>
{" "}
<span className="flex-1 min-w-0 flex flex-col gap-1"><span className="flex justify-between gap-2 items-baseline"><span className="text-[14px] font-medium">{r?.name}</span>
<span className="text-[12px] text-mute whitespace-nowrap">{r?.right}</span></span>
<span style={css(r?.track)}><span style={css(r?.bar)} /></span>
<span style={css(r?.hintStyle)}><span style={css(r?.dot)} />
<span className="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap">{r?.hint}</span></span></span></button>))}</Fragment>))}
{v.noRows ? <><div className="text-[13px] text-mute p-2.5">Niemand gefunden.</div></> : null}</div></section></> : null}
{v.showDetail ? <><div className="flex-[3_1_560px] min-w-0 flex flex-col gap-4">{v.eng ? <><button className="self-start min-h-10 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-ink text-[14px] font-medium cursor-pointer" onClick={v.toList}>‹ Zur Liste</button></> : null}
<section className="bg-white border border-line rounded-2xl flex flex-col overflow-hidden karte"><div className="flex flex-wrap items-center gap-3.5 px-4.5 pt-4.5 pb-4"><div className="flex-[0_0_52px] h-13 rounded-full bg-sky-soft text-sky-ink flex items-center justify-center text-[14px] font-semibold">{v.sel?.code}</div>
<div className="flex-[1_1_220px] min-w-0"><h2 className="m-0 text-[20px] font-semibold">{v.sel?.name}</h2>
<div className="flex gap-1.5 mt-1.5 flex-wrap">{liste(v.sel?.tags).map((t: any, i0: number) => (<span key={i0} className="text-[12px] py-0.5 px-2 rounded-full bg-well text-ink-2">{t?.t}</span>))}</div></div>
{v.isStudent ? <><button className="min-h-10 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-ink text-[13px] font-medium cursor-pointer" type="button" onClick={v.fbOpen}>Flugbuch ansehen</button></> : null}</div>
<div style={css(v.go?.box)}><span style={css(v.go?.iconWrap)}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={v.go?.icon} /></svg></span>
<div className="flex-[1_1_240px] min-w-0"><div className="text-[16px] font-semibold leading-[1.3]">{v.go?.title}</div>
<div className="text-[13px] leading-[1.45] mt-0.5">{v.go?.sub}</div></div></div>
<div className="flex gap-0.5 py-0 px-2 border-t border-t-line overflow-x-auto" role="tablist" aria-label="Ansicht">{liste(v.tabs).map((t: any, i0: number) => (<button key={i0} style={css(t?.style)} role="tab" aria-selected={t?.on} onClick={t?.pick}>{t?.label}</button>))}</div></section>
{v.vUeb ? <><div className="flex flex-col gap-4">{v.hatAuf ? <><section className="bg-white border border-line rounded-2xl py-4 px-4.5 flex flex-col gap-3 min-w-0 karte"><h3 className="m-0 text-[15px] font-semibold">Braucht Aufmerksamkeit</h3>
<div className="flex flex-col gap-2">{liste(v.auf).map((o: any, i0: number) => (<div key={i0} style={css(o?.box)}><span style={css(o?.dot)} />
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
{v.isStudent ? <><div className="flex flex-wrap gap-4 items-stretch"><section className="bg-white border border-line rounded-2xl py-4 px-4.5 flex flex-col gap-3 min-w-0 flex-[1_1_320px] karte"><div className="flex flex-wrap justify-between items-baseline gap-y-0.5 gap-x-3"><h3 className="m-0 text-[15px] font-semibold">{v.wegT}</h3>
<span className="text-[12px] text-mute">gezählt wird die Blockzeit</span></div>
<div className="flex flex-col gap-2.75">{liste(v.mins).map((s: any, i0: number) => (<div key={i0} className="flex flex-col gap-1.25"><span className="flex justify-between items-baseline gap-2 text-[13px]"><span>{s?.name}</span>
<span className="font-semibold whitespace-nowrap">{s?.val}</span></span>
<span className="block h-1.75 rounded-[4px] bg-well overflow-hidden"><span style={css(`display: block; ${s?.bar}`)} /></span></div>))}</div></section>
<section className="bg-white border border-line rounded-2xl py-4 px-4.5 flex flex-col gap-3 min-w-0 flex-[1_1_320px] karte"><h3 className="m-0 text-[15px] font-semibold">Als Nächstes</h3>
{v.hasPlan ? <>{v.plan?.hasNext ? <><div style={css(v.plan?.nextBox)}><div className="flex items-center gap-2 flex-wrap"><span style={css(v.plan?.nextTagStyle)}>{v.plan?.nextTag}</span>
<span className="text-[12px]">{v.plan?.nextTime}</span></div>
<span className="text-[15px] font-semibold leading-[1.35]">{v.plan?.nextTitle}</span>
{" "}
{v.plan?.nextHasNote ? <>{" "}
<span className="text-[13px] leading-[1.45]">{v.plan?.nextNote}</span>
{" "}</> : null}</div></> : null}
<div className="flex flex-col gap-2"><div className="flex gap-0.5 items-center" role="img" aria-label={v.plan?.barLabel}>{liste(v.plan?.segs).map((g: any, i0: number) => (<span key={i0} style={css(g?.style)} title={g?.title} />))}</div>
<span className="text-[13px] text-ink-2">{v.plan?.summary}</span></div></> : null}
{v.noPlan ? <><div className="text-[13px] text-mute leading-[1.5]">{v.noPlanText}</div></> : null}
<div className="border-t border-t-line pt-2.5 text-[13px] leading-[1.45]"><span className="font-semibold">Theorie</span>
<br />
{v.theo}</div>
<div className="flex flex-wrap gap-y-1 gap-x-4.5 mt-auto">{v.hasPlan ? <><button className="min-h-8 p-0 border-0 bg-transparent text-link text-[13px] font-medium cursor-pointer" onClick={v.toPlan}>Ganzer Ausbildungsplan ›</button></> : null}
<button className="min-h-8 p-0 border-0 bg-transparent text-link text-[13px] font-medium cursor-pointer" onClick={v.toTheo}>Theorie und Fristen ›</button></div></section></div></> : null}
{v.isCharter ? <><div className="flex flex-wrap gap-4 items-stretch"><section className="bg-white border border-line rounded-2xl py-4 px-4.5 flex flex-col gap-3 min-w-0 flex-[1_1_320px] karte"><h3 className="m-0 text-[15px] font-semibold">Flugzeit</h3>
<div style={css(v.grid)}>{liste(v.tiles).map((c: any, i0: number) => (<div key={i0} className="min-w-0 flex flex-col gap-0.75 py-2.5 px-3 rounded-xl bg-paper"><span className="text-[12px] text-mute">{c?.k}</span>
<span className="text-[18px] font-semibold">{c?.v}</span></div>))}</div></section>
<section className="bg-white border border-line rounded-2xl py-4 px-4.5 flex flex-col gap-3 min-w-0 flex-[1_1_320px] karte"><h3 className="m-0 text-[15px] font-semibold">Einweisungen je Muster</h3>
<div className="flex flex-col">{liste(v.types).map((t: any, i0: number) => (<div key={i0} className="flex justify-between items-center gap-2.5 py-2.25 px-0 border-t border-t-line"><div className="min-w-0"><div className="text-[14px] font-medium">{t?.name}</div>
<div className="text-[12px] text-mute leading-[1.4]">{t?.meta}</div></div>
<span style={css(t?.pill)}>{t?.state}</span></div>))}</div></section></div></> : null}
<section className="bg-white border border-line rounded-2xl py-4 px-4.5 flex flex-col gap-3 min-w-0 karte"><div className="flex flex-wrap justify-between items-baseline gap-y-0.5 gap-x-3"><h3 className="m-0 text-[15px] font-semibold">Gültigkeit</h3>
<span className="text-[12px] text-mute">Dokumente im Einzelnen sieht nur das Büro</span></div>
<div style={css(v.grid)}>{liste(v.gueltig).map((v: any, i0: number) => (<div key={i0} style={css(v?.box)}><span className="text-[13px] font-medium leading-[1.35]">{v?.name}</span>
<span className="flex items-center gap-1.75 text-[13px]"><span style={css(v?.dot)} />
<span style={css(v?.ink)}>{v?.until}</span></span>
<span className="text-[12px] text-mute">{v?.rest}</span></div>))}</div></section>
<section className="bg-white border border-line rounded-2xl py-4 px-4.5 flex flex-col min-w-0 gap-1.5 karte"><div className="flex flex-wrap justify-between items-baseline gap-y-0.5 gap-x-3"><h3 className="m-0 text-[15px] font-semibold">{v.log3?.title}</h3>
<button style={css(v.log3Btn)} onClick={v.toLog}>Alle ansehen ›</button></div>
<div className="flex flex-col">{liste(v.log3?.rows).map((e: any, i0: number) => (<Verweis key={i0} className="text-link hover:text-sky-ink" style={css(e?.row)} href={e?.href}><span className="flex-[0_0_44px] h-12 rounded-xl bg-paper flex flex-col items-center justify-center gap-0.5"><span className="text-[17px] font-semibold leading-[1]">{e?.day}</span>
<span className="text-[11px] text-mute">{e?.mon}</span></span>
{" "}
<span className="flex-[1_1_240px] min-w-0 flex flex-col gap-0.75"><span className="flex items-center gap-2 flex-wrap"><span style={css(e?.kindStyle)}>{e?.kind}</span>
<span className="text-[14px] font-semibold">{e?.title}</span></span>
<span className="text-[13px] text-ink-2">{e?.sub}</span>
<span className="text-[12px] text-mute">{e?.meta}</span>
{e?.hasQuote ? <><span className="text-[12px] text-ink-2 italic border-l-[2px] border-l-line pl-2 whitespace-nowrap overflow-hidden text-ellipsis">{e?.quote}</span></> : null}</span>
{" "}
<span className="flex-[0_0_auto] flex items-center gap-2">{e?.hasRes ? <><span style={css(e?.resStyle)}>{e?.res}</span></> : null}
<span className="text-grey text-[16px]" aria-hidden="true">›</span></span></Verweis>))}
{v.log3?.empty ? <><span className="text-[13px] text-mute py-1.5 px-0">Noch keine Flüge oder Einheiten.</span></> : null}</div></section></div></> : null}
{v.vLog ? <><section className="bg-white border border-line rounded-2xl py-4 px-4.5 flex flex-col gap-3 min-w-0 karte"><div className="flex flex-wrap justify-between items-baseline gap-y-0.5 gap-x-3"><h3 className="m-0 text-[15px] font-semibold">{v.log?.title}</h3>
<span className="text-[12px] text-mute">{v.log?.summary}</span></div>
<div style={css(v.grid)}>{liste(v.tiles).map((c: any, i0: number) => (<div key={i0} className="min-w-0 flex flex-col gap-0.75 py-2.5 px-3 rounded-xl bg-paper"><span className="text-[12px] text-mute">{c?.k}</span>
<span className="text-[18px] font-semibold">{c?.v}</span></div>))}</div>
<div className="flex flex-col">{liste(v.log?.rows).map((e: any, i0: number) => (<Verweis key={i0} className="text-link hover:text-sky-ink" style={css(e?.row)} href={e?.href}><span className="flex-[0_0_44px] h-12 rounded-xl bg-paper flex flex-col items-center justify-center gap-0.5"><span className="text-[17px] font-semibold leading-[1]">{e?.day}</span>
<span className="text-[11px] text-mute">{e?.mon}</span></span>
{" "}
<span className="flex-[1_1_240px] min-w-0 flex flex-col gap-0.75"><span className="flex items-center gap-2 flex-wrap"><span style={css(e?.kindStyle)}>{e?.kind}</span>
<span className="text-[14px] font-semibold">{e?.title}</span></span>
<span className="text-[13px] text-ink-2">{e?.sub}</span>
<span className="text-[12px] text-mute">{e?.meta}</span>
{e?.hasQuote ? <><span className="text-[12px] text-ink-2 italic border-l-[2px] border-l-line pl-2 whitespace-nowrap overflow-hidden text-ellipsis">{e?.quote}</span></> : null}</span>
{" "}
<span className="flex-[0_0_auto] flex items-center gap-2">{e?.hasRes ? <><span style={css(e?.resStyle)}>{e?.res}</span></> : null}
<span className="text-grey text-[16px]" aria-hidden="true">›</span></span></Verweis>))}
{v.log?.empty ? <><span className="text-[13px] text-mute py-1.5 px-0">Noch keine Flüge oder Einheiten.</span></> : null}</div>
<span className="text-[12px] text-mute leading-[1.45]">{v.log?.foot}</span></section></> : null}
{v.vPlan ? <><section className="bg-white border border-line rounded-2xl py-4 px-4.5 flex flex-col gap-3 min-w-0 karte"><div className="flex flex-wrap justify-between items-baseline gap-y-0.5 gap-x-3"><h3 className="m-0 text-[15px] font-semibold">Ausbildungsplan</h3>
<span className="text-[12px] text-mute">Probe-Plan · 45:00 h Blockzeit</span></div>
{v.hasPlan ? <><div className="flex flex-col gap-3.5"><div className="flex flex-col gap-2"><div className="flex gap-0.5 items-center" role="img" aria-label={v.plan?.barLabel}>{liste(v.plan?.segs).map((g: any, i0: number) => (<span key={i0} style={css(g?.style)} title={g?.title} />))}</div>
<span className="text-[13px] text-ink-2">{v.plan?.summary}</span></div>
{v.plan?.hasNext ? <><div style={css(v.plan?.nextBox)}><div className="flex items-center gap-2 flex-wrap"><span style={css(v.plan?.nextTagStyle)}>{v.plan?.nextTag}</span>
<span className="text-[12px]">{v.plan?.nextTime}</span></div>
<span className="text-[15px] font-semibold leading-[1.35]">{v.plan?.nextTitle}</span>
{" "}
{v.plan?.nextHasNote ? <>{" "}
<span className="text-[13px] leading-[1.45]">{v.plan?.nextNote}</span>
{" "}</> : null}</div></> : null}
{v.plan?.hasOtherReps ? <><div className="flex flex-col gap-1.5"><span className="text-[12px] font-semibold text-warn-ink">Außerdem zu wiederholen</span>
{liste(v.plan?.otherReps).map((l: any, i0: number) => (<div key={i0} style={css(l?.row)}><span className="flex-[0_0_24px] font-semibold">{l?.nr}</span>
{" "}
<span className="flex-[1_1_200px] min-w-0 flex flex-col gap-0.25"><span>{l?.t}</span>
<span className="text-[12px]">{l?.note}</span></span>
{" "}
<span style={css(l?.pill)}>{l?.st}</span></div>))}</div></> : null}
<div className="flex flex-wrap gap-3.5 text-[12px] text-mute"><span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-[3px] bg-ok-soft border border-ok-line" />
bestanden</span>
<span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-[3px] bg-warn-soft border border-warn-line" />
wiederholen</span>
<span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-[3px] bg-white border-[1.5px] border-sky-600" />
als Nächstes</span>
<span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-[3px] bg-white border border-line-2" />
offen</span></div>
<div className="flex flex-col gap-2">{liste(v.phasen).map((ph: any, i0: number) => (<div key={i0} style={css(ph?.box)}><button className="flex items-center gap-3 w-full min-h-12.5 py-2 px-3.5 border-0 bg-transparent cursor-pointer text-left text-ink" onClick={ph?.toggle} aria-expanded={ph?.exp}><span className="flex-1 min-w-0 text-[14px] font-semibold">{ph?.name}</span>
<span className="flex-[0_0_72px] h-1.5 rounded-[3px] bg-well overflow-hidden"><span style={css(`display: block; ${ph?.bar}`)} /></span>
<span className="flex-[0_0_auto] text-[13px] text-ink-2 whitespace-nowrap">{ph?.count}</span>
<Pfeil zu={ph?.chev === "▸"} /></button>
{ph?.open ? <><div className="flex flex-col gap-1 px-3 pt-0 pb-3">{liste(ph?.rows).map((l: any, i1: number) => (<div key={i1} style={css(l?.row)}><span className="flex-[0_0_24px] font-semibold">{l?.nr}</span>
{" "}
<span className="flex-[1_1_200px] min-w-0 flex flex-col gap-0.25"><span>{l?.t}</span>
{l?.hasNote ? <><span className="text-[12px]">{l?.note}</span></> : null}</span>
{" "}
<span className="flex-[0_0_auto] text-[12px] whitespace-nowrap">{l?.time}</span>
{" "}
{l?.hasSt ? <><span style={css(l?.pill)}>{l?.st}</span></> : null}</div>))}</div></> : null}</div>))}</div>
<span className="text-[12px] text-mute leading-[1.45]">Ob eine Flugstunde bestanden ist, legt der Fluglehrer beim Abzeichnen fest. Zu wiederholende Flugstunden schlägt ClearDeck bei der nächsten Buchung zuerst vor.</span></div></> : null}
{v.noPlan ? <><div className="text-[13px] text-mute leading-[1.5]">{v.noPlanText}</div></> : null}</section></> : null}
{v.vTheo ? <><div className="flex flex-col gap-4"><section className="bg-white border border-line rounded-2xl py-4 px-4.5 flex flex-col min-w-0 gap-1.5 karte"><div className="flex flex-wrap justify-between items-baseline gap-y-0.5 gap-x-3"><h3 className="m-0 text-[15px] font-semibold">Theorie</h3>
<Verweis className="text-link hover:text-sky-ink text-[13px] font-medium no-underline" href="/app/theorie">Theorie und Einheiten ohne Flugzeug ›</Verweis></div>
<span className="text-[14px] leading-[1.45]">{v.theo}</span></section>
{v.hasFr ? <><section className="bg-white border border-line rounded-2xl py-4 px-4.5 flex flex-col gap-1 karte"><div className="flex items-center gap-2 flex-wrap mb-1.5"><span className="text-[15px] font-semibold">Fristen</span>
<span className="text-[12px] text-mute">{v.fr?.courseLine}</span>
{v.office ? <><button className="ml-auto h-8.5 py-0 px-3 border border-line-2 rounded-xl bg-white text-[13px] cursor-pointer" onClick={v.toggleAdj}>{v.adjBtnLabel}</button></> : null}</div>
{v.adjOpen ? <><div className="flex flex-col gap-3 p-3.5 mb-2 rounded-xl bg-paper border border-line"><span className="text-[13px] font-semibold">{"Fristen für "}{v.sel?.name}{" anpassen"}</span>
<div className="flex flex-col gap-1.5"><span className="text-[12px] text-mute">Kurs (Vorlage aus den Einstellungen)</span>
<div className="flex flex-wrap gap-1.5">{liste(v.adjKs).map((c: any, i0: number) => (<button key={i0} style={css(c?.style)} onClick={c?.pick}>{c?.label}</button>))}</div></div>
{v.adjHasCourse ? <><div className="flex flex-col gap-1.5"><span className="text-[12px] text-mute">Kursdauer verlängern</span>
<div className="flex flex-wrap gap-1.5">{liste(v.adjEs).map((c: any, i0: number) => (<button key={i0} style={css(c?.style)} onClick={c?.pick}>{c?.label}</button>))}</div></div></> : null}
<label className="flex flex-col gap-1 text-[12px] text-mute">Begründung (Pflicht, wenn etwas abweicht)
<input className="h-9.5 border border-line-2 rounded-xl py-0 px-2.5 text-[14px] text-ink bg-white" type="text" value={v.adjWhy ?? ""} onChange={v.onAdjWhy} placeholder="z. B. Ausbildung pausiert, mit der Leitung abgestimmt" /></label>
{v.adjHasErr ? <><span className="text-[12px] text-bad-ink">{v.adjErr}</span></> : null}
<div className="flex gap-2 flex-wrap"><button className="h-9.5 py-0 px-4 border-0 rounded-xl bg-night text-white text-[13px] font-medium cursor-pointer" onClick={v.adjSave}>Speichern</button>
<button className="h-9.5 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-[13px] cursor-pointer" onClick={v.adjCancel}>Abbrechen</button></div>
<span className="text-[12px] text-mute leading-[1.45]">Jede Abweichung steht im Protokoll. Die Vorlagen je Kurs pflegt das Büro unter Einstellungen › Ausbildung und Flüge.</span></div></> : null}
{liste(v.fr?.items).map((f: any, i0: number) => (<div key={i0} className="grid [grid-template-columns:minmax(0,_1fr)_auto] gap-y-1.5 gap-x-3 items-center py-2.5 px-0 border-t border-t-line"><span className="flex flex-col gap-0.5 min-w-0"><span className="text-[14px] font-medium">{f?.label}</span>
<span className="text-[12px] text-mute leading-[1.4]">{f?.rule}</span></span>
<span className="flex flex-col gap-0.75 items-end"><span className="text-[13px] font-semibold whitespace-nowrap">{f?.until}</span>
<span style={css(f?.pill)}>{f?.left}</span></span>
{f?.hasBar ? <><div className="[grid-column:1_/_-1] h-1.5 rounded-[3px] bg-well overflow-hidden"><div style={css(f?.bar)} /></div></> : null}
{f?.hasSrc ? <><span className="[grid-column:1_/_-1] text-[12px] text-info-ink">{f?.src}</span></> : null}</div>))}
<div className="border-t border-t-line pt-3 flex flex-col gap-2"><div className="flex items-baseline gap-2 flex-wrap"><span className="text-[13px] font-semibold">Theorieprüfungen</span>
<span className="text-[12px] text-mute">{v.fr?.examLine}</span></div>
<div className="flex flex-wrap gap-1.5 items-center">{liste(v.fr?.subj).map((s: any, i0: number) => (<span key={i0} style={css(s?.style)}>{s?.t}</span>))}
{v.fr?.hasOpenMore ? <><span className="text-[12px] text-mute">{v.fr?.openMore}</span></> : null}</div>
<span className="text-[12px] text-mute leading-[1.45]">Prüfungsergebnisse trägt der Schüler in „Meine Daten“ selbst ein. Fristen warnen nur und sperren nichts; Erinnerungen gehen 90, 60, 30, 14 und 7 Tage vorher an Schüler und Büro.</span></div></section></> : null}</div></> : null}
{v.vDok ? <><div className="flex flex-col gap-4"><section className="bg-white border border-line rounded-2xl py-4 px-4.5 flex flex-col gap-3 karte" ref={v.dok?.box}><div className="flex items-baseline gap-y-1 gap-x-2 flex-wrap"><span className="text-[15px] font-semibold">{v.dok?.title}</span>
<span className="text-[12px] text-mute">{v.dok?.count}</span>
<span className="ml-auto text-[11px] font-medium py-0.25 px-1.5 rounded-[4px] bg-sky-soft text-sky-ink">{v.dok?.badge}</span></div>
<div className="grid [grid-template-columns:repeat(auto-fit,_minmax(min(100%,_340px),_1fr))] gap-y-0 gap-x-7">{liste(v.dok?.rows).map((x: any, i0: number) => (<div key={i0} className="flex items-center gap-2.5 py-2 px-0 border-t border-t-line"><span style={css(x?.tile)} aria-hidden="true">{x?.ext}</span>
<span className="flex-1 min-w-0 flex flex-col gap-0.5"><span className="text-[13px] font-medium leading-[1.3]">{x?.name}</span>
<span className="text-[12px] text-mute leading-[1.35]"><span style={css(x?.style)}>{x?.until}</span>
{x?.info}</span>
{x?.hasPend ? <><span className="text-[12px] font-semibold text-info-ink leading-[1.35]">{x?.pend}</span></> : null}</span>
<button style={css(x?.btn)} onClick={x?.pick} aria-label={x?.aria}>{x?.cta}</button></div>))}</div>
{v.dok?.chk?.has ? <><div className="flex flex-col gap-2.5 p-3.5 border border-info-line rounded-xl bg-info-soft"><span className="flex flex-col gap-0.75"><span className="text-[14px] font-semibold leading-[1.35]">{v.dok?.chk?.title}</span>
<span className="text-[13px] text-ink-2">{v.dok?.chk?.text}</span></span>
{v.dok?.chk?.sens ? <><span className="text-[12px] leading-[1.45] text-ink-2">Nach dem Prüfen muss die Kopie nicht bleiben. Gespeichert wird dann nur, bis wann das Dokument gültig ist.</span></> : null}
<div className="flex gap-2 flex-wrap"><button className="min-h-9 py-0 px-3.5 border border-night rounded-xl bg-night text-white text-[13px] font-medium cursor-pointer" onClick={v.dok?.chk?.ok}>{v.dok?.chk?.okLabel}</button>
{v.dok?.chk?.sens ? <><button className="min-h-9 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-ink text-[13px] cursor-pointer" onClick={v.dok?.chk?.keep}>Bestätigen, Kopie behalten</button></> : null}
<button className="min-h-9 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-ink text-[13px] cursor-pointer" onClick={v.dok?.chk?.view}>Datei ansehen</button>
<button className="min-h-9 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-ink text-[13px] cursor-pointer" onClick={v.dok?.chk?.back}>Zurückgeben</button></div></div></> : null}
{v.dok?.up?.closed ? <><button className="w-full flex items-center gap-3 p-3.5 border-[1.5px] border-dashed border-sky-line rounded-xl bg-sky-faint text-sky-ink text-left cursor-pointer" onClick={v.dok?.up?.start}><svg className="flex-[0_0_22px]" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4" /></svg>
<span className="min-w-0 flex flex-col gap-0.75"><span className="text-[13px] font-semibold">Dokument hochladen</span>
<span className="text-[12px] leading-[1.4] text-ink-2">{v.dok?.hint}</span></span></button></> : null}
{v.dok?.up?.open ? <><div className="flex flex-col gap-3 p-3.5 border border-sky-line rounded-xl bg-sky-faint"><div className="flex flex-col gap-1.5"><span className="text-[12px] font-medium text-ink-2">Welches Dokument?</span>
<div className="flex flex-wrap gap-1.5">{liste(v.dok?.up?.kinds).map((k: any, i0: number) => (<button key={i0} style={css(k?.style)} onClick={k?.pick} aria-pressed={k?.on}>{k?.label}</button>))}</div></div>
{v.dok?.up?.sens ? <><div className="flex flex-col gap-1.5">{v.dok?.up?.hasModes ? <><div className="self-start flex flex-wrap gap-1 bg-well p-0.75 rounded-xl" role="group" aria-label="Wie ablegen?">{liste(v.dok?.up?.modes).map((m: any, i0: number) => (<button key={i0} style={css(m?.style)} onClick={m?.pick} aria-pressed={m?.on}>{m?.label}</button>))}</div></> : null}
<span className="text-[12px] leading-[1.45] text-ink-2">{v.dok?.up?.sensText}</span></div></> : null}
<div className="grid [grid-template-columns:repeat(auto-fit,_minmax(min(100%,_210px),_1fr))] gap-3 [align-items:end]"><label className="flex flex-col gap-1.5 text-[12px] font-medium text-ink-2"><span>Gültig bis (leer lassen, wenn unbefristet)</span>
<input className="w-full h-11 border border-line-2 rounded-xl py-0 px-2.5 text-[14px] text-ink bg-white" type="text" inputMode="numeric" value={v.dok?.up?.until ?? ""} onChange={v.dok?.up?.onUntil} placeholder="TT.MM.JJJJ" /></label>
{v.dok?.up?.needFile ? <><button style={css(v.dok?.up?.fileStyle)} onClick={v.dok?.up?.pickFile}>{v.dok?.up?.fileText}</button></> : null}</div>
<div className="flex gap-2 flex-wrap"><button style={css(v.dok?.up?.saveStyle)} onClick={v.dok?.up?.save}>{v.dok?.up?.saveLabel}</button>
<button className="min-h-9 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-ink text-[13px] cursor-pointer" onClick={v.dok?.up?.cancel}>Abbrechen</button></div></div></> : null}
{v.dok?.hasMsg ? <><div className="text-[12px] text-ink-2 bg-well rounded-xl py-2 px-2.5 leading-[1.45]" role="status">{v.dok?.msg}</div></> : null}
<span className="text-[12px] text-mute leading-[1.45]">{v.dok?.foot}</span></section>
<section className="bg-white border border-line rounded-2xl py-4 px-4.5 flex flex-col gap-3 min-w-0 karte"><div className="flex flex-wrap justify-between items-baseline gap-y-0.5 gap-x-3"><h3 className="m-0 text-[15px] font-semibold">Kontakt</h3>
<span className="text-[12px] text-mute">nur für das Büro sichtbar</span></div>
<div style={css(v.grid)}>{liste(v.stamm).map((c: any, i0: number) => (<div key={i0} className="min-w-0 flex flex-col gap-0.75 py-2.5 px-3 rounded-xl bg-paper"><span className="text-[12px] text-mute">{c?.k}</span>
<span className="text-[13px] leading-[1.4] [overflow-wrap:anywhere]">{c?.v}</span></div>))}</div></section></div></> : null}
{v.notDok ? <><span className="text-[12px] text-mute leading-[1.5] py-0 px-1">{v.footNote}</span></> : null}</div></> : null}</div></div>
{v.fbShow ? <><Flugbuch code={v.fbCode} readonly={true} onClose={v.fbClose} /></> : null}
</>
    );
  }
}
