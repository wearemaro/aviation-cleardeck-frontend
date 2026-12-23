// @ts-nocheck – Prototyp-Logik aus den Entwürfen, bewusst ohne strenge Typen
"use client";

import { Fragment } from "react";
import { css, liste } from "./Seite";
import { Verweis } from "./Verweis";
import { Gemeinsam } from "./gemeinsam";

export default class Wanddisplay extends Gemeinsam {
  renderVals() {
    const theme = (this.state && this.state.theme) || 'auto';
    const view = (this.state && this.state.view) || 'intern';
    const scen = (this.state && this.state.scen) || 'normal';
    const dark = theme === 'nacht';
    const pub = view === 'public';
    const overdue = scen === 'overdue';
    const storm = scen === 'storm';
    const L = {
      bg: 'var(--color-well)', panel: 'var(--color-white)', panel2: 'var(--color-paper)', border: 'var(--color-line)', text: 'var(--color-night)', muted: 'var(--color-mute)',
      accent: 'var(--color-sky-600)', accentSoft: 'var(--color-sky-soft)', ok: 'var(--color-ok)', okSoft: 'var(--color-ok-soft)', caution: 'var(--color-warn)', cautionSoft: 'var(--color-warn-soft)',
      warn: 'var(--color-bad)', warnSoft: 'var(--color-bad-soft)', map: 'var(--color-well)', water: 'var(--color-sky-line)', ring: 'var(--color-grey-2)', ctr: 'var(--color-info-ink)', mapLabel: 'var(--color-mute)',
      adsb: 'var(--color-mute)', flarm: '#7A4FC2', charter: 'var(--color-info-ink)', charterSoft: 'var(--color-info-soft)', rund: '#86540F', rundSoft: '#FAEEDA',
      runway: 'var(--color-mute)', runwayText: 'var(--color-white)', night: 'rgba(22,25,29,0.10)', tickerBg: 'var(--color-ink)', tickerText: 'var(--color-well)',
      warnStrong: 'var(--color-bad)', rain: '#3E8FD0', rainHeavy: 'var(--color-warn)', rainStorm: 'var(--color-bad)'
    };
    const D = {
      bg: 'var(--color-night)', panel: 'var(--color-night-2)', panel2: 'var(--color-night-3)', border: 'var(--color-night-line)', text: '#E8ECF1', muted: '#A0AAB8',
      accent: 'var(--color-sky)', accentSoft: 'rgba(67,195,200,0.16)', ok: '#46D18A', okSoft: 'rgba(70,209,138,0.15)', caution: '#F5B544', cautionSoft: 'rgba(245,181,68,0.15)',
      warn: '#FF6F62', warnSoft: 'rgba(255,111,98,0.16)', map: 'var(--color-night)', water: 'var(--color-sky-ink)', ring: 'var(--color-night-line)', ctr: 'var(--color-info)', mapLabel: 'var(--color-grey)',
      adsb: 'var(--color-grey)', flarm: '#C49CFF', charter: '#8AB2EE', charterSoft: 'rgba(138,178,238,0.16)', rund: '#E8B26A', rundSoft: 'rgba(232,178,106,0.16)',
      runway: 'var(--color-mute)', runwayText: 'var(--color-night)', night: 'rgba(0,0,0,0.35)', tickerBg: 'var(--color-night-3)', tickerText: '#E8ECF1',
      warnStrong: 'var(--color-bad)', rain: '#3E8FD0', rainHeavy: 'var(--color-warn)', rainStorm: '#E5483A'
    };
    const c = dark ? D : L;
    const btn = (on) => 'height: 32px; padding: 0 12px; border-radius: 6px; font-size: 13px; cursor: pointer; border: 1px solid ' + (on ? '#E8EAED' : 'var(--color-night-line)') + '; background: ' + (on ? '#E8EAED' : 'transparent') + '; color: ' + (on ? 'var(--color-ink)' : 'var(--color-paper)');
    const themeBtns = [
      { id: 'auto', label: 'Automatisch (jetzt Tag)' }, { id: 'tag', label: 'Tag' }, { id: 'nacht', label: 'Nacht' }
    ].map((b) => ({ ...b, style: btn(theme === b.id), pick: () => this.setState({ theme: b.id }) }));
    const viewBtns = [
      { id: 'intern', label: 'Intern (Crew)' }, { id: 'public', label: 'Öffentlich (Gäste)' }
    ].map((b) => ({ ...b, style: btn(view === b.id), pick: () => this.setState({ view: b.id }) }));
    const scenBtns = [
      { id: 'normal', label: 'Normal' }, { id: 'overdue', label: 'Überfällig' }, { id: 'storm', label: 'Gewitter' }, { id: 'congrats', label: 'Glückwunsch' }
    ].map((b) => ({ ...b, style: btn(scen === b.id), pick: () => this.setState({ scen: b.id }) }));
    const rain = storm ? [
      { cx: 150, cy: 250, rx: 90, ry: 46, fill: c.rain, op: 0.35 },
      { cx: 160, cy: 246, rx: 50, ry: 26, fill: c.rainHeavy, op: 0.55 },
      { cx: 166, cy: 244, rx: 22, ry: 13, fill: c.rainStorm, op: 0.8 },
      { cx: 70, cy: 150, rx: 60, ry: 30, fill: c.rain, op: 0.3 },
      { cx: 250, cy: 320, rx: 40, ry: 20, fill: c.rain, op: 0.3 }
    ] : [
      { cx: 130, cy: 262, rx: 80, ry: 38, fill: c.rain, op: 0.32 },
      { cx: 138, cy: 258, rx: 34, ry: 18, fill: c.rainHeavy, op: 0.45 },
      { cx: 60, cy: 160, rx: 55, ry: 26, fill: c.rain, op: 0.28 },
      { cx: 240, cy: 330, rx: 36, ry: 18, fill: c.rain, op: 0.28 },
      { cx: 0, cy: 0, rx: 0, ry: 0, fill: c.rain, op: 0 }
    ];

    const pill = (kind) => {
      const m = { ok: [c.okSoft, c.ok], air: [c.accentSoft, c.accent], warn: [c.warnSoft, c.warn], caution: [c.cautionSoft, c.caution] }[kind];
      return 'margin-left: auto; font-size: 14px; font-weight: 600; padding: 4px 10px; border-radius: 6px; background: ' + m[0] + '; color: ' + m[1];
    };
    const tone = (kind) => 'font-size: 15px; font-weight: 600; color: ' + ({ ok: c.ok, caution: c.caution, warn: c.warn, muted: c.muted }[kind]);

    const fleetRaw = [
      { reg: 'D-EKAA', type: 'C172', kind: 'air', status: 'In der Luft', pubStatus: 'Unterwegs', line: 'Schulung THJ · seit 10:05', pubLine: 'Schulungsflug', maint: '50-h-Kontrolle in 31:20 h · ca. 19.12.', mk: 'muted' },
      { reg: 'D-EKAB', type: 'C172', kind: 'ok', status: 'Klar', pubStatus: 'Verfügbar', line: 'Als Nächstes: Rundflug 11:00', pubLine: 'Nächster Rundflug 11:00', maint: '100-h-Kontrolle in 8:40 h · ca. 05.12.', mk: 'caution', extra: 'Propeller: Laufzeit in 18 h erreicht', ek: 'caution' },
      { reg: 'D-EFHB', type: 'PA-28', kind: 'air', status: 'In der Luft', pubStatus: 'Unterwegs', line: 'Charter KRA · bis 14:00 gebucht', pubLine: 'Charterflug', maint: '50-h-Kontrolle in 44:10 h · ca. 08.01.', mk: 'muted' },
      { reg: 'D-ECHE', type: 'C152', kind: 'warn', status: 'AOG', pubStatus: 'Heute nicht verfügbar', line: 'Werkstatt · voraussichtlich bis 03.12.', pubLine: 'In der Werkstatt', maint: 'Grund: Bremse links, Freigabe durch Werft offen', mk: 'warn' },
      overdue
        ? { reg: 'D-MHHE', type: 'C42 (UL)', kind: 'warn', status: 'Überfällig 12 Min.', pubStatus: 'Unterwegs', pubKind: 'air', line: 'Rundflug PIL · sollte 10:30 zurück sein', pubLine: 'Rundflug', maint: 'Letzte Position 10:41: 4 NM südlich, 900 ft', mk: 'warn' }
        : { reg: 'D-MHHE', type: 'C42 (UL)', kind: 'ok', status: 'Klar', pubStatus: 'Verfügbar', line: 'Als Nächstes: Schnupperflug 11:00', pubLine: 'Nächster Schnupperflug 11:00', maint: '100-h-Kontrolle in 22:15 h · ca. 15.12.', mk: 'muted', extra: 'Mangel zurückgestellt: Türgriff locker', ek: 'muted' }
    ];
    const fleet = fleetRaw.map((f) => ({
      reg: f.reg, type: f.type,
      status: pub ? f.pubStatus : f.status,
      pill: pill(pub ? (f.pubKind || (f.kind === 'warn' ? 'caution' : f.kind)) : f.kind),
      line: pub ? f.pubLine : f.line,
      showMaint: !pub, maint: f.maint, maintStyle: tone(f.mk),
      showExtra: !pub && !!f.extra, extra: f.extra || '', extraStyle: tone(f.ek || 'muted')
    }));

    const chk = (kind, text) => ({ text, style: 'font-weight: 600; font-size: 15px; color: ' + ({ ok: c.ok, caution: c.caution, warn: c.warn }[kind]) });
    const xwind = [
      { type: 'C172', limit: '15 kt', n: chk('ok', 'OK'), l: chk('warn', 'Über Limit') },
      { type: 'PA-28', limit: '17 kt', n: chk('ok', 'OK'), l: chk('caution', 'Am Limit') },
      { type: 'C152', limit: '12 kt', n: chk('caution', 'Am Limit'), l: chk('warn', 'Über Limit') },
      { type: 'C42 (UL)', limit: '12 kt', n: chk('caution', 'Am Limit'), l: chk('warn', 'Über Limit') }
    ].map((x) => ({ type: x.type, limit: x.limit, now: x.n.text, nowStyle: x.n.style, later: x.l.text, laterStyle: x.l.style }));

    const catStyle = (cat) => {
      const m = { VFR: [c.okSoft, c.ok], Marginal: [c.cautionSoft, c.caution], Gewitter: [c.warnSoft, c.warn], Dunkel: [c.panel2, c.muted] }[cat];
      return 'font-size: 14px; font-weight: 700; padding: 3px 8px; border-radius: 6px; background: ' + m[0] + '; color: ' + m[1];
    };
    const hours = [
      ['10 Uhr', 'VFR', '230/12 G18'], ['11 Uhr', 'VFR', '230/12 G18'], ['12 Uhr', 'Marginal', '220/14 G22'],
      storm ? ['13 Uhr', 'Gewitter', '220/18 G35'] : ['13 Uhr', 'Marginal', '220/14 G22'],
      storm ? ['14 Uhr', 'Gewitter', '220/18 G35'] : ['14 Uhr', 'Marginal', '220/14 G22'],
      ['15 Uhr', 'VFR', '230/12'], ['16 Uhr', 'Dunkel', 'SU 16:00']
    ].map((h, i) => ({
      time: h[0], cat: h[1], wind: h[2], chip: catStyle(h[1]),
      box: 'border-radius: 10px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; background: ' + c.panel2 + '; border: ' + (i === 0 ? '2px solid ' + c.accent : '1px solid ' + c.border)
    }));

    const own = { color: c.accent, labelColor: c.accent, weight: 700 };
    const ads = { color: c.adsb, labelColor: c.mapLabel, weight: 500 };
    const fl = { color: c.flarm, labelColor: c.flarm, weight: 500 };
    const traffic = [
      { x: 278, y: 146, h: 250, label: 'D-EKAA · 1.400 ft', ...own },
      { x: 372, y: 104, h: 30, label: 'D-EFHB · 2.000 ft', ...own },
      { x: 470, y: 158, h: 230, label: '3.000 ft', ...ads },
      { x: 520, y: 262, h: 300, label: 'FL 75', ...ads },
      { x: 186, y: 250, h: 90, label: '2.500 ft', ...ads },
      { x: 430, y: 300, h: 20, label: '1.800 ft', ...ads },
      { x: 560, y: 90, h: 250, label: '4.500 ft', ...ads },
      { x: 348, y: 232, h: 120, label: 'UL · 900 ft', ...fl },
      { x: 226, y: 118, h: 180, label: '1.200 ft', ...fl }
    ];

    const kinds = {
      school: 'background: ' + c.accentSoft + '; color: ' + c.accent + '; border: 1px solid ' + c.accent,
      charter: 'background: ' + c.charterSoft + '; color: ' + c.charter + '; border: 1px solid ' + c.charter,
      rund: 'background: ' + c.rundSoft + '; color: ' + c.rund + '; border: 1px solid ' + c.rund,
      aog: 'background: repeating-linear-gradient(135deg, ' + c.warnSoft + ' 0 10px, transparent 10px 20px); color: ' + c.warn + '; border: 1px solid ' + c.warn
    };
    const blk = (s, e, label, pubLabel, kind, past) => ({
      label: pub ? pubLabel : label,
      style: 'position: absolute; top: 3px; bottom: 3px; left: ' + ((s - 7) * 10) + '%; width: calc(' + ((e - s) * 10) + '% - 3px); border-radius: 5px; box-sizing: border-box; padding: 0 8px; display: flex; align-items: center; font-size: 13px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; ' + kinds[kind] + (past ? '; opacity: 0.45' : '')
    });
    const plan = [
      { reg: 'D-EKAA', blocks: [blk(8.5, 10, 'Schulung · MUE / LMB', 'Schulung', 'school', true), blk(10, 12, 'Schulung · THJ / KRS', 'Schulung', 'school'), blk(13, 15, 'Charter · BEK', 'Charter', 'charter')] },
      { reg: 'D-EKAB', blocks: [blk(11, 12.5, 'Rundflug · HEN · 2 Gäste', 'Rundflug', 'rund'), blk(14, 15.5, 'Übungsflug · ALT mit MUE', 'Übungsflug', 'school')] },
      { reg: 'D-EFHB', blocks: [blk(10.5, 14, 'Charter · KRA · 3:30 h gebucht', 'Charter', 'charter')] },
      { reg: 'D-ECHE', blocks: [blk(7, 17, 'AOG · Werkstatt bis 03.12.', 'Heute nicht verfügbar', 'aog')] },
      { reg: 'D-MHHE', blocks: [overdue && !pub ? blk(9.5, 10.5, 'Rundflug · PIL · überfällig', 'Rundflug', 'aog') : blk(9.5, 10.5, 'Rundflug · PIL', 'Rundflug', 'rund', true), blk(11, 12, 'Schnupperflug · MUE', 'Schnupperflug', 'rund'), blk(15, 16, 'Rundflug · PIL', 'Rundflug', 'rund')] }
    ];
    const freeSlots = (pub
      ? ['Rundflug 12:30', 'Rundflug 13:00', 'Schnupperflug 12:00']
      : ['D-EKAB 12:30–14:00', 'D-MHHE 12:00–15:00', 'D-EFHB ab 14:00']).map((text) => ({ text }));
    const hourTicks = [];
    for (let h = 7; h <= 17; h++) hourTicks.push({ label: (h < 10 ? '0' : '') + h, left: (h - 7) * 10 });

    const tickIntern = [
      'Glückwunsch LMB zum ersten Alleinflug!',
      'Tankstelle heute ab 14 Uhr geschlossen',
      'Theorieabend Meteorologie: Do 18:30 im Schulungsraum',
      'Mängel bitte immer direkt in der App melden',
      'D-EKAB: 100-h-Kontrolle voraussichtlich ab 05.12.'
    ];
    const tickPub = [
      'Willkommen am Flugplatz Uetersen',
      'Rundflüge über Hamburg und die Elbe – Gutscheine im Büro',
      'Schnupperflug: einmal selbst am Steuer sitzen',
      'Glückwunsch LMB zum ersten Alleinflug!'
    ];
    const t = pub ? tickPub : tickIntern;
    const ticker = t.concat(t).map((text) => ({ text }));

    return {
      c, themeBtns, viewBtns, scenBtns, fleet, xwind, hours, traffic, plan, hourTicks, ticker, rain, freeSlots,
      freeLabel: pub ? 'Heute noch frei:' : 'Frei heute:',
      showCongrats: scen === 'congrats',
      barOverdue: overdue && !pub,
      barStorm: storm,
      barNormal: !(overdue && !pub) && !storm,
      sun: [{ label: 'ERSTES LICHT', time: '07:35' }, { label: 'SA', time: '08:17' }, { label: 'SU', time: '16:00' }, { label: 'LETZTES LICHT', time: '16:42' }],
      fleetSub: pub ? 'Status heute' : 'Status · Wartung · Bauteile',
      planSub: pub ? 'Belegung der Flugzeuge' : 'Nur Kürzel · rote Linie = jetzt · gestrichelt = Sonnenuntergang',
      qrText: pub ? 'Rundflug-Gutschein kaufen' : 'Flug eintragen oder buchen'
    };
  }

