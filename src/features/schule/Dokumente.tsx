// @ts-nocheck – Prototyp-Logik aus den Entwürfen, bewusst ohne strenge Typen
"use client";

import { Fragment } from "react";
import { css, istEng, liste } from "./Seite";
import { Verweis } from "./Verweis";
import { Gemeinsam } from "./gemeinsam";
import { Pfeil } from "./Felder";

export default class Dokumente extends Gemeinsam {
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
    // Kommt man von einem Schüler oder Flugzeug, ist hier gleich dieselbe Auswahl offen
    const ac = ['EXMA', 'EXMB', 'EXMC', 'MXMU', 'EXMD'], per = ['SNO', 'PWE', 'LHO', 'TBR', 'MKA', 'JEN', 'LUM', 'FOH', 'HSE', 'ABG', 'JKR', 'OPE', 'MWI'];
    const w = this.wahlVon('', ac.concat(per)), n = typeof window !== 'undefined' && window.innerWidth < 760;
    this.state = { art: ac.indexOf(w) >= 0 ? 'ac' : 'per', sel: { per: per.indexOf(w) >= 0 ? w : 'SNO', ac: ac.indexOf(w) >= 0 ? w : 'EXMA' }, only: false, query: '', grp: {}, det: null, msg: '', narrow: n, list: !w, eng: istEng() };
    this.mess = () => { const k = window.innerWidth < 760, eng = istEng(); if (k !== this.state.narrow || eng !== this.state.eng) this.setState({ narrow: k, eng: eng }); };
  }

  renderVals() {
    const S = this.state;
    const me = { code: 'BLA', name: 'Birte Lange', role: 'Flugschulleitung' };
    // Dieselben Dokumente wie unter „Flotte“, „Schüler“ und „Meine Daten“: [Name, Gültigkeit, Ablage (pdf | orig | leer), Datum, eingereicht [Gültigkeit, wann]]
    const VS = 'Versicherung', ARC = 'Lufttüchtigkeitsprüfschein (ARC)', NPS = 'Nachprüfschein UL', FZ = 'Funkzulassung (BNetzA)', LZ = 'Lärmschutzzeugnis', ES = 'Eintragungsschein';
    const AUS = 'Personalausweis oder Reisepass', ZUP = 'Zuverlässigkeitsüberprüfung', MED = 'Medical', FUNK = 'Flugfunkzeugnis', LIZ = 'Lizenz', VTR = 'Ausbildungsvertrag', CV = 'Chartervertrag', AV = 'Arbeitsvertrag';
    // Berechtigungen haben kein eigenes Dokument: Alleinflugfreigabe vom Fluglehrer, SEP und FI(A) stehen in der Lizenz
    const FREI = 'Alleinflugfreigabe', SEP = 'Klassenberechtigung SEP (Land)', FI = 'Lehrberechtigung FI(A)';
    const SHORT = { [AUS]: 'Ausweis', [ZUP]: 'ZÜP', [FUNK]: 'Funkzeugnis', [ARC]: 'Prüfschein', [NPS]: 'Prüfschein', [FZ]: 'Funkzulassung', [LZ]: 'Lärmzeugnis', [SEP]: 'SEP', [FI]: 'FI(A)', [FREI]: 'Freigabe' };
    const D2 = '02.11.2026', D3 = '03.11.2026', D10 = '10.11.2026';
    // [Kürzel, Name, kurz, Schilder, Gruppe, Dokumente, Berechtigungen]
    const AC = [
      ['EXMA', 'D-EXMA', 'C172', ['Cessna C172', 'Motorflugzeug'], 'ac', [[VS, 'bis 31.12.2026', 'pdf', D2], [ARC, 'bis 14.03.2027', 'pdf', D2], [FZ, 'unbefristet', 'pdf', D2], [LZ, 'unbefristet', 'pdf', D2], [ES, 'unbefristet', 'pdf', D3]], []],
      ['EXMB', 'D-EXMB', 'C172', ['Cessna C172', 'Motorflugzeug'], 'ac', [[VS, 'bis 31.12.2026', 'pdf', D2], [ARC, 'bis 04.06.2027', 'pdf', D2], [FZ, 'unbefristet', 'pdf', D2], [LZ, 'unbefristet', 'pdf', D2], [ES, 'unbefristet', 'pdf', D3]], []],
      ['EXMC', 'D-EXMC', 'PA-28', ['Piper PA-28', 'Motorflugzeug'], 'ac', [[VS, 'bis 31.12.2026', 'pdf', D2], [ARC, 'bis 21.01.2027', 'pdf', D2], [FZ, 'unbefristet', 'pdf', D2], [LZ, 'unbefristet', 'pdf', D2], [ES, 'unbefristet', 'pdf', D3]], []],
      ['EXMD', 'D-EXMD', 'PA-28', ['Piper PA-28', 'Motorflugzeug', 'neu übernommen'], 'ac', [[VS, 'fehlt', '', ''], [ARC, 'bis 02.10.2027', 'pdf', D10], [FZ, 'unbefristet', 'pdf', D10], [LZ, 'fehlt', '', ''], [ES, 'fehlt', '', '']], []],
      ['MXMU', 'D-MXMU', 'UL', ['Ultraleicht'], 'ac', [[NPS, 'bis 03.12.2026', 'pdf', D2], [VS, 'bis 31.12.2026', 'pdf', D2], [FZ, 'unbefristet', 'pdf', D2], [LZ, 'unbefristet', 'pdf', D3], [ES, 'unbefristet', 'pdf', D3]], []]
    ];
    const PER = [
      ['JEN', 'Jan Ens', 'LAPL(A)', ['Flugschüler', 'LAPL(A)', 'seit November 2026'], 'stu', [[AUS, 'fehlt noch', '', ''], [ZUP, 'fehlt noch', '', ''], [MED, 'LAPL · bis 12.02.2031', 'orig', '04.11.2026'], [VTR, 'unterschrieben', 'pdf', '04.11.2026']], []],
      ['LHO', 'Lena Hoff', 'PPL(A)', ['Flugschülerin', 'PPL(A)', 'seit Juni 2026'], 'stu', [[AUS, 'bis 30.05.2030', 'orig', '08.06.2026'], [ZUP, 'bis 11.06.2031', 'pdf', '17.06.2026'], [MED, 'Klasse 2 · bis 14.03.2028', 'orig', '22.03.2026'], [VTR, 'unterschrieben', 'pdf', '08.06.2026']], []],
      ['LUM', 'Lukas Meier', 'ATPL(A)', ['Flugschüler', 'ATPL(A) integriert', 'seit September 2025'], 'stu', [[AUS, 'bis 03.03.2033', 'orig', '01.09.2025'], [ZUP, 'bis 12.08.2030', 'pdf', '01.09.2025'], [MED, 'Klasse 1 · bis 15.05.2027', 'orig', '20.05.2026'], [FUNK, 'AZF · unbefristet', 'pdf', '01.09.2025'], ['Sprachkenntnis Englisch', 'Level 5 · bis 30.06.2030', 'pdf', '01.09.2025'], [VTR, 'unterschrieben', 'pdf', '01.09.2025']], [[FREI, 'Überland · bis 31.01.2027']]],
      ['MKA', 'Mira Kahl', 'PPL(A)', ['Flugschülerin', 'PPL(A)', 'seit Oktober 2026'], 'stu', [[AUS, 'bis 19.02.2034', 'orig', '29.10.2026'], [ZUP, 'beantragt am 04.11.2026', '', ''], [MED, 'Klasse 2 · bis 18.10.2031', 'orig', '29.10.2026'], [VTR, 'unterschrieben', 'pdf', '29.10.2026']], []],
      ['PWE', 'Paul Weber', 'PPL(A)', ['Flugschüler', 'PPL(A)', 'seit Oktober 2025'], 'stu', [[AUS, 'bis 25.09.2032', 'orig', '14.10.2025'], [ZUP, 'bis 04.11.2030', 'pdf', '10.11.2025'], [MED, 'Klasse 2 · bis 26.11.2026', 'orig', '30.11.2024', ['Klasse 2 · bis 26.11.2028', 'heute 10:55']], [FUNK, 'BZF I · unbefristet', 'pdf', '03.03.2026'], [VTR, 'unterschrieben', 'pdf', '14.10.2025']], [[FREI, 'Überland · bis 17.11.2026']]],
      ['SNO', 'Sara Nolte', 'PPL(A)', ['Flugschülerin', 'PPL(A)', 'seit April 2026'], 'stu', [[AUS, 'bis 08.07.2031', 'orig', '02.04.2026'], [ZUP, 'beantragt am 28.10.2026', '', ''], [MED, 'Klasse 2 · bis 22.11.2026', 'orig', '14.05.2026'], [VTR, 'unterschrieben', 'pdf', '02.04.2026']], []],
      ['TBR', 'Tim Brandt', 'PPL(A)', ['Flugschüler', 'PPL(A)', 'seit Januar 2026'], 'stu', [[AUS, 'bis 12.01.2029', 'orig', '17.01.2026'], [ZUP, 'bis 20.01.2031', 'pdf', '26.01.2026'], [MED, 'Klasse 2 · bis 30.09.2027', 'orig', '17.01.2026'], [FUNK, 'BZF I · unbefristet', 'pdf', '21.08.2026'], [VTR, 'unterschrieben', 'pdf', '17.01.2026']], [[FREI, 'Platzrunden · bis 02.12.2026']]],
      ['FOH', 'Frank Ohm', 'PPL(A)', ['Charterpilot', 'PPL(A)', 'Mitglied seit 2019'], 'cha', [[AUS, 'bis 17.06.2030', 'orig', '05.12.2025'], [LIZ, 'PPL(A) · unbefristet', 'pdf', '05.12.2025'], [MED, 'Klasse 2 · bis 17.12.2026', 'orig', '05.12.2025'], [FUNK, 'BZF I · unbefristet', 'pdf', '05.12.2025'], [CV, 'unterschrieben', 'pdf', '05.12.2025']], [[SEP, 'bis 31.03.2027']]],
      ['HSE', 'Hanna Seidel', 'PPL(A)', ['Charterpilotin', 'PPL(A)', 'Mitglied seit 2024'], 'cha', [[AUS, 'bis 22.10.2031', 'orig', '07.05.2026'], [LIZ, 'PPL(A) · unbefristet', 'pdf', '07.05.2026'], [MED, 'Klasse 2 · bis 30.04.2028', 'orig', '07.05.2026'], [CV, 'unterschrieben', 'pdf', '07.05.2026']], [[SEP, 'bis 31.08.2027']]],
      ['ABG', 'Anna Berg', 'FI(A)', ['Fluglehrerin', 'FI(A)', 'seit 2021'], 'team', [[AUS, 'bis 11.03.2030', 'orig', '22.06.2026'], [LIZ, 'PPL(A) mit FI(A) · unbefristet', 'pdf', '22.06.2026'], [MED, 'Klasse 2 · bis 15.06.2027', 'orig', '22.06.2026'], [AV, 'unterschrieben', 'pdf', '22.06.2026']], [[FI, 'bis 30.04.2028'], [SEP, 'bis 31.07.2027']]],
      ['JKR', 'Jonas Kröger', 'FI(A)', ['Fluglehrer', 'CPL(A)', 'FI(A)', 'seit 2023'], 'team', [[AUS, 'bis 09.08.2031', 'orig', '03.03.2026'], [LIZ, 'CPL(A) mit FI(A) · unbefristet', 'pdf', '03.03.2026'], [MED, 'Klasse 1 · bis 28.02.2027', 'orig', '03.03.2026'], [AV, 'unterschrieben', 'pdf', '03.03.2026']], [[FI, 'bis 31.01.2027'], [SEP, 'bis 30.09.2027']]],
      ['MWI', 'Malte Wiese', 'CPL(A)', ['Pilot für Rundflüge', 'CPL(A)', 'seit 2025'], 'team', [[AUS, 'bis 27.04.2033', 'orig', '04.09.2026'], [LIZ, 'CPL(A) · unbefristet', 'pdf', '04.09.2026'], [MED, 'Klasse 1 · bis 31.08.2027', 'orig', '04.09.2026'], [AV, 'unterschrieben', 'pdf', '04.09.2026']], [[SEP, 'bis 31.05.2027']]],
      ['OPE', 'Ole Peters', 'FI(A)', ['Fluglehrer', 'CPL(A)', 'FI(A)', 'seit 2019'], 'team', [[AUS, 'bis 14.02.2029', 'orig', '08.04.2026'], [LIZ, 'CPL(A) mit FI(A) · unbefristet', 'pdf', '08.04.2026'], [MED, 'Klasse 1 · bis 31.03.2027', 'orig', '08.04.2026'], [AV, 'unterschrieben', 'pdf', '08.04.2026']], [[FI, 'bis 31.10.2027'], [SEP, 'bis 30.11.2026']]]
    ];
    const ac = S.art === 'ac', LIST = ac ? AC : PER, SOON = 60, STEPS = [90, 60, 30, 14, 7];
    const NOW = Date.UTC(2026, 10, 12), TAG = 864e5, p2 = (n) => String(n).padStart(2, '0');
    const utc = (t) => { const m = /(\d\d)\.(\d\d)\.(\d{4})/.exec(t || ''); return m ? Date.UTC(+m[3], +m[2] - 1, +m[1]) : null; };
    const dm = (t) => { const x = new Date(t); return p2(x.getUTCDate()) + '.' + p2(x.getUTCMonth() + 1) + '.'; };
    const inTg = (n) => (n <= 0 ? 'heute' : (n === 1 ? 'morgen' : 'in ' + n + ' Tagen'));
    // Ein Eintrag: Dokument oder Berechtigung, mit Stand ok | ab | wait | fehlt | pruef
    const item = (d, ber) => {
      const m = /bis (\d\d\.\d\d\.\d{4})/.exec(d[1]), end = m ? utc(m[1]) : null, days = m ? Math.round((end - NOW) / TAG) : null, soon = days !== null && days <= SOON;
      const kind = ber ? (soon ? 'ab' : 'ok') : (d[4] ? 'pruef' : (!d[2] ? (/^beantragt/.test(d[1]) ? 'wait' : 'fehlt') : (soon ? 'ab' : 'ok')));
      const pre = (/^(.*?) · /.exec(d[1]) || ['', ''])[1];
      return { n: d[0], raw: d[1], mode: ber ? 'ber' : d[2], at: ber ? '' : d[3], neu: ber ? null : d[4], kind: kind, days: days, end: end, date: m ? m[1] : '', pre: pre, short: SHORT[d[0]] || d[0] };
    };
    const RANK = { pruef: 0, fehlt: 1, ab: 2, wait: 3, ok: 4 };
    const itemsOf = (o) => o[5].map((d) => item(d, false)).concat(o[6].map((d) => item(d, true)));
    const openOf = (o) => itemsOf(o).filter((i) => i.kind !== 'ok').sort((a, b) => RANK[a.kind] - RANK[b.kind] || (a.days || 0) - (b.days || 0));
    const COLOR = { ok: 'var(--color-ok)', ab: 'var(--color-warn)', wait: 'var(--color-white)', fehlt: 'var(--color-bad)', pruef: 'var(--color-info)' }, INK = { ok: 'var(--color-mute)', ab: 'var(--color-warn-ink)', wait: 'var(--color-warn-ink)', fehlt: 'var(--color-bad-ink)', pruef: 'var(--color-info-ink)' };
    const dot = (k) => 'flex:0 0 9px;width:9px;height:9px;box-sizing:border-box;border-radius:50%;background:' + COLOR[k] + ';' + (k === 'wait' ? 'border:2px solid var(--color-warn);' : '');

    // Links: Auswahl
    const go = (o) => () => this.setState(Object.assign({ msg: '' }, o));
    const hintOf = (op) => {
      if (!op.length) return ['ok', 'alles da und gültig'];
      const f = op[0], more = (n) => (n > 0 ? ' · +' + n : ''), miss = op.filter((i) => i.kind === 'fehlt');
      if (f.kind === 'pruef') return ['pruef', 'Neues ' + f.short + ' prüfen' + more(op.length - 1)];
      if (f.kind === 'fehlt') return ['fehlt', (miss.length === 1 ? f.short + ' fehlt' : (miss.length === 2 ? miss[0].short + ' und ' + miss[1].short + ' fehlen' : miss.length + ' Dokumente fehlen')) + more(op.length - miss.length)];
      if (f.kind === 'ab') return ['ab', f.short + ' läuft ' + inTg(f.days) + ' ab' + more(op.length - 1)];
      return ['wait', f.short + ' beantragt' + more(op.length - 1)];
    };
    const q = S.query.trim().toLowerCase(), cur = S.sel[S.art], so = LIST.filter((o) => o[0] === cur)[0] || LIST[0];
    this.wahl = so[0];
    const fits = (o) => (!q || (o[0] + ' ' + o[1] + ' ' + o[3].join(' ')).toLowerCase().indexOf(q) >= 0) && (!S.only || openOf(o).length > 0);
    const GR = ac ? [['ac', '']] : [['stu', 'Flugschüler'], ['cha', 'Charterpiloten'], ['team', 'Fluglehrer und Piloten']];
    const groups = GR.map((g) => {
      const allIn = LIST.filter((o) => o[4] === g[0]), hits = allIn.filter(fits), nOp = allIn.filter((o) => openOf(o).length).length;
      const forced = ac || !!q || S.only, open = forced || (S.grp[g[0]] === undefined ? (g[0] === 'stu' || so[4] === g[0]) : S.grp[g[0]]);
      return {
        show: hits.length > 0, hasHead: !ac, title: g[1] + ' · ' + hits.length, exp: open ? 'true' : 'false', chev: open ? '▾' : '▸',
        nOpen: nOp + ' offen', badge: 'flex:0 0 auto;font-size:12px;font-weight:500;padding:2px 8px;border-radius:999px;background:var(--color-warn-soft);color:var(--color-warn-ink);' + (open || !nOp ? 'display:none;' : ''),
        toggle: () => this.setState({ grp: Object.assign({}, S.grp, { [g[0]]: !open }) }),
        rows: (open ? hits : []).map((o) => {
          const h = hintOf(openOf(o)), on = o[0] === so[0];
          return {
            code: ac ? o[0].slice(-2) : o[0], name: o[1], sub: o[2], hint: h[1], on: on ? 'true' : 'false', dot: dot(h[0]),
            hintStyle: 'display:flex;align-items:center;gap:7px;min-width:0;font-size:12px;line-height:1.35;color:' + INK[h[0]] + ';' + (h[0] === 'ok' ? '' : 'font-weight:500;'),
            avatar: 'flex:0 0 36px;height:36px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:600;' + (on ? 'background:var(--color-night);color:var(--color-white);' : 'background:var(--color-well);color:var(--color-ink-2);'),
            style: 'flex:0 0 auto;display:flex;width:100%;box-sizing:border-box;text-align:left;gap:11px;align-items:center;min-height:58px;padding:9px 10px;border-radius:12px;cursor:pointer;color:var(--color-ink);font-family:inherit;' + (on ? 'background:var(--color-sky-soft);border:1px solid var(--color-sky-line);' : 'border:1px solid transparent;'),
            pick: () => this.setState({ sel: Object.assign({}, S.sel, { [S.art]: o[0] }), det: null, msg: '', list: false })
          };
        })
      };
    }).filter((g) => g.show);
    const seg = (on) => 'flex:1 1 0;min-height:40px;padding:0 10px;border-radius:12px;border:0;font-size:14px;cursor:pointer;font-family:inherit;' + (on ? 'background:var(--color-white);color:var(--color-ink);font-weight:600;box-shadow:0 1px 2px rgba(22,25,29,0.1);' : 'background:transparent;color:var(--color-ink-2);');
    const arts = [['per', 'Personen', PER], ['ac', 'Flugzeuge', AC]].map((a) => ({ label: a[1] + ' · ' + a[2].length, on: S.art === a[0] ? 'true' : 'false', style: seg(S.art === a[0]), pick: go({ art: a[0], query: '', only: false, det: null, list: true }) }));

    // Rechts: die gewählte Person oder das gewählte Flugzeug
    const its = itemsOf(so), op = openOf(so), first = ac ? so[1] : so[1].split(' ')[0], team = so[4] === 'team';
    const tab = ac ? 'Flotte' : (team ? 'Mitarbeiter' : 'Schüler'), href = ac ? '/app/flugzeuge' : (team ? '/app/mitarbeiter' : '/app/schueler');
    const cnt = (k) => its.filter((i) => i.kind === k).length;
    const LEG = [['ok', 'in Ordnung'], ['ab', 'läuft bald ab'], ['wait', 'beantragt'], ['fehlt', 'fehlt'], ['pruef', 'zu prüfen']];
    const legend = LEG.filter((l) => cnt(l[0])).map((l) => ({ t: cnt(l[0]) + ' ' + (cnt(l[0]) > 1 ? l[1].replace('läuft', 'laufen').replace(/^fehlt$/, 'fehlen') : l[1]), dot: dot(l[0]) }));
    const soft = (t) => t.replace('keitsüber', 'keits\u00ADüber').replace('keitsprüf', 'keits\u00ADprüf');
    const rest = (n) => (n <= SOON ? inTg(n) : (n < 365 ? 'noch ' + Math.floor(n / 30.44) + ' Monate' : (n < 730 ? 'noch über 1 Jahr' : 'noch ' + Math.floor(n / 365.25) + ' Jahre')));
    // Erinnerungen 90, 60, 30, 14 und 7 Tage vorher; vor der Ablage kann keine verschickt worden sein
    const remind = (i) => {
      if (i.kind !== 'ab') return '';
      const gone = STEPS.filter((s) => s >= i.days).map((s) => i.end - s * TAG).filter((t) => !i.at || t >= utc(i.at)).pop(), next = STEPS.filter((s) => s < i.days)[0];
      return [gone ? 'zuletzt am ' + dm(gone) : '', next ? 'nächste am ' + dm(i.end - next * TAG) : ''].filter((x) => x).join(', ');
    };
    const subOf = (i) => {
      if (i.kind === 'pruef') return 'Neu hochgeladen ' + i.neu[1] + ', gültig ' + i.neu[0].replace(/^.*? · /, '');
      if (i.kind === 'fehlt') return ac ? 'Noch nicht abgelegt' : 'Noch nicht hochgeladen';
      if (i.kind === 'wait') return 'Der Bescheid steht noch aus';
      const p = i.pre ? i.pre + ' · ' : '';
      if (i.mode === 'ber') return p + (i.n === FREI ? 'vom Fluglehrer erteilt' : 'steht in der Lizenz');
      return p + (i.mode === 'orig' ? 'Original gesehen am ' : 'Abgelegt am ') + i.at;
    };
    const row = (i, hot) => {
      const id = so[0] + i.n, open = S.det === id, pdf = i.mode === 'pdf', er = remind(i);
      const act = i.kind === 'pruef' ? 'Prüfen ›' : (i.kind === 'fehlt' ? 'Hochladen ›' : '');
      const TINT = { ab: ['var(--color-warn-faint)', 'var(--color-warn-line)'], wait: ['var(--color-white)', 'var(--color-warn-line)'], fehlt: ['var(--color-bad-soft)', 'var(--color-bad-line)'], pruef: ['var(--color-info-soft)', 'var(--color-info-line)'] }[i.kind];
      const v = i.kind === 'pruef' ? (S.narrow ? 'neu' : 'neu, bitte prüfen') : (i.kind === 'fehlt' ? 'fehlt' : (i.kind === 'wait' ? 'beantragt' : (i.kind === 'ab' ? inTg(i.days) : (i.date ? 'bis ' + i.date : (/unbefristet/.test(i.raw) ? 'unbefristet' : i.raw)))));
      const v2 = i.kind === 'pruef' ? (S.narrow ? '' : 'altes läuft ' + inTg(i.days) + ' ab') : (i.kind === 'wait' ? 'am ' + i.raw.slice(-10) : (i.kind === 'ab' ? 'bis ' + i.date : (i.kind === 'ok' && i.date ? rest(i.days) : '')));
      const facts = [];
      if (i.kind === 'pruef') facts.push(['Neu', i.neu[0] + ', hochgeladen ' + i.neu[1]], ['Bisher', i.raw + ', Original gesehen am ' + i.at]);
      else {
        facts.push(['Stand', i.mode ? i.raw : (i.kind === 'wait' ? i.raw : 'fehlt noch')]);
        if (i.mode === 'pdf') facts.push(['Abgelegt', i.at + ' vom Büro']);
        if (i.mode === 'orig') facts.push(['Geprüft', 'Original gesehen am ' + i.at + ' vom Büro']);
        if (i.kind === 'ab') facts.push(['Läuft ab', inTg(i.days)]);
        if (er) facts.push(['Erinnerung', er + (ac ? ', ans Büro' : ', an ' + first + ' und ans Büro')]);
      }
      const note = i.kind === 'pruef' ? 'Bis das Büro bestätigt, gilt das bisherige Medical weiter.'
        : (i.kind === 'wait' ? 'Sobald der Bescheid da ist, lädt ' + first + ' oder das Büro ihn hoch.'
          : (i.kind === 'fehlt' ? (ac ? 'Bis alles nachgetragen ist, bleibt ' + so[1] + ' gesperrt.' : first + ' kann es unter „Meine Daten“ selbst hochladen.')
            : (i.mode === 'orig' ? 'Es ist bewusst keine Kopie gespeichert, nur bis wann das Dokument gültig ist.'
              : (i.mode === 'ber' ? (i.n === FREI ? 'Dafür gibt es kein eigenes Dokument. Verlängern kann sie nur ein Fluglehrer.' : 'Dafür gibt es kein eigenes Dokument, der Eintrag steht in der Lizenz.') : ''))));
      const none = !i.mode;
      return {
        name: soft(i.n), sub: subOf(i), v: v, v2: v2, chev: open ? '▾' : '▸', exp: open ? 'true' : 'false', open: open, toggle: go({ det: open ? null : id }),
        vStyle: 'font-size:13px;white-space:nowrap;' + (i.kind === 'ok' ? 'color:var(--color-ink);' : 'font-weight:600;color:' + INK[i.kind] + ';'),
        ext: i.kind === 'pruef' ? 'NEU' : (none ? '–' : (pdf ? 'PDF' : (i.kind === 'ab' ? '!' : '✓'))),
        tile: 'flex:0 0 36px;height:40px;box-sizing:border-box;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;font-weight:700;letter-spacing:0.02em;font-size:' + (pdf || i.kind === 'pruef' ? '10' : '15') + 'px;' + (i.kind === 'pruef' ? 'background:var(--color-info-soft);color:var(--color-info-ink);' : (none ? 'background:var(--color-white);border:1.5px dashed ' + (i.kind === 'wait' ? 'var(--color-warn-line);color:var(--color-warn-ink);' : 'var(--color-bad-line);color:var(--color-bad-ink);') : (i.kind === 'ab' ? 'background:var(--color-warn-soft);color:var(--color-warn-ink);' : (pdf ? 'background:var(--color-sky-soft);color:var(--color-sky-ink);' : 'background:var(--color-ok-soft);color:var(--color-ok-ink);')))),
        btn: 'flex:1 1 300px;min-width:0;display:flex;align-items:center;gap:12px;min-height:60px;padding:9px ' + (hot ? '12px' : '10px') + ';border:0;border-radius:12px;text-align:left;cursor:pointer;font-family:inherit;color:var(--color-ink);',
        box: hot ? 'border:1px ' + (i.kind === 'wait' ? 'dashed ' : 'solid ') + TINT[1] + ';border-radius:12px;background:' + TINT[0] + ';' : 'border-top:1px solid var(--color-line);',
        actStyle: 'min-height:38px;box-sizing:border-box;margin:' + (S.narrow ? '0 12px 12px 60px' : '6px 12px 6px 0') + ';padding:0 14px;border-radius:12px;background:var(--color-night);color:var(--color-white);font-size:13px;font-weight:500;text-decoration:none;display:inline-flex;align-items:center;',
        more: 'display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start;padding:6px 12px 16px ' + (S.narrow ? '12px' : '58px') + ';',
        hasAct: !!act, act: act, hasFile: pdf, sheet: soft(i.n.replace(/ \(.*\)/, '')), facts: facts.map((f) => ({ k: f[0], v: f[1] })), hasNote: !!note, note: note
      };
    };
    const fine = its.filter((i) => i.kind === 'ok'), fd = fine.filter((i) => i.mode !== 'ber'), fb = fine.filter((i) => i.mode === 'ber');
    const blocks = [];
    if (op.length) blocks.push({ title: 'Braucht Aufmerksamkeit', note: '', list: 'display:flex;flex-direction:column;gap:8px;', rows: op.map((i) => row(i, true)) });
    if (fd.length) blocks.push({ title: op.length ? 'Weitere Dokumente' : 'Dokumente', note: 'alle gültig', list: 'display:flex;flex-direction:column;', rows: fd.map((i) => row(i, false)) });
    if (fb.length) blocks.push({ title: 'Berechtigungen', note: 'ohne eigenes Dokument', list: 'display:flex;flex-direction:column;', rows: fb.map((i) => row(i, false)) });
    const top = op.length ? op[0].kind : 'ok', nOpen = LIST.filter((o) => openOf(o).length).length;
    const order = its.slice().sort((a, b) => RANK[b.kind] - RANK[a.kind]);
    return {
      me: me, navStd: this.navStd('Dokumente', me.role), narrow: S.narrow, eng: S.eng, showList: !S.eng || S.list, showDetail: !S.eng || !S.list, toList: go({ list: true }),
      arts: arts, query: S.query, onQuery: (ev) => this.setState({ query: ev && ev.target ? ev.target.value : '' }), ph: ac ? 'Kennzeichen' : 'Name suchen',
      toggleOpen: go({ only: !S.only }), onlyOn: S.only ? 'true' : 'false', nOpen: String(nOpen),
      onlyStyle: 'flex:0 0 auto;height:40px;padding:0 12px;border-radius:12px;font-size:13px;cursor:pointer;font-family:inherit;white-space:nowrap;' + (S.only ? 'background:var(--color-sky-soft);border:1.5px solid var(--color-sky-600);color:var(--color-sky-ink);font-weight:600;' : 'background:var(--color-white);border:1px solid var(--color-line-2);color:var(--color-ink);'),
      groups: groups, noRows: !groups.length,
      sel: { code: ac ? so[0].slice(-2) : so[0], name: so[1], tags: so[3].map((t) => ({ t: t })) }, wahl: so[0] + (tab === 'Schüler' ? '-dok' : ''), href: href, openLabel: 'In „' + tab + '“ öffnen ›',
      headline: !op.length ? 'Alles da und gültig' : (op.length === 1 ? '1 Punkt braucht Aufmerksamkeit' : op.length + ' Punkte brauchen Aufmerksamkeit'), headStyle: 'font-size:16px;font-weight:600;color:' + (op.length ? INK[top] : 'var(--color-ok-ink)') + ';',
      segs: order.map((i) => ({ style: 'flex:1;height:10px;box-sizing:border-box;border-radius:3px;background:' + COLOR[i.kind] + ';' + (i.kind === 'wait' ? 'border:2px solid var(--color-warn);' : '') })), barAria: legend.map((l) => l.t).join(', '), legend: legend,
      blocks: blocks,
      foot: '„Läuft bald ab“ heißt: in den nächsten 60 Tagen. ClearDeck erinnert 90, 60, 30, 14 und 7 Tage vorher. ' + (ac ? 'Hochgeladen wird unter „Flotte“.' : (team ? '' : 'Hochgeladen und geprüft wird unter „Schüler“.')),
      openFile: () => this.setState({ msg: 'Im echten System öffnet sich hier die Datei zum Ansehen und Drucken.' }), hasMsg: !!S.msg, msg: S.msg
    };
  }

  render() {
    const v = this.renderVals();
    return (
<>
<div className="min-w-0 flex flex-col gap-4.5 seite-voll"><div><div className="text-[13px] text-mute">Nur für das Büro · Do, 12.11.2026</div>
<h1 className="mx-0 mt-0.5 mb-0 text-[26px] sm:text-[30px] font-medium leading-tight tracking-tight">Dokumente</h1>
<div className="text-[14px] text-ink-2 mt-1 leading-[1.45]">Person oder Flugzeug auswählen und sehen, was da ist, was fehlt und was bald abläuft.</div></div>
<div className="flex flex-wrap gap-5 items-start zeile-voll">{v.showList ? <><section className="flex-[1_1_330px] min-w-0 bg-white border border-line rounded-2xl p-3 flex flex-col gap-2.5 karte liste-links" aria-label="Auswahl"><div className="flex gap-1 bg-well p-1 rounded-2xl" role="group" aria-label="Dokumente von">{liste(v.arts).map((a: any, i0: number) => (<button key={i0} style={css(a?.style)} onClick={a?.pick} aria-pressed={a?.on}>{a?.label}</button>))}</div>
<div className="flex gap-2 items-center"><label className="flex-1 min-w-0 flex items-center gap-2 h-10 py-0 px-3 border border-line-2 rounded-xl bg-white text-mute"><svg className="flex-[0_0_14px]" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" />
<path d="M20 20l-4-4" /></svg>
<input className="flex-1 min-w-0 border-0 [outline:none] text-[14px] bg-transparent text-ink" type="text" aria-label={v.ph} placeholder={v.ph} value={v.query ?? ""} onChange={v.onQuery} /></label>
<button style={css(v.onlyStyle)} onClick={v.toggleOpen} aria-pressed={v.onlyOn}>{"Nur offene · "}{v.nOpen}</button></div>
<div className="flex flex-col gap-1 max-h-172.5 overflow-y-auto -m-0.75 p-0.75">{liste(v.groups).map((g: any, i0: number) => (<Fragment key={i0}>{g?.hasHead ? <><button className="flex-[0_0_auto] flex items-center gap-2 w-full min-h-9.5 py-1 px-2.5 border-0 bg-transparent cursor-pointer text-[13px] font-semibold text-ink-2 text-left" onClick={g?.toggle} aria-expanded={g?.exp}><span className="flex-1 min-w-0">{g?.title}</span>
<span style={css(g?.badge)}>{g?.nOpen}</span>
<Pfeil zu={g?.chev === "▸"} /></button></> : null}
{liste(g?.rows).map((r: any, i1: number) => (<button key={i1} className="dkpick" style={css(r?.style)} onClick={r?.pick} aria-pressed={r?.on}><span style={css(r?.avatar)}>{r?.code}</span>
{" "}
<span className="flex-1 min-w-0 flex flex-col gap-0.75"><span className="flex justify-between gap-2 items-baseline"><span className="text-[14px] font-medium">{r?.name}</span>
<span className="text-[12px] text-mute whitespace-nowrap">{r?.sub}</span></span>
<span style={css(r?.hintStyle)}><span style={css(r?.dot)} />
<span className="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap">{r?.hint}</span></span></span></button>))}</Fragment>))}
{v.noRows ? <><div className="text-[13px] text-mute p-2.5">Nichts gefunden.</div></> : null}</div></section></> : null}
{v.showDetail ? <><div className="flex-[3_1_560px] min-w-0 flex flex-col gap-4">{v.eng ? <><button className="self-start min-h-10 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-ink text-[14px] font-medium cursor-pointer" onClick={v.toList}>‹ Zur Liste</button></> : null}
<section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-4 karte"><div className="flex flex-wrap items-center gap-3.5"><div className="flex-[0_0_52px] h-13 rounded-full bg-sky-soft text-sky-ink flex items-center justify-center text-[14px] font-semibold">{v.sel?.code}</div>
<div className="flex-[1_1_220px] min-w-0"><h2 className="m-0 text-[20px] font-semibold">{v.sel?.name}</h2>
<div className="flex gap-1.5 mt-1.5 flex-wrap">{liste(v.sel?.tags).map((t: any, i0: number) => (<span key={i0} className="text-[12px] py-0.5 px-2 rounded-full bg-well text-ink-2">{t?.t}</span>))}</div></div>
<Verweis className="min-h-10 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-ink text-[13px] font-medium no-underline inline-flex items-center" data-wahl={v.wahl} href={v.href}>{v.openLabel}</Verweis></div>
<div className="flex flex-col gap-2.5"><div style={css(v.headStyle)}>{v.headline}</div>
<div className="flex gap-1" role="img" aria-label={v.barAria}>{liste(v.segs).map((s: any, i0: number) => (<span key={i0} style={css(s?.style)} />))}</div>
<div className="flex flex-wrap gap-y-1.5 gap-x-4.5 text-[13px] text-ink-2">{liste(v.legend).map((l: any, i0: number) => (<span key={i0} className="inline-flex items-center gap-1.75"><span style={css(l?.dot)} />
{l?.t}</span>))}</div></div></section>
{liste(v.blocks).map((b: any, i0: number) => (<section key={i0} className="bg-white border border-line rounded-2xl py-4 px-4.5 flex flex-col gap-2.5 karte"><div className="flex flex-wrap justify-between items-baseline gap-y-0.5 gap-x-3"><h3 className="m-0 text-[15px] font-semibold">{b?.title}</h3>
<span className="text-[12px] text-mute">{b?.note}</span></div>
<div style={css(b?.list)}>{liste(b?.rows).map((r: any, i1: number) => (<div key={i1} style={css(r?.box)}><div className="flex flex-wrap items-center gap-y-0 gap-x-2"><button className="dkrow" style={css(r?.btn)} onClick={r?.toggle} aria-expanded={r?.exp}><span style={css(r?.tile)}>{r?.ext}</span>
{" "}
<span className="flex-[1_1_150px] min-w-0 flex flex-col gap-0.5"><span className="text-[14px] font-semibold leading-[1.3]">{r?.name}</span>
<span className="text-[12px] leading-[1.4] text-mute">{r?.sub}</span></span>
{" "}
<span className="flex-[0_0_auto] flex flex-col gap-0.5 items-end text-right"><span style={css(r?.vStyle)}>{r?.v}</span>
<span className="text-[12px] text-mute">{r?.v2}</span></span>
{" "}
<Pfeil zu={r?.chev === "▸"} /></button>
{r?.hasAct ? <><Verweis className="text-link hover:text-sky-ink" style={css(r?.actStyle)} data-wahl={v.wahl} href={v.href}>{r?.act}</Verweis></> : null}</div>
{r?.open ? <><div style={css(r?.more)}>{r?.hasFile ? <>{" "}
<button className="flex-[0_0_auto] flex p-3 border-0 rounded-xl bg-well cursor-pointer text-ink" onClick={v.openFile} aria-label="Datei ansehen"><span className="w-29 min-h-37.5 bg-white rounded-[3px] [box-shadow:0_1px_6px_rgba(22,25,29,0.14)] py-2.75 px-2.5 flex flex-col gap-1.5 text-left"><span className="text-[9px] text-mute">Musterdatei</span>
<span className="text-[10px] font-semibold leading-[1.3] mb-0.75">{r?.sheet}</span>
<span className="h-0.75 rounded-[2px] bg-well" />
<span className="h-0.75 rounded-[2px] bg-well w-[86%]" />
<span className="h-0.75 rounded-[2px] bg-well w-[62%]" />
<span className="h-6.5 rounded-[3px] bg-paper border border-line mt-0.75" />
<span className="h-0.75 rounded-[2px] bg-well w-[48%]" /></span></button>
{" "}</> : null}
<div className="flex-[1_1_260px] min-w-0 flex flex-col gap-2.5"><div className="flex flex-col gap-1.5">{liste(r?.facts).map((f: any, i2: number) => (<div key={i2} className="flex gap-3 text-[13px] leading-[1.45]"><span className="flex-[0_0_96px] text-mute">{f?.k}</span>
<span className="flex-1 min-w-0">{f?.v}</span></div>))}</div>
{r?.hasNote ? <><div className="text-[13px] leading-[1.5] text-ink-2">{r?.note}</div></> : null}
{r?.hasFile ? <><button className="self-start min-h-9.5 py-0 px-3.5 border-0 rounded-xl bg-night text-white text-[13px] font-medium cursor-pointer" onClick={v.openFile}>Datei ansehen</button></> : null}
{v.hasMsg ? <><div className="text-[12px] leading-[1.45] text-ink-2 bg-well rounded-xl py-2 px-2.5" role="status">{v.msg}</div></> : null}</div></div></> : null}</div>))}</div></section>))}
<div className="text-[12px] leading-[1.5] text-mute py-0 px-1">{v.foot}</div></div></> : null}</div></div>
</>
    );
  }
}
