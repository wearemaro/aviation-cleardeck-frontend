// @ts-nocheck – Prototyp-Logik aus den Entwürfen, bewusst ohne strenge Typen
"use client";

import { Fragment } from "react";
import { css, liste } from "./Seite";
import { Verweis } from "./Verweis";
import { Gemeinsam } from "./gemeinsam";
import { Pfeil } from "./Felder";

export default class Abrechnung extends Gemeinsam {
  constructor(props) {
    super(props);
    this.state = { role: 'buero', tab: this.wahlVon('', ['auszahlung']) ? 'aus' : 'rech', filt: null, sel: 'PWE', sent: [], who: false, fragen: false, q: null, toast: '' };
  }

  renderVals() {
    const S = this.state;
    const set = (o) => () => this.setState(Object.assign({ toast: '' }, o));
    const buero = S.role === 'buero';
    const meMap = { buero: ['BLA', 'Birte Lange', 'Flugschulleitung'], schueler: ['TBR', 'Tim Brandt', 'Flugschüler'] };
    const me = { code: meMap[S.role][0], name: meMap[S.role][1], role: meMap[S.role][2] };
    const eur = (n) => n.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
    const hm = (m) => Math.floor(m / 60) + ':' + String(Math.round(m % 60)).padStart(2, '0');
    const marker = (num) => ({ num: num, pick: () => this.setState({ fragen: true, q: num }), style: '' });

    // Beispielpreise (Preisliste der Flugschule, in den Einstellungen)
    const PR = { C172: 210, PA28: 225, UL: 140, SIM: 90, FI: 65, LDG: 12 };
    const D = {
      TBR: { name: 'Tim Brandt', kind: 'Flugschüler', what: '2 Schulungen, 1 Alleinflug', st: 'bereit', items: this.rechPos('TBR'), pending: [['12.11. Alleinflug D-EXMA', 'läuft gerade, kommt nach dem Eintragen dazu']] },
      PWE: { name: 'Paul Weber', kind: 'Flugschüler', what: '3 Schulungen, 1 Simulator', st: 'bereit', items: this.rechPos('PWE'), pending: [['12.11. Schulung D-EXMA', 'kommt dazu, sobald Anna das Debriefing abgezeichnet hat']] },
      JKR: { name: 'Jonas Kröger', kind: 'Fluglehrer, chartert privat', what: '1 Charter', st: 'bereit', items: this.rechPos('JKR'), pending: [] },
      LHO: { name: 'Lena Hoff', kind: 'Flugschülerin', what: '3 Schulungen, 1 Simulator', st: 'wartet', items: this.rechPos('LHO'), pending: [['12.11. Simulator SIM 1', 'eingetragen von Ole, wartet auf deine Bestätigung']] },
      SNO: { name: 'Sara Nolte', kind: 'Flugschülerin', what: '4 Schulungen', st: 'wartet', items: this.rechPos('SNO'), pending: [['05.11. Schulung D-EXMC', 'vom Büro korrigiert, Sara bestätigt neu'], ['10.11. Schulung D-EXMB', 'von Sara bestätigt, Zählerlücke 0,3 h, wartet auf deine Prüfung im Bordbuch'], ['12.11. Schulung D-EXMB', 'von Jonas abgezeichnet, wartet auf Saras Bestätigung']] },
      FOH: { name: 'Frank Ohm', kind: 'Charterpilot', what: '1 Charter', st: 'uebergeben', info: 'Übergeben am 06.11. als Rechnung RE-2026-0412 · noch nicht bezahlt. Den Zahlungsstand holt ClearDeck aus Lexware Office zurück.', items: this.rechPos('FOH'), pending: [] },
      MKA: { name: 'Mira Kahl', kind: 'Flugschülerin', what: '2 Schulungen', st: 'bezahlt', info: 'Rechnung RE-2026-0409 · bezahlt am 10.11. laut Lexware Office.', items: this.rechPos('MKA'), pending: [] }
    };
    const ORDER = ['PWE', 'SNO', 'TBR', 'JKR', 'LHO', 'FOH', 'MKA'];
    const sum = (k) => D[k].items.reduce((a, x) => a + x.amt, 0);
    const st = (k) => (S.sent.indexOf(k) >= 0 ? 'uebergeben' : D[k].st);
    const ST = {
      wartet: ['Wartet auf Bestätigung', 'var(--color-warn)', 'background:var(--color-warn-soft);color:var(--color-warn-ink);'],
      bereit: ['Bereit', 'var(--color-link)', 'background:var(--color-sky-soft);color:var(--color-sky-ink);'],
      uebergeben: ['Übergeben', 'var(--color-info)', 'background:var(--color-info-soft);color:var(--color-info-ink);'],
      bezahlt: ['Bezahlt', 'var(--color-ok)', 'background:var(--color-ok-soft);color:var(--color-ok-ink);']
    };
    const pill = (s) => 'font-size:11px;font-weight:600;padding:3px 9px;border-radius:999px;white-space:nowrap;' + ST[s][2];
    const by = (s) => ORDER.filter((k) => st(k) === s);
    const tot = (s) => by(s).reduce((a, k) => a + sum(k), 0);
    const nPend = ORDER.reduce((a, k) => a + (D[k].st === 'wartet' ? D[k].pending.length : 0), 0);
    const STX = {
      wartet: [nPend + ' Einträge noch unbestätigt', 'Zählen erst nach der Bestätigung'],
      bereit: [eur(tot('bereit')), 'Alles bestätigt, mit einem Klick übergeben'],
      uebergeben: [eur(tot('uebergeben')), 'Rechnung geschrieben, noch nicht bezahlt'],
      bezahlt: [eur(tot('bezahlt')), 'Im November bezahlt']
    };
    const stages = ['wartet', 'bereit', 'uebergeben', 'bezahlt'].map((s) => ({
      label: ST[s][0], count: by(s).length + (by(s).length === 1 ? ' Person' : ' Personen'), big: STX[s][0], text: STX[s][1], on: S.filt === s ? 'true' : 'false',
      dot: 'flex:0 0 9px;height:9px;border-radius:50%;background:' + ST[s][1] + ';',
      box: 'display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:14px 16px;border-radius:16px;cursor:pointer;text-align:left;font-family:inherit;background:var(--color-white);' + (S.filt === s ? 'border:1.5px solid ' + ST[s][1] + ';box-shadow:0 1px 3px rgba(22,25,29,0.08);' : 'border:1px solid var(--color-line);'),
      pick: () => this.setState({ filt: S.filt === s ? null : s, toast: '' })
    }));
    const ready = by('bereit');
    const send = (ks) => this.setState({ sent: S.sent.concat(ks), toast: 'Im Dummy ohne echte Wirkung. In ClearDeck entstünde jetzt in Lexware Office ' + (ks.length === 1 ? 'ein Rechnungsentwurf' : ks.length + ' Rechnungsentwürfe') + ' mit allen Positionen; Rechnungsnummer, Umsatzsteuer und Versand macht Lexware Office. Die Übergabe steht im Protokoll.' });
    const heroTitle = ready.length
      ? ready.length + (ready.length === 1 ? ' Rechnung ist' : ' Rechnungen sind') + ' bereit (' + eur(tot('bereit')) + '). ' + by('wartet').length + ' Personen warten noch auf eine Bestätigung im Bordbuch.'
      : 'Alles Bereite ist übergeben. ' + by('wartet').length + ' Personen warten noch auf eine Bestätigung im Bordbuch.';
    const vis = S.filt ? ORDER.filter((k) => st(k) === S.filt) : ORDER;
    const rows = vis.map((k, i) => { const r = D[k]; const s = st(k); return {
      code: k, name: r.name, sub: r.kind + ' · ' + r.what, aria: 'Rechnungsvorschau ' + r.name, amount: eur(sum(k)),
      hasExtra: r.pending.length > 0 && s === 'wartet', extra: '+ ' + r.pending.length + (r.pending.length === 1 ? ' Flug offen' : ' Flüge offen'),
      state: ST[s][0], pill: pill(s), canSend: s === 'bereit', send: () => send([k]), pick: set({ sel: k }),
      wrap: 'display:flex;align-items:center;flex-wrap:wrap;gap:10px 12px;padding:12px 10px;margin:0 -10px;border-radius:12px;' + (i ? 'border-top:1px solid var(--color-line);' : '') + (S.sel === k ? 'background:var(--color-sky-faint);' : '')
    }; });
    const c = D[S.sel], cs = st(S.sel);
    const d = {
      name: S.sel + ' · ' + c.name, period: 'November 2026 · Abrechnung monatlich (Einstellungen)', state: ST[cs][0], pill: pill(cs),
      items: c.items.map((x) => ({ t: x.d + ' · ' + x.t, sub: (x.u === 'min' ? hm(x.q) + ' h ' + x.b : x.q + (x.q === 1 ? ' Landung' : ' Landungen')) + ' × ' + eur(x.p), amt: eur(x.amt) })),
      sum: eur(sum(S.sel)), hasPending: c.pending.length > 0, pending: c.pending.map((p) => ({ t: p[0], sub: p[1] })),
      canSend: cs === 'bereit', send: () => send([S.sel]),
      hasInfo: cs === 'uebergeben' || cs === 'bezahlt' || cs === 'wartet', info: S.sent.indexOf(S.sel) >= 0 ? 'Heute an Lexware Office übergeben · Rechnungsentwurf angelegt.' : (cs === 'wartet' ? 'Übergeben lässt sich erst, wenn alle Flüge des Monats bestätigt sind. Bereit sind schon ' + eur(sum(S.sel)) + '.' : c.info),
      infoStyle: 'font-size:13px;line-height:1.45;padding:10px 12px;border-radius:12px;' + (cs === 'bezahlt' ? 'background:var(--color-ok-soft);color:var(--color-ok-ink);' : (cs === 'wartet' ? 'background:var(--color-paper);color:var(--color-ink-2);' : 'background:var(--color-info-soft);color:var(--color-info-ink);'))
    };
    const ours = ['Positionen aus jedem bestätigten Flug: Flugzeug, Fluglehrer, Landungen, Simulator', 'Preise je Flugzeug und die Abrechnungsart je Flugart aus den Einstellungen (Blockzeit, Flugzeit, Zähler)', 'Übergabe als Rechnungsentwurf mit dem API-Schlüssel der Flugschule', 'Zahlungsstand zurückholen und hier anzeigen'].map((t) => ({ t: t }));
    const theirs = ['Rechnungsnummer und Rechnung nach deutschem Recht', 'Umsatzsteuer, wie es euer Steuerberater festlegt', 'Versand per E-Mail, später auch als E-Rechnung', 'Zahlungseingang, Mahnungen, Übergabe an DATEV'].map((t) => ({ t: t }));

    // Auszahlung: Stunden der Fluglehrer und Piloten (Block + Briefing), November
    const PS = this.pilotStd(), aR = this.abrRegeln(), nurBlock = Object.keys(aR.pilot).every((x) => aR.pilot[x] === 'Blockzeit');
    const AU = [['ABG', 'Anna Berg', 'Fluglehrerin'], ['JKR', 'Jonas Kröger', 'Fluglehrer · Rundflugpilot'], ['OPE', 'Ole Peters', 'Fluglehrer'], ['MWI', 'Malte Wiese', 'Rundflugpilot (CPL)']].map((r) => { const L = PS[r[0]]; return r.concat([L.length, L.reduce((a, e) => a + this.pilotMin(e[1], e[3], e[4]), 0), L.reduce((a, e) => a + e[5], 0), L.filter((e) => ['debrief', 'buero', 'schueler'].indexOf(e[6]) >= 0).length]); });
    const auSum = (i) => AU.reduce((a, r) => a + r[i], 0);
    const auOpen = AU.reduce((a, r) => a + r[6], 0);
    const box = 'display:flex;flex-direction:column;gap:4px;padding:14px 16px;border-radius:16px;background:var(--color-white);border:1px solid var(--color-line);';
    const ausTiles = [['Personen', String(AU.length), 'Fluglehrer und Rundflugpiloten'], ['Flüge', String(auSum(3)), 'Schulungen, Rund- und Schnupperflüge'], ['Stunden gesamt', hm(auSum(4) + auSum(5)) + ' h', (nurBlock ? 'Block ' : 'Flüge ') + hm(auSum(4)) + ' + Briefing ' + hm(auSum(5))], ['Noch unbestätigt', String(auOpen) + ' Flüge', 'zählen erst nach der Bestätigung']].map((t) => ({ k: t[0], v: t[1], sub: t[2], box: box }));
    const ausRows = AU.map((r) => ({ code: r[0], name: r[1], role: r[2], n: String(r[3]), block: hm(r[4]), brief: hm(r[5]), total: hm(r[4] + r[5]), state: r[6] ? r[6] + (r[6] === 1 ? ' Flug unbestätigt' : ' Flüge unbestätigt') : 'alles bestätigt', pill: pill(r[6] ? 'wartet' : 'bezahlt') }));

    // Ansicht Schüler (Tim)
    const ti = D.TBR.items;
    const own = { items: ti.map((x) => ({ t: x.d + ' · ' + x.t, sub: (x.u === 'min' ? hm(x.q) + ' h ' + x.b : x.q + ' Landungen') + ' × ' + eur(x.p), amt: eur(x.amt) })), sum: eur(sum('TBR')), pending: D.TBR.pending.map((p) => ({ t: p[0], sub: p[1] })) };
    const ownTiles = [['Bisher bezahlt', '8.640,00 €', 'Januar bis Oktober · 9 Rechnungen'], ['Offene Rechnungen', '0,00 €', 'alles bezahlt'], ['Im November bisher', eur(sum('TBR')), 'Rechnung kommt Anfang Dezember']].map((t) => ({ k: t[0], v: t[1], sub: t[2], box: box }));
    const dualMin = 1170, soloMin = 525, ldg = 60;
    const prog = {
      total: 'ca. ' + (Math.round((((dualMin + soloMin) / 60) * PR.C172 + (dualMin / 60) * PR.FI + ldg * PR.LDG) / 100) * 100).toLocaleString('de-DE') + ' €',
      basis: 'Noch 17 Flugstunden laut deinem Ausbildungsplan, zusammen ' + hm(dualMin + soloMin) + ' h (' + hm(dualMin) + ' h mit Fluglehrer, ' + hm(soloMin) + ' h allein).',
      lines: [['Flugzeug ' + hm(dualMin + soloMin) + ' h × ' + eur(PR.C172), ((dualMin + soloMin) / 60) * PR.C172], ['Fluglehrer ' + hm(dualMin) + ' h × ' + eur(PR.FI), (dualMin / 60) * PR.FI], ['Landungen ca. ' + ldg + ' × ' + eur(PR.LDG), ldg * PR.LDG]].map((x) => ({ t: x[0], amt: eur(x[1]) }))
    };

    const Q = [
      ['F10', 'Womit schreibt ihr heute Rechnungen?', 'Lexware Office, sevDesk, easybill oder DATEV über den Steuerberater? ClearDeck bindet zuerst genau das Programm an, das ihr nutzt. Und wie oft rechnet ihr ab: je Flug, monatlich oder je Ausbildungsabschnitt?'],
      ['F04', 'Was kommt außer dem Flugzeug auf die Rechnung?', 'Fluglehrer je Stunde, Landegebühren am Heimatplatz und auswärts, Kraftstoffzuschlag, Pakete, Sondertarife? Was davon soll ClearDeck beim Eintragen gleich mit erfassen?'],
      ['F43', 'Alleinflug und Charter ohne Bestätigung abrechnen?', 'Schulungsflüge gehen erst nach der Bestätigung durch das Büro in die Abrechnung. Sollen Alleinflüge und Charter direkt abrechenbar sein?'],
      ['F60', 'Was bekommen Fluglehrer bezahlt?', 'Block plus Briefing ist entschieden. Werden Theorie und Simulator auch bezahlt? Und wie kommt die Stundenliste heute zur Lohnabrechnung?'],
      ['F47', 'Kostenprognose für Schüler', 'Was soll in die Schätzung bis zur Prüfung hinein: nur Flugzeug, Fluglehrer und Landungen, oder auch Prüfungs- und Behördengebühren?']
    ];
    const questions = Q.map((x) => ({ num: x[0], title: x[1], text: x[2], pick: set({ q: x[0] }), boxStyle: 'display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:12px;border:1px solid ' + (S.q === x[0] ? 'var(--color-sky-600)' : 'var(--color-line)') + ';background:' + (S.q === x[0] ? 'var(--color-sky-faint)' : 'var(--color-white)') + ';' }));

    const seg = (on) => 'height:32px;padding:0 14px;border-radius:12px;border:0;font-size:13px;cursor:pointer;' + (on ? 'background:var(--color-white);color:var(--color-ink);font-weight:600;box-shadow:0 1px 2px rgba(22,25,29,0.08);' : 'background:transparent;color:var(--color-ink-2);');
    const tabs = [['rech', 'Rechnungen'], ['aus', 'Auszahlung']].map((t) => ({ label: t[1], on: S.tab === t[0] ? 'true' : 'false', style: seg(S.tab === t[0]), pick: set({ tab: t[0] }) }));
    const dark = (on) => 'height:28px;padding:0 12px;border-radius:6px;font-size:12px;cursor:pointer;border:0;' + (on ? 'background:var(--color-white);color:var(--color-ink);font-weight:600;' : 'background:var(--color-night);color:var(--color-paper);');
    const roles = [['buero', 'Büro']].map((r) => ({ label: r[1], style: dark(S.role === r[0]), pick: set({ role: r[0] }) }));
    return {
      roles: roles, me: me, isBuero: buero, notBuero: !buero, tabs: tabs,
      showRech: buero && S.tab === 'rech', showAus: buero && S.tab === 'aus',
      subline: buero ? 'Nur für das Büro · Stand Do, 12.11.2026' : 'Deine Flüge und Rechnungen',
      heading: buero ? 'Abrechnung' : 'Meine Abrechnung',
      stages: stages, heroTitle: heroTitle,
      heroDot: 'flex:0 0 10px;height:10px;border-radius:50%;background:' + (ready.length ? 'var(--color-sky-600)' : 'var(--color-ok)') + ';',
      sendAllLabel: ready.length ? 'Alle bereiten übergeben (' + ready.length + ')' : 'Nichts mehr bereit',
      sendAllStyle: 'height:38px;padding:0 16px;border:0;border-radius:12px;font-size:13px;font-weight:500;' + (ready.length ? 'background:var(--color-night);color:var(--color-white);cursor:pointer;' : 'background:var(--color-well);color:var(--color-mute);cursor:default;'),
      sendAll: () => (ready.length ? send(ready) : null),
      listTitle: S.filt ? ST[S.filt][0] + ' · ' + vis.length : 'November 2026 · alle ' + ORDER.length,
      hasFilter: !!S.filt, clearFilter: set({ filt: null }),
      rows: rows, d: d, ours: ours, theirs: theirs,
      whoOpen: S.who, whoExp: S.who ? 'true' : 'false', whoChev: S.who ? '▾' : '▸', toggleWho: () => this.setState({ who: !S.who }),
      ausTiles: ausTiles, ausRows: ausRows, ausKopf: nurBlock ? 'Block' : 'Bezahlte Flüge', ausNote: 'Bezahlt wird ' + this.pilotSatz() + '. Unbestätigte Flüge stehen schon drin, zählen für die Lohnabrechnung aber erst nach der Bestätigung. Ob Theorie und Simulator bezahlt werden, klären wir. Die Beträge rechnet eure Lohnabrechnung.',
      ausExport: set({ toast: 'Im Dummy ohne Wirkung. ClearDeck erstellt die Stundenliste November als PDF und CSV für das Lohnbüro; noch unbestätigte Flüge sind darin markiert.' }),
      own: own, ownTiles: ownTiles, prog: prog,
      hasToast: !!S.toast, toast: S.toast,
      fragen: S.fragen, questions: questions,
      toggleFragen: () => this.setState({ fragen: !S.fragen, q: null }),
      fragenLabel: S.fragen ? 'Fragen ausblenden' : 'Fragen einblenden',
      navStd: this.navStd(buero ? 'Abrechnung' : 'Meine Daten', me.role),
      fragenBtn: 'height:30px;padding:0 12px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;border:1px solid ' + (S.fragen ? 'var(--color-sky-line)' : 'var(--color-night-line)') + ';background:' + (S.fragen ? 'var(--color-sky-600)' : 'transparent') + ';color:var(--color-white);'
    };
  }

