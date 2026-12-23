// @ts-nocheck – Prototyp-Logik aus den Entwürfen, bewusst ohne strenge Typen
"use client";

import { Fragment } from "react";
import { css, liste } from "./Seite";
import { Verweis } from "./Verweis";
import { Gemeinsam } from "./gemeinsam";

export default class MeineAbrechnung extends Gemeinsam {
  constructor(props) {
    super(props);
    this.state = { who: this.rolleVon('SNO', { SNO: 'SNO', PWE: 'PWE', FOH: 'FOH', ABG: 'ABG', fi: 'ABG', schueler: 'SNO', charter: 'FOH' }) };
  }

  renderVals() {
    const S = this.state;
    this.ich = S.who;
    const eur = (n) => n.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
    const hm = (m) => Math.floor(m / 60) + ':' + String(Math.round(m % 60)).padStart(2, '0');
    const PR = { C172: 210, PA28: 225, UL: 140, SIM: 90, FI: 65, LDG: 12 };
    // [Nummer, Was, Betrag, Stand-Text, bezahlt?]
    const P = {
      PWE: { name: 'Paul Weber', role: 'Flugschüler', label: 'Paul (Schüler)', intro: 'Deine Flüge, was sie kosten und wann die Rechnung kommt.', paid: ['9.480,00 €', 'Oktober 2025 bis Oktober 2026 · 13 Rechnungen'], items: this.rechPos('PWE'), pending: [['12.11. Schulung D-EXMA', 'kommt dazu, sobald Anna das Debriefing abgezeichnet und du bestätigt hast']],
      inv: [['RE-2026-0391', 'Oktober · 3 Schulungen, 1 Alleinflug', '1.388,20 €', 'bezahlt am 03.11.', 1], ['RE-2026-0356', 'September · 4 Schulungen', '1.042,60 €', 'bezahlt am 05.10.', 1]],
      prog: { n: 5, dual: 270, solo: 285, ldg: 20 } },
      SNO: { name: 'Sara Nolte', role: 'Flugschülerin', label: 'Sara (Schülerin)', intro: 'Deine Flüge, was sie kosten und wann die Rechnung kommt.', paid: ['5.910,00 €', 'April bis Oktober · 7 Rechnungen'], items: this.rechPos('SNO'), pending: [['05.11. Schulung D-EXMC', 'vom Büro korrigiert, bitte im Bordbuch neu bestätigen'], ['10.11. Schulung D-EXMB', 'von dir bestätigt, wartet auf das Büro'], ['12.11. Schulung D-EXMB', 'von Jonas abgezeichnet, bitte noch bestätigen']],
      inv: [['RE-2026-0384', 'Oktober · 5 Schulungen', '1.205,10 €', 'bezahlt am 05.11.', 1], ['RE-2026-0349', 'September · 4 Schulungen', '962,80 €', 'bezahlt am 02.10.', 1]],
      prog: { n: 22, dual: 1380, solo: 600, ldg: 70 } },
      FOH: { name: 'Frank Ohm', role: 'Charterpilot', label: 'Frank (Charterpilot)', intro: 'Deine Charterflüge, was sie kosten und welche Rechnungen offen sind.', paid: ['3.420,00 €', '2026 bisher · 8 Rechnungen'], items: this.rechPos('FOH2'), pending: [],
      inv: [['RE-2026-0412', '04.11. · Charter D-EXMA, 1:55 h', '426,50 €', 'offen · fällig am 20.11.', 0], ['RE-2026-0377', 'Oktober · 2 Charter', '298,00 €', 'bezahlt am 03.11.', 1]],
      prog: null, sideTitle: 'Charter abrechnen', sideText: 'Abgerechnet wird ' + ({ Blockzeit: 'nach Blockzeit, vom Losrollen bis zum Stillstand', Flugzeit: 'nach Flugzeit, vom Start bis zur Landung', 'Zähler': 'nach dem Zähler im Flugzeug, ohne Zähler nach Blockzeit' }[this.abrRegeln().kunde.charter]) + '. Die Preise stehen in der Preisliste. Landegebühren auswärts zahlst du direkt am Platz. Eine Ausbildungsprognose gibt es nur für Schüler.' },
      ABG: { name: 'Anna Berg', role: 'Fluglehrerin', label: 'Anna (privat)', intro: 'Deine privaten Charterflüge. Deine Stunden als Fluglehrerin stehen in „Meine Daten“ in der Stundenübersicht.', paid: ['1.120,00 €', '2026 bisher · 6 Rechnungen'], items: this.rechPos('ABG'), pending: [],
      inv: [['RE-2026-0371', 'Oktober · 1 Charter privat', '186,00 €', 'bezahlt am 04.11.', 1]],
      prog: null, sideTitle: 'Privat chartern', sideText: 'Fliegst du privat, gelten für dich die Charterregeln und die Preisliste wie für alle Charterpiloten. Schulungen, die du gibst, erscheinen hier nicht.' }
    };
    const p = P[S.who];
    const sum = p.items.reduce((a, x) => a + x.amt, 0);
    const openSum = p.inv.filter((x) => !x[4]).reduce((a, x) => a + parseFloat(x[2].replace(/\./g, '').replace(',', '.')), 0);
    const box = (warn) => 'display:flex;flex-direction:column;gap:4px;padding:14px 16px;border-radius:16px;' + (warn ? 'background:var(--color-info-soft);border:1px solid var(--color-info-line);' : 'background:var(--color-white);border:1px solid var(--color-line);');
    const nOpen = p.inv.filter((x) => !x[4]).length;
    const tiles = [
      ['Im November bisher', eur(sum), p.items.length + ' Positionen · Rechnung Anfang Dezember', false],
      ['Offene Rechnungen', eur(openSum), nOpen ? nOpen + ' Rechnung offen · ' + p.inv.filter((x) => !x[4])[0][3] : 'alles bezahlt', nOpen > 0],
      ['Bisher bezahlt', p.paid[0], p.paid[1], false]
    ].map((t) => ({ k: t[0], v: t[1], sub: t[2], box: box(t[3]) }));
    const items = p.items.map((x) => ({ t: x.d + ' · ' + x.t, sub: (x.u === 'min' ? hm(x.q) + ' h ' + x.b : x.q + (x.q === 1 ? ' Landung' : ' Landungen')) + ' × ' + eur(x.p), amt: eur(x.amt) }));
    const inv = p.inv.map((x) => ({ no: x[0], what: x[1], amt: x[2], st: x[3], pill: 'font-size:11px;font-weight:600;padding:3px 9px;border-radius:999px;white-space:nowrap;' + (x[4] ? 'background:var(--color-ok-soft);color:var(--color-ok-ink);' : 'background:var(--color-info-soft);color:var(--color-info-ink);') }));
    let prog = { total: '', basis: '', lines: [] };
    if (p.prog) {
      const g = p.prog;
      const plane = ((g.dual + g.solo) / 60) * PR.C172, fi = (g.dual / 60) * PR.FI, ld = g.ldg * PR.LDG;
      prog = {
        total: 'ca. ' + (Math.round((plane + fi + ld) / 100) * 100).toLocaleString('de-DE') + ' €',
        basis: 'Noch ' + g.n + ' Flugstunden laut deinem Ausbildungsplan, zusammen ' + hm(g.dual + g.solo) + ' h (' + hm(g.dual) + ' h mit Fluglehrer, ' + hm(g.solo) + ' h allein).',
        lines: [['Flugzeug ' + hm(g.dual + g.solo) + ' h × ' + eur(PR.C172), plane], ['Fluglehrer ' + hm(g.dual) + ' h × ' + eur(PR.FI), fi], ['Landungen ca. ' + g.ldg + ' × ' + eur(PR.LDG), ld]].map((x) => ({ t: x[0], amt: eur(x[1]) }))
      };
    }
    const dark = (on) => 'height:28px;padding:0 12px;border-radius:6px;font-size:12px;cursor:pointer;border:0;' + (on ? 'background:var(--color-white);color:var(--color-ink);font-weight:600;' : 'background:var(--color-night);color:var(--color-paper);');
    const people = ['SNO', 'PWE', 'FOH', 'ABG'].map((k) => ({ label: P[k].label, style: dark(S.who === k), pick: () => this.setState({ who: k }) }));
    return {
      people: people, me: { code: S.who, name: p.name, role: p.role }, intro: p.intro,
      tiles: tiles, items: items, sum: eur(sum), pending: p.pending.map((x) => ({ t: x[0], sub: x[1] })), inv: inv,
      hasProg: !!p.prog, noProg: !p.prog, prog: prog, sideTitle: p.sideTitle || '', sideText: p.sideText || '',
      navStd: this.navStd('Meine Daten', p.role)
    };
  }

