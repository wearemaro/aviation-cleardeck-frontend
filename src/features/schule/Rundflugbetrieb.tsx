// @ts-nocheck – Prototyp-Logik aus den Entwürfen, bewusst ohne strenge Typen
"use client";

import { Fragment } from "react";
import { css, liste } from "./Seite";
import { Verweis } from "./Verweis";
import { Gemeinsam } from "./gemeinsam";

export default class Rundflugbetrieb extends Gemeinsam {
  renderVals() {
    const theme = (this.state && this.state.theme) || 'tag';
    const dark = theme === 'nacht';
    const L = {
      bg: 'var(--color-well)', panel: 'var(--color-white)', panel2: 'var(--color-paper)', border: 'var(--color-line)', text: 'var(--color-night)', muted: 'var(--color-mute)',
      accent: 'var(--color-sky-600)', accentSoft: 'var(--color-sky-soft)', ok: 'var(--color-ok)', okSoft: 'var(--color-ok-soft)', caution: 'var(--color-warn)', cautionSoft: 'var(--color-warn-soft)',
      warn: 'var(--color-bad)', warnSoft: 'var(--color-bad-soft)', rund: '#86540F', rundSoft: '#FAEEDA', tickerBg: 'var(--color-ink)', tickerText: 'var(--color-well)'
    };
    const D = {
      bg: 'var(--color-night)', panel: 'var(--color-night-2)', panel2: 'var(--color-night-3)', border: 'var(--color-night-line)', text: '#E8ECF1', muted: '#A0AAB8',
      accent: 'var(--color-sky)', accentSoft: 'rgba(67,195,200,0.16)', ok: '#46D18A', okSoft: 'rgba(70,209,138,0.15)', caution: '#F5B544', cautionSoft: 'rgba(245,181,68,0.15)',
      warn: '#FF6F62', warnSoft: 'rgba(255,111,98,0.16)', rund: '#E8B26A', rundSoft: 'rgba(232,178,106,0.16)', tickerBg: 'var(--color-night-3)', tickerText: '#E8ECF1'
    };
    const c = dark ? D : L;
    const btn = (on) => 'height: 32px; padding: 0 12px; border-radius: 6px; font-size: 13px; cursor: pointer; border: 1px solid ' + (on ? '#E8EAED' : 'var(--color-night-line)') + '; background: ' + (on ? '#E8EAED' : 'transparent') + '; color: ' + (on ? 'var(--color-ink)' : 'var(--color-paper)');
    const themeBtns = [{ id: 'tag', label: 'Tag' }, { id: 'nacht', label: 'Nacht' }]
      .map((b) => ({ ...b, style: btn(theme === b.id), pick: () => this.setState({ theme: b.id }) }));

    const col = { ok: [c.okSoft, c.ok], air: [c.accentSoft, c.accent], caution: [c.cautionSoft, c.caution], warn: [c.warnSoft, c.warn], muted: [c.panel2, c.muted] };
    const chip = (k, size) => 'font-size: ' + (size || 16) + 'px; font-weight: 600; padding: 5px 12px; border-radius: 8px; background: ' + col[k][0] + '; color: ' + col[k][1] + '; justify-self: start';
    const txt = (k) => 'font-size: 16px; font-weight: 600; color: ' + col[k][1];

    const inAir = [
      { reg: 'D-EKAB · C172', state: 'In der Luft', k: 'air', guests: 'Anna K. + 2', detail: 'Hamburg-Rundflug · Landung ca. 13:45' },
      { reg: 'D-MHHE · C42', state: 'Pause', k: 'muted', guests: 'Gelandet 13:15', detail: 'Nächster Start 14:00' },
      { reg: 'D-EFHB · PA-28', state: 'Bereit', k: 'ok', guests: 'Erster Start 14:00', detail: 'Pilot ALT ab 13:45' }
    ].map((a) => ({ ...a, pill: chip(a.k, 15), box: 'border-radius: 14px; background: ' + c.panel + '; border: 1px solid ' + c.border + '; padding: 14px 18px; box-sizing: border-box; display: flex; flex-direction: column; gap: 6px' }));

    const next = [
      { time: '14:00', delay: 'pünktlich', dk: 'ok', guests: 'Erik D.', product: 'Schnupperflug · 30 Min. · selbst steuern', plane: 'D-MHHE', call: 'Bitte zum Briefing', ck: 'air' },
      { time: '14:00', delay: 'pünktlich', dk: 'ok', guests: 'Kai B. + 2', product: 'Hamburg-Hafen · 45 Min.', plane: 'D-EFHB', call: 'Bitte bereithalten', ck: 'ok' },
      { time: '14:15', delay: 'statt 14:05', dk: 'caution', guests: 'Jonas M. + 1', product: 'Elbe und Altes Land · 30 Min.', plane: 'D-EKAB', call: 'Bitte am Empfang melden', ck: 'warn' }
    ].map((n) => ({ ...n, delayStyle: txt(n.dk), callStyle: chip(n.ck, 18) }));

    const later = [
      { time: '14:50', guests: 'Mia L. + 2', product: 'Hamburg-Hafen · 45 Min.', plane: 'D-EKAB', call: 'Bitte 14:35 melden', ck: 'muted' },
      { time: '15:00', guests: 'Nina F. + 1', product: 'Elbe · 30 Min.', plane: 'D-EFHB', call: 'Eingecheckt', ck: 'ok' },
      { time: '15:20', guests: 'Sophie N.', product: 'Sonnenuntergangsflug · 30 Min.', plane: 'D-MHHE', call: 'Bitte 15:05 melden', ck: 'muted' }
    ].map((l) => ({ ...l, callStyle: chip(l.ck, 15) }));

    const pilots = [
      { code: 'HEN', info: 'D-EKAB · seit 09:30 · 4 Flüge', state: 'Pause 14:45–15:00', k: 'caution' },
      { code: 'PIL', info: 'D-MHHE · seit 10:00 · 4 Flüge', state: 'Pause bis 13:50', k: 'muted' },
      { code: 'ALT', info: 'D-EFHB · Dienst ab 13:45', state: 'Noch nicht da', k: 'warn' }
    ].map((p) => ({ ...p, style: txt(p.k) }));

    const planes = [
      { reg: 'D-EKAB', fuel: 'Nach Landung tanken (+10 Min.)', fk: 'caution', delay: '+10 Min.', dk: 'caution' },
      { reg: 'D-MHHE', fuel: 'In der Pause getankt', fk: 'ok', delay: 'pünktlich', dk: 'ok' },
      { reg: 'D-EFHB', fuel: 'Voll · reicht für 3 Flüge', fk: 'ok', delay: 'pünktlich', dk: 'ok' }
    ].map((p) => ({ ...p, fuelStyle: 'color: ' + col[p.fk][1], delayStyle: txt(p.dk) }));

    const blk = (s, e, label, k) => ({
      label,
      style: 'position: absolute; top: 3px; bottom: 3px; left: ' + ((s - 10) / 6 * 100) + '%; width: calc(' + ((e - s) / 6 * 100) + '% - 3px); border-radius: 5px; box-sizing: border-box; padding: 0 8px; display: flex; align-items: center; font-size: 13px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; ' +
        (k === 'done' ? 'background: ' + c.rundSoft + '; color: ' + c.rund + '; border: 1px solid ' + c.rund + '; opacity: 0.45'
          : k === 'now' ? 'background: ' + c.accent + '; color: ' + c.panel + '; border: 1px solid ' + c.accent
          : k === 'pause' ? 'background: transparent; color: ' + c.muted + '; border: 1px dashed ' + c.muted
          : 'background: ' + c.rundSoft + '; color: ' + c.rund + '; border: 1px solid ' + c.rund)
    });
    const rows = [
      { reg: 'D-EKAB', blocks: [blk(10, 10.75, 'Sabine R. + 2', 'done'), blk(11, 11.5, 'Peter W. + 1', 'done'), blk(11.75, 12.5, 'Clara H. + 2', 'done'), blk(12.83, 13.75, 'Anna K. + 2', 'now'), blk(14.25, 14.75, 'Jonas M. + 1', 'plan'), blk(14.83, 15.58, 'Mia L. + 2', 'plan')] },
      { reg: 'D-MHHE', blocks: [blk(10.5, 11, 'Hans G.', 'done'), blk(11.25, 11.75, 'Lena P.', 'done'), blk(12, 12.5, 'Ole J.', 'done'), blk(12.75, 13.25, 'Fatma Y.', 'done'), blk(13.33, 13.83, 'Pause', 'pause'), blk(14, 14.5, 'Erik D.', 'plan'), blk(15.33, 15.83, 'Sophie N.', 'plan')] },
      { reg: 'D-EFHB', blocks: [blk(14, 14.75, 'Kai B. + 2', 'plan'), blk(15, 15.5, 'Nina F. + 1', 'plan')] }
    ];
    const ticks = [];
    for (let h = 10; h <= 16; h++) ticks.push({ label: h + ' Uhr', left: (h - 10) / 6 * 100 });

    const t = [
      'Bitte 15 Minuten vor Ihrem Termin am Empfang melden',
      'Gutscheine für Rundflüge gibt es auch als Geschenk – fragen Sie am Empfang',
      'Fotos im Cockpit sind ausdrücklich erwünscht',
      'Bei Wetteränderungen rufen wir Sie persönlich an',
      'Schnupperflug: einmal selbst am Steuer sitzen'
    ];
    const ticker = t.concat(t).map((text) => ({ text }));

    return { c, themeBtns, inAir, next, later, pilots, planes, rows, ticks, ticker };
  }