  render() {
    const v = this.renderVals();
    return (
<>
<div className="w-480 h-284 flex flex-col overflow-hidden"><div className="h-14 flex-none bg-night text-paper flex items-center gap-5 py-0 px-6 text-[14px]"><Verweis className="h-8 py-0 px-3 rounded-[6px] text-[13px] border border-night-line text-paper no-underline flex items-center" href="/app/kalender">‹ Zurück zum Kalender</Verweis>
<span className="text-grey">Wanddisplay · 1920 × 1080 · Beispieldaten</span>
<div className="ml-auto flex items-center gap-1.5"><Verweis className="h-8 py-0 px-3 rounded-[6px] text-[13px] border border-night-line text-paper no-underline flex items-center mr-4.5" href="/wanddisplay/rundflugbetrieb">Zum Rundflugbetrieb</Verweis>
<span className="text-grey mr-1">Lage</span>
{liste(v.scenBtns).map((b: any, i0: number) => (<button key={i0} style={css(b?.style)} onClick={b?.pick}>{b?.label}</button>))}
<span className="text-grey mr-1 ml-4.5 mt-0 mb-0">Design</span>
{liste(v.themeBtns).map((b: any, i0: number) => (<button key={i0} style={css(b?.style)} onClick={b?.pick}>{b?.label}</button>))}
<span className="text-grey mr-1 ml-4.5 mt-0 mb-0">Anzeige</span>
{liste(v.viewBtns).map((b: any, i0: number) => (<button key={i0} style={css(b?.style)} onClick={b?.pick}>{b?.label}</button>))}</div></div>
<div style={css(`position: relative; width: 1920px; height: 1080px; flex: none; background: ${v.c?.bg}; color: ${v.c?.text}; box-sizing: border-box; padding: 18px 24px 0; display: flex; flex-direction: column; gap: 14px`)}>{v.showCongrats ? <><div style={css(`position: absolute; inset: 0; z-index: 5; background: ${v.c?.bg}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 28px; text-align: center`)}><svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke={v.c?.accent} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 16l20-8-8 20-3-9z" /></svg>
<span style={css(`font-size: 28px; letter-spacing: 0.12em; color: ${v.c?.accent}; font-weight: 600`)}>HERZLICHEN GLÜCKWUNSCH</span>
<span className="text-[120px] font-bold leading-[1] tracking-[-0.02em]">LMB</span>
<span className="text-[48px] font-semibold">Erster Alleinflug!</span>
<span style={css(`font-size: 26px; color: ${v.c?.muted}`)}>Heute 09:40 · D-EKAA · Platzrunden Piste 27</span>
<span style={css(`font-size: 18px; color: ${v.c?.muted}; margin-top: 24px`)}>Erscheint 30 Sekunden lang, danach wieder die Hauptseite</span></div></> : null}
<header className="h-21 flex-none flex items-center gap-6"><div className="flex items-center gap-4 w-155"><div style={css(`width: 56px; height: 56px; border-radius: 14px; border: 2px dashed ${v.c?.border}; display: flex; align-items: center; justify-content: center; font-size: 11px; color: ${v.c?.muted}; text-align: center; line-height: 1.2`)}>Logo</div>
<div className="flex flex-col gap-1"><span className="text-[26px] font-semibold tracking-[-0.01em]">Ihre Flugschule · Betrieb heute</span>
<span style={css(`font-size: 16px; color: ${v.c?.muted}`)}>Uetersen-Heist EDHE · Piste 09/27 · Uetersen Info 122,705</span></div></div>
<div className="flex-1 flex items-center justify-center gap-8"><div className="flex flex-col items-center"><span className="text-[56px] font-semibold leading-[1] tracking-[-0.02em]">10:42</span>
<span style={css(`font-size: 13px; color: ${v.c?.muted}; letter-spacing: 0.08em; margin-top: 4px`)}>ORTSZEIT</span></div>
<div className="flex flex-col items-center"><span style={css(`font-size: 56px; font-weight: 600; line-height: 1; letter-spacing: -0.02em; color: ${v.c?.accent}`)}>09:42</span>
<span style={css(`font-size: 13px; color: ${v.c?.muted}; letter-spacing: 0.08em; margin-top: 4px`)}>UTC</span></div>
<span style={css(`font-size: 20px; color: ${v.c?.muted}`)}>Di, 1. Dez. 2026</span></div>
<div className="w-155 flex justify-end gap-5.5">{liste(v.sun).map((s: any, i0: number) => (<div key={i0} className="flex flex-col items-end gap-0.5"><span style={css(`font-size: 12px; color: ${v.c?.muted}; letter-spacing: 0.06em`)}>{s?.label}</span>
<span className="text-[24px] font-semibold">{s?.time}</span></div>))}
<div style={css(`display: flex; flex-direction: column; align-items: flex-end; gap: 2px; padding-left: 22px; border-left: 1px solid ${v.c?.border}`)}><span style={css(`font-size: 12px; color: ${v.c?.muted}; letter-spacing: 0.06em`)}>BIS SONNENUNTERGANG</span>
<span style={css(`font-size: 24px; font-weight: 600; color: ${v.c?.accent}`)}>5:18 h</span></div></div></header>
{v.barNormal ? <><div style={css(`height: 60px; flex: none; display: flex; align-items: center; gap: 18px; padding: 0 20px; border-radius: 14px; background: ${v.c?.panel}; border: 1px solid ${v.c?.border}; box-sizing: border-box`)}><span style={css(`font-size: 20px; font-weight: 700; padding: 6px 14px; border-radius: 8px; background: ${v.c?.okSoft}; color: ${v.c?.ok}; letter-spacing: 0.04em`)}>VFR</span>
<span className="text-[22px] font-semibold">Jetzt gutes Flugwetter.</span>
<span style={css(`font-size: 20px; color: ${v.c?.muted}`)}>Ab 12 Uhr zeitweise Regen, Wolken ab 1.200 ft und Böen bis 22 kt.</span>
<span style={css(`margin-left: auto; font-size: 18px; font-weight: 600; padding: 6px 14px; border-radius: 8px; background: ${v.c?.accentSoft}; color: ${v.c?.accent}`)}>Piste 27 in Betrieb</span></div></> : null}
{v.barOverdue ? <><div style={css(`height: 60px; flex: none; display: flex; align-items: center; gap: 18px; padding: 0 20px; border-radius: 14px; background: ${v.c?.warnStrong}; color: var(--color-white); box-sizing: border-box`)}><span className="text-[20px] font-bold py-1.5 px-3.5 rounded-xl [background:rgba(255,255,255,0.2)] tracking-[0.04em]">ÜBERFÄLLIG</span>
<span className="text-[22px] font-bold">D-MHHE ist 12 Min. über der Zeit.</span>
<span className="text-[20px]">Rundflug PIL sollte um 10:30 zurück sein. Letzte Position: 4 NM südlich, 900 ft.</span>
<span className="ml-auto text-[18px] font-semibold">Büro ist informiert</span></div></> : null}
{v.barStorm ? <><div style={css(`height: 60px; flex: none; display: flex; align-items: center; gap: 18px; padding: 0 20px; border-radius: 14px; background: ${v.c?.warnStrong}; color: var(--color-white); box-sizing: border-box`)}><span className="text-[20px] font-bold py-1.5 px-3.5 rounded-xl [background:rgba(255,255,255,0.2)] tracking-[0.04em]">GEWITTER</span>
<span className="text-[22px] font-bold">Gewitter ab etwa 13 Uhr.</span>
<span className="text-[20px]">Zelle 15 NM südwestlich, zieht Richtung Platz. Alleinflüge und Überlandflüge mit dem Fluglehrer absprechen.</span></div></> : null}
<div className="h-143.5 flex-none grid [grid-template-columns:560px_720px_minmax(0,_1fr)] [grid-template-rows:minmax(0,_1fr)] gap-3.5"><div className="flex flex-col gap-3.5 min-w-0"><section style={css(`height: 236px; flex: none; border-radius: 14px; background: ${v.c?.panel}; border: 1px solid ${v.c?.border}; padding: 16px 20px; box-sizing: border-box; display: flex; flex-direction: column; gap: 8px`)}><div className="flex justify-between items-baseline"><h2 className="m-0 text-[18px] font-semibold">Wind am Platz</h2>
<span style={css(`font-size: 13px; color: ${v.c?.muted}`)}>Windmesser EDHE · vor 1 Min.</span></div>
<div className="flex gap-4.5 items-center flex-1"><svg width="186" height="186" viewBox="0 0 260 260" role="img" aria-label="Windrose: Wind aus 230 Grad, Piste 09/27"><circle cx="130" cy="130" r="112" fill={v.c?.panel2} stroke={v.c?.border} strokeWidth="2" />
<text x="130" y="34" textAnchor="middle" fontSize="18" fontWeight="600" fill={v.c?.muted}>N</text>
<text x="232" y="136" textAnchor="middle" fontSize="18" fontWeight="600" fill={v.c?.muted}>O</text>
<text x="130" y="240" textAnchor="middle" fontSize="18" fontWeight="600" fill={v.c?.muted}>S</text>
<text x="28" y="136" textAnchor="middle" fontSize="18" fontWeight="600" fill={v.c?.muted}>W</text>
<g transform="rotate(2 130 130)"><rect x="55" y="118" width="150" height="24" rx="3" fill={v.c?.runway} />
<text x="72" y="135" textAnchor="middle" fontSize="13" fontWeight="700" fill={v.c?.runwayText}>09</text>
<text x="188" y="135" textAnchor="middle" fontSize="13" fontWeight="700" fill={v.c?.runwayText}>27</text></g>
<line x1="53" y1="194" x2="160" y2="104" stroke={v.c?.accent} strokeWidth="7" strokeLinecap="round" />
<polygon points="172,94 154,98 166,112" fill={v.c?.accent} /></svg>
<div className="flex flex-col gap-2.5"><div className="flex items-baseline gap-2.5"><span className="text-[48px] font-semibold leading-[1]">230°</span>
<span className="text-[48px] font-semibold leading-[1]">12</span>
<span style={css(`font-size: 20px; color: ${v.c?.muted}`)}>kt</span></div>
<span style={css(`font-size: 20px; color: ${v.c?.caution}; font-weight: 600`)}>Böen 18 kt</span>
<div className="flex flex-col gap-1 text-[16px]"><span>Piste 27: Gegenwind 9 kt, Seitenwind 8 kt von links</span>
<span style={css(`color: ${v.c?.muted}`)}>Piste 09: Rückenwind 9 kt</span></div></div></div></section>
<section style={css(`height: 176px; flex: none; border-radius: 14px; background: ${v.c?.panel}; border: 1px solid ${v.c?.border}; padding: 14px 20px; box-sizing: border-box; display: flex; flex-direction: column; gap: 8px`)}><div className="flex justify-between items-baseline"><h2 className="m-0 text-[18px] font-semibold">Seitenwind-Check Piste 27</h2>
<span style={css(`font-size: 13px; color: ${v.c?.muted}`)}>Böe jetzt 12 kt · ab 12 Uhr 17 kt</span></div>
<div className="grid [grid-template-columns:minmax(0,_1fr)_80px_120px_120px] gap-y-1.5 gap-x-2.5 text-[16px] items-center"><span style={css(`font-size: 12px; color: ${v.c?.muted}; letter-spacing: 0.06em`)}>MUSTER</span>
<span style={css(`font-size: 12px; color: ${v.c?.muted}; letter-spacing: 0.06em`)}>LIMIT</span>
<span style={css(`font-size: 12px; color: ${v.c?.muted}; letter-spacing: 0.06em`)}>JETZT</span>
<span style={css(`font-size: 12px; color: ${v.c?.muted}; letter-spacing: 0.06em`)}>AB 12 UHR</span>
{liste(v.xwind).map((x: any, i0: number) => (<Fragment key={i0}><span className="font-semibold">{x?.type}</span>
<span style={css(`color: ${v.c?.muted}`)}>{x?.limit}</span>
<span style={css(x?.nowStyle)}>{x?.now}</span>
<span style={css(x?.laterStyle)}>{x?.later}</span></Fragment>))}</div></section>
<section style={css(`flex: 1; min-height: 0; border-radius: 14px; background: ${v.c?.panel}; border: 1px solid ${v.c?.border}; padding: 12px 20px; box-sizing: border-box; display: flex; flex-direction: column; gap: 8px; font-size: 13px; overflow: hidden`)}><div className="flex gap-2 flex-wrap"><span style={css(`font-size: 15px; font-weight: 600; padding: 4px 10px; border-radius: 6px; background: ${v.c?.cautionSoft}; color: ${v.c?.caution}`)}>Vergaservereisung: hohe Gefahr</span>
<span style={css(`font-size: 15px; font-weight: 600; padding: 4px 10px; border-radius: 6px; background: ${v.c?.okSoft}; color: ${v.c?.ok}`)}>Nebel: gering</span>
<span style={css(`font-size: 15px; font-weight: 600; padding: 4px 10px; border-radius: 6px; background: ${v.c?.panel2}; color: ${v.c?.text}`)}>0°-Grenze 3.000 ft</span></div>
<div style={css(`display: flex; gap: 16px; font-size: 15px; color: ${v.c?.muted}`)}><span>Sicht 10 km+</span>
<span>Wolken 1.800 / 3.500 ft</span>
<span>6° / Taupunkt 3°</span>
<span>QNH 1009</span></div>
<span style={css(`color: ${v.c?.muted}; font-family: ui-monospace, Menlo, monospace`)}>METAR EDDH 010920Z 23012G18KT 9999 FEW018 BKN035 06/03 Q1009</span></section></div>
<div className="flex flex-col gap-3.5 min-w-0"><section style={css(`height: 380px; flex: none; border-radius: 14px; background: ${v.c?.panel}; border: 1px solid ${v.c?.border}; padding: 14px 20px; box-sizing: border-box; display: flex; flex-direction: column; gap: 8px`)}><div className="flex justify-between items-baseline"><h2 className="m-0 text-[18px] font-semibold">Verkehr und Regenradar · 20 NM</h2>
<span style={css(`font-size: 13px; color: ${v.c?.muted}`)}>Radar läuft als Film: letzte 30 Min. · Verkehr alle 5 s</span></div>
<svg style={css(`border-radius: 10px; background: ${v.c?.map}`)} width="100%" height="290" viewBox="0 20 640 320" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Verkehrs- und Regenkarte rund um Uetersen">{liste(v.rain).map((r: any, i0: number) => (<ellipse key={i0} cx={r?.cx} cy={r?.cy} rx={r?.rx} ry={r?.ry} fill={r?.fill} opacity={r?.op} transform={`rotate(-30 ${r?.cx} ${r?.cy})`} />))}
<path d="M 660 262 Q 470 246 402 232 Q 350 224 320 214 Q 282 200 262 162 Q 248 130 236 106 Q 220 70 196 20" fill="none" stroke={v.c?.water} strokeWidth="16" strokeLinecap="round" />
<text x="228" y="196" fontSize="13" fill={v.c?.mapLabel} fontStyle="italic">Elbe</text>
<circle cx="320" cy="180" r="40" fill="none" stroke={v.c?.ring} strokeWidth="1.5" strokeDasharray="4 5" />
<circle cx="320" cy="180" r="80" fill="none" stroke={v.c?.ring} strokeWidth="1.5" strokeDasharray="4 5" />
<circle cx="320" cy="180" r="160" fill="none" stroke={v.c?.ring} strokeWidth="1.5" strokeDasharray="4 5" />
<text x="324" y="137" fontSize="11" fill={v.c?.mapLabel}>5 NM</text>
<text x="324" y="97" fontSize="11" fill={v.c?.mapLabel}>10 NM</text>
<text x="324" y="34" fontSize="11" fill={v.c?.mapLabel}>20 NM</text>
<circle cx="412" cy="182" r="58" fill="none" stroke={v.c?.ctr} strokeWidth="2" strokeDasharray="10 6" />
<text x="438" y="132" fontSize="12" fontWeight="600" fill={v.c?.ctr}>Hamburg CTR</text>
<rect x="398" y="178" width="28" height="7" rx="2" fill={v.c?.ctr} transform="rotate(-50 412 182)" />
<text x="420" y="204" fontSize="12" fill={v.c?.mapLabel}>EDDH</text>
<circle cx="330" cy="156" r="4" fill={v.c?.mapLabel} />
<text x="338" y="152" fontSize="11" fill={v.c?.mapLabel}>Ahrenlohe</text>
<rect x="306" y="177" width="28" height="7" rx="2" fill={v.c?.accent} />
<text x="300" y="200" fontSize="13" fontWeight="700" fill={v.c?.accent}>EDHE</text>
{liste(v.traffic).map((p: any, i0: number) => (<g key={i0} transform={`translate(${p?.x} ${p?.y})`}><g transform={`rotate(${p?.h})`}><path d="M0 -10 L7 8 L0 4 L-7 8 Z" fill={p?.color} /></g>
<text x="11" y="-6" fontSize="12" fontWeight={p?.weight} fill={p?.labelColor}>{p?.label}</text></g>))}</svg>
<div style={css(`display: flex; gap: 22px; font-size: 14px; color: ${v.c?.muted}`)}><span className="flex items-center gap-1.5"><span style={css(`width: 10px; height: 10px; border-radius: 5px; background: ${v.c?.accent}`)} />
Eigene Flotte</span>
<span className="flex items-center gap-1.5"><span style={css(`width: 10px; height: 10px; border-radius: 5px; background: ${v.c?.adsb}`)} />
ADS-B</span>
<span className="flex items-center gap-1.5"><span style={css(`width: 10px; height: 10px; border-radius: 5px; background: ${v.c?.flarm}`)} />
FLARM</span>
<span className="flex items-center gap-1.5"><span style={css(`width: 14px; height: 10px; border-radius: 5px; background: ${v.c?.rain}`)} />
Regen</span>
<span className="ml-auto">Nicht jeder Verkehr ist sichtbar</span></div></section>
<section style={css(`flex: 1; min-height: 0; border-radius: 14px; background: ${v.c?.panel}; border: 1px solid ${v.c?.border}; padding: 14px 20px; box-sizing: border-box; display: flex; flex-direction: column; gap: 10px`)}><div className="flex justify-between items-baseline"><h2 className="m-0 text-[18px] font-semibold">Die nächsten Stunden</h2>
<span style={css(`font-size: 13px; color: ${v.c?.muted}`)}>aus TAF Hamburg, Ortszeit</span></div>
<div className="grid [grid-template-columns:repeat(7,_minmax(0,_1fr))] gap-2 flex-1">{liste(v.hours).map((h: any, i0: number) => (<div key={i0} style={css(h?.box)}><span className="text-[18px] font-semibold">{h?.time}</span>
{" "}
<span style={css(h?.chip)}>{h?.cat}</span>
{" "}
<span style={css(`font-size: 13px; color: ${v.c?.muted}`)}>{h?.wind}</span></div>))}</div></section></div>
<section style={css(`min-width: 0; border-radius: 14px; background: ${v.c?.panel}; border: 1px solid ${v.c?.border}; padding: 14px 20px; box-sizing: border-box; display: flex; flex-direction: column; gap: 4px`)}><div className="flex justify-between items-baseline mb-1"><h2 className="m-0 text-[18px] font-semibold">Flotte</h2>
<span style={css(`font-size: 13px; color: ${v.c?.muted}`)}>{v.fleetSub}</span></div>
{liste(v.fleet).map((f: any, i0: number) => (<div key={i0} style={css(`flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 2px; border-top: 1px solid ${v.c?.border}; padding: 3px 0`)}><div className="flex items-center gap-3"><span className="text-[22px] font-bold tracking-[0.01em]">{f?.reg}</span>
<span style={css(`font-size: 15px; color: ${v.c?.muted}`)}>{f?.type}</span>
<span style={css(f?.pill)}>{f?.status}</span></div>
<span className="text-[15px]">{f?.line}</span>
{f?.showMaint ? <><span style={css(f?.maintStyle)}>{f?.maint}</span></> : null}
{f?.showExtra ? <><span style={css(f?.extraStyle)}>{f?.extra}</span></> : null}</div>))}</section></div>
<div className="h-58.5 flex-none grid [grid-template-columns:minmax(0,_1fr)_420px] gap-3.5"><section style={css(`min-width: 0; border-radius: 14px; background: ${v.c?.panel}; border: 1px solid ${v.c?.border}; padding: 12px 20px; box-sizing: border-box; display: flex; flex-direction: column; gap: 6px`)}><div className="flex justify-between items-baseline"><h2 className="mr-3 ml-0 mt-0 mb-0 text-[18px] font-semibold">Tagesplan</h2>
<span style={css(`font-size: 13px; color: ${v.c?.muted}`)}>{v.planSub}</span>
<div className="ml-auto flex items-center gap-2"><span style={css(`font-size: 14px; font-weight: 600; color: ${v.c?.ok}`)}>{v.freeLabel}</span>
{liste(v.freeSlots).map((s: any, i0: number) => (<span key={i0} style={css(`font-size: 14px; font-weight: 600; padding: 3px 10px; border-radius: 6px; background: ${v.c?.okSoft}; color: ${v.c?.ok}`)}>{s?.text}</span>))}</div></div>
<div className="grid [grid-template-columns:130px_minmax(0,_1fr)] gap-y-0 gap-x-3"><span />
<div className="relative h-4.5">{liste(v.hourTicks).map((t: any, i0: number) => (<span key={i0} style={css(`position: absolute; left: ${t?.left}%; transform: translateX(-50%); font-size: 12px; color: ${v.c?.muted}`)}>{t?.label}</span>))}</div></div>
<div className="flex flex-col gap-1.25 flex-1">{liste(v.plan).map((r: any, i0: number) => (<div key={i0} className="grid [grid-template-columns:130px_minmax(0,_1fr)] gap-y-0 gap-x-3 flex-1 items-stretch"><span className="text-[15px] font-semibold flex items-center">{r?.reg}</span>
<div style={css(`position: relative; border-radius: 6px; background: ${v.c?.panel2}; overflow: hidden`)}><div style={css(`position: absolute; left: 0; top: 0; bottom: 0; width: 5.8%; background: ${v.c?.night}`)} />
<div style={css(`position: absolute; left: 96.9%; top: 0; bottom: 0; right: 0; background: ${v.c?.night}`)} />
{liste(r?.blocks).map((b: any, i1: number) => (<div key={i1} style={css(b?.style)}>{b?.label}</div>))}
<div style={css(`position: absolute; left: 90%; top: 0; bottom: 0; border-left: 2px dashed ${v.c?.muted}; opacity: 0.6`)} />
<div style={css(`position: absolute; left: 37%; top: 0; bottom: 0; width: 3px; background: ${v.c?.warn}`)} /></div></div>))}</div></section>
<section style={css(`border-radius: 14px; background: ${v.c?.panel}; border: 1px solid ${v.c?.border}; padding: 14px 20px; box-sizing: border-box; display: flex; gap: 16px`)}><div className="flex-1 flex flex-col gap-1.75 text-[15px] min-w-0"><h2 className="mx-0 mt-0 mb-0.5 text-[18px] font-semibold">Platz heute</h2>
<span>Piste 27 · Gras · 1.100 m</span>
<span>Platzbetrieb bis 16:30</span>
<span style={css(`color: ${v.c?.caution}`)}>NOTAM: Kran 2 NM östlich, bis 300 ft (Beispiel)</span>
<span style={css(`color: ${v.c?.muted}`)}>Tankstelle ab 14 Uhr zu</span></div>
<div className="w-31 flex flex-col items-center gap-1.5 flex-none"><div style={css(`width: 112px; height: 112px; border-radius: 10px; border: 2px dashed ${v.c?.border}; display: flex; align-items: center; justify-content: center; font-size: 13px; color: ${v.c?.muted}`)}>QR-Code</div>
<span style={css(`font-size: 13px; text-align: center; line-height: 1.3; color: ${v.c?.muted}`)}>{v.qrText}</span></div></section></div>
<div style={css(`height: 52px; flex: none; margin: 0 -24px; background: ${v.c?.tickerBg}; color: ${v.c?.tickerText}; display: flex; align-items: center; overflow: hidden; font-size: 20px`)}><div className="wd-tick">{liste(v.ticker).map((m: any, i0: number) => (<span key={i0} className="whitespace-nowrap flex items-center gap-3.5"><span style={css(`width: 8px; height: 8px; border-radius: 4px; background: ${v.c?.accent}`)} />
{m?.text}</span>))}</div></div></div></div>
</>
    );
  }
}