  render() {
    const v = this.renderVals();
    return (
<>
<div className="min-w-0 flex flex-col gap-4 seite-voll"><div><div className="text-[13px] text-mute"><Verweis className="text-link hover:text-sky-ink" href="/app/meine-daten">‹ Meine Daten</Verweis>
{" "}· Stand Do, 12.11.2026</div>
<h1 className="mx-0 mt-0.5 mb-0 text-[26px] sm:text-[30px] font-medium leading-tight tracking-tight">Meine Abrechnung</h1>
<div className="text-[13px] text-ink-2 mt-1">{v.intro}</div></div>
<div className="grid [grid-template-columns:repeat(auto-fit,_minmax(180px,_1fr))] gap-2.5">{liste(v.tiles).map((t: any, i0: number) => (<div key={i0} style={css(t?.box)}><span className="text-[12px] text-mute">{t?.k}</span>
{" "}
<span className="text-[22px] font-semibold tracking-[-0.01em]">{t?.v}</span>
{" "}
<span className="text-[12px] text-mute">{t?.sub}</span></div>))}</div>
<div className="flex flex-wrap gap-4 items-start zeile-voll"><div className="flex-[3_1_460px] min-w-0 flex flex-col gap-4"><section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-1 karte"><span className="text-[15px] font-semibold">Kommt auf die nächste Rechnung</span>
<span className="text-[12px] text-mute mb-1.5">November 2026 · die Rechnung kommt Anfang Dezember per E-Mail</span>
{liste(v.items).map((x: any, i0: number) => (<div key={i0} className="flex justify-between gap-2.5 py-2 px-0 border-t border-t-line text-[13px]"><span className="flex flex-col gap-0.5 min-w-0"><span className="font-medium">{x?.t}</span>
<span className="text-[12px] text-mute">{x?.sub}</span></span>
<span className="whitespace-nowrap font-medium">{x?.amt}</span></div>))}
<div className="flex justify-between px-0 pt-2.5 pb-1 border-t-[1.5px] border-t-night text-[15px] font-semibold"><span>Bisher im November</span>
<span>{v.sum}</span></div>
{liste(v.pending).map((x: any, i0: number) => (<span key={i0} className="text-[12px] text-warn-ink bg-warn-faint border border-warn-line rounded-xl py-2 px-2.5 mt-1.5 leading-[1.45]"><span className="font-semibold">{x?.t}</span>
{" "}{"· "}{x?.sub}</span>))}
<span className="text-[12px] text-mute leading-[1.45] mt-1.5">Preise wie in der Preisliste der Flugschule. Abgerechnet wird nur, was bestätigt ist. Stimmt eine Position nicht, meldest du es im Flug im Bordbuch ans Büro.</span></section>
<section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-1 karte"><span className="text-[15px] font-semibold mb-1.5">Rechnungen</span>
{liste(v.inv).map((x: any, i0: number) => (<div key={i0} className="flex items-center gap-3 flex-wrap py-2.5 px-0 border-t border-t-line text-[13px]"><span className="flex-[1_1_200px] min-w-0 flex flex-col gap-0.5"><span className="font-semibold">{x?.no}</span>
<span className="text-[12px] text-mute">{x?.what}</span></span>
<span className="font-semibold whitespace-nowrap">{x?.amt}</span>
<span style={css(x?.pill)}>{x?.st}</span></div>))}
<span className="text-[12px] text-mute leading-[1.45] mt-1.5">Die Rechnung selbst kommt per E-Mail aus dem Rechnungsprogramm der Flugschule. Bezahlt wird per Überweisung; den Zahlungsstand zeigt ClearDeck hier an.</span></section></div>
{v.hasProg ? <><section className="flex-[1_1_320px] min-w-0 bg-info-soft border border-dashed border-info-line rounded-2xl p-4.5 flex flex-col gap-2.5"><div className="flex gap-1.5 flex-wrap"><span className="text-[10px] font-bold tracking-[0.04em] py-0.5 px-1.5 rounded-[4px] border border-dashed border-info bg-info-soft text-info-ink">IDEE</span>
<span className="text-[10px] font-bold tracking-[0.04em] py-0.5 px-1.5 rounded-[4px] bg-warn-soft text-warn-ink">SCHÄTZUNG</span></div>
<span className="text-[12px] text-mute">Bis zur PPL(A) noch etwa</span>
<span className="text-[28px] font-semibold tracking-[-0.01em]">{v.prog?.total}</span>
<span className="text-[13px] text-ink-2 leading-[1.45]">{v.prog?.basis}</span>
{liste(v.prog?.lines).map((x: any, i0: number) => (<div key={i0} className="flex justify-between gap-2.5 text-[13px] py-1.5 px-0 border-t border-t-info-soft"><span>{x?.t}</span>
<span className="whitespace-nowrap font-medium">{x?.amt}</span></div>))}
<span className="text-[12px] text-mute leading-[1.45]">Nicht enthalten: Wiederholungen, Prüfungs- und Behördengebühren, Theorie, Flugfunkzeugnis. Kein Angebot, nur eine Schätzung aus deinem Ausbildungsplan und der Preisliste. Was hineingehört, klären wir.</span></section></> : null}
{v.noProg ? <><section className="flex-[1_1_320px] min-w-0 bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-2 karte"><span className="text-[15px] font-semibold">{v.sideTitle}</span>
<span className="text-[13px] text-ink-2 leading-[1.5]">{v.sideText}</span></section></> : null}</div></div>
</>
    );
  }
}
