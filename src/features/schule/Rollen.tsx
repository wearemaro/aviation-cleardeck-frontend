// @ts-nocheck – Prototyp-Logik aus den Entwürfen, bewusst ohne strenge Typen
"use client";

import { Fragment } from "react";
import { css, liste } from "./Seite";
import { Verweis } from "./Verweis";
import { Gemeinsam } from "./gemeinsam";

export default class Rollen extends Gemeinsam {
  constructor(props) {
    super(props);
    this.state = {
      role: 'fi', who: 'ABG', fragen: false, q: null, toast: '',
      perms: {
        buero: ['book', 'manage', 'enter', 'teach', 'students', 'rf', 'people', 'admin'],
        fi: ['book', 'manage', 'enter', 'teach', 'students', 'rf'],
        rf: ['enter', 'rf'],
        schueler: ['book', 'enter'],
        charter: ['book', 'enter']
      },
      pr: { BLA: ['buero'], ABG: ['fi', 'charter'], JKR: ['fi', 'rf'], OPE: ['fi', 'rf'], MWI: ['rf'], FOH: ['charter'], SNO: ['schueler'], TBR: ['schueler'], PWE: ['schueler'] },
      pq: { BLA: [], ABG: ['FI(A)', 'SEP', 'UL'], JKR: ['FI(A)', 'CPL', 'SEP', 'UL'], OPE: ['FI(A)', 'CPL', 'SEP', 'UL'], MWI: ['CPL', 'SEP', 'UL'], FOH: ['SEP'], SNO: [], TBR: [], PWE: [] }
    };
  }