  render() {
    const v = this.renderVals();
    return (
<>
<div className="min-w-0 flex flex-col gap-4 seite-voll"><div className="flex flex-wrap items-end gap-3"><div><div className="text-[13px] text-mute">{v.subline}</div>
<h1 className="mx-0 mt-0.5 mb-0 text-[26px] sm:text-[30px] font-medium leading-tight tracking-tight">{v.heading}</h1></div>
{v.isBuero ? <><div className="ml-auto flex gap-1 bg-well p-0.75 rounded-xl" role="tablist" aria-label="Bereich">{liste(v.tabs).map((t: any, i0: number) => (<button key={i0} style={css(t?.style)} role="tab" aria-selected={t?.on} onClick={t?.pick}>{t?.label}</button>))}</div></> : null}</div>
{v.showRech ? <><div className="grid [grid-template-columns:repeat(auto-fit,_minmax(170px,_1fr))] gap-2.5">{liste(v.stages).map((s: any, i0: number) => (<button key={i0} style={css(s?.box)} onClick={s?.pick} aria-pressed={s?.on}><span className="flex items-center gap-2 w-full"><span style={css(s?.dot)} />
<span className="text-[13px] font-semibold text-ink">{s?.label}</span>
<span className="ml-auto text-[13px] text-mute">{s?.count}</span></span>
{" "}
<span className="text-[22px] font-semibold tracking-[-0.01em] text-ink">{s?.big}</span>
{" "}
<span className="text-[12px] text-mute leading-[1.4]">{s?.text}</span></button>))}</div>
<section className="bg-white border border-line rounded-2xl py-3.5 px-4 flex items-center gap-3 flex-wrap karte"><span style={css(v.heroDot)} />
<span className="flex-[1_1_320px] min-w-0 text-[15px] font-semibold leading-[1.4]">{v.heroTitle}</span>
<button style={css(v.sendAllStyle)} onClick={v.sendAll}>{v.sendAllLabel}</button></section>
<div className="flex flex-wrap gap-4 items-start zeile-voll"><section className="flex-[3_1_520px] min-w-0 bg-white border border-line rounded-2xl px-4 pt-1.5 pb-2.5 flex flex-col karte"><div className="flex items-center gap-2 px-0 pt-2.5 pb-2"><span className="text-[14px] font-semibold">{v.listTitle}</span>
{v.hasFilter ? <><button className="ml-auto h-7 py-0 px-2.5 border border-line-2 rounded-xl bg-white text-[12px] cursor-pointer" onClick={v.clearFilter}>Alle zeigen</button></> : null}</div>
{liste(v.rows).map((r: any, i0: number) => (<div key={i0} style={css(r?.wrap)}><button style={css("all: unset; cursor: pointer; flex: 1 1 240px; min-width: 0; display: flex; align-items: center; gap: 12px")} onClick={r?.pick} aria-label={r?.aria}><span className="flex-[0_0_36px] h-9 rounded-full bg-well text-ink-2 inline-flex items-center justify-center text-[11px] font-semibold">{r?.code}</span>
<span className="min-w-0 flex flex-col gap-0.5"><span className="text-[14px] font-semibold">{r?.name}</span>
<span className="text-[12px] text-mute">{r?.sub}</span></span></button>
{" "}
<span className="flex-[0_0_auto] ml-auto flex items-center gap-2.5 flex-wrap justify-end"><span className="flex flex-col items-end gap-0.5"><span className="text-[14px] font-semibold whitespace-nowrap">{r?.amount}</span>
{r?.hasExtra ? <><span className="text-[11px] text-warn-ink whitespace-nowrap">{r?.extra}</span></> : null}</span>
<span style={css(r?.pill)}>{r?.state}</span>
{r?.canSend ? <><button className="h-8 py-0 px-3 border-0 rounded-xl bg-night text-white text-[12px] font-medium cursor-pointer" onClick={r?.send}>Übergeben</button></> : null}</span></div>))}</section>
<section className="flex-[1_1_340px] min-w-0 bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-1 karte"><div className="flex items-center gap-2 flex-wrap"><span className="text-[11px] font-semibold tracking-[0.04em] text-grey">RECHNUNGSVORSCHAU</span>
<span style={css(v.d?.pill)}>{v.d?.state}</span></div>
<span className="text-[17px] font-semibold mt-1">{v.d?.name}</span>
<span className="text-[12px] text-mute mb-1.5">{v.d?.period}{" ·"}{" "}
<Verweis className="text-link hover:text-sky-ink font-medium no-underline" data-wahl="abrechnung" href="/app/einstellungen">Regeln je Flugart ›</Verweis></span>
{liste(v.d?.items).map((x: any, i0: number) => (<div key={i0} className="flex justify-between gap-2.5 py-2 px-0 border-t border-t-line text-[13px]"><span className="flex flex-col gap-0.5 min-w-0"><span className="font-medium">{x?.t}</span>
<span className="text-[12px] text-mute">{x?.sub}</span></span>
<span className="whitespace-nowrap font-medium">{x?.amt}</span></div>))}
<div className="flex justify-between items-baseline px-0 pt-2.5 pb-1 border-t-[1.5px] border-t-night text-[15px] font-semibold"><span>Summe</span>
<span>{v.d?.sum}</span></div>
<span className="text-[12px] text-mute leading-[1.45]">Umsatzsteuer und Rechnungsnummer setzt Lexware Office nach den Vorgaben eures Steuerberaters.</span>
{v.d?.hasPending ? <><div className="mt-2.5 flex flex-col gap-1.5 py-2.5 px-3 rounded-xl bg-warn-faint border border-warn-line"><span className="text-[12px] font-semibold text-warn-ink">Noch nicht abrechenbar</span>
{liste(v.d?.pending).map((x: any, i0: number) => (<div key={i0} className="flex flex-col gap-0.25 text-[13px] text-warn-ink"><span className="font-medium">{x?.t}</span>
<span className="text-[12px]">{x?.sub}</span></div>))}
<Verweis className="text-link hover:text-sky-ink text-[12px] font-medium" href="/app/bordbuch">Im Bordbuch prüfen ›</Verweis></div></> : null}
<div className="mt-3 flex flex-col gap-2">{v.d?.canSend ? <><button className="h-10 py-0 px-4 border-0 rounded-xl bg-night text-white text-[14px] font-medium cursor-pointer self-start" onClick={v.d?.send}>An Lexware Office übergeben</button></> : null}
{v.d?.hasInfo ? <><span style={css(v.d?.infoStyle)}>{v.d?.info}</span></> : null}</div>
{v.hasToast ? <><div className="mt-2 text-[12px] text-ink-2 bg-well rounded-xl py-2 px-2.5 leading-[1.5]">{v.toast}</div></> : null}</section></div>
<div className="grid [grid-template-columns:repeat(auto-fit,_minmax(300px,_1fr))] gap-3"><Verweis className="bg-white border border-line rounded-2xl p-4 flex items-center gap-3.5 no-underline text-ink" href="/app/rundfluege"><span className="flex-[0_0_40px] h-10 rounded-xl bg-[#FDF1E7] text-[#7A3E0E] flex items-center justify-center"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 7h18v4a2 2 0 000 4v4H3v-4a2 2 0 000-4zM14 7v12" /></svg></span>
<span className="flex-1 min-w-0 flex flex-col gap-0.5"><span className="text-[14px] font-semibold">Rundflüge und Gutscheine · November</span>
<span className="text-[13px] text-ink-2">5 Gutscheine eingelöst · 2 noch offen</span>
<span className="text-[12px] text-mute">Bezahlt wird über mydays und Jochen Schweizer, nicht über eine Rechnung.</span></span>
<span className="text-grey text-[16px]" aria-hidden="true">›</span></Verweis>
<div className="bg-white border border-line rounded-2xl p-4 flex flex-col gap-2.5 karte"><button style={css("all: unset; cursor: pointer; display: flex; align-items: center; gap: 10px")} onClick={v.toggleWho} aria-expanded={v.whoExp}><span className="flex-1 flex flex-col gap-0.5"><span className="text-[14px] font-semibold">Wer macht was?</span>
<span className="text-[13px] text-ink-2">ClearDeck rechnet, Lexware Office schreibt die Rechnung.</span></span>
<Pfeil zu={v.whoChev === "▸"} /></button>
{v.whoOpen ? <><div className="grid [grid-template-columns:repeat(auto-fit,_minmax(200px,_1fr))] gap-3"><div className="flex flex-col gap-1.5"><span className="text-[12px] font-semibold text-sky-ink">ClearDeck</span>
{liste(v.ours).map((i: any, i0: number) => (<span key={i0} className="text-[13px] text-ink-2 leading-[1.4]">{i?.t}</span>))}</div>
<div className="flex flex-col gap-1.5"><span className="text-[12px] font-semibold text-ink-2">Lexware Office (oder sevDesk, easybill …)</span>
{liste(v.theirs).map((i: any, i0: number) => (<span key={i0} className="text-[13px] text-ink-2 leading-[1.4]">{i?.t}</span>))}</div></div></> : null}</div></div></> : null}
{v.showAus ? <><div className="grid [grid-template-columns:repeat(auto-fit,_minmax(170px,_1fr))] gap-2.5">{liste(v.ausTiles).map((t: any, i0: number) => (<div key={i0} style={css(t?.box)}><span className="text-[12px] text-mute">{t?.k}</span>
{" "}
<span className="text-[22px] font-semibold tracking-[-0.01em]">{t?.v}</span>
{" "}
<span className="text-[12px] text-mute">{t?.sub}</span></div>))}</div>
<section className="bg-white border border-line rounded-2xl px-4 pt-1.5 pb-3.5 flex flex-col karte"><div className="flex items-center gap-2 px-0 pt-2.5 pb-2 flex-wrap"><span className="text-[14px] font-semibold">Stunden je Person · November 2026</span>
<button className="ml-auto h-8.5 py-0 px-3 border-0 rounded-xl bg-night text-white text-[13px] font-medium cursor-pointer" onClick={v.ausExport}>Stundenliste an die Lohnabrechnung</button></div>
<div className="overflow-x-auto"><table className="w-full min-w-160 border-collapse text-[13px]"><thead><tr className="text-left text-mute text-[12px]"><th className="font-medium pr-2 pl-0 pt-2 pb-2 border-b border-b-line">Person</th>
<th className="font-medium p-2 border-b border-b-line text-right">Flüge</th>
<th className="font-medium p-2 border-b border-b-line text-right">{v.ausKopf}</th>
<th className="font-medium p-2 border-b border-b-line text-right">Briefing</th>
<th className="font-medium p-2 border-b border-b-line text-right">Gesamt</th>
<th className="font-medium pr-0 pl-2 pt-2 pb-2 border-b border-b-line text-right">Stand</th></tr></thead>
<tbody>{liste(v.ausRows).map((r: any, i0: number) => (<tr key={i0}><td className="pr-2 pl-0 pt-2.75 pb-2.75 border-b border-b-line"><span className="flex flex-col gap-0.5"><span className="font-semibold">{r?.code}{" · "}{r?.name}</span>
<span className="text-[12px] text-mute">{r?.role}</span></span></td>
<td className="py-2.75 px-2 border-b border-b-line text-right">{r?.n}</td>
<td className="py-2.75 px-2 border-b border-b-line text-right">{r?.block}</td>
<td className="py-2.75 px-2 border-b border-b-line text-right">{r?.brief}</td>
<td className="py-2.75 px-2 border-b border-b-line text-right font-semibold">{r?.total}</td>
<td className="pr-0 pl-2 pt-2.75 pb-2.75 border-b border-b-line text-right"><span style={css(r?.pill)}>{r?.state}</span></td></tr>))}</tbody></table></div>
<span className="text-[12px] text-mute leading-[1.5] pt-2.5">{v.ausNote}{" "}
<Verweis className="text-link hover:text-sky-ink font-medium no-underline" data-wahl="abrechnung" href="/app/einstellungen">Regeln je Flugart ›</Verweis></span>
{v.hasToast ? <><div className="mt-2 text-[12px] text-ink-2 bg-well rounded-xl py-2 px-2.5 leading-[1.5]">{v.toast}</div></> : null}</section></> : null}
{v.notBuero ? <><div className="grid [grid-template-columns:repeat(auto-fit,_minmax(170px,_1fr))] gap-2.5">{liste(v.ownTiles).map((t: any, i0: number) => (<div key={i0} style={css(t?.box)}><span className="text-[12px] text-mute">{t?.k}</span>
{" "}
<span className="text-[22px] font-semibold tracking-[-0.01em]">{t?.v}</span>
{" "}
<span className="text-[12px] text-mute">{t?.sub}</span></div>))}</div>
<div className="flex flex-wrap gap-4 items-start zeile-voll"><section className="flex-[3_1_460px] min-w-0 bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-1 karte"><span className="text-[15px] font-semibold">Kommt auf die nächste Rechnung</span>
<span className="text-[12px] text-mute mb-1.5">November 2026 · Rechnung kommt Anfang Dezember per E-Mail</span>
{liste(v.own?.items).map((x: any, i0: number) => (<div key={i0} className="flex justify-between gap-2.5 py-2 px-0 border-t border-t-line text-[13px]"><span className="flex flex-col gap-0.5 min-w-0"><span className="font-medium">{x?.t}</span>
<span className="text-[12px] text-mute">{x?.sub}</span></span>
<span className="whitespace-nowrap font-medium">{x?.amt}</span></div>))}
<div className="flex justify-between px-0 pt-2.5 pb-1 border-t-[1.5px] border-t-night text-[15px] font-semibold"><span>Bisher im November</span>
<span>{v.own?.sum}</span></div>
{liste(v.own?.pending).map((x: any, i0: number) => (<span key={i0} className="text-[12px] text-warn-ink bg-warn-faint rounded-xl py-2 px-2.5 mt-1.5">{x?.t}{" · "}{x?.sub}</span>))}
<span className="text-[12px] text-mute leading-[1.45] mt-1.5">Preise wie in der Preisliste der Flugschule. Die Rechnung selbst kommt aus dem Rechnungsprogramm der Flugschule; bezahlt wird per Überweisung.</span></section>
<section className="flex-[1_1_320px] min-w-0 bg-info-soft border border-dashed border-info-line rounded-2xl p-4.5 flex flex-col gap-2.5"><div className="flex gap-1.5 flex-wrap"><span className="text-[10px] font-bold tracking-[0.04em] py-0.5 px-1.5 rounded-[4px] border border-dashed border-info bg-info-soft text-info-ink">IDEE</span>
<span className="text-[10px] font-bold tracking-[0.04em] py-0.5 px-1.5 rounded-[4px] bg-warn-soft text-warn-ink">SCHÄTZUNG</span></div>
<span className="text-[12px] text-mute">Bis zur PPL(A) noch etwa</span>
<span className="text-[28px] font-semibold tracking-[-0.01em]">{v.prog?.total}</span>
<span className="text-[13px] text-ink-2 leading-[1.45]">{v.prog?.basis}</span>
{liste(v.prog?.lines).map((x: any, i0: number) => (<div key={i0} className="flex justify-between gap-2.5 text-[13px] py-1.5 px-0 border-t border-t-info-soft"><span>{x?.t}</span>
<span className="whitespace-nowrap font-medium">{x?.amt}</span></div>))}
<span className="text-[12px] text-mute leading-[1.45]">Nicht enthalten: Wiederholungen, Prüfungs- und Behördengebühren, Theorie, Flugfunkzeugnis. Kein Angebot, nur eine Schätzung aus deinem Ausbildungsplan und der Preisliste. Was hineingehört, klären wir.</span></section></div></> : null}</div>
</>
    );
  }
}
