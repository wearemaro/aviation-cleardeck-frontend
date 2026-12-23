// @ts-nocheck – Prototyp-Logik aus den Entwürfen, bewusst ohne strenge Typen
"use client";

import { Fragment } from "react";
import { css, liste } from "./Seite";
import { Verweis } from "./Verweis";
import { Gemeinsam } from "./gemeinsam";
import { Pfeil } from "./Felder";

export default class Theorie extends Gemeinsam {
  constructor(props) {
    super(props);
    this.state = {
      ich: this.rolleVon('SNO', { SNO: 'SNO', PWE: 'PWE' }), role: this.rolleVon('buero', { buero: 'buero', fi: 'fi', schueler: 'schueler' }), art: 'Theoriestunde', query: '', open: null, saved: false, rateOn: true, fragen: false, q: null,
      units: [{ fach: 'Meteorologie', thema: 'Fronten und Wolken', own: '', dauer: '1:00' }, { fach: 'Navigation', thema: 'Koppelnavigation', own: '', dauer: '0:30' }],
      part: ['SNO', 'PWE', 'LHO', 'TBR', 'MKA', 'JEN'],
      att: { LHO: 'da', TBR: 'entschuldigt', SNO: 'da', PWE: 'da', MKA: 'da', JEN: null },
      rate: { SNO: 'üben', PWE: 'sicher', LHO: 'gut' }
    };
  }

