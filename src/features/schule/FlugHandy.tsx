// @ts-nocheck – Prototyp-Logik aus den Entwürfen, bewusst ohne strenge Typen
"use client";

import { Fragment } from "react";
import { css, liste } from "./Seite";
import { Verweis } from "./Verweis";
import { Gemeinsam } from "./gemeinsam";

export default class FlugHandy extends Gemeinsam {
  constructor(props) {
    super(props);
    this.state = this.initial('A');
  }

  initial(v) {
    return { f33: v, step: 'heute', res: 'EXMB', requested: false, landings: 6, sections: 0, hobbs: '2.312,0', rating: { u12: 'erreicht', u13: 'erreicht', u14: null }, sperrend: null, mangelSent: false, brief: '', zeiten: { ab: '13:05', an: '14:18', start: '13:14', landung: '14:12' }, fragen: false, q: null, toast: '' };
  }

  renderVals() {
    const S = this.state;
    const set = (o) => () => this.setState(Object.assign({ toast: '' }, o));
    const zmin = (t) => { const p = String(t || '').split(':'); return p.length === 2 ? +p[0] * 60 + +p[1] : NaN; };
    const block = zmin(S.zeiten.an) - zmin(S.zeiten.ab), flug = zmin(S.zeiten.landung) - zmin(S.zeiten.start);
    const zeitOk = block > 0 && flug > 0 && zmin(S.zeiten.start) >= zmin(S.zeiten.ab) && zmin(S.zeiten.landung) <= zmin(S.zeiten.an);
    const hmm = (m) => m > 0 ? Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') : '–';
    const zeit = (k) => (e) => this.setState({ zeiten: Object.assign({}, this.state.zeiten, { [k]: e.target.value }), toast: '' });
    const swapped = S.res === 'EXMC';
    const marker = (num) => ({ num: num, pick: () => this.setState({ q: num }), style: 'height:22px;padding:0 8px;border-radius:16px;border:0;background:var(--color-night);color:var(--color-white);font-size:11px;font-weight:600;cursor:pointer;' });
    const M = (arr) => (S.fragen ? arr.map(marker) : []);
    const vbtn = (on) => 'height:24px;padding:0 8px;border-radius:5px;font-size:11px;cursor:pointer;border:0;' + (on ? 'background:var(--color-white);color:var(--color-ink);font-weight:600;' : 'background:var(--color-night);color:var(--color-paper);');

    const T = {
      heute: ['Do, 12.11. · 13:40', 'Meine Buchung', ['F33']],
      tausch: ['Schulung SNO · 14:00–15:30', 'Flugzeug tauschen', ['F33']],
      flug: ['Schulung SNO · D-EXMC', 'Flug eintragen', []],
      ausbildung: ['Schulung SNO · D-EXMC', 'Ausbildung', ['F36']],
      mangel: ['Bordbuch', 'Mangel melden', []],
      fertig: ['Schulung SNO · D-EXMC', 'Fertig', []]
    }[S.step];

    const order = ['flug', 'ausbildung', 'fertig'];
    const idx = order.indexOf(S.step);
    const steps = [['Flug'], ['Ausbildung'], ['Fertig']].map((s, i) => ({ text: s[0], bar: 'height:4px;border-radius:2px;background:' + (i <= idx ? 'var(--color-sky-600)' : 'var(--color-well)') + ';', label: 'font-size:11px;color:' + (i === idx ? 'var(--color-sky-ink)' : 'var(--color-mute)') + ';font-weight:' + (i === idx ? '600' : '400') + ';' }));

    const okTag = (t, lvl) => 'font-size:10px;font-weight:700;letter-spacing:0.04em;padding:2px 6px;border-radius:4px;color:var(--color-white);background:' + ({ ok: 'var(--color-sky-600)', caution: 'var(--color-warn)', no: 'var(--color-grey)' }[lvl]) + ';';
    const swapOpts = [
      { label: 'D-EXMC', tag: 'VORSICHT', tagLvl: 'caution', ok: true, text: 'PA-28 · heute frei · Wartung in der Toleranz, noch 4,2 h' },
      { label: 'D-EXMA', tag: 'BELEGT', tagLvl: 'no', ok: false, text: 'C172 · ab 15:00 angefragte Charter (FOH)' },
      { label: 'D-MXMU', tag: 'PASST NICHT', tagLvl: 'no', ok: false, text: 'Ultraleicht · zählt nicht für PPL(A), ab 15:00 belegt' },
      { label: 'D-EXMD', tag: 'GESPERRT', tagLvl: 'no', ok: false, text: 'PA-28 · Wartungsangaben fehlen' }
    ].map((o) => Object.assign(o, {
      no: !o.ok, tagStyle: okTag(o.tag, o.tagLvl),
      style: 'display:flex;flex-direction:column;gap:6px;padding:14px;border-radius:24px;text-align:left;box-sizing:border-box;width:100%;' + (o.ok ? 'background:var(--color-white);border:1.5px solid var(--color-sky-600);cursor:pointer;' : 'background:var(--color-paper);border:1px solid var(--color-line);'),
      pick: () => (S.f33 === 'A' ? this.setState({ res: 'EXMC', step: 'heute', toast: '' }) : this.setState({ requested: true, step: 'heute', toast: '' }))
    }));

    const hv = parseFloat(String(S.hobbs).replace('.', '').replace(',', '.'));
    const diff = Math.round((hv - 2310.8) * 10) / 10;
    let hobbsLvl = 'ok', hobbsText = '';
    if (isNaN(hv)) { hobbsLvl = 'warning'; hobbsText = 'Bitte den Zählerstand nach dem Flug eintragen.'; }
    else if (diff <= 0) { hobbsLvl = 'warning'; hobbsText = 'Der Zählerstand muss höher sein als vorher (2.310,8).'; }
    else if (block > 0 && Math.abs(diff - block / 60) > 0.3) { hobbsLvl = 'caution'; hobbsText = 'Differenz ' + String(diff).replace('.', ',') + ' h passt nicht zur Blockzeit (' + hmm(block) + '). Die Leitung muss bestätigen.'; }
    else { hobbsText = 'Differenz ' + String(diff).replace('.', ',') + ' h passt zur Blockzeit. Danach noch ' + String(Math.round((2315.0 - hv) * 10) / 10).replace('.', ',') + ' h bis zur 50-Stunden-Sperre.'; }
    const HB = { ok: ['OK', 'var(--color-ok)', 'var(--color-ok-soft)', 'var(--color-ok-ink)'], caution: ['VORSICHT', 'var(--color-warn)', 'var(--color-warn-soft)', 'var(--color-warn-ink)'], warning: ['WARNUNG', 'var(--color-bad)', 'var(--color-bad-soft)', 'var(--color-bad-ink)'] }[hobbsLvl];

    const R = ['nicht geübt', 'geübt', 'erreicht', 'sicher'];
    const EX = [['u12', 'Übung 12 · Start und Steigflug in den Gegenanflug', 'zuletzt von Jonas: erreicht'], ['u13', 'Übung 13 · Platzrunde, Anflug und Landung', 'zuletzt von Jonas: geübt'], ['u14', 'Übung 10b · Überziehen (Wiederholung)', 'zuletzt am 30.10.: geübt']];
    const exercises = EX.map((e) => ({ name: e[1], last: e[2], opts: R.map((r) => ({ label: r, pick: () => this.setState({ rating: Object.assign({}, S.rating, { [e[0]]: r }) }), style: 'min-height:40px;padding:4px;border-radius:12px;font-size:12px;cursor:pointer;line-height:1.2;' + (S.rating[e[0]] === r ? 'background:var(--color-sky-soft);border:1.5px solid var(--color-sky-600);color:var(--color-sky-ink);font-weight:600;' : 'background:var(--color-white);border:1px solid var(--color-line-2);color:var(--color-ink-2);') })) }));

    const bm = /^(\d{1,2}):([0-5]\d)$/.exec((S.brief || '').trim());
    const briefMin = bm ? parseInt(bm[1], 10) * 60 + parseInt(bm[2], 10) : null;
    const hm = (m) => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
    const briefShow = briefMin === null ? '–' : hm(briefMin);
    const totalShow = briefMin === null ? '–' : block > 0 ? hm(block + briefMin) : '–';
    let cta = null, ctaLabel = '';
    if (S.step === 'flug') { ctaLabel = 'Weiter zur Ausbildung'; cta = () => (!zeitOk ? this.setState({ toast: 'Bitte die Zeiten prüfen: Block ab, Start, Landung, Block an in dieser Reihenfolge.' }) : hobbsLvl === 'warning' ? this.setState({ toast: hobbsText }) : (briefMin === null ? this.setState({ toast: 'Bitte die Briefingzeit eintragen (vor und nach dem Flug zusammen, h:mm).' }) : this.setState({ step: 'ausbildung', toast: '' }))); }
    else if (S.step === 'ausbildung') { ctaLabel = 'Speichern'; cta = () => (Object.values(S.rating).some((v) => !v) ? this.setState({ toast: 'Bitte jede Übung bewerten (auch „nicht geübt“).' }) : this.setState({ step: 'fertig', toast: '' })); }
    else if (S.step === 'mangel') { ctaLabel = 'Mangel melden'; cta = () => (S.sperrend === null ? this.setState({ toast: 'Bitte wählen, ob das Flugzeug weiter fliegen darf.' }) : this.setState({ step: 'heute', mangelSent: true, toast: '' })); }
    else if (S.step === 'fertig') { ctaLabel = 'Zur Startseite'; cta = set({ step: 'heute' }); }

    const doneLines = [
      'Flug eingetragen: D-EXMC, ' + hmm(block) + ' Blockzeit, ' + S.landings + ' Landungen. Im Flugbuch von Sara und Anna.',
      'Briefing ' + briefShow + ', gesamt ' + totalShow + ': steht in deiner Stundenübersicht.',
      'Buchung ist jetzt „durchgeführt“.',
      'Ausbildung: 3 Übungen bewertet. Sara bestätigt den Eintrag mit „Bestätigen“ (Erinnerung nach 60 und weiteren 120 Minuten), danach prüft das Büro.',
      hobbsLvl === 'caution' ? 'Zählerstand-Abweichung: wartet auf Bestätigung der Leitung.' : 'Zählerstand D-EXMC: ' + S.hobbs + ' h.',
      'Bis morgen 15:20 kannst du den Eintrag selbst korrigieren, danach nur die Leitung.'
    ].map((t) => ({ t: t }));

    const Qs = {
      F33: ['Flugzeug kurz vor dem Flug tauschen', 'Beim Vorflug-Check oder wie hier wegen einer Sperre muss kurzfristig ein anderes Flugzeug her. Variante A: Der Fluglehrer tauscht selbst auf ein freies, buchbares Flugzeug, mit denselben Prüfungen wie beim Buchen. Variante B: Nur die Leitung bucht um, der Fluglehrer fragt an. Was passt zu euch, und bis wann darf getauscht werden?'],
      F36: ['Bewertung je Schüler', 'Die Bewertung hängt an der Buchung und an Sara. Gibt es bei euch Flüge mit mehr als einem Schüler, etwa einen Navigationsflug mit einem zweiten Schüler auf dem Rücksitz, der auch etwas lernt?'],
      F04: ['Weitere Kosten beim Eintragen', 'Sollen Landegebühren, Tanken auf fremden Plätzen und Öl direkt beim Eintragen erfasst werden? Wer zahlt was, Schüler oder Flugschule?']
    };
    const qd = S.q ? { num: S.q, title: Qs[S.q][0], text: Qs[S.q][1] } : { num: '', title: '', text: '' };

    return {
      vA: vbtn(S.f33 === 'A'), vB: vbtn(S.f33 === 'B'),
      pickA: () => this.setState(this.initial('A')), pickB: () => this.setState(this.initial('B')),
      restart: () => this.setState(this.initial(S.f33)),
      fragenBtn: 'height:24px;padding:0 8px;border-radius:5px;font-size:11px;font-weight:600;cursor:pointer;border:1px solid ' + (S.fragen ? 'var(--color-sky-line)' : 'var(--color-night-line)') + ';background:' + (S.fragen ? 'var(--color-sky-600)' : 'transparent') + ';color:var(--color-white);',
      toggleFragen: () => this.setState({ fragen: !S.fragen, q: null }),
      subTitle: T[0], title: T[1], titleMarkers: M(T[2]),
      showSteps: idx >= 0, steps: steps,
      canBack: S.step !== 'heute', back: set({ step: S.step === 'ausbildung' ? 'flug' : (S.step === 'fertig' ? 'heute' : 'heute') }),
      isHeute: S.step === 'heute', isTausch: S.step === 'tausch', isFlug: S.step === 'flug', isAus: S.step === 'ausbildung', isMangel: S.step === 'mangel', isFertig: S.step === 'fertig',
      resLine: swapped ? 'D-EXMC · PA-28 · getauscht von D-EXMB' : 'D-EXMB · C172',
      resBlocked: !swapped, swapped: swapped, requested: S.requested && !swapped, notRequested: !S.requested,
      leitungDone: () => this.setState({ res: 'EXMC', requested: false }),
      goTausch: set({ step: 'tausch' }), goFlug: set({ step: 'flug' }), goMangel: set({ step: 'mangel', sperrend: null }),
      swapOpts: swapOpts,
      swapNote: S.f33 === 'A' ? 'Du tauschst selbst. Die Buchung zieht mit, die Leitung bekommt eine Nachricht. Nur möglich, solange es noch keinen Flug gibt.' : 'Du wählst das Flugzeug, die Leitung bucht um. Bis dahin kannst du den Flug nicht eintragen (heutiger Stand).',
      blockShow: hmm(block), flugShow: hmm(flug), z: S.zeiten, onAb: zeit('ab'), onAn: zeit('an'), onStart: zeit('start'), onLandung: zeit('landung'),
      landings: S.landings, landMinus: () => this.setState({ landings: Math.max(1, S.landings - 1) }), landPlus: () => this.setState({ landings: S.landings + 1 }),
      extraSections: Array.from({ length: S.sections }, (_, i) => ({ text: 'Abschnitt ' + (i + 2) + ': Von, Nach, Zeiten und Landungen wie oben.' })),
      addSection: () => this.setState({ sections: Math.min(2, S.sections + 1) }),
      hobbs: S.hobbs, onHobbs: (e) => this.setState({ hobbs: e.target.value }),
      brief: S.brief, briefShow: briefShow, totalShow: totalShow,
      onBrief: (e) => this.setState({ brief: e && e.target ? e.target.value : '', toast: '' }),
      briefStyle: 'height:42px;border-radius:12px;padding:0 10px;font-size:15px;font-weight:400;color:var(--color-ink);' + (briefMin === null ? 'border:1.5px solid var(--color-warn);background:var(--color-warn-faint);' : 'border:1px solid var(--color-line-2);background:var(--color-white);'),
      hobbsTag: HB[0], hobbsTagStyle: 'flex:0 0 auto;font-size:10px;font-weight:700;letter-spacing:0.04em;padding:2px 6px;border-radius:4px;color:var(--color-white);background:' + HB[1] + ';', hobbsBox: 'display:flex;gap:8px;align-items:flex-start;padding:9px 11px;border-radius:12px;background:' + HB[2] + ';color:' + HB[3] + ';', hobbsText: hobbsText,
      f04: M(['F04']),
      exercises: exercises,
      mangelRes: swapped ? 'D-EXMC · PA-28' : 'D-EXMB · C172',
      setSperrend: set({ sperrend: true }), setOffen: set({ sperrend: false }),
      sperrendStyle: 'display:flex;flex-direction:column;align-items:flex-start;gap:3px;padding:12px 14px;border-radius:16px;text-align:left;cursor:pointer;font-size:14px;' + (S.sperrend === true ? 'background:var(--color-bad-soft);border:1.5px solid var(--color-bad);color:var(--color-bad-ink);' : 'background:var(--color-white);border:1px solid var(--color-line-2);color:var(--color-ink);'),
      offenStyle: 'display:flex;flex-direction:column;align-items:flex-start;gap:3px;padding:12px 14px;border-radius:16px;text-align:left;cursor:pointer;font-size:14px;' + (S.sperrend === false ? 'background:var(--color-sky-soft);border:1.5px solid var(--color-sky-600);color:var(--color-sky-ink);' : 'background:var(--color-white);border:1px solid var(--color-line-2);color:var(--color-ink);'),
      doneTitle: 'Gespeichert', doneLines: doneLines,
      hasCta: !!cta, cta: cta || (() => {}), ctaLabel: ctaLabel,
      hasToast: !!S.toast, toast: S.toast,
      showQ: !!S.q, qd: qd, closeQ: () => this.setState({ q: null })
    };
  }