  render() {
    const v = this.renderVals();
    return (
<>
<div className="w-480 h-284 flex flex-col overflow-hidden"><div className="h-14 flex-none bg-night text-paper flex items-center gap-5 py-0 px-6 text-[14px]"><Verweis className="h-8 py-0 px-3 rounded-[6px] text-[13px] border border-night-line text-paper no-underline flex items-center" href="/app/kalender">‹ Zurück zum Kalender</Verweis>
<span className="text-grey">Wanddisplay · Rundflugbetrieb am Wochenende · Beispieldaten</span>
<div className="ml-auto flex items-center gap-1.5"><span className="text-grey mr-1">Modus</span>
<Verweis className="h-8 py-0 px-3 rounded-[6px] text-[13px] border border-night-line text-paper no-underline flex items-center" href="/wanddisplay">Normalbetrieb</Verweis>
<span className="h-8 py-0 px-3 rounded-[6px] text-[13px] border border-[#E8EAED] bg-[#E8EAED] text-ink flex items-center">Rundflugbetrieb</span>
<span className="text-grey mr-1 ml-4.5 mt-0 mb-0">Design</span>
{liste(v.themeBtns).map((b: any, i0: number) => (<button key={i0} style={css(b?.style)} onClick={b?.pick}>{b?.label}</button>))}</div></div>
<div style={css(`width: 1920px; height: 1080px; flex: none; background: ${v.c?.bg}; color: ${v.c?.text}; box-sizing: border-box; padding: 18px 24px 0; display: flex; flex-direction: column; gap: 14px`)}><header className="h-21 flex-none flex items-center gap-6"><div className="flex items-center gap-4 flex-1"><div style={css(`width: 56px; height: 56px; border-radius: 14px; border: 2px dashed ${v.c?.border}; display: flex; align-items: center; justify-content: center; font-size: 11px; color: ${v.c?.muted}`)}>Logo</div>
<div className="flex flex-col gap-1"><span className="text-[30px] font-semibold tracking-[-0.01em]">Willkommen zum Rundflug!</span>
<span style={css(`font-size: 17px; color: ${v.c?.muted}`)}>Bitte melden Sie sich 15 Minuten vor Ihrem Termin am Empfang.</span></div></div>
<div className="flex flex-col items-center"><span className="text-[60px] font-semibold leading-[1] tracking-[-0.02em]">13:20</span>
<span style={css(`font-size: 15px; color: ${v.c?.muted}; margin-top: 4px`)}>Samstag, 5. Dezember</span></div>
<div className="flex-1 flex justify-end gap-5.5"><div className="flex flex-col items-end gap-0.5"><span style={css(`font-size: 12px; color: ${v.c?.muted}; letter-spacing: 0.06em`)}>WIND</span>
<span className="text-[24px] font-semibold">250° · 8 kt</span></div>
<div className="flex flex-col items-end gap-0.5"><span style={css(`font-size: 12px; color: ${v.c?.muted}; letter-spacing: 0.06em`)}>SICHT</span>
<span className="text-[24px] font-semibold">10 km+</span></div>
<div className="flex flex-col items-end gap-0.5"><span style={css(`font-size: 12px; color: ${v.c?.muted}; letter-spacing: 0.06em`)}>SONNENUNTERGANG</span>
<span className="text-[24px] font-semibold">15:58</span></div></div></header>
<div style={css(`height: 60px; flex: none; display: flex; align-items: center; gap: 18px; padding: 0 20px; border-radius: 14px; background: ${v.c?.panel}; border: 1px solid ${v.c?.border}; box-sizing: border-box`)}><span style={css(`font-size: 20px; font-weight: 700; padding: 6px 14px; border-radius: 8px; background: ${v.c?.okSoft}; color: ${v.c?.ok}; letter-spacing: 0.04em`)}>VFR</span>
<span className="text-[22px] font-semibold">Alle Rundflüge finden heute statt.</span>
<span style={css(`font-size: 20px; color: ${v.c?.muted}`)}>Klare Sicht über Hamburg und der Elbe.</span>
<span style={css(`margin-left: auto; font-size: 18px; font-weight: 600; padding: 6px 14px; border-radius: 8px; background: ${v.c?.cautionSoft}; color: ${v.c?.caution}`)}>Zurzeit ca. 10 Min. Verspätung bei D-EKAB</span></div>
<div className="h-153.5 flex-none grid [grid-template-columns:minmax(0,_1fr)_528px] gap-3.5"><div className="flex flex-col gap-3.5 min-w-0"><section className="h-37.5 flex-none grid [grid-template-columns:repeat(3,_minmax(0,_1fr))] gap-3.5">{liste(v.inAir).map((a: any, i0: number) => (<div key={i0} style={css(a?.box)}><div className="flex items-center gap-2.5"><span style={css(a?.pill)}>{a?.state}</span>
<span style={css(`font-size: 16px; color: ${v.c?.muted}; margin-left: auto`)}>{a?.reg}</span></div>
<span className="text-[24px] font-semibold">{a?.guests}</span>
{" "}
<span style={css(`font-size: 16px; color: ${v.c?.muted}`)}>{a?.detail}</span></div>))}</section>
<section style={css(`height: 262px; flex: none; border-radius: 14px; background: ${v.c?.panel}; border: 2px solid ${v.c?.accent}; padding: 14px 22px; box-sizing: border-box; display: flex; flex-direction: column; gap: 6px`)}><h2 style={css(`margin: 0 0 4px; font-size: 20px; font-weight: 600; color: ${v.c?.accent}`)}>Als Nächstes</h2>
{liste(v.next).map((n: any, i0: number) => (<div key={i0} style={css(`flex: 1; display: grid; grid-template-columns: 150px minmax(0, 1fr) 210px 280px; gap: 16px; align-items: center; border-top: 1px solid ${v.c?.border}`)}><div className="flex flex-col"><span className="text-[34px] font-bold leading-[1.1]">{n?.time}</span>
<span style={css(n?.delayStyle)}>{n?.delay}</span></div>
<div className="flex flex-col gap-0.5 min-w-0"><span className="text-[28px] font-semibold">{n?.guests}</span>
<span style={css(`font-size: 17px; color: ${v.c?.muted}`)}>{n?.product}</span></div>
<span style={css(`font-size: 20px; color: ${v.c?.muted}`)}>{n?.plane}</span>
<span style={css(n?.callStyle)}>{n?.call}</span></div>))}</section>
<section style={css(`flex: 1; min-height: 0; border-radius: 14px; background: ${v.c?.panel}; border: 1px solid ${v.c?.border}; padding: 12px 22px; box-sizing: border-box; display: flex; flex-direction: column; gap: 4px`)}><h2 className="mx-0 mt-0 mb-0.5 text-[18px] font-semibold">Später heute</h2>
{liste(v.later).map((l: any, i0: number) => (<div key={i0} style={css(`flex: 1; display: grid; grid-template-columns: 150px minmax(0, 1fr) 210px 280px; gap: 16px; align-items: center; border-top: 1px solid ${v.c?.border}; font-size: 19px`)}><span className="font-semibold">{l?.time}</span>
<span>{l?.guests}{" "}
<span style={css(`color: ${v.c?.muted}`)}>{"· "}{l?.product}</span></span>
<span style={css(`color: ${v.c?.muted}`)}>{l?.plane}</span>
<span style={css(l?.callStyle)}>{l?.call}</span></div>))}</section></div>
<section style={css(`min-width: 0; border-radius: 14px; background: ${v.c?.panel}; border: 1px solid ${v.c?.border}; box-sizing: border-box; display: flex; flex-direction: column; overflow: hidden`)}><div style={css(`padding: 12px 20px; background: ${v.c?.panel2}; border-bottom: 1px solid ${v.c?.border}; display: flex; align-items: baseline; justify-content: space-between`)}><h2 className="m-0 text-[20px] font-semibold">Für das Büro</h2>
<span style={css(`font-size: 14px; color: ${v.c?.muted}`)}>14 Flüge · 7 erledigt</span></div>
<div className="py-3 px-5 flex flex-col gap-3.5 flex-1"><div className="flex flex-col gap-1.5"><span style={css(`font-size: 13px; color: ${v.c?.muted}; letter-spacing: 0.06em`)}>CHECK-IN</span>
<div className="flex gap-2.5 items-baseline"><span className="text-[30px] font-bold">3 von 4</span>
<span style={css(`font-size: 16px; color: ${v.c?.muted}`)}>Gruppen bis 15 Uhr sind da</span></div>
<span style={css(`font-size: 16px; font-weight: 600; padding: 6px 10px; border-radius: 6px; background: ${v.c?.warnSoft}; color: ${v.c?.warn}`)}>Jonas M. + 1 (ca. 14:15) noch nicht da · anrufen</span></div>
<div style={css(`display: flex; flex-direction: column; gap: 6px; border-top: 1px solid ${v.c?.border}; padding-top: 12px`)}><span style={css(`font-size: 13px; color: ${v.c?.muted}; letter-spacing: 0.06em`)}>PILOTEN</span>
{liste(v.pilots).map((p: any, i0: number) => (<div key={i0} className="grid [grid-template-columns:64px_minmax(0,_1fr)_auto] gap-2.5 items-baseline text-[16px]"><span className="font-bold">{p?.code}</span>
<span style={css(`color: ${v.c?.muted}`)}>{p?.info}</span>
<span style={css(p?.style)}>{p?.state}</span></div>))}</div>
<div style={css(`display: flex; flex-direction: column; gap: 6px; border-top: 1px solid ${v.c?.border}; padding-top: 12px`)}><span style={css(`font-size: 13px; color: ${v.c?.muted}; letter-spacing: 0.06em`)}>TANKEN UND VERZUG</span>
{liste(v.planes).map((p: any, i0: number) => (<div key={i0} className="grid [grid-template-columns:84px_minmax(0,_1fr)_auto] gap-2.5 items-baseline text-[16px]"><span className="font-bold">{p?.reg}</span>
<span style={css(p?.fuelStyle)}>{p?.fuel}</span>
<span style={css(p?.delayStyle)}>{p?.delay}</span></div>))}</div>
<div style={css(`margin-top: auto; font-size: 16px; padding: 8px 10px; border-radius: 6px; background: ${v.c?.panel2}`)}>Letzter Start für 30-Min.-Flüge:{" "}
<strong>15:20</strong></div></div></section></div>
<section style={css(`height: 186px; flex: none; border-radius: 14px; background: ${v.c?.panel}; border: 1px solid ${v.c?.border}; padding: 12px 20px; box-sizing: border-box; display: flex; flex-direction: column; gap: 6px`)}><div className="grid [grid-template-columns:130px_minmax(0,_1fr)] gap-y-0 gap-x-3"><h2 className="m-0 text-[18px] font-semibold">Ablauf</h2>
<div className="relative h-5">{liste(v.ticks).map((t: any, i0: number) => (<span key={i0} style={css(`position: absolute; left: ${t?.left}%; transform: translateX(-50%); font-size: 13px; color: ${v.c?.muted}`)}>{t?.label}</span>))}</div></div>
<div className="flex flex-col gap-1.5 flex-1">{liste(v.rows).map((r: any, i0: number) => (<div key={i0} className="grid [grid-template-columns:130px_minmax(0,_1fr)] gap-y-0 gap-x-3 flex-1"><span className="text-[16px] font-semibold flex items-center">{r?.reg}</span>
<div style={css(`position: relative; border-radius: 6px; background: ${v.c?.panel2}; overflow: hidden`)}>{liste(r?.blocks).map((b: any, i1: number) => (<div key={i1} style={css(b?.style)}>{b?.label}</div>))}
<div style={css(`position: absolute; left: 99.4%; top: 0; bottom: 0; border-left: 2px dashed ${v.c?.muted}; opacity: 0.6`)} />
<div style={css(`position: absolute; left: 55.6%; top: 0; bottom: 0; width: 3px; background: ${v.c?.warn}`)} /></div></div>))}</div></section>
<div style={css(`height: 52px; flex: none; margin: 0 -24px; background: ${v.c?.tickerBg}; color: ${v.c?.tickerText}; display: flex; align-items: center; overflow: hidden; font-size: 20px`)}><div className="rf-tick">{liste(v.ticker).map((m: any, i0: number) => (<span key={i0} className="whitespace-nowrap flex items-center gap-3.5"><span style={css(`width: 8px; height: 8px; border-radius: 4px; background: ${v.c?.accent}`)} />
{m?.text}</span>))}</div></div></div></div>
</>
    );
  }
}