  renderVals() {
    const S = this.state;
    this.ich = S.role === 'schueler' ? S.ich : '';
    const set = (o) => () => this.setState(o);
    const meMap = { fi: ['OPE', 'Ole Peters', 'Fluglehrer'], buero: ['BLA', 'Birte Lange', 'Flugschulleitung'], schueler: S.ich === 'PWE' ? ['PWE', 'Paul Weber', 'Flugschüler'] : ['SNO', 'Sara Nolte', 'Flugschülerin'] };
    const me = { code: meMap[S.role][0], name: meMap[S.role][1], role: meMap[S.role][2] };
    const marker = (num) => ({ num: num, pick: () => this.setState({ fragen: true, q: num }), style: 'height:20px;padding:0 7px;border-radius:12px;border:0;background:' + (S.q === num ? 'var(--color-sky-600)' : 'var(--color-night)') + ';color:var(--color-white);font-size:11px;font-weight:600;cursor:pointer;' });
    const M = (arr) => (S.fragen ? arr.map(marker) : []);
    const chip = (on) => 'min-height:36px;padding:0 14px;border-radius:999px;font-size:13px;cursor:pointer;' + (on ? 'background:var(--color-night);border:1px solid var(--color-night);color:var(--color-white);font-weight:500;' : 'background:var(--color-white);border:1px solid var(--color-line-2);color:var(--color-ink);');
    const small = (on) => 'min-height:32px;padding:0 10px;border-radius:12px;font-size:13px;cursor:pointer;' + (on ? 'background:var(--color-sky-soft);border:1px solid var(--color-sky-600);color:var(--color-sky-ink);font-weight:600;' : 'background:var(--color-white);border:1px solid var(--color-line-2);color:var(--color-ink);');
    const arten = ['Theoriestunde', 'Briefing am Boden', 'Prüfungsvorbereitung'].map((a) => ({ label: a, style: chip(S.art === a), pick: set({ art: a }) }));

    const TOP = {
      'Luftrecht': ['Luftraumstruktur', 'Sichtflugregeln', 'Lizenzen und Berechtigungen'],
      'Menschliches Leistungsvermögen': ['Sauerstoff und Höhe', 'Wahrnehmung und Täuschungen', 'Stress und Entscheidungen'],
      'Meteorologie': ['Fronten und Wolken', 'Gewitter und Vereisung', 'METAR und TAF lesen'],
      'Kommunikation': ['Sprechfunk VFR', 'Notverfahren im Funk'],
      'Grundlagen des Fliegens': ['Auftrieb und Widerstand', 'Strömungsabriss', 'Stabilität'],
      'Betriebliche Verfahren': ['Notlandung', 'Feuer an Bord', 'Wirbelschleppen'],
      'Flugleistung und Flugplanung': ['Masse und Schwerpunkt', 'Start- und Landestrecken', 'Kraftstoffplanung'],
      'Allgemeine Luftfahrzeugkunde': ['Triebwerk', 'Instrumente', 'Elektrik'],
      'Navigation': ['Koppelnavigation', 'Funknavigation', 'Karten und Projektionen']
    };
    const FACH = Object.keys(TOP);
    const OWN = 'Eigenes Thema …';
    const toMin = (s) => { const m = String(s || '').trim().match(/^(\d{1,2})(?::(\d{2}))?$/); if (!m) return null; const mm = m[2] ? parseInt(m[2], 10) : 0; if (mm > 59) return null; return parseInt(m[1], 10) * 60 + mm; };
    const fmt = (n) => Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
    const upd = (i, o) => { const u = S.units.map((x, k) => (k === i ? Object.assign({}, x, o) : x)); return u; };
    const units = S.units.map((u, i) => {
      const openF = S.open === i + 'f', openT = S.open === i + 't';
      const list = openF ? FACH.map((f) => ({ label: f, style: small(u.fach === f), pick: () => this.setState({ units: upd(i, { fach: f, thema: TOP[f][0] }), open: null }) }))
        : (openT ? TOP[u.fach].concat([OWN]).map((t) => ({ label: t, style: small(u.thema === t), pick: () => this.setState({ units: upd(i, { thema: t }), open: null }) })) : []);
      const ok = toMin(u.dauer) !== null && toMin(u.dauer) > 0;
      return {
        fach: u.fach, thema: u.thema === OWN ? (u.own || 'Eigenes Thema') : u.thema, isOwn: u.thema === OWN, own: u.own, dauer: u.dauer,
        pickStyle: 'display:flex;justify-content:space-between;align-items:center;gap:8px;height:40px;padding:0 10px;border:1px solid var(--color-line-2);border-radius:12px;background:var(--color-white);font-size:14px;color:var(--color-ink);cursor:pointer;min-width:0;text-align:left;',
        dauerStyle: 'height:40px;border:1px solid ' + (ok ? 'var(--color-line-2)' : 'var(--color-bad)') + ';border-radius:12px;padding:0 10px;font-size:14px;width:100%;box-sizing:border-box;',
        delStyle: 'width:36px;height:36px;border:0;border-radius:12px;background:transparent;font-size:18px;cursor:pointer;color:' + (S.units.length > 1 ? 'var(--color-grey)' : 'var(--color-grey-2)') + ';',
        openFach: () => this.setState({ open: openF ? null : i + 'f' }), openThema: () => this.setState({ open: openT ? null : i + 't' }),
        showList: openF || openT, list: list,
        onDauer: (ev) => this.setState({ units: upd(i, { dauer: ev && ev.target ? ev.target.value : '' }) }),
        onOwn: (ev) => this.setState({ units: upd(i, { own: ev && ev.target ? ev.target.value : '' }) }),
        del: () => { if (S.units.length > 1) this.setState({ units: S.units.filter((x, k) => k !== i), open: null }); }
      };
    });
    const mins = S.units.map((u) => toMin(u.dauer));
    const bad = mins.some((m) => m === null || m <= 0);
    const total = mins.reduce((a, m) => a + (m || 0), 0);
    const sumLine = bad ? 'Dauer bitte als Stunden:Minuten eingeben, z. B. 1:30' : 'Zusammen ' + fmt(total) + ' h' + (total !== 90 ? ' · die Buchung dauert 1:30 h' : '');
    const sumStyle = 'font-size:13px;' + (bad ? 'color:var(--color-bad-ink);font-weight:600;' : (total !== 90 ? 'color:var(--color-warn-ink);' : 'color:var(--color-ink-2);'));
    const nextFach = FACH.filter((f) => !S.units.some((u) => u.fach === f))[0] || FACH[0];

    const ALL = [['LHO', 'Lena Hoff', 'PPL(A)'], ['TBR', 'Tim Brandt', 'PPL(A)'], ['SNO', 'Sara Nolte', 'PPL(A)'], ['PWE', 'Paul Weber', 'PPL(A)'], ['MKA', 'Mira Kahl', 'PPL(A)'], ['JEN', 'Jan Ens', 'LAPL(A)'],
      ['ABE', 'Arne Beck', 'PPL(A)'], ['BKO', 'Bianca Koch', 'PPL(A)'], ['CHA', 'Clara Hansen', 'LAPL(A)'], ['DSC', 'David Schulz', 'PPL(A)'], ['ELA', 'Emma Lange', 'UL'], ['FBR', 'Finn Brodersen', 'PPL(A)'], ['GWO', 'Greta Wolf', 'PPL(A)'], ['HJE', 'Henrik Jensen', 'UL'], ['IMA', 'Ida Martens', 'PPL(A)'], ['JPE', 'Jonas Petersen', 'LAPL(A)'],
      ['KFI', 'Kai Fischer', 'PPL(A)'], ['LME', 'Lara Meyer', 'PPL(A)'], ['MSC', 'Max Schröder', 'UL'], ['NBA', 'Nele Bauer', 'PPL(A)'], ['OKL', 'Ole Klein', 'PPL(A)'], ['PRI', 'Pia Richter', 'LAPL(A)'], ['RVO', 'Rasmus Vogt', 'PPL(A)'], ['SHO', 'Sophie Horn', 'PPL(A)'],
      ['THA', 'Theo Hartmann', 'UL'], ['ULE', 'Ute Lehmann', 'PPL(A)'], ['VBE', 'Volker Berg', 'PPL(A)'], ['WKR', 'Wiebke Kruse', 'PPL(A)'], ['YSA', 'Yara Sander', 'LAPL(A)'], ['ZTH', 'Zoe Thomsen', 'PPL(A)'], ['BNI', 'Bent Nielsen', 'PPL(A)'], ['LJA', 'Lasse Jacobs', 'UL']];
    const BY = {}; ALL.forEach((p) => { BY[p[0]] = p; });
    const q = (S.query || '').trim().toLowerCase();
    const hitsAll = q ? ALL.filter((p) => S.part.indexOf(p[0]) < 0 && (p[0] + ' ' + p[1] + ' ' + p[2]).toLowerCase().indexOf(q) >= 0) : [];
    const hits = hitsAll.slice(0, 5).map((p) => ({ code: p[0], name: p[1], prog: p[2], pick: () => this.setState({ part: S.part.concat([p[0]]), att: Object.assign({}, S.att, { [p[0]]: null }), query: '' }) }));

    const seg = (on, tone) => 'min-height:30px;padding:0 10px;border:0;border-radius:6px;font-size:12px;cursor:pointer;' + (on ? 'background:var(--color-white);font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,0.08);color:' + (tone === 'da' ? 'var(--color-sky-ink)' : (tone === 'fehlt' ? 'var(--color-bad-ink)' : 'var(--color-ink-2)')) + ';' : 'background:transparent;color:var(--color-mute);');
    const rbtn = (on) => 'min-height:30px;padding:0 10px;border-radius:6px;font-size:12px;cursor:pointer;' + (on ? 'background:var(--color-sky-soft);border:1px solid var(--color-sky-600);color:var(--color-sky-ink);font-weight:600;' : 'background:var(--color-white);border:1px solid var(--color-line-2);color:var(--color-ink-2);');
    const INV = ['LHO', 'TBR', 'SNO', 'PWE', 'MKA', 'JEN'];
    const people = S.part.map((k) => { const p = BY[k]; const a = S.att[k]; return {
      code: k, name: p[1], prog: p[2] + (INV.indexOf(k) >= 0 ? ' · eingeladen' : ' · hinzugefügt') + (a === null ? ' · Anwesenheit offen' : ''),
      att: [['da', 'anwesend'], ['entschuldigt', 'entschuldigt'], ['fehlt', 'fehlt']].map((x) => ({ label: x[1], style: seg(a === x[0], x[0]), pick: () => this.setState({ att: Object.assign({}, S.att, { [k]: x[0] }) }) })),
      showRate: S.rateOn && a === 'da',
      rate: [['üben', 'noch üben'], ['gut', 'gut'], ['sicher', 'sicher']].map((x) => ({ label: x[1], style: rbtn(S.rate[k] === x[0]), pick: () => this.setState({ rate: Object.assign({}, S.rate, { [k]: x[0] }) }) })),
      del: () => this.setState({ part: S.part.filter((x) => x !== k) }) }; });
    const av = S.part.map((k) => S.att[k]);
    const nDa = av.filter((v) => v === 'da').length, nEnt = av.filter((v) => v === 'entschuldigt').length, nF = av.filter((v) => v === 'fehlt').length, nO = av.filter((v) => v === null).length;
    const attendLine = S.part.length + ' Teilnehmer · ' + nDa + ' anwesend' + (nEnt ? ' · ' + nEnt + ' entschuldigt' : '') + (nF ? ' · ' + nF + ' fehlt' : '') + (nO ? ' · ' + nO + ' offen' : '');

    const per = S.units.map((u) => u.fach + ' ' + (toMin(u.dauer) ? fmt(toMin(u.dauer)) : '?') + ' h').join(', ');
    const summary = [
      { t: S.art + ' · ' + S.units.length + (S.units.length === 1 ? ' Fach' : ' Fächer') + ' · OPE' },
      { t: nDa + ' anwesende Schüler bekommen angerechnet: ' + per + '.' },
      { t: (nEnt + nF) + ' ohne Anrechnung' + (nF ? ', davon ' + nF + ' unentschuldigt' : '') + '.' },
      { t: S.rateOn ? 'Bewertung je Schüler, sichtbar für Schüler und Fluglehrer.' : 'Ohne Bewertung, nur Anwesenheit.' }
    ];
    if (nO) summary.push({ t: 'Noch offen: Anwesenheit von ' + nO + ' Teilnehmer.' });

    const OWNS = (S.ich === 'PWE' ? [['Meteorologie', 13, 14], ['Navigation', 15.5, 16], ['Luftrecht', 16, 16]] : [['Meteorologie', 9.5, 14], ['Navigation', 8, 16], ['Luftrecht', 16, 16]]).map((s) => ({ name: s[0], rest: s[1] >= s[2] ? 'vollständig' : String(s[1]).replace('.', ',') + ' von ' + s[2] + ' h', bar: 'height:100%;width:' + Math.round(Math.min(1, s[1] / s[2]) * 100) + '%;background:' + (s[1] >= s[2] ? 'var(--color-ok)' : 'var(--color-sky-600)') + ';' }));

    const Q = [
      ['F37', 'Theorie in der Ausbildung', 'Wie läuft eine Theoriestunde bei euch heute ab? Kommen mehrere Fächer in einer Einheit vor, und woher kommen die Themen (euer Ausbildungsprogramm)?'],
      ['F36', 'Eine Buchung, mehrere Schüler', 'Die Eingeladenen kommen aus der Buchung, weitere fügt der Fluglehrer per Suche hinzu. Bewertet ihr Theorie je Schüler?'],
      ['F06', 'Theorie und Prüfungen', 'Soll ClearDeck die Stunden je Fach gegen die Vorgabe eures Programms zählen und die Theorieprüfung festhalten?']
    ];
    const questions = Q.map((x) => ({ num: x[0], title: x[1], text: x[2], pick: set({ q: x[0] }), boxStyle: 'display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:12px;border:1px solid ' + (S.q === x[0] ? 'var(--color-sky-600)' : 'var(--color-line)') + ';background:' + (S.q === x[0] ? 'var(--color-sky-faint)' : 'var(--color-white)') + ';' }));
    const dark = (on) => 'height:28px;padding:0 12px;border-radius:6px;font-size:12px;cursor:pointer;border:0;' + (on ? 'background:var(--color-white);color:var(--color-ink);font-weight:600;' : 'background:var(--color-night);color:var(--color-paper);');
    const roles = [['buero', 'Büro'], ['fi', 'Fluglehrer'], ['schueler', 'Sara (Schülerin)', 'SNO'], ['schueler', 'Paul (Schüler)', 'PWE']].map((r) => ({ label: r[1], style: dark(S.role === r[0] && (!r[2] || S.ich === r[2])), pick: set({ role: r[0], ich: r[2] || S.ich }) }));
    const isStudent = S.role === 'schueler';
    return {
      navStd: this.navStd('Theorie', me.role), roles: roles, me: me,
      isStudent: isStudent, isStaff: !isStudent,
      heading: isStudent ? 'Deine Ausbildung' : S.art,
      own: OWNS, ownNote: (S.ich === 'PWE' ? 'Danach hast du alle 102 Theoriestunden zusammen; offen bleiben die Prüfungen in Meteorologie und Navigation. ' : 'Du hast 62 von 102 Theoriestunden und 4 von 9 Prüfungsfächern geschafft. ') + 'Nach der Einheit stehen Anwesenheit, Bewertung und Kommentar in deinem Ausbildungsstand unter „Meine Daten“.',
      arten: arten, units: units, sumLine: sumLine, sumStyle: sumStyle,
      addUnit: () => this.setState({ units: S.units.concat([{ fach: nextFach, thema: TOP[nextFach][0], own: '', dauer: '0:30' }]), open: null }),
      query: S.query, onQuery: (ev) => this.setState({ query: ev && ev.target ? ev.target.value : '' }),
      hits: hits, hasHits: hits.length > 0, noHits: !!q && hits.length === 0,
      people: people, attendLine: attendLine,
      allPresent: () => { const a = Object.assign({}, S.att); S.part.forEach((k) => { a[k] = 'da'; }); this.setState({ att: a }); },
      toggleRate: () => this.setState({ rateOn: !S.rateOn }), rateLabel: S.rateOn ? 'Bewertung je Schüler: an' : 'Bewertung je Schüler: aus',
      rateBtn: 'min-height:32px;padding:0 12px;border-radius:12px;font-size:13px;cursor:pointer;' + (S.rateOn ? 'background:var(--color-sky-soft);border:1px solid var(--color-sky-line);color:var(--color-sky-ink);' : 'background:var(--color-white);border:1px solid var(--color-line-2);color:var(--color-ink-2);'),
      summary: summary, saved: S.saved, notSaved: !S.saved, save: () => this.setState({ saved: true }),
      mF37: M(['F37']), mF36: M(['F36']),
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
<div className="min-w-0 flex flex-col gap-4.5 seite-voll"><div><div className="text-[13px] text-mute">Ausbildung</div>
<h1 className="mx-0 mt-0.5 mb-0 text-[26px] sm:text-[30px] font-medium leading-tight tracking-tight">{v.heading}</h1>
<div className="text-[14px] text-ink-2 mt-1.5">Do, 12.11.2026 · 18:00–19:30 · Schulungsraum · Fluglehrer OPE</div></div>
{v.isStudent ? <><section className="bg-white border border-line rounded-2xl py-4.5 px-5 flex flex-col gap-2.5 max-w-190 karte"><div className="text-[16px] font-semibold">Heute 18:00: Meteorologie und Navigation mit Ole</div>
<div className="text-[13px] text-ink-2 leading-[1.5]">{"Fronten und Wolken (1:00 h) · Koppelnavigation (0:30 h). "}{v.ownNote}</div>
<div className="flex flex-col gap-2 mt-1.5">{liste(v.own).map((s: any, i0: number) => (<div key={i0} className="grid [grid-template-columns:minmax(0,_200px)_minmax(0,_1fr)_110px] items-center gap-3 text-[13px]"><span>{s?.name}</span>
<div className="h-2 rounded-[4px] bg-well overflow-hidden"><div style={css(s?.bar)} /></div>
<span className="text-right text-ink-2">{s?.rest}</span></div>))}</div></section></> : null}
{v.isStaff ? <><div className="flex flex-wrap gap-4.5 items-start zeile-voll"><div className="flex-[3_1_560px] min-w-0 flex flex-col gap-4"><section className="bg-white border border-line rounded-2xl overflow-hidden karte"><div className="py-4 px-5 border-b border-b-line flex flex-col gap-2.5"><div className="flex items-center gap-2"><span className="text-[17px] font-semibold">Inhalt</span></div>
<div className="flex flex-wrap gap-1.5">{liste(v.arten).map((c: any, i0: number) => (<button key={i0} style={css(c?.style)} onClick={c?.pick}>{c?.label}</button>))}</div></div>
<div className="grid [grid-template-columns:minmax(0,_1.2fr)_minmax(0,_1.4fr)_110px_36px] gap-2.5 px-5 pt-2.5 pb-0 text-[12px] text-mute"><span>Fach</span>
<span>Thema</span>
<span>Dauer</span>
<span /></div>
{liste(v.units).map((u: any, i0: number) => (<div key={i0} className="flex flex-col gap-1.5 px-5 pt-2 pb-2.5 border-b border-b-line"><div className="grid [grid-template-columns:minmax(0,_1.2fr)_minmax(0,_1.4fr)_110px_36px] gap-2.5 items-center"><button className="feld" style={css(u?.pickStyle)} onClick={u?.openFach}><span className="overflow-hidden text-ellipsis whitespace-nowrap">{u?.fach}</span>
<Pfeil className="ml-auto" /></button>
<button className="feld" style={css(u?.pickStyle)} onClick={u?.openThema}><span className="overflow-hidden text-ellipsis whitespace-nowrap">{u?.thema}</span>
<Pfeil className="ml-auto" /></button>
<input style={css(u?.dauerStyle)} aria-label="Dauer in Stunden und Minuten" value={u?.dauer ?? ""} onChange={u?.onDauer} />
<button style={css(u?.delStyle)} aria-label="Fach entfernen" onClick={u?.del}>×</button></div>
{u?.isOwn ? <><input className="h-10 border border-line-2 rounded-xl py-0 px-2.5 text-[14px]" aria-label="Eigenes Thema" placeholder="Eigenes Thema eingeben" value={u?.own ?? ""} onChange={u?.onOwn} /></> : null}
{u?.showList ? <><div className="flex flex-wrap gap-1.5 p-2 bg-paper rounded-xl">{liste(u?.list).map((o: any, i1: number) => (<button key={i1} style={css(o?.style)} onClick={o?.pick}>{o?.label}</button>))}</div></> : null}</div>))}
<div className="flex justify-between items-center gap-2.5 py-3 px-5 flex-wrap"><button className="min-h-9 py-0 px-3 border border-dashed border-grey-2 rounded-xl bg-white text-link text-[13px] font-medium cursor-pointer" onClick={v.addUnit}>+ Weiteres Fach</button>
<span style={css(v.sumStyle)}>{v.sumLine}</span></div></section>
<section className="bg-white border border-line rounded-2xl overflow-hidden karte"><div className="py-4 px-5 border-b border-b-line flex flex-col gap-2.5"><div className="flex items-center gap-2 flex-wrap"><span className="text-[17px] font-semibold">Teilnehmer</span>
<span className="ml-auto text-[13px] text-mute">{v.attendLine}</span></div>
<label className="flex items-center gap-2 h-10 py-0 px-3 border border-line-2 rounded-xl bg-white text-[14px] text-mute"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" />
<path d="M20 20l-4-4" /></svg>
<input className="border-0 [outline:none] text-[14px] text-ink flex-1 min-w-0 bg-transparent" type="text" aria-label="Schüler suchen" placeholder="Schüler suchen und hinzufügen (32 Schüler)" value={v.query ?? ""} onChange={v.onQuery} /></label>
{v.hasHits ? <><div className="flex flex-col border border-line rounded-xl overflow-hidden">{liste(v.hits).map((h: any, i0: number) => (<button key={i0} className="flex items-center gap-2.5 min-h-11 py-0 px-3 border-0 border-b border-b-line bg-white text-[14px] cursor-pointer text-left" onClick={h?.pick}><span className="font-medium">{h?.code}</span>
<span>{h?.name}</span>
<span className="text-[12px] text-mute">{h?.prog}</span>
<span className="ml-auto text-link text-[13px] font-medium">+ Hinzufügen</span></button>))}</div></> : null}
{v.noHits ? <><div className="text-[13px] text-mute">Kein weiterer Schüler gefunden.</div></> : null}
<div className="flex gap-2 items-center flex-wrap"><button className="min-h-8 py-0 px-3 border border-line-2 rounded-xl bg-white text-[13px] cursor-pointer" onClick={v.allPresent}>Alle anwesend</button>
<button style={css(v.rateBtn)} onClick={v.toggleRate}>{v.rateLabel}</button></div></div>
{liste(v.people).map((p: any, i0: number) => (<div key={i0} className="flex flex-wrap items-center gap-y-2.5 gap-x-3.5 py-2.5 px-5 border-b border-b-line"><div className="flex-[1_1_180px] min-w-0 flex items-center gap-2.5"><span className="w-8 h-8 rounded-full bg-well text-ink-2 inline-flex items-center justify-center text-[11px] font-semibold">{p?.code}</span>
<span className="flex flex-col"><span className="text-[14px] font-medium">{p?.name}</span>
<span className="text-[12px] text-mute">{p?.prog}</span></span></div>
<div className="flex gap-0.75 bg-well rounded-xl p-0.75">{liste(p?.att).map((a: any, i1: number) => (<button key={i1} style={css(a?.style)} onClick={a?.pick}>{a?.label}</button>))}</div>
{p?.showRate ? <><div className="flex gap-1">{liste(p?.rate).map((r: any, i1: number) => (<button key={i1} style={css(r?.style)} onClick={r?.pick}>{r?.label}</button>))}</div></> : null}
<button className="w-8 h-8 border-0 rounded-xl bg-transparent text-grey text-[18px] cursor-pointer" aria-label="Teilnehmer entfernen" onClick={p?.del}>×</button></div>))}</section>
<section className="bg-white border border-line rounded-2xl py-4 px-5 flex flex-col gap-2 karte"><label className="text-[17px] font-semibold" htmlFor="komm">Kommentar für alle Teilnehmer</label>
<textarea className="border border-line-2 rounded-xl py-2.5 px-3 text-[14px] resize-y" id="komm" rows={3} defaultValue="Kaltfront und Warmfront an der Wetterkarte erkannt. Nächstes Mal: Gewitter und Vereisung. Bitte Kapitel 7 vorher lesen." /></section></div>
<aside className="flex-[1_1_300px] min-w-0 flex flex-col gap-4"><section className="bg-white border border-line rounded-2xl py-4.5 px-5 flex flex-col gap-2.5 karte"><span className="text-[15px] font-semibold">Was gespeichert wird</span>
{liste(v.summary).map((s: any, i0: number) => (<div key={i0} className="flex gap-2.5 text-[13px] leading-[1.45]"><span className="text-link">•</span>
<span>{s?.t}</span></div>))}
{v.notSaved ? <><button className="h-11 border-0 rounded-xl bg-night text-white text-[14px] font-medium cursor-pointer" onClick={v.save}>Einheit abschließen</button></> : null}
{v.saved ? <><div className="text-[13px] text-sky-ink bg-sky-soft rounded-xl py-2.5 px-3 leading-[1.45]">Abgeschlossen. Die Stunden stehen jetzt im Ausbildungsstand der anwesenden Schüler.</div></> : null}</section></aside></div></> : null}</div>
</>
    );
  }
}
