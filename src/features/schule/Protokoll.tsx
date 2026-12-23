// @ts-nocheck – Prototyp-Logik aus den Entwürfen, bewusst ohne strenge Typen
"use client";

import { Fragment } from "react";
import { css, liste } from "./Seite";
import { Verweis } from "./Verweis";
import { Gemeinsam } from "./gemeinsam";

export default class Protokoll extends Gemeinsam {
  constructor(props) {
    super(props);
    this.state = { role: this.rolleVon('buero', { buero: 'buero', fi: 'fi' }), tab: 'log', filter: 'alle', query: '', sel: 1285, fragen: false, q: null, toast: '' };
  }

  renderVals() {
    const S = this.state;
    const set = (o) => () => this.setState(Object.assign({ toast: '' }, o));
    const buero = S.role === 'buero';
    const meMap = { buero: ['BLA', 'Birte Lange', 'Flugschulleitung'], fi: ['ABG', 'Anna Berg', 'Fluglehrerin'] };
    const me = { code: meMap[S.role][0], name: meMap[S.role][1], role: meMap[S.role][2] };
    const TAG = { flug: ['FLUG', 'var(--color-sky-soft)', 'var(--color-sky-ink)'], bord: ['BORDBUCH', 'var(--color-info-soft)', 'var(--color-info-ink)'], aus: ['AUSBILDUNG', '#F4F0F8', '#4F3A6B'], rechte: ['ZUGANG', 'var(--color-warn-soft)', 'var(--color-warn-ink)'], einst: ['EINSTELLUNG', 'var(--color-paper)', 'var(--color-ink-2)'], sicher: ['ÜBERSTEUERT', 'var(--color-bad-soft)', 'var(--color-bad-ink)'] };
    // nr, wann, wer, gruppe, was, vorher→nachher, datensatz, begründung, link, linktext
    const L = [
      [1285, '12.11. 10:55', 'PWE', 'aus', 'Neues Medical hochgeladen (Paul Weber)', 'gültig bis 26.11.2026 → eingereicht bis 26.11.2028', 'Nachweis PWE', '', '/app/schueler', 'Zu Schüler PWE'],
      [1284, '12.11. 10:50', 'JKR', 'aus', 'Debriefing SNO abgezeichnet', '3 Übungen bewertet · Ergebnis: wiederholen', 'Flugstunde 13 · SNO', '', '/app/debriefing', 'Zum Debriefing'],
      [1283, '12.11. 10:47', 'JKR', 'flug', 'Flug D-EXMB eingetragen (SNO / JKR)', 'Block 08:35–09:41 UTC · 5 Ldg · Tacho 3.103,8 → 3.104,8', 'Flug 12.11. D-EXMB', '', '/app/bordbuch', 'Zum Bordbuch'],
      [1282, '12.11. 10:41', 'JKR', 'bord', 'Mangel an D-EXMB gemeldet', 'neu · sperrend', 'Mangel „Bremse links schleift“', '', '/app/bordbuch', 'Zum Bordbuch'],
      [1281, '12.11. 10:12', 'ABG', 'flug', 'Flug D-EXMA eingetragen (PWE / ABG)', 'Block 07:30–08:45 UTC · 3 Ldg · Tacho 4.811,1 → 4.812,3', 'Flug 12.11. D-EXMA', '', '/app/bordbuch', 'Zum Bordbuch'],
      [1276, '12.11. 09:05', 'BLA', 'sicher', 'Windwarnung für Alleinflug PWE übersteuert', 'Böen 22 kt über dem Limit von 20 kt → Buchung erlaubt', 'Buchung Fr 13.11. 09:00', 'ABG prüft den Wind vor dem Start noch einmal. Bleibt es über 20 kt, fliegt sie mit.', '/app/schueler', 'Zu Schüler PWE'],
      [1270, '11.11. 18:30', 'BLA', 'einst', 'Sichtbarkeit für Schüler geändert', 'mit Namen → nur „Belegt“', 'Einstellung Sichtbarkeit', '', '/app/einstellungen', 'Zu den Einstellungen'],
      [1266, '10.11. 15:58', 'SNO', 'aus', 'Eintrag von ABG bestätigt (digitale Unterschrift)', 'nicht bestätigt → von der Schülerin bestätigt', 'Flugstunde 13 · SNO', '', '/app/debriefings', 'Zu den Debriefings'],
      [1262, '10.11. 09:15', 'BLA', 'rechte', 'Zugang für neue Fluglehrerin angelegt', '– → Rolle „Fluglehrer“', 'Person MKR', '', '/app/mitarbeiter', 'Zu den Mitarbeitern'],
      [1240, '08.11. 09:20', 'BLA', 'flug', 'Flug D-EXMC im Bordbuch bestätigt (PWE / ABG)', 'unbestätigt → bestätigt', 'Flug 07.11. D-EXMC', '', '/app/bordbuch', 'Zum Bordbuch'],
      [1201, '05.11. 19:44', 'BLA', 'flug', 'Flug D-EXMC korrigiert (SNO / ABG)', 'Landungen 6 → 7', 'Flug 05.11. D-EXMC', 'Rückfrage bei ABG: eine Platzrunde vergessen.', '/app/bordbuch', 'Zum Bordbuch']
    ];
    const FIL = [['alle', 'Alle'], ['flug', 'Flüge'], ['bord', 'Bordbuch und Mängel'], ['aus', 'Ausbildung und Nachweise'], ['rechte', 'Zugänge'], ['einst', 'Einstellungen'], ['sicher', 'Übersteuerungen']];
    const fb = (on) => 'height:32px;padding:0 11px;border-radius:12px;font-size:13px;cursor:pointer;' + (on ? 'background:var(--color-night);color:var(--color-white);border:1px solid var(--color-night);' : 'background:var(--color-white);color:var(--color-ink);border:1px solid var(--color-line-2);');
    const filters = FIL.map((f) => ({ label: f[1], style: fb(S.filter === f[0]), pick: set({ filter: f[0] }) }));
    const q = (S.query || '').trim().toLowerCase();
    const vis = L.filter((r) => (S.filter === 'alle' || r[3] === S.filter) && (!q || (String(r[0]) + ' ' + r[2] + ' ' + r[4] + ' ' + r[5] + ' ' + r[6]).toLowerCase().indexOf(q) >= 0));
    const rows = vis.map((r) => { const t = TAG[r[3]]; return {
      nr: r[0].toLocaleString('de-DE'), when: r[1], who: r[2], what: r[4], change: r[5], tag: t[0],
      tagStyle: 'font-size:10px;font-weight:700;letter-spacing:0.04em;padding:2px 6px;border-radius:4px;background:' + t[1] + ';color:' + t[2] + ';white-space:nowrap;',
      rowStyle: 'cursor:pointer;' + (S.sel === r[0] ? 'background:var(--color-sky-faint);' : ''), pick: set({ sel: r[0] }) }; });
    const cur = L.filter((r) => r[0] === S.sel)[0] || L[0];
    const d = { nr: cur[0].toLocaleString('de-DE'), title: cur[4], hasReason: !!cur[7], reason: cur[7], href: cur[8], link: cur[9], wahl: (/SNO|PWE/.exec(cur[2] + cur[4] + cur[6]) || [''])[0],
      facts: [['Datensatz', cur[6]], ['Geändert von', cur[2]], ['Zeitpunkt', cur[1] + '.2026'], ['Änderung', cur[5]]].map((x) => ({ k: x[0], v: x[1] })) };

    const marker = (num) => ({ num: num, pick: () => this.setState({ fragen: true, q: num }), style: 'height:20px;padding:0 7px;border-radius:12px;border:0;background:' + (S.q === num ? 'var(--color-sky-600)' : 'var(--color-night)') + ';color:var(--color-white);font-size:11px;font-weight:600;cursor:pointer;' });
    const M = (arr) => (S.fragen ? arr.map(marker) : []);
    const bd = (t) => t === 'planned' ? ['GEPLANT', 'font-size:10px;font-weight:700;letter-spacing:0.04em;padding:2px 6px;border-radius:4px;background:var(--color-well);color:var(--color-ink-2);white-space:nowrap;'] : ['VORSCHLAG', 'font-size:10px;font-weight:700;letter-spacing:0.04em;padding:2px 6px;border-radius:4px;border:1px dashed var(--color-info);background:var(--color-info-soft);color:var(--color-info-ink);white-space:nowrap;'];
    const EX = [
      ['Für die Behörde', 'p', 'Ausbildungsnachweise eines Schülers oder eines Zeitraums, wie bei einem Audit verlangt.', ['Jede Flugstunde mit Bewertung, Bemerkung, Abzeichnung und Bestätigung', 'Flugzeiten und Landungen aus dem Bordbuch', 'Auszug aus dem Änderungsprotokoll zu diesen Einträgen'], 'Schüler SNO · gesamte Ausbildung', 'PDF erzeugen', ['R07']],
      ['Für Werkstatt oder CAMO', 'planned', 'Bordbuch eines Flugzeugs mit Stunden, Landungen und Mängeln.', ['Alle Einträge mit Zählerständen', 'Mängel mit Meldung, Behebung und Freigabe', 'Summen seit der letzten Wartung'], 'D-EXMC · seit 01.09.2026', 'PDF und Excel', ['R06']],
      ['Auskunft für eine Person', 'planned', 'Alles, was über eine Person gespeichert ist, für eine Anfrage nach DSGVO.', ['Stammdaten, Nachweise, Flugbuch, Ausbildung', 'Protokolleinträge zu dieser Person', 'Hinweis, was aufbewahrt werden muss und warum'], 'Person PWE', 'Auskunft erzeugen', ['R05']],
      ['Ganze Flugschule', 'planned', 'Vollständiger Export aller Daten, z. B. zur Sicherung oder bei Kündigung.', ['Alle Tabellen als Excel und maschinenlesbar', 'Das vollständige Änderungsprotokoll', 'Dateien aus der Dateiablage'], 'alles · bis heute', 'Export anfordern', ['R02']]
    ];
    const exports = EX.map((e) => { const b = bd(e[1]); return { title: e[0], badge: b[0], badgeStyle: b[1], text: e[2], items: e[3].map((t) => ({ t: t })), scope: e[4], cta: e[5], markers: M(e[6]),
      box: 'display:flex;flex-direction:column;gap:10px;padding:16px;border-radius:16px;min-height:250px;box-sizing:border-box;' + (e[1] === 'p' ? 'background:var(--color-info-soft);border:1px dashed var(--color-info-line);' : 'background:var(--color-white);border:1px solid var(--color-line);'),
      pick: set({ toast: '„' + e[5] + '“ ist im Dummy ohne Wirkung. In ClearDeck entstünde die Datei, und der Export stünde im Protokoll.' }) }; });

    const Q = [
      ['R05', 'Löschen gegen Protokoll', 'Das Protokoll ist unveränderlich. Was gilt, wenn eine Person nach DSGVO die Löschung verlangt, besonders bei Freitexten wie Begründungen?'],
      ['R07', 'Was will das LBA sehen?', 'Welche Ausbildungsunterlagen werden bei einem Audit verlangt, in welcher Form, und reicht eine digitale Abzeichnung und Bestätigung?'],
      ['R06', 'Bordbuch digital', 'Genügt der Export als Bordbuch, oder muss Papier an Bord bleiben?'],
      ['R02', 'Daten bei Kündigung', 'Was muss im Vertrag zur Auftragsverarbeitung zu Export, Rückgabe und Löschung stehen, wenn eine Flugschule kündigt?']
    ];
    const questions = Q.map((x) => ({ num: x[0], title: x[1], text: x[2], pick: set({ q: x[0] }), boxStyle: 'display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:12px;border:1px solid ' + (S.q === x[0] ? 'var(--color-sky-600)' : 'var(--color-line)') + ';background:' + (S.q === x[0] ? 'var(--color-sky-faint)' : 'var(--color-white)') + ';' }));
    const seg = (on) => 'height:32px;padding:0 14px;border-radius:12px;border:0;font-size:13px;cursor:pointer;' + (on ? 'background:var(--color-white);color:var(--color-ink);font-weight:600;box-shadow:0 1px 2px rgba(22,25,29,0.08);' : 'background:transparent;color:var(--color-ink-2);');
    const tabs = [['log', 'Änderungsprotokoll'], ['export', 'Export']].map((t) => ({ label: t[1], on: S.tab === t[0] ? 'true' : 'false', style: seg(S.tab === t[0]), pick: set({ tab: t[0] }) }));
    const dark = (on) => 'height:28px;padding:0 12px;border-radius:6px;font-size:12px;cursor:pointer;border:0;' + (on ? 'background:var(--color-white);color:var(--color-ink);font-weight:600;' : 'background:var(--color-night);color:var(--color-paper);');
    const roles = [['buero', 'Büro'], ['fi', 'Fluglehrerin']].map((r) => ({ label: r[1], style: dark(S.role === r[0]), pick: set({ role: r[0] }) }));
    return {
      navStaff: true, navOffice: buero,
      roles: roles, me: me, isBuero: buero, notBuero: !buero, tabs: tabs,
      showLog: buero && S.tab === 'log', showExport: buero && S.tab === 'export',
      filters: filters, rows: rows, empty: rows.length === 0, d: d,
      query: S.query, onQuery: (ev) => this.setState({ query: ev && ev.target ? ev.target.value : '' }),
      exports: exports, hasToast: !!S.toast, toast: S.toast,
      fragen: S.fragen, questions: questions,
      toggleFragen: () => this.setState({ fragen: !S.fragen, q: null }),
      fragenLabel: S.fragen ? 'Fragen ausblenden' : 'Fragen einblenden', navLegacy: false, navStd: this.navStd('Protokoll', me.role),
      fragenBtn: 'height:30px;padding:0 12px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;border:1px solid ' + (S.fragen ? 'var(--color-sky-line)' : 'var(--color-night-line)') + ';background:' + (S.fragen ? 'var(--color-sky-600)' : 'transparent') + ';color:var(--color-white);'
    };
  }

