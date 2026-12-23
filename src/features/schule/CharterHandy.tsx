// @ts-nocheck – Prototyp-Logik aus den Entwürfen, bewusst ohne strenge Typen
"use client";

import { Fragment } from "react";
import { css, liste } from "./Seite";
import { Verweis } from "./Verweis";
import { Gemeinsam } from "./gemeinsam";
import { Auswahl } from "./Felder";

export default class CharterHandy extends Gemeinsam {
  constructor(props) {
    super(props);
    this.state = this.initial();
  }

  initial() {
    return { step: 'start', tab: 'neu', day: 0, res: null, winS: 0, winE: 0, start: 0, end: 0, multi: false, ret: null, made: false, cancelled: false, storno: false, reason: null, note: '', freitext: '', stornoErr: '', raw: false, fragen: false, q: null, toast: '' };
  }

  renderVals() {
    const S = this.state;
    const set = (o) => () => this.setState(Object.assign({ toast: '' }, o));
    const fmt = (h) => { const H = Math.floor(h); const M = Math.round((h - H) * 60); return String(H).padStart(2, '0') + ':' + String(M).padStart(2, '0'); };
    const fdur = (d) => { const H = Math.floor(d); const M = Math.round((d - H) * 60); return H + ':' + String(M).padStart(2, '0') + ' h'; };
    const marker = (num) => ({ num: num, pick: () => this.setState({ q: num }), style: 'height:22px;padding:0 8px;border-radius:16px;border:0;background:var(--color-night);color:var(--color-white);font-size:11px;font-weight:600;cursor:pointer;' });
    const M = (arr) => (S.fragen ? arr.map(marker) : []);
    const RES = { EXMA: ['D-EXMA', 'Cessna C172'], EXMC: ['D-EXMC', 'Piper PA-28'], MXMU: ['D-MXMU', 'Ultraleicht'], EXMB: ['D-EXMB', 'Cessna C172'] };
    const pickWin = (r, s, e) => () => this.setState({ step: 'zeit', res: r, winS: s, winE: e, start: s, end: Math.min(e, s + 2), multi: false, ret: null, toast: '' });
    const box = (ok) => 'border-radius:24px;padding:14px;display:flex;flex-direction:column;gap:10px;' + (ok ? 'background:var(--color-white);border:1px solid var(--color-line);' : 'background:var(--color-paper);border:1px solid var(--color-line);');
    const planes = [
      { r: 'EXMA', ok: true, wins: [[13, 14.75]], hint: '' },
      { r: 'EXMC', ok: true, wins: [[11.5, 20]], hint: 'Wartung in der Toleranz: noch 4,2 h Flugzeit möglich.' },
      { r: 'MXMU', ok: false, why: 'Für dich nicht buchbar: keine UL-Berechtigung.' },
      { r: 'EXMB', ok: false, why: 'Gesperrt bis Sa, 14.11., 12:00 (Werkstatt).' }
    ].map((p) => ({ label: RES[p.r][0], type: RES[p.r][1], ok: p.ok, no: !p.ok, why: p.why || '', box: box(p.ok), hint: p.hint || '', hasHint: !!p.hint, wins: (p.wins || []).map((w) => ({ label: fmt(w[0]) + '–' + fmt(w[1]), pick: pickWin(p.r, w[0], w[1]) })) }));
    const dayNames = [['Heute', '12'], ['Fr', '13'], ['Sa', '14'], ['So', '15'], ['Mo', '16']];
    const days = dayNames.map((d, i) => ({ wd: d[0], num: d[1], pick: set({ day: i }), style: 'flex:1;height:52px;border-radius:16px;border:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;cursor:pointer;' + (S.day === i ? 'background:var(--color-night);color:var(--color-white);' : 'background:var(--color-white);color:var(--color-ink-2);') }));

    const startOpts = [], endOpts = [];
    for (let t = S.winS; t < S.winE; t += 0.25) startOpts.push({ v: String(t), label: fmt(t) });
    for (let t = S.start + 0.25; t <= S.winE + 0.001; t += 0.25) endOpts.push({ v: String(t), label: fmt(t) });
    const retDays = [['Fr, 13.11.', 'frei ab 07:00', true], ['Sa, 14.11.', 'D-EXMC belegt 10–11', false], ['So, 15.11.', 'belegt', false]].map((r, i) => ({ label: r[0], sub: r[1], ok: r[2], no: !r[2], pick: set({ ret: i }), style: 'display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:8px 12px;border-radius:16px;font-size:14px;' + (!r[2] ? 'background:var(--color-paper);border:1px solid var(--color-line);color:var(--color-grey);text-decoration:line-through;' : (S.ret === i ? 'background:var(--color-sky-soft);border:1.5px solid var(--color-sky-600);color:var(--color-sky-ink);cursor:pointer;' : 'background:var(--color-white);border:1px solid var(--color-line-2);color:var(--color-ink);cursor:pointer;')) }));
    const multiOk = S.multi && S.ret === 0;
    const dur = S.end - S.start;
    const recapTitle = 'Charter ' + (S.res ? RES[S.res][0] : '');
    const recapWhen = multiOk ? 'heute ' + fmt(S.start) + ' bis Fr, 13.11., ' + fmt(S.end) : 'heute ' + fmt(S.start) + '–' + fmt(S.end);

    const TAG = { advisory: ['HINWEIS', 'var(--color-sky-ink)', 'var(--color-info-soft)', 'var(--color-sky-ink)'], caution: ['VORSICHT', 'var(--color-warn)', 'var(--color-warn-soft)', 'var(--color-warn-ink)'], ok: ['OK', 'var(--color-ok)', 'var(--color-ok-soft)', 'var(--color-ok-ink)'] };
    const ck = [];
    if (S.end > 17 + 7 / 60 || multiOk) ck.push(['caution', multiOk ? 'Übernacht-Charter: Rückflug im Tageslicht planen. Nachtflugberechtigung vorhanden.' : 'Landung nach Ende der Dämmerung (17:07). Deine Nachtflugberechtigung ist gültig.']);
    if (S.res === 'EXMC') ck.push(['caution', 'D-EXMC: noch 4,2 h bis zur Wartungssperre. ' + (multiOk ? 'Mehr Flugzeit ist nicht möglich.' : 'Reicht für ' + fdur(dur) + '.')]);
    const spaet = S.end > 17 + 7 / 60 || multiOk;
    ck.push(spaet ? ['caution', 'Nach der Dämmerung keine Passagiere: Eine Nachtlandung in den letzten 90 Tagen fehlt.'] : ['ok', 'Passagiere möglich: 4 Landungen in den letzten 90 Tagen.']);
    if (S.res === 'EXMC') ck.push(['advisory', 'Letzter Flug auf PA-28 vor 41 Tagen. Checkflug wäre ab 90 Tagen fällig.']);
    ck.push(['ok', 'Lizenz, Medical und Klassenberechtigung gültig.']);
    const checks = ck.map((c) => { const t = TAG[c[0]]; return { tag: t[0], text: c[1], tagStyle: 'flex:0 0 auto;font-size:10px;font-weight:700;letter-spacing:0.04em;padding:2px 6px;border-radius:4px;background:' + t[1] + ';color:var(--color-white);margin-top:1px;', box: 'display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border-radius:16px;background:' + t[2] + ';color:' + t[3] + ';' }; });

    const wx = [{ k: 'Wind', v: '240° · 12 kt, Böen 22' }, { k: 'Sicht', v: 'über 10 km' }, { k: 'Wolken', v: 'ab 2.500 ft' }, { k: 'Temperatur', v: '9 °C · QNH 1012' }];

    const mine = [];
    if (S.made) mine.push({ when: recapWhen.replace('heute', 'Heute'), title: recapTitle, note: S.note.trim(), hasNote: !!S.note.trim(), status: 'angefragt', pill: 'font-size:12px;font-weight:500;padding:2px 8px;border-radius:999px;border:1px dashed var(--color-sky-600);color:var(--color-sky-ink);', verdict: 'Wartet auf Bestätigung.', verdictStyle: 'font-size:13px;color:var(--color-ink-2);', open: true, edit: set({ toast: 'Ändern führt zurück zur Zeitauswahl. Danach wird die Buchung wieder angefragt.' }), cancel: set({ toast: 'Im Dummy lässt sich die Buchung heute 15:00 stornieren.' }) });
    mine.push(S.cancelled
      ? { when: 'Heute 15:00–17:30', title: 'Charter D-EXMA', note: '', hasNote: false, status: 'storniert', pill: 'font-size:12px;font-weight:500;padding:2px 8px;border-radius:999px;background:var(--color-well);color:var(--color-mute);', verdict: 'Storniert (' + (S.reason || '') + ').', verdictStyle: 'font-size:13px;color:var(--color-ink-2);', open: false, edit: () => {}, cancel: () => {} }
      : { when: 'Heute 15:00–17:30', title: 'Charter D-EXMA', note: 'Bitte volltanken, ich fliege allein.', hasNote: true, status: 'angefragt', pill: 'font-size:12px;font-weight:500;padding:2px 8px;border-radius:999px;border:1px dashed var(--color-sky-600);color:var(--color-sky-ink);', verdict: 'Wartet auf Bestätigung, danach mit Einschränkung möglich: Landung nach der Dämmerung, deshalb keine Passagiere.', verdictStyle: 'font-size:13px;color:var(--color-warn-ink);line-height:1.4;', open: true, edit: set({ toast: 'Ändern führt zurück zur Zeitauswahl. Danach wird die Buchung wieder angefragt.' }), cancel: set({ storno: true, reason: null }) });
    mine.push({ when: 'Sa, 21.11. 09:00–16:00', title: 'Charter D-EXMA', note: '', hasNote: false, status: 'bestätigt', pill: 'font-size:12px;font-weight:500;padding:2px 8px;border-radius:999px;background:var(--color-sky-soft);color:var(--color-sky-ink);', verdict: 'Kann stattfinden.', verdictStyle: 'font-size:13px;color:var(--color-sky-ink);', open: true, edit: set({ toast: 'Ändern führt zurück zur Zeitauswahl. Danach wird die Buchung wieder angefragt.' }), cancel: set({ toast: 'Im Dummy lässt sich die Buchung heute 15:00 stornieren.' }) });

    const reasons = ['Wetter', 'Persönliche Gründe', 'Technik', 'Organisatorisch', 'Sonstiges'].map((r) => ({ label: r, pick: () => this.setState({ reason: r }), style: 'height:40px;padding:0 12px;border-radius:16px;font-size:14px;cursor:pointer;' + (S.reason === r ? 'background:var(--color-sky-soft);border:1.5px solid var(--color-sky-600);color:var(--color-sky-ink);font-weight:600;' : 'background:var(--color-white);border:1px solid var(--color-line-2);color:var(--color-ink);') }));

    let cta = null, ctaLabel = '', tapText = '';
    const isRoot = S.step === 'start' || S.step === 'meine' || S.step === 'done';
    if (S.step === 'start') tapText = 'Schritt 1 von 3';
    if (S.step === 'zeit') { cta = () => (S.multi && S.ret === null ? this.setState({ toast: 'Bitte den Rückgabetag wählen.' }) : this.setState({ step: 'check', toast: '' })); ctaLabel = 'Weiter'; tapText = 'Schritt 2 von 3'; }
    if (S.step === 'check') { cta = set({ step: 'done', made: true }); ctaLabel = 'Anfrage senden'; tapText = 'Schritt 3 von 3'; }
    if (S.step === 'done') { cta = set({ step: 'meine' }); ctaLabel = 'Meine Buchungen'; }

    const T = { start: ['Do, 12.11. · 11:20', 'Buchen'], zeit: [S.res ? RES[S.res][0] + ' · frei ' + fmt(S.winS) + '–' + fmt(S.winE) : '', 'Zeit wählen'], check: ['Vor dem Absenden', 'Prüfen'], done: ['', 'Fertig'], meine: ['Frank Ohm', 'Meine Buchungen'] }[S.step];

    const Qs = {
      F08: ['Go/No-Go: streng oder warnend?', 'Abgelaufene Nachweise sperren die Buchung, die 90-Tage-Regel warnt nur (keine Passagiere), Wetter und Tageslicht warnen. Passt diese Gewichtung? Und soll Frank die Warnung vor dem Absenden ausdrücklich bestätigen?'],
      F09: ['Wetter', 'Reicht euch das entschlüsselte METAR am Platz, oder braucht ihr TAF, Wind in Bahnrichtung und Warnungen? Welche Quelle nutzt ihr heute?'],
      F03: ['Stornoregeln', 'Gibt es bei euch Fristen oder Gebühren für Stornos? Sind Wetterabsagen kostenlos? Wie spät darf ein Charterpilot noch absagen?'],
      F07: ['Einweisung je Muster', 'Frank ist auf C172 und PA-28 eingewiesen, UL nicht. Nach 90 Tagen ohne Flug auf einem Muster wäre ein Checkflug fällig. Ist das bei euch so?']
    };
    const qd = S.q ? { num: S.q, title: Qs[S.q][0], text: Qs[S.q][1] } : { num: '', title: '', text: '' };

    const icons = { home: 'M3 11l9-8 9 8M5 10v10h14V10', cal: 'M4 6h16v14H4zM4 10h16M9 3v4M15 3v4', plus: 'M12 5v14M5 12h14', book: 'M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11', me: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6' };
    const tabs = [['Heute', 'home'], ['Kalender', 'cal'], ['Buchen', 'plus'], ['Flugbuch', 'book'], ['Ich', 'me']].map((t) => { const c = t[0] === 'Buchen'; return { href: ({ Heute: '/app', Kalender: '/app/kalender', Buchen: '/app/charter', Flugbuch: '/app/meine-daten', Ich: '/app/meine-daten' })[t[0]], label: t[0], icon: icons[t[1]], style: 'flex:1;min-height:48px;border:0;background:transparent;text-decoration:none;display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer;color:' + (c ? 'var(--color-link)' : 'var(--color-mute)') + ';font-weight:' + (c ? '600' : '400') + ';', iconWrap: c ? 'width:44px;height:30px;border-radius:24px;background:var(--color-night);color:var(--color-white);display:flex;align-items:center;justify-content:center;' : 'height:30px;display:flex;align-items:center;justify-content:center;' }; });
    const seg = (on) => 'flex:1;height:34px;border:0;border-radius:12px;font-size:14px;cursor:pointer;' + (on ? 'background:var(--color-white);color:var(--color-ink);font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,0.08);' : 'background:transparent;color:var(--color-mute);');
    const meineOn = S.step === 'meine';

    return {
      fragenBtn: 'height:24px;padding:0 8px;border-radius:5px;font-size:11px;font-weight:600;cursor:pointer;border:1px solid ' + (S.fragen ? 'var(--color-sky-line)' : 'var(--color-night-line)') + ';background:' + (S.fragen ? 'var(--color-sky-600)' : 'transparent') + ';color:var(--color-white);',
      toggleFragen: () => this.setState({ fragen: !S.fragen, q: null }), restart: () => this.setState(this.initial()),
      note: S.note, onNote: (e) => this.setState({ note: e && e.target ? e.target.value : '' }), noteText: S.note.trim(), hasNote: !!S.note.trim(),
      subTitle: T[0], title: T[1], showTap: !!tapText, tapText: tapText,
      canBack: S.step === 'zeit' || S.step === 'check', back: set({ step: S.step === 'check' ? 'zeit' : 'start' }),
      isRoot: isRoot, segNeu: seg(!meineOn), segMeine: seg(meineOn), goNeu: set({ step: 'start' }), goMeine: set({ step: 'meine' }), meineLabel: 'Meine Buchungen (' + (S.made ? 3 : 2) + ')',
      isStart: S.step === 'start', isZeit: S.step === 'zeit', isCheck: S.step === 'check', isDone: S.step === 'done', isMeine: S.step === 'meine',
      days: days, isToday: S.day === 0, notToday: S.day !== 0, planes: planes, mF08: M(['F08', 'F07']),
      startOpts: startOpts, endOpts: endOpts, startVal: String(S.start), endVal: String(S.end),
      onStart: (e) => { const t = parseFloat(e.target.value); this.setState({ start: t, end: Math.max(t + 0.25, Math.min(S.winE, t + (S.end - S.start))) }); },
      onEnd: (e) => this.setState({ end: parseFloat(e.target.value) }),
      bisLabel: S.multi ? 'Bis (Rückgabetag)' : 'Bis', durLine: multiOk ? 'Rückgabe Fr, 13.11., ' + fmt(S.end) + ' · über Nacht' : 'Dauer ' + fdur(dur) + ' · bis ' + fmt(S.winE) + ' ist frei',
      multi: S.multi, toggleMulti: () => this.setState({ multi: !S.multi, ret: null }),
      switchStyle: 'width:52px;height:32px;border-radius:24px;border:0;padding:3px;cursor:pointer;display:flex;justify-content:' + (S.multi ? 'flex-end' : 'flex-start') + ';background:' + (S.multi ? 'var(--color-sky-600)' : '#D3D5D9') + ';',
      knobStyle: 'width:26px;height:26px;border-radius:16px;background:var(--color-white);display:block;',
      retDays: retDays,
      recapTitle: recapTitle, recapWhen: recapWhen,
      verdict: spaet ? 'Kann stattfinden, nach der Dämmerung ohne Passagiere.' : 'Kann stattfinden.', verdictColor: spaet || S.res === 'EXMC' ? 'var(--color-warn-ink)' : 'var(--color-sky-ink)',
      checks: checks, wx: wx, mF09: M(['F09']), raw: S.raw, showRaw: S.raw, toggleRaw: () => this.setState({ raw: !S.raw }), rawLabel: S.raw ? 'Original ausblenden' : 'Original-METAR anzeigen',
      mine: mine,
      hasCta: !!cta, cta: cta || (() => {}), ctaLabel: ctaLabel,
      hasToast: !!S.toast, toast: S.toast,
      tabs: tabs,
      showStorno: S.storno, closeStorno: () => this.setState({ storno: false, stornoErr: '' }), reasons: reasons, mF03: M(['F03']),
      freitext: S.freitext, onFreitext: (e) => this.setState({ freitext: e.target.value, stornoErr: '' }),
      freiLabel: S.reason === 'Persönliche Gründe' ? 'Begründung (freiwillig)' : 'Begründung (Pflicht)',
      freiStyle: 'border:1px solid ' + (S.stornoErr && !S.freitext.trim() ? 'var(--color-bad)' : 'var(--color-line-2)') + ';border-radius:16px;padding:10px 12px;font-size:14px;resize:none;',
      hasStornoErr: !!S.stornoErr, stornoErr: S.stornoErr,
      doStorno: () => { if (!S.reason) return this.setState({ stornoErr: 'Bitte einen Grund wählen.' }); if (S.reason !== 'Persönliche Gründe' && !S.freitext.trim()) return this.setState({ stornoErr: 'Bitte kurz schreiben, warum du stornierst.' }); this.setState({ storno: false, cancelled: true, stornoErr: '' }); },
      showQ: !!S.q, qd: qd, closeQ: () => this.setState({ q: null })
    };
  }

  render() {
    const v = this.renderVals();
    return (
<>
<div className="handy bg-paper text-ink flex flex-col overflow-hidden relative"><div className="bg-white border-b border-b-line py-3 px-4.5 flex flex-col gap-2.5"><div className="flex items-center gap-2.5">{v.canBack ? <><button className="w-9 h-9 border-0 rounded-xl bg-well cursor-pointer flex items-center justify-center" onClick={v.back} aria-label="Zurück"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-ink-2)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg></button></> : null}
<div className="flex-1 min-w-0"><div className="text-[12px] text-mute">{v.subTitle}</div>
<h1 className="mx-0 mt-0.25 mb-0 text-[19px] font-medium tracking-tight">{v.title}</h1></div>
{v.showTap ? <><span className="text-[12px] text-mute">{v.tapText}</span></> : null}</div>
{v.isRoot ? <><div className="flex bg-well rounded-xl p-0.75 gap-0.5"><button style={css(v.segNeu)} onClick={v.goNeu}>Neu buchen</button>
<button style={css(v.segMeine)} onClick={v.goMeine}>{v.meineLabel}</button></div></> : null}</div>
<div className="flex-1 overflow-y-auto px-4 pt-3.5 pb-4.5 flex flex-col gap-3">{v.isStart ? <><div className="flex flex-col gap-3"><div className="bg-warn-faint border border-warn-line rounded-3xl p-3.5 flex flex-col gap-1.5 text-warn-ink"><div className="flex items-center gap-2"><span className="text-[15px] font-semibold flex-1">Du darfst heute fliegen, nachts ohne Passagiere</span></div>
<span className="text-[13px] leading-[1.4]">Bei Tag darfst du Passagiere mitnehmen. Nach der Dämmerung (17:07) nicht, dir fehlt eine Nachtlandung in den letzten 90 Tagen.</span></div>
<div className="flex gap-1.5">{liste(v.days).map((d: any, i0: number) => (<button key={i0} style={css(d?.style)} onClick={d?.pick}><span className="text-[11px]">{d?.wd}</span>
<span className="text-[16px] font-semibold">{d?.num}</span></button>))}</div>
{v.isToday ? <><div className="flex flex-col gap-2.5"><div className="text-[13px] font-semibold py-0 px-0.5">Freie Zeiten heute</div>
{liste(v.planes).map((p: any, i0: number) => (<div key={i0} style={css(p?.box)}><div className="flex justify-between items-baseline gap-2"><span className="text-[16px] font-semibold">{p?.label}</span>
<span className="text-[12px] text-mute">{p?.type}</span></div>
{p?.ok ? <><div className="flex flex-wrap gap-2">{liste(p?.wins).map((w: any, i1: number) => (<button key={i1} className="h-11 py-0 px-3.5 rounded-2xl border-[1.5px] border-sky-600 bg-white text-sky-ink text-[15px] font-semibold cursor-pointer" onClick={w?.pick}>{w?.label}</button>))}</div>
{p?.hasHint ? <><div className="text-[12px] text-warn-ink">{p?.hint}</div></> : null}
{" "}</> : null}
{" "}
{p?.no ? <><div className="text-[13px] text-mute">{p?.why}</div></> : null}</div>))}</div></> : null}
{v.notToday ? <><div className="mt-7.5 text-center text-mute text-[14px] leading-[1.5] py-0 px-5">Für diesen Tag gibt es im Dummy keine Beispieldaten. Wähle heute.</div></> : null}</div></> : null}
{v.isZeit ? <><div className="flex flex-col gap-3.5"><div className="bg-white border border-line rounded-3xl p-3.5 flex flex-col gap-3 karte"><div className="flex gap-2.5"><label className="flex-1 flex flex-col gap-1 text-[12px] text-mute">Von
<Auswahl breit value={v.startVal ?? ""} onChange={v.onStart} optionen={v.startOpts} /></label>
<label className="flex-1 flex flex-col gap-1 text-[12px] text-mute">{v.bisLabel}
<Auswahl breit value={v.endVal ?? ""} onChange={v.onEnd} optionen={v.endOpts} /></label></div>
<div className="text-[13px] text-ink-2">{v.durLine}</div></div>
<div className="bg-white border border-line rounded-3xl p-3.5 flex flex-col gap-2.5 karte"><div className="flex justify-between items-center"><span className="text-[14px] font-semibold">Über Nacht behalten</span>
<button style={css(v.switchStyle)} onClick={v.toggleMulti} aria-label="Mehrtägig umschalten"><span style={css(v.knobStyle)} /></button></div>
{v.multi ? <><div className="flex flex-col gap-2"><span className="text-[12px] text-mute">Rückgabe am</span>
<div className="flex gap-2 flex-wrap">{liste(v.retDays).map((r: any, i0: number) => (<Fragment key={i0}>{r?.ok ? <><button style={css(r?.style)} onClick={r?.pick}><span className="font-semibold">{r?.label}</span>
<span className="text-[11px] text-mute">{r?.sub}</span></button></> : null}
{r?.no ? <><span style={css(r?.style)}><span className="font-semibold">{r?.label}</span>
<span className="text-[11px]">{r?.sub}</span></span></> : null}</Fragment>))}</div>
<span className="text-[12px] text-mute">Höchstens 7 Tage. Tage, an denen das Flugzeug schon gebucht ist, sind nicht wählbar.</span></div></> : null}</div></div></> : null}
{v.isCheck ? <><div className="flex flex-col gap-3"><div className="bg-white border border-line rounded-3xl p-3.5 flex flex-col gap-1 karte"><span className="text-[18px] font-semibold">{v.recapTitle}</span>
<span className="text-[14px] text-ink-2">{v.recapWhen}</span>
<span style={css(`font-size: 15px; font-weight: 600; margin-top: 6px; color: ${v.verdictColor}`)}>{v.verdict}</span></div>
{liste(v.checks).map((c: any, i0: number) => (<div key={i0} style={css(c?.box)}><span style={css(c?.tagStyle)}>{c?.tag}</span>
{" "}
<span className="text-[13px] leading-[1.45]">{c?.text}</span></div>))}
<div className="bg-white border border-line rounded-3xl p-3.5 flex flex-col gap-2 karte"><div className="flex items-center gap-2"><span className="text-[14px] font-semibold flex-1">Wetter Musterhafen · 11:20</span></div>
<div className="grid [grid-template-columns:repeat(2,_minmax(0,_1fr))] gap-2">{liste(v.wx).map((w: any, i0: number) => (<div key={i0} className="bg-paper rounded-xl py-2 px-2.5"><div className="text-[11px] text-mute">{w?.k}</div>
<div className="text-[14px] font-semibold">{w?.v}</div></div>))}</div>
<button className="self-start border-0 bg-transparent text-link text-[13px] p-0 cursor-pointer" onClick={v.toggleRaw}>{v.rawLabel}</button>
{v.showRaw ? <><code className="text-[12px] bg-well rounded-xl py-2 px-2.5 text-ink-2 [word-break:break-all]">METAR Musterhafen 121050Z 24012G22KT 9999 FEW025 BKN045 09/04 Q1012 · Beispiel</code></> : null}</div>
<label className="bg-white border border-line rounded-3xl p-3.5 flex flex-col gap-2"><span className="text-[14px] font-semibold">Bemerkung (freiwillig)</span>
<textarea className="w-full border border-line-2 rounded-xl py-2.5 px-3 text-[16px] leading-[1.4] text-ink bg-white resize-y" rows={2} value={v.note ?? ""} onChange={v.onNote} placeholder="z. B. bitte volltanken" /></label>
<div className="text-[12px] text-mute leading-[1.45] py-0 px-0.5">Die Flugschule bestätigt deine Anfrage. Bis dahin ist der Zeitraum für dich reserviert.</div></div></> : null}
{v.isDone ? <><div className="bg-white border border-sky-line rounded-3xl p-4.5 flex flex-col gap-2"><div className="w-11 h-11 rounded-full bg-sky-soft flex items-center justify-center"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--color-sky-600)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg></div>
<div className="text-[18px] font-semibold">Anfrage gesendet</div>
<div className="text-[14px] text-ink-2 leading-[1.45]">{v.recapTitle}{" · "}{v.recapWhen}. Du bekommst eine Nachricht, sobald die Flugschule bestätigt.</div>
{v.hasNote ? <><div className="text-[14px] text-ink-2 leading-[1.45] [overflow-wrap:anywhere]"><b className="font-semibold">Bemerkung:</b>
{" "}{v.noteText}</div></> : null}</div></> : null}
{v.isMeine ? <><div className="flex flex-col gap-2.5">{liste(v.mine).map((b: any, i0: number) => (<div key={i0} className="bg-white border border-line rounded-3xl p-3.5 flex flex-col gap-2 karte"><div className="flex justify-between items-center gap-2"><span className="text-[12px] text-mute">{b?.when}</span>
<span style={css(b?.pill)}>{b?.status}</span></div>
<span className="text-[16px] font-semibold">{b?.title}</span>
<span style={css(b?.verdictStyle)}>{b?.verdict}</span>
{b?.hasNote ? <><span className="text-[13px] text-ink-2 leading-[1.4] [overflow-wrap:anywhere]"><b className="font-semibold">Bemerkung:</b>
{" "}{b?.note}</span></> : null}
{b?.open ? <><div className="flex gap-2"><button className="flex-1 h-10.5 border border-line-2 rounded-2xl bg-white text-[14px] cursor-pointer" onClick={b?.edit}>Ändern</button>
<button className="flex-1 h-10.5 border border-line-2 rounded-2xl bg-white text-[14px] text-bad-ink cursor-pointer" onClick={b?.cancel}>Stornieren</button></div></> : null}</div>))}</div></> : null}
{v.hasToast ? <><div className="text-[13px] text-ink-2 bg-well rounded-xl py-2.5 px-3">{v.toast}</div></> : null}</div>
{v.hasCta ? <><div className="bg-white border-t border-t-line px-4 pt-3 pb-3.5"><button className="w-full h-13 border-0 rounded-2xl bg-night text-white text-[16px] font-semibold cursor-pointer" onClick={v.cta}>{v.ctaLabel}</button></div></> : null}
<nav className="bg-white border-t border-t-line flex justify-around px-1.5 pt-2 pb-6" aria-label="Tab-Leiste">{liste(v.tabs).map((t: any, i0: number) => (<Verweis key={i0} className="text-link hover:text-sky-ink" style={css(t?.style)} href={t?.href} aria-label={t?.label}><span style={css(t?.iconWrap)}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={t?.icon} /></svg></span>
{" "}
<span className="text-[11px]">{t?.label}</span></Verweis>))}</nav>
{v.showStorno ? <><div className="absolute inset-0 [background:rgba(22,25,29,0.35)] flex items-end"><div className="w-full bg-white [border-radius:20px_20px_0_0] px-4.5 pt-4.5 pb-7.5 flex flex-col gap-3"><div className="flex items-center gap-2"><span className="text-[17px] font-semibold flex-1">Buchung stornieren</span></div>
<div className="text-[13px] text-ink-2">Heute 15:00–17:30 · D-EXMA. Kostenlos, weil die Buchung noch nicht bestätigt ist (Vorschlag).</div>
<div className="flex flex-wrap gap-2">{liste(v.reasons).map((r: any, i0: number) => (<button key={i0} style={css(r?.style)} onClick={r?.pick}>{r?.label}</button>))}</div>
<label className="flex flex-col gap-1 text-[12px] text-mute">{v.freiLabel}
<textarea style={css(v.freiStyle)} rows={2} value={v.freitext ?? ""} onChange={v.onFreitext} placeholder="Zum Beispiel: Wolkenuntergrenze am Ziel zu niedrig" /></label>
{v.hasStornoErr ? <><div className="text-[13px] text-bad-ink bg-bad-soft rounded-xl py-2 px-2.5">{v.stornoErr}</div></> : null}
<div className="flex gap-2"><button className="flex-1 h-12 border border-line-2 rounded-2xl bg-white text-[15px] cursor-pointer" onClick={v.closeStorno}>Behalten</button>
<button className="flex-1 h-12 border-0 rounded-2xl bg-night text-white text-[15px] font-semibold cursor-pointer" onClick={v.doStorno}>Stornieren</button></div></div></div></> : null}
{v.showQ ? <><div className="absolute inset-0 [background:rgba(22,25,29,0.35)] flex items-end"><div className="w-full bg-white [border-radius:20px_20px_0_0] px-4.5 pt-4.5 pb-8.5 flex flex-col gap-2.5"><div className="flex items-center gap-2"><span className="text-[11px] font-semibold bg-night text-white rounded-xl py-0.5 px-1.75">{v.qd?.num}</span>
<span className="text-[16px] font-semibold flex-1">{v.qd?.title}</span>
<button className="w-8 h-8 border-0 rounded-xl bg-well cursor-pointer" onClick={v.closeQ} aria-label="Schließen">✕</button></div>
<div className="text-[14px] leading-[1.5] text-ink-2">{v.qd?.text}</div></div></div></> : null}</div>
</>
    );
  }
}