  renderVals() {
    const S = this.state;
    const set = (o) => () => this.setState(Object.assign({ toast: '' }, o));
    const marker = (num) => ({ num: num, pick: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ fragen: true, q: num }); }, style: 'height:20px;padding:0 7px;border-radius:12px;background:' + (S.q === num ? 'var(--color-sky-600)' : 'var(--color-night)') + ';color:var(--color-white);font-size:11px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;' });
    const M = (arr) => (S.fragen ? arr.map(marker) : []);

    const ROLES = [['buero', 'Büro / Leitung', 'Darf alles.'], ['fi', 'Fluglehrer', 'Unterrichtet, bucht für Schüler und bestätigt Buchungen.'], ['rf', 'Rundflugpilot', 'Fliegt Rund- und Schnupperflüge, sonst nichts.'], ['schueler', 'Flugschüler', 'Bucht seine Flüge und sieht seine Ausbildung.'], ['charter', 'Charterpilot', 'Bucht und fliegt Flugzeuge der Flugschule.']];
    const RN = {}; ROLES.forEach((r) => { RN[r[0]] = r[1]; });
    const RIGHTS = [
      ['book', 'Selbst buchen', []],
      ['manage', 'Für andere buchen und Buchungen bestätigen', []],
      ['enter', 'Flüge eintragen und Mängel melden', []],
      ['teach', 'Schulungen bewerten und Alleinflüge freigeben', []],
      ['students', 'Schüler und ihren Ausbildungsstand sehen', []],
      ['rf', 'Rund- und Schnupperflüge fliegen', []],
      ['people', 'Personen, Nachweise und Mitarbeiter verwalten', []],
      ['admin', 'Abrechnung, Einstellungen und Protokoll', []]
    ];
    const P = { BLA: 'Birte Lange', ABG: 'Anna Berg', JKR: 'Jonas Kröger', OPE: 'Ole Peters', MWI: 'Malte Wiese', FOH: 'Frank Ohm', SNO: 'Sara Nolte', TBR: 'Tim Brandt', PWE: 'Paul Weber' };
    const order = Object.keys(P);

    const pill = (on) => 'min-height:40px;padding:0 16px;border-radius:999px;font-size:14px;cursor:pointer;' + (on ? 'background:var(--color-night);color:var(--color-white);border:1px solid var(--color-night);font-weight:500;' : 'background:var(--color-white);color:var(--color-ink);border:1px solid var(--color-line-2);');
    const roleTabs = ROLES.map((r) => ({ label: r[1], on: S.role === r[0] ? 'true' : 'false', style: pill(S.role === r[0]), pick: set({ role: r[0], who: order.filter((k) => S.pr[k].indexOf(r[0]) >= 0)[0] || S.who }) }));

    const cur = S.perms[S.role];
    const toggle = (k) => () => { const nx = cur.indexOf(k) >= 0 ? cur.filter((x) => x !== k) : cur.concat([k]); const p = Object.assign({}, S.perms); p[S.role] = nx; this.setState({ perms: p, toast: '' }); };
    const rd = ROLES.filter((r) => r[0] === S.role)[0];
    const role = {
      label: rd[1], desc: rd[2],
      rights: RIGHTS.map((x) => { const on = cur.indexOf(x[0]) >= 0; return {
        label: x[1], markers: M(x[2]), on: on ? 'true' : 'false', pick: toggle(x[0]),
        row: 'display:flex;align-items:center;gap:12px;width:100%;min-height:52px;padding:0 20px;border:0;border-bottom:1px solid var(--color-line);background:var(--color-white);font-size:14px;color:' + (on ? 'var(--color-ink)' : 'var(--color-mute)') + ';cursor:pointer;',
        track: 'flex:0 0 44px;height:26px;border-radius:16px;position:relative;background:' + (on ? 'var(--color-sky-600)' : 'var(--color-grey-2)') + ';',
        knob: 'position:absolute;top:3px;left:' + (on ? '21px' : '3px') + ';width:20px;height:20px;border-radius:50%;background:var(--color-white);box-shadow:0 1px 2px rgba(0,0,0,0.2);' }; }),
      people: order.filter((k) => S.pr[k].indexOf(S.role) >= 0).map((k) => ({ label: P[k], pick: set({ who: k }),
        style: 'min-height:34px;padding:0 12px;border-radius:999px;font-size:13px;cursor:pointer;' + (S.who === k ? 'background:var(--color-sky-soft);color:var(--color-sky-ink);border:1px solid var(--color-sky-line);font-weight:500;' : 'background:var(--color-white);color:var(--color-ink);border:1px solid var(--color-line-2);') }))
    };

    const w = S.who;
    const chip = (on) => 'min-height:36px;padding:0 12px;border-radius:999px;font-size:13px;cursor:pointer;' + (on ? 'background:var(--color-night);color:var(--color-white);border:1px solid var(--color-night);' : 'background:var(--color-white);color:var(--color-ink-2);border:1px solid var(--color-line-2);');
    const flip = (list, v) => (list.indexOf(v) >= 0 ? list.filter((x) => x !== v) : list.concat([v]));
    const roleChips = ROLES.map((r) => { const on = S.pr[w].indexOf(r[0]) >= 0; return { label: r[1], on: on ? 'true' : 'false', style: chip(on), pick: () => { const pr = Object.assign({}, S.pr); pr[w] = flip(S.pr[w], r[0]); this.setState({ pr: pr, toast: '' }); } }; });
    const quals = ['FI(A)', 'CPL', 'SEP', 'UL'].map((q) => { const on = S.pq[w].indexOf(q) >= 0; return { label: (on ? '✓ ' : '') + q, on: on ? 'true' : 'false', style: chip(on), pick: () => { const pq = Object.assign({}, S.pq); pq[w] = flip(S.pq[w], q); this.setState({ pq: pq, toast: '' }); } }; });
    const WARN = { MWI: ['UL', 'UL ist angehakt, aber es ist kein UL-Nachweis hinterlegt.'], OPE: ['SEP', 'Der SEP-Nachweis läuft am 30.11.2026 ab.'] };
    const wn = WARN[w] && S.pq[w].indexOf(WARN[w][0]) >= 0 ? WARN[w][1] : '';
    const EXTRA = { ABG: 'Darf zusätzlich behobene Mängel freigeben.', FOH: 'Darf nur mit Bestätigung durch das Büro selbst buchen.' };
    const d = { name: P[w], roleChips: roleChips, quals: quals, hasWarn: !!wn, warn: wn, hasExtra: !!EXTRA[w], extra: EXTRA[w] || '' };

    const Q = [
      ['F42', 'Wer gibt Mängel frei?', 'Im Beispiel darf Anna als Ausnahme behobene Mängel freigeben. Reicht das, oder braucht ihr eine eigene Rolle „Werkstatt“?'],
      ['F63', 'Welche Nachweise führt ihr?', 'Befähigungen hakt das Büro an; fehlt ein Nachweis, weist ClearDeck darauf hin. Welche Nachweise außer Lizenz und Medical braucht ihr (ZÜP, Flughafenausweis)?']
    ];
    const questions = Q.map((x) => ({ num: x[0], title: x[1], text: x[2], pick: set({ q: x[0] }), boxStyle: 'display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:12px;border:1px solid ' + (S.q === x[0] ? 'var(--color-sky-600)' : 'var(--color-line)') + ';background:' + (S.q === x[0] ? 'var(--color-sky-faint)' : 'var(--color-white)') + ';' }));

    return {
      navStd: this.navStd('Einstellungen', 'Flugschulleitung'),
      roleTabs: roleTabs, role: role, d: d,
      newRole: set({ toast: 'Im Dummy ohne Wirkung. Eine neue Rolle bekommt einen Namen und startet leer oder als Kopie einer bestehenden.' }),
      addExtra: set({ toast: 'Im Dummy ohne Wirkung. Eine Ausnahme gibt dieser Person ein Recht zusätzlich oder nimmt eines weg; sie steht im Protokoll.' }),
      hasToast: !!S.toast, toast: S.toast,
      fragen: S.fragen, questions: questions,
      toggleFragen: () => this.setState({ fragen: !S.fragen, q: null }),
      fragenLabel: S.fragen ? 'Fragen ausblenden' : 'Fragen einblenden',
      fragenBtn: 'margin-left:auto;height:30px;padding:0 12px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;border:1px solid ' + (S.fragen ? 'var(--color-sky-line)' : 'var(--color-night-line)') + ';background:' + (S.fragen ? 'var(--color-sky-600)' : 'transparent') + ';color:var(--color-white);'
    };
  }

  render() {
    const v = this.renderVals();
    return (
<>
<div className="min-w-0 flex flex-col gap-4.5 seite-voll"><div><div className="text-[13px] text-mute"><Verweis className="text-mute" href="/app/einstellungen">Einstellungen</Verweis>
{" "}› Rollen und Rechte</div>
<h1 className="mx-0 mt-0.5 mb-0 text-[26px] sm:text-[30px] font-medium leading-tight tracking-tight">Wer darf was?</h1>
<div className="text-[14px] text-ink-2 mt-1.5 leading-[1.5]">Jede Rolle hat feste Rechte, die du hier an- und ausschaltest. Eine Person kann mehrere Rollen haben.</div></div>
<div className="flex flex-wrap gap-2 items-center">{liste(v.roleTabs).map((r: any, i0: number) => (<button key={i0} style={css(r?.style)} onClick={r?.pick} aria-pressed={r?.on}>{r?.label}</button>))}
<button className="min-h-10 py-0 px-3.5 border border-dashed border-grey-2 rounded-full bg-transparent text-link text-[14px] font-medium cursor-pointer" onClick={v.newRole}>+ Neue Rolle</button></div>
<div className="flex flex-wrap gap-4 items-start zeile-voll"><section className="flex-[3_1_460px] min-w-0 bg-white border border-line rounded-2xl overflow-hidden karte"><div className="py-4 px-5 border-b border-b-line"><div className="text-[17px] font-semibold">{v.role?.label}</div>
<div className="text-[13px] text-mute mt-0.5">{v.role?.desc}</div></div>
{liste(v.role?.rights).map((i: any, i0: number) => (<button key={i0} style={css(i?.row)} onClick={i?.pick} aria-pressed={i?.on}><span className="flex-1 text-left flex items-center gap-2 flex-wrap"><span>{i?.label}</span></span>
{" "}
<span style={css(i?.track)}><span style={css(i?.knob)} /></span></button>))}
<div className="py-3.5 px-5 flex flex-col gap-2 bg-paper"><span className="text-[12px] text-mute">Personen mit dieser Rolle</span>
<div className="flex flex-wrap gap-1.5">{liste(v.role?.people).map((p: any, i0: number) => (<button key={i0} style={css(p?.style)} onClick={p?.pick}>{p?.label}</button>))}</div></div></section>
<section className="flex-[1_1_320px] min-w-0 bg-white border border-line rounded-2xl py-4.5 px-5 flex flex-col gap-4 karte"><div><div className="text-[12px] text-mute">Person</div>
<div className="text-[17px] font-semibold">{v.d?.name}</div></div>
<div className="flex flex-col gap-2"><span className="text-[13px] font-semibold">Rollen</span>
<div className="flex gap-1.5 flex-wrap">{liste(v.d?.roleChips).map((c: any, i0: number) => (<button key={i0} style={css(c?.style)} onClick={c?.pick} aria-pressed={c?.on}>{c?.label}</button>))}</div></div>
<div className="flex flex-col gap-2"><span className="text-[13px] font-semibold">Befähigungen</span>
<div className="flex gap-1.5 flex-wrap">{liste(v.d?.quals).map((q: any, i0: number) => (<button key={i0} style={css(q?.style)} onClick={q?.pick} aria-pressed={q?.on}>{q?.label}</button>))}</div>
{v.d?.hasWarn ? <><div className="text-[12px] text-warn-ink bg-warn-soft rounded-xl py-2 px-2.5 leading-[1.45]">{v.d?.warn}</div></> : null}</div>
{v.d?.hasExtra ? <><div className="flex flex-col gap-1.5"><span className="text-[13px] font-semibold">Ausnahme</span>
<span className="text-[13px] text-ink-2 leading-[1.45]">{v.d?.extra}</span></div></> : null}
<button className="self-start min-h-9 py-0 px-3 border border-line-2 rounded-xl bg-white text-[13px] cursor-pointer" onClick={v.addExtra}>Ausnahme hinzufügen</button>
{v.hasToast ? <><div className="text-[12px] text-ink-2 bg-well rounded-xl py-2 px-2.5 leading-[1.45]">{v.toast}</div></> : null}</section></div>
<div className="text-[12px] text-mute leading-[1.5]">Sicherheitsregeln gelten immer, egal welche Rolle: Alleinflug nur mit Freigabe, abgelaufene Nachweise und sperrende Mängel sperren den Flug.</div></div>
</>
    );
  }
}