  render() {
    const v = this.renderVals();
    return (
<>
<div className="handy bg-paper text-ink flex flex-col overflow-hidden relative"><div className="bg-white border-b border-b-line py-3 px-4.5 flex flex-col gap-2.5"><div className="flex items-center gap-2.5">{v.canBack ? <><button className="w-9 h-9 border-0 rounded-xl bg-well cursor-pointer flex items-center justify-center" onClick={v.back} aria-label="Zurück"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-ink-2)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg></button></> : null}
<div className="flex-1 min-w-0"><div className="text-[12px] text-mute">{v.subTitle}</div>
<h1 className="mx-0 mt-0.25 mb-0 text-[19px] font-medium tracking-tight">{v.title}</h1></div></div>
{v.showSteps ? <><div className="flex gap-1">{liste(v.steps).map((s: any, i0: number) => (<div key={i0} className="flex-1 flex flex-col gap-1"><span style={css(s?.bar)} />
<span style={css(s?.label)}>{s?.text}</span></div>))}</div></> : null}</div>
<div className="flex-1 overflow-y-auto px-4 pt-3.5 pb-4.5 flex flex-col gap-3">{v.isHeute ? <><div className="flex flex-col gap-3"><div className="bg-white border border-line rounded-3xl p-4 flex flex-col gap-2.5 karte"><div className="flex justify-between items-center"><span className="text-[12px] text-mute">Heute · 14:00–15:30</span>
<span className="text-[12px] font-medium py-0.5 px-2 rounded-full bg-sky-soft text-sky-ink">bestätigt</span></div>
<div className="text-[18px] font-semibold">Schulung SNO · Sara Nolte</div>
<div className="text-[14px] text-ink-2">{v.resLine}</div>
<div className="text-[13px] text-mute">Flugstunde 13 · 3. Versuch · ohne Klappen, Durchstarten</div>
{v.resBlocked ? <><div className="flex gap-2 items-start py-2.5 px-3 rounded-xl bg-bad-soft text-bad-ink"><span className="flex-[0_0_auto] text-[10px] font-bold tracking-[0.04em] py-0.5 px-1.5 rounded-[4px] bg-bad text-white">WARNUNG</span>
<span className="text-[13px] leading-[1.4]">D-EXMB ist gesperrt: Bremse links schleift (gemeldet 10:41 von JKR).</span></div></> : null}
{v.requested ? <><div className="flex flex-col gap-2 py-2.5 px-3 rounded-xl bg-info-soft text-sky-ink"><span className="text-[13px] leading-[1.4]">Anfrage an die Leitung gesendet: Tausch auf D-EXMC. Du bekommst eine Nachricht, sobald umgebucht ist.</span>
<button className="self-start h-8 py-0 px-2.5 rounded-xl border border-dashed border-sky-ink bg-white text-sky-ink text-[12px] cursor-pointer" onClick={v.leitungDone}>Im Dummy: Leitung hat umgebucht</button></div></> : null}
{v.swapped ? <><div className="flex gap-2 items-start py-2.5 px-3 rounded-xl bg-warn-soft text-warn-ink"><span className="flex-[0_0_auto] text-[10px] font-bold tracking-[0.04em] py-0.5 px-1.5 rounded-[4px] bg-warn text-white">VORSICHT</span>
<span className="text-[13px] leading-[1.4]">D-EXMC: 50-Stunden-Kontrolle in der Toleranz, noch 4,2 h.</span></div></> : null}</div>
{v.resBlocked ? <>{v.notRequested ? <><button className="h-13 border-0 rounded-2xl bg-night text-white text-[16px] font-semibold cursor-pointer" onClick={v.goTausch}>Flugzeug tauschen</button></> : null}</> : null}
{v.swapped ? <><button className="h-13 border-0 rounded-2xl bg-night text-white text-[16px] font-semibold cursor-pointer" onClick={v.goFlug}>Flug eintragen</button>
<div className="text-[12px] text-mute text-center">Im Dummy: Der Flug ist geflogen, es ist 15:20.</div></> : null}
<button className="h-11.5 border border-line-2 rounded-2xl bg-white text-ink text-[15px] cursor-pointer" onClick={v.goMangel}>Mangel melden</button></div></> : null}
{v.isTausch ? <><div className="flex flex-col gap-2.5"><div className="text-[13px] text-ink-2 leading-[1.45]">Freie Flugzeuge für 14:00–15:30. Prüfungen wie beim Buchen: buchbar, frei, Puffer, Wartung.</div>
{liste(v.swapOpts).map((o: any, i0: number) => (<Fragment key={i0}>{o?.ok ? <><button style={css(o?.style)} onClick={o?.pick}><span className="flex justify-between items-center w-full"><span className="text-[16px] font-semibold">{o?.label}</span>
<span style={css(o?.tagStyle)}>{o?.tag}</span></span>
{" "}
<span className="text-[13px] text-ink-2 text-left">{o?.text}</span></button></> : null}
{o?.no ? <><div style={css(o?.style)}><span className="flex justify-between items-center w-full"><span className="text-[16px] font-semibold text-mute">{o?.label}</span>
<span style={css(o?.tagStyle)}>{o?.tag}</span></span>
{" "}
<span className="text-[13px] text-mute">{o?.text}</span></div></> : null}</Fragment>))}
<div className="text-[12px] text-mute leading-[1.45] py-0 px-0.5">{v.swapNote}</div></div></> : null}
{v.isFlug ? <><div className="flex flex-col gap-3"><div className="bg-white border border-line rounded-3xl p-3.5 flex flex-col gap-3 karte"><div className="flex justify-between items-center"><span className="text-[14px] font-semibold">Abschnitt 1 · D-EXMC</span>
<span className="text-[12px] text-mute">Schulung · Doppelsteuer</span></div>
<div className="grid [grid-template-columns:repeat(2,_minmax(0,_1fr))] gap-2.5"><label className="flex flex-col gap-1 text-[12px] text-mute">Von
<input className="h-10.5 border border-line-2 rounded-xl py-0 px-2.5 text-[15px] text-ink bg-white" value="Musterhafen" readOnly="readonly" /></label>
<label className="flex flex-col gap-1 text-[12px] text-mute">Nach
<input className="h-10.5 border border-line-2 rounded-xl py-0 px-2.5 text-[15px] text-ink bg-white" value="Musterhafen" readOnly="readonly" /></label>
<label className="flex flex-col gap-1 text-[12px] text-mute">Block ab (UTC)
<input className="h-10.5 border border-line-2 rounded-xl py-0 px-2.5 text-[15px] text-ink bg-white" type="time" value={v.z?.ab ?? ""} onChange={v.onAb} /></label>
<label className="flex flex-col gap-1 text-[12px] text-mute">Block an (UTC)
<input className="h-10.5 border border-line-2 rounded-xl py-0 px-2.5 text-[15px] text-ink bg-white" type="time" value={v.z?.an ?? ""} onChange={v.onAn} /></label>
<label className="flex flex-col gap-1 text-[12px] text-mute">Start (UTC)
<input className="h-10.5 border border-line-2 rounded-xl py-0 px-2.5 text-[15px] text-ink bg-white" type="time" value={v.z?.start ?? ""} onChange={v.onStart} /></label>
<label className="flex flex-col gap-1 text-[12px] text-mute">Landung (UTC)
<input className="h-10.5 border border-line-2 rounded-xl py-0 px-2.5 text-[15px] text-ink bg-white" type="time" value={v.z?.landung ?? ""} onChange={v.onLandung} /></label></div>
<div className="flex justify-between text-[13px] text-ink-2 bg-paper rounded-xl py-2.25 px-3"><span>Blockzeit{" "}
<span className="font-semibold">{v.blockShow}</span></span>
<span>Flugzeit{" "}
<span className="font-semibold">{v.flugShow}</span></span></div>
<div className="flex justify-between items-center"><span className="text-[14px]">Landungen</span>
<div className="flex items-center gap-2.5"><button className="w-11 h-11 border border-line-2 rounded-2xl bg-white text-[20px] cursor-pointer" onClick={v.landMinus} aria-label="Eine Landung weniger">−</button>
<span className="text-[20px] font-semibold min-w-6.5 text-center">{v.landings}</span>
<button className="w-11 h-11 border border-line-2 rounded-2xl bg-white text-[20px] cursor-pointer" onClick={v.landPlus} aria-label="Eine Landung mehr">+</button></div></div></div>
<div className="bg-white border border-line rounded-3xl p-3.5 flex flex-col gap-2 karte"><label className="flex flex-col gap-1 text-[14px] font-semibold">Briefingzeit (h:mm)
<input style={css(v.briefStyle)} value={v.brief ?? ""} onChange={v.onBrief} placeholder="vor und nach dem Flug, z. B. 0:45" inputMode="numeric" /></label>
<span className="text-[12px] text-mute leading-[1.4]">Vor und nach dem Flug zusammen, immer selbst eintragen. Zählt zur bezahlten Zeit dazu.</span>
<div className="flex justify-between text-[13px] text-ink-2 bg-paper rounded-xl py-2.25 px-3"><span>Block{" "}
<span className="font-semibold">{v.blockShow}</span></span>
<span>Briefing{" "}
<span className="font-semibold">{v.briefShow}</span></span>
<span>Gesamt{" "}
<span className="font-semibold">{v.totalShow}</span></span></div></div>
{liste(v.extraSections).map((x: any, i0: number) => (<div key={i0} className="bg-white border border-dashed border-grey-2 rounded-3xl p-3.5 text-[13px] text-ink-2">{x?.text}</div>))}
<button className="h-10.5 border border-dashed border-grey-2 rounded-2xl bg-transparent text-ink-2 text-[14px] cursor-pointer" onClick={v.addSection}>+ Abschnitt hinzufügen (Zwischenlandung)</button>
<div className="bg-white border border-line rounded-3xl p-3.5 flex flex-col gap-2.5 karte"><span className="text-[14px] font-semibold">Zählerstand D-EXMC (Hobbs)</span>
<div className="grid [grid-template-columns:repeat(2,_minmax(0,_1fr))] gap-2.5"><label className="flex flex-col gap-1 text-[12px] text-mute">Vorher
<input className="h-10.5 border border-line rounded-xl py-0 px-2.5 text-[15px] text-mute bg-paper" value="2.310,8" readOnly="readonly" /></label>
<label className="flex flex-col gap-1 text-[12px] text-mute">Nachher
<input className="h-10.5 border border-sky-600 rounded-xl py-0 px-2.5 text-[15px] font-semibold text-ink bg-white" value={v.hobbs ?? ""} onChange={v.onHobbs} inputMode="decimal" /></label></div>
<div style={css(v.hobbsBox)}><span style={css(v.hobbsTagStyle)}>{v.hobbsTag}</span>
{" "}
<span className="text-[13px] leading-[1.4]">{v.hobbsText}</span></div></div>
<div className="bg-white border border-line rounded-3xl p-3.5 flex flex-col gap-2 karte"><div className="flex items-center gap-2"><span className="text-[14px] font-semibold">Weitere Kosten (Vorschlag)</span></div>
<div className="flex gap-2 flex-wrap"><button className="h-9 py-0 px-3 border border-line-2 rounded-xl bg-white text-[13px] cursor-pointer">+ Landegebühr</button>
<button className="h-9 py-0 px-3 border border-line-2 rounded-xl bg-white text-[13px] cursor-pointer">+ Getankt</button>
<button className="h-9 py-0 px-3 border border-line-2 rounded-xl bg-white text-[13px] cursor-pointer">+ Öl</button></div></div></div></> : null}
{v.isAus ? <><div className="flex flex-col gap-3"><div className="text-[13px] text-ink-2">Sara Nolte · Ausbildungsprogramm PPL(A) · Flugstunde 13 · 3. Versuch</div>
{liste(v.exercises).map((e: any, i0: number) => (<div key={i0} className="bg-white border border-line rounded-3xl p-3.5 flex flex-col gap-2.5 karte"><div className="flex justify-between gap-2"><span className="text-[14px] font-semibold">{e?.name}</span>
<span className="text-[12px] text-mute whitespace-nowrap">{e?.last}</span></div>
<div className="grid [grid-template-columns:repeat(4,_minmax(0,_1fr))] gap-1.5">{liste(e?.opts).map((o: any, i1: number) => (<button key={i1} style={css(o?.style)} onClick={o?.pick}>{o?.label}</button>))}</div></div>))}
<label className="flex flex-col gap-1.5 text-[13px] font-semibold">Kommentar für Sara
<textarea className="border border-line-2 rounded-2xl py-2.5 px-3 text-[14px] font-normal [resize:none]" rows={3} defaultValue="Ausschweben jetzt ruhig, Aufsetzpunkt meist innerhalb der Markierung. Beim Durchstarten Klappen stufenweise einfahren." /></label></div></> : null}
{v.isMangel ? <><div className="flex flex-col gap-3"><div className="text-[13px] text-ink-2">{v.mangelRes}</div>
<label className="flex flex-col gap-1.5 text-[13px] font-semibold">Was ist aufgefallen?
<textarea className="border border-line-2 rounded-2xl py-2.5 px-3 text-[14px] font-normal [resize:none]" rows={3} placeholder="Zum Beispiel: Bremse links schleift beim Rollen" /></label>
<div className="flex flex-col gap-2"><span className="text-[13px] font-semibold">Darf das Flugzeug so weiter fliegen?</span>
<button style={css(v.sperrendStyle)} onClick={v.setSperrend}><span className="font-semibold">Nein, sperren</span>
<span className="text-[12px] text-mute">Sperrender Mangel. Neue Buchungen und Flugantritt sind gesperrt, die Leitung wird sofort benachrichtigt.</span></button>
<button style={css(v.offenStyle)} onClick={v.setOffen}><span className="font-semibold">Ja, nicht sperrend</span>
<span className="text-[12px] text-mute">Wird beim nächsten Werkstattbesuch erledigt.</span></button></div>
<button className="h-11.5 border border-dashed border-grey-2 rounded-2xl bg-transparent text-ink-2 text-[14px] cursor-pointer">+ Foto hinzufügen</button></div></> : null}
{v.isFertig ? <><div className="flex flex-col gap-3"><div className="bg-white border border-sky-line rounded-3xl p-4.5 flex flex-col gap-2.5"><div className="w-11 h-11 rounded-full bg-sky-soft flex items-center justify-center"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--color-sky-600)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg></div>
<div className="text-[18px] font-semibold">{v.doneTitle}</div>
{liste(v.doneLines).map((l: any, i0: number) => (<div key={i0} className="flex gap-2 text-[13px] text-ink-2 leading-[1.45]"><span className="text-link">•</span>
<span>{l?.t}</span></div>))}</div></div></> : null}
{v.hasToast ? <><div className="text-[13px] text-bad-ink bg-bad-soft rounded-xl py-2.5 px-3">{v.toast}</div></> : null}</div>
{v.hasCta ? <><div className="bg-white border-t border-t-line px-4 pt-3 pb-7.5"><button className="w-full h-13 border-0 rounded-2xl bg-night text-white text-[16px] font-semibold cursor-pointer" onClick={v.cta}>{v.ctaLabel}</button></div></> : null}
{v.showQ ? <><div className="absolute left-0 right-0 bottom-0 top-0 [background:rgba(22,25,29,0.35)] flex items-end"><div className="w-full bg-white [border-radius:20px_20px_0_0] px-4.5 pt-4.5 pb-8.5 flex flex-col gap-2.5"><div className="flex items-center gap-2"><span className="text-[11px] font-semibold bg-night text-white rounded-xl py-0.5 px-1.75">{v.qd?.num}</span>
<span className="text-[16px] font-semibold flex-1">{v.qd?.title}</span>
<button className="w-8 h-8 border-0 rounded-xl bg-well cursor-pointer" onClick={v.closeQ} aria-label="Schließen">✕</button></div>
<div className="text-[14px] leading-[1.5] text-ink-2">{v.qd?.text}</div></div></div></> : null}</div>
</>
    );
  }
}