  render() {
    const v = this.renderVals();
    return (
<>
<div className="min-w-0 flex flex-col gap-4 seite-voll"><div className="flex flex-wrap items-end gap-3"><div><div className="text-[13px] text-mute">Nur für die Flugschulleitung · Zeiten in Ortszeit der Flugschule</div>
<h1 className="mx-0 mt-0.5 mb-0 text-[26px] sm:text-[30px] font-medium leading-tight tracking-tight">Protokoll und Export</h1></div>
{v.isBuero ? <><div className="ml-auto flex gap-1 bg-well p-0.75 rounded-xl" role="tablist" aria-label="Bereich">{liste(v.tabs).map((t: any, i0: number) => (<button key={i0} style={css(t?.style)} role="tab" aria-selected={t?.on} onClick={t?.pick}>{t?.label}</button>))}</div></> : null}</div>
{v.notBuero ? <><section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-2 karte"><div className="text-[16px] font-semibold">Das Änderungsprotokoll sieht nur die Flugschulleitung.</div>
<div className="text-[13px] text-ink-2 leading-[1.5]">So ist es heute in ClearDeck gebaut. Deine eigenen Einträge siehst du in deinem Flugbuch, jeweils mit „geändert von … am …“.</div>
<div className="flex items-center gap-2 flex-wrap mt-1"><span className="text-[10px] font-bold tracking-[0.04em] py-0.5 px-1.5 rounded-[4px] border border-dashed border-info bg-info-soft text-info-ink">VORSCHLAG</span>
<span className="text-[12px] text-info-ink">Fluglehrer sehen den Verlauf der Einträge ihrer eigenen Schüler.</span></div></section></> : null}
{v.showLog ? <><section className="bg-sky-faint border border-sky-line rounded-2xl py-4 px-4.5 flex gap-2.5 items-start flex-wrap"><span className="flex-[0_0_auto] text-[10px] font-bold tracking-[0.04em] py-0.75 px-1.75 rounded-[4px] text-white bg-night mt-0.75">UNVERÄNDERLICH</span>
<div className="flex-[1_1_320px] min-w-0"><div className="text-[17px] font-semibold leading-[1.35]">Jede Änderung seit dem 01.10.2026 ist erfasst; kein Eintrag wurde geändert oder gelöscht.</div>
<div className="flex flex-col gap-1 mt-2 text-[13px] text-ink-2"><span>Die Datenbank schreibt jeden Eintrag selbst; auch ClearDeck kann ihn nicht ändern oder löschen.</span>
<span>Vorher und nachher stehen bei jeder Änderung dabei.</span>
<span>Erfasst: Personen, Zugangsrechte, Dokumente, Buchungen, Flüge, Bewertungen, Flugzeuge, Wartungen, Mängel, Ausbildung.</span></div></div>
<span className="flex flex-col gap-1.5 items-end"><span className="text-[11px] font-semibold py-0.75 px-2 rounded-full bg-white border border-sky-line text-sky-ink whitespace-nowrap">Liste läuft schon</span>
<span className="text-[10px] font-bold tracking-[0.04em] py-0.5 px-1.5 rounded-[4px] border border-dashed border-info bg-info-soft text-info-ink whitespace-nowrap">VORSCHLAG · Nr., Filter, Einzelansicht</span></span></section>
<div className="flex flex-wrap gap-2 items-center">{liste(v.filters).map((f: any, i0: number) => (<button key={i0} style={css(f?.style)} onClick={f?.pick}>{f?.label}</button>))}
<label className="ml-auto flex items-center gap-2 h-9 py-0 px-2.5 border border-line-2 rounded-xl bg-white text-[13px] text-mute min-w-55"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" />
<path d="M20 20l-4-4" /></svg>
<input className="border-0 [outline:none] text-[13px] text-ink flex-1 min-w-0 bg-transparent" type="text" aria-label="Protokoll durchsuchen" placeholder="Kennzeichen, Kürzel oder Nr." value={v.query ?? ""} onChange={v.onQuery} /></label></div>
<div className="flex flex-wrap gap-4 items-start zeile-voll"><section className="flex-[3_1_560px] min-w-0 bg-white border border-line rounded-2xl px-4.5 pt-2 pb-3.5 karte"><div className="overflow-x-auto"><table className="w-full min-w-180 border-collapse text-[13px]"><thead><tr className="text-left text-mute text-[12px]"><th className="font-medium pr-2 pl-0 pt-2.5 pb-2.5 border-b border-b-line">Nr.</th>
<th className="font-medium py-2.5 px-2 border-b border-b-line">Wann</th>
<th className="font-medium py-2.5 px-2 border-b border-b-line">Wer</th>
<th className="font-medium py-2.5 px-2 border-b border-b-line">Was</th>
<th className="font-medium pr-0 pl-2 pt-2.5 pb-2.5 border-b border-b-line">Vorher → nachher</th></tr></thead>
<tbody>{liste(v.rows).map((r: any, i0: number) => (<tr key={i0} style={css(r?.rowStyle)} onClick={r?.pick}><td className="pr-2 pl-0 pt-2.5 pb-2.5 border-b border-b-line text-mute">{r?.nr}</td>
<td className="py-2.5 px-2 border-b border-b-line whitespace-nowrap">{r?.when}</td>
<td className="py-2.5 px-2 border-b border-b-line whitespace-nowrap font-medium">{r?.who}</td>
<td className="py-2.5 px-2 border-b border-b-line"><span className="flex items-center gap-1.5 flex-wrap"><span style={css(r?.tagStyle)}>{r?.tag}</span>
<span>{r?.what}</span></span></td>
<td className="pr-0 pl-2 pt-2.5 pb-2.5 border-b border-b-line text-ink-2">{r?.change}</td></tr>))}</tbody></table></div>
{v.empty ? <><div className="text-[13px] text-mute py-3.5 px-0">Keine Einträge zu diesem Filter.</div></> : null}</section>
<section className="flex-[1_1_300px] min-w-0 bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-2.5 karte"><span className="text-[12px] text-mute">{"Eintrag Nr. "}{v.d?.nr}</span>
<span className="text-[15px] font-semibold leading-[1.35]">{v.d?.title}</span>
{liste(v.d?.facts).map((x: any, i0: number) => (<div key={i0} className="flex justify-between gap-2.5 text-[13px] py-1 px-0 border-b border-b-line"><span className="text-mute">{x?.k}</span>
<span className="text-right font-medium">{x?.v}</span></div>))}
{v.d?.hasReason ? <><div className="text-[13px] leading-[1.5] bg-paper rounded-xl py-2.5 px-3"><span className="font-semibold">Begründung:</span>
{v.d?.reason}</div></> : null}
<Verweis className="text-link hover:text-sky-ink text-[13px] font-medium" data-wahl={v.d?.wahl} href={v.d?.href}>{v.d?.link}{" ›"}</Verweis>
<div className="text-[12px] text-mute leading-[1.5]">Ein Eintrag lässt sich nicht bearbeiten. Eine Korrektur ist ein neuer Eintrag, der alte bleibt sichtbar.</div></section></div></> : null}
{v.showExport ? <><section className="bg-white border border-line rounded-2xl py-4 px-4.5 flex flex-col gap-1 karte"><div className="text-[16px] font-semibold">Alles, was eine Behörde, eine Werkstatt oder eine Person verlangen kann, kommt mit zwei Klicks als Datei.</div>
<div className="text-[13px] text-ink-2 leading-[1.5]">Jeder Export wird selbst protokolliert: wer, wann, was, für welchen Zeitraum.</div></section>
<div className="grid [grid-template-columns:repeat(auto-fit,_minmax(280px,_1fr))] gap-3">{liste(v.exports).map((e: any, i0: number) => (<div key={i0} style={css(e?.box)}><div className="flex justify-between gap-2 items-start flex-wrap"><span className="text-[15px] font-semibold">{e?.title}</span>
<span style={css(e?.badgeStyle)}>{e?.badge}</span></div>
<span className="text-[13px] text-ink-2 leading-[1.5]">{e?.text}</span>
<div className="flex flex-col gap-1">{liste(e?.items).map((i: any, i1: number) => (<span key={i1} className="flex gap-2 items-baseline text-[12px] text-ink-2"><span className="flex-[0_0_5px] h-1.25 rounded-full bg-grey [transform:translateY(-2px)]" />
<span>{i?.t}</span></span>))}</div>
<div className="flex gap-2 flex-wrap items-center mt-auto"><span className="text-[12px] py-1.5 px-2.5 border border-line-2 rounded-xl bg-white">{e?.scope}</span>
<button className="h-8.5 py-0 px-3 border-0 rounded-xl bg-night text-white text-[13px] font-medium cursor-pointer" onClick={e?.pick}>{e?.cta}</button></div></div>))}</div>
{v.hasToast ? <><div className="text-[12px] text-ink-2 bg-well rounded-xl py-2 px-2.5">{v.toast}</div></> : null}
<section className="bg-info-soft border border-dashed border-info-line rounded-2xl py-3.5 px-4 flex gap-2 items-center flex-wrap"><span className="text-[10px] font-bold tracking-[0.04em] py-0.5 px-1.5 rounded-[4px] border border-dashed border-info bg-info-soft text-info-ink">VORSCHLAG</span>
<span className="text-[13px] text-info-ink flex-[1_1_300px]">Jede exportierte Datei trägt eine Prüfsumme und die Nummern der enthaltenen Protokolleinträge, damit sich später nachweisen lässt, dass sie nicht verändert wurde.</span></section></> : null}</div>
</>
    );
  }
}
