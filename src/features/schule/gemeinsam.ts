// @ts-nocheck – Prototyp-Logik aus den Entwürfen, bewusst ohne strenge Typen
// Von mehreren Seiten genutzte Beispieldaten, Regeln und Bausteine (eine Quelle).
import { Seite } from "./Seite";

export class Gemeinsam extends Seite {
  abrRegeln() {
    // Wonach abgerechnet wird, je Flugart: was der Kunde zahlt und was Fluglehrer oder Pilot bekommt. Die eine Quelle, wortgleich auf allen Seiten, die damit rechnen.
    // Geändert wird sie in den Einstellungen; im Dummy gemerkt, bis der Browser-Tab geschlossen wird.
    const k = { schulung: 'Blockzeit', allein: 'Blockzeit', uebung: 'Blockzeit', charter: 'Blockzeit', rundflug: 'Flugzeit', schnupper: 'Flugzeit' };
    const p = { schulung: 'Blockzeit', uebung: 'Blockzeit', rundflug: 'Blockzeit', schnupper: 'Blockzeit' };
    try { const s = JSON.parse(sessionStorage.getItem('fo-abrechnung') || 'null'); if (s && s.kunde && s.pilot) return { kunde: Object.assign(k, s.kunde), pilot: Object.assign(p, s.pilot), own: true }; } catch (e) {}
    return { kunde: k, pilot: p, own: false };
  }

  pilotMin(t, flug, block) {
    // Bezahlte Minuten eines Flugs ohne Briefing
    const a = /Schnupper/.test(t) ? 'schnupper' : (/Rundflug/.test(t) ? 'rundflug' : (/Übungsflug|Auffrischung|Checkflug/.test(t) ? 'uebung' : (/Simulator/.test(t) ? 'sim' : 'schulung')));
    return this.abrRegeln().pilot[a] === 'Flugzeit' ? flug : block;
  }

  pilotSatz() {
    const P = this.abrRegeln().pilot, N = { schulung: 'Schulungen', uebung: 'Übungsflügen', rundflug: 'Rundflügen', schnupper: 'Schnupperflügen' };
    const f = Object.keys(N).filter((x) => P[x] === 'Flugzeit').map((x) => N[x]);
    if (!f.length) return 'Blockzeit plus Briefingzeit';
    if (f.length === 4) return 'Flugzeit plus Briefingzeit';
    return 'Blockzeit plus Briefingzeit, bei ' + (f.length > 1 ? f.slice(0, -1).join(', ') + ' und ' : '') + f[f.length - 1] + ' Flugzeit plus Briefingzeit';
  }

  rechPos(k) {
    // Rechnungspositionen November aus den Zeiten im Bordbuch. Die eine Quelle, wortgleich in Abrechnung, Meine Abrechnung, Meine Daten und Heute.
    // [Datum, Art, Kennzeichen, Block, Flug, Fluglehrer, Landungen, Heimatplatz]
    const F = {
      TBR: [['05.11.', 'schulung', 'EXMA', 75, 60, 'ABG', 8, 1], ['07.11.', 'schulung', 'EXMA', 62, 50, 'OPE', 7, 1], ['09.11.', 'allein', 'EXMA', 54, 40, '', 6, 1]],
      PWE: [['07.11.', 'schulung', 'EXMC', 80, 58, 'ABG', 3, 0], ['09.11.', 'schulung', 'EXMC', 85, 72, 'JKR', 5, 1], ['11.11.', 'sim', 'SIM', 90, 90, 'OPE', 0, 0]],
      JKR: [['08.11.', 'charter', 'MXMU', 90, 75, '', 2, 0]],
      LHO: [['05.11.', 'schulung', 'EXMA', 76, 61, 'ABG', 8, 1], ['10.11.', 'schulung', 'EXMC', 85, 62, 'OPE', 6, 1], ['11.11.', 'schulung', 'EXMA', 75, 61, 'ABG', 9, 1]],
      SNO: [['03.11.', 'schulung', 'EXMB', 70, 57, 'ABG', 6, 1]],
      FOH: [['04.11.', 'charter', 'EXMA', 115, 100, '', 2, 0]],
      FOH2: [['08.11.', 'charter', 'EXMB', 105, 90, '', 1, 1]],
      ABG: [['01.11.', 'charter', 'MXMU', 70, 58, '', 4, 1]],
      MKA: [['02.11.', 'schulung', 'EXMA', 64, 50, 'ABG', 7, 1], ['09.11.', 'schulung', 'EXMA', 65, 52, 'JKR', 6, 1]]
    };
    const PR = { EXMA: 210, EXMB: 210, EXMC: 225, MXMU: 140, SIM: 90, FI: 65, LDG: 12 };
    const N = { schulung: 'Schulung', allein: 'Alleinflug', charter: k === 'ABG' ? 'Charter privat' : 'Charter' };
    // Schon übergebene oder bezahlte Rechnungen bleiben, wie sie geschrieben wurden
    const R = k === 'FOH' || k === 'MKA' ? {} : this.abrRegeln().kunde, out = [];
    const add = (d, t, q, u, p, b) => out.push({ d: d, t: t, q: q, u: u, p: p, b: b, amt: Math.round((u === 'min' ? (q / 60) * p : q * p) * 100) / 100 });
    F[k].forEach((f) => {
      if (f[1] === 'sim') { add(f[0], 'Simulator SIM 1', f[3], 'min', PR.SIM, 'Gerätezeit'); add(f[0], 'Fluglehrer ' + f[5], f[3], 'min', PR.FI, 'Gerätezeit'); return; }
      const r = R[f[1]] || 'Blockzeit', q = r === 'Flugzeit' ? f[4] : f[3], b = r === 'Flugzeit' ? 'Flugzeit' : 'Blockzeit';
      // Zähler: Tacho läuft nach Drehzahl, Hobbs mit dem Motor; ohne Zähler gilt die Blockzeit
      const z = r !== 'Zähler' || f[2] === 'MXMU' ? null : (f[2] === 'EXMC' ? [Math.round(f[3] / 6) * 6, 'laut Hobbs'] : [Math.round((f[4] / 60 + 0.15) * 10) * 6, 'laut Tacho']);
      add(f[0], N[f[1]] + ' D-' + f[2] + ' · Flugzeug', z ? z[0] : q, 'min', PR[f[2]], z ? z[1] : b);
      if (f[5]) add(f[0], 'Fluglehrer ' + f[5], q, 'min', PR.FI, b);
      if (f[6]) add(f[0], (f[6] === 1 ? 'Landung' : 'Landungen') + (f[7] ? ' Heimatplatz' : ''), f[6], 'x', PR.LDG, '');
    });
    return out;
  }

  rechSum(k) { return this.rechPos(k).reduce((a, x) => a + x.amt, 0); }

  pilotStd() {
    // Flüge der Fluglehrer und Piloten im November, wie im Bordbuch. Wortgleich in Mitarbeiter und Abrechnung.
    // [Datum, Art, Ressource, Flug, Block, Briefing, Stand] in Minuten
    return {
      ABG: [['12.11.', 'Schulung PWE', 'D-EXMA', 61, 75, 0, 'debrief'], ['11.11.', 'Schulung LHO', 'D-EXMA', 61, 75, 40, 'ok'], ['10.11.', 'Schnupperflug (Gutschein)', 'D-MXMU', 31, 40, 30, 'in'], ['10.11.', 'Schulung SNO', 'D-EXMB', 55, 68, 50, 'buero'], ['07.11.', 'Schulung PWE', 'D-EXMC', 58, 80, 45, 'ok'], ['05.11.', 'Schulung SNO', 'D-EXMC', 55, 70, 40, 'schueler'], ['05.11.', 'Schulung LHO', 'D-EXMA', 61, 76, 40, 'ok'], ['05.11.', 'Schulung TBR', 'D-EXMA', 60, 75, 40, 'ok'], ['03.11.', 'Schulung SNO', 'D-EXMB', 57, 70, 45, 'ok'], ['02.11.', 'Schulung MKA', 'D-EXMA', 50, 64, 40, 'ok']],
      JKR: [['12.11.', 'Schulung SNO', 'D-EXMB', 48, 66, 45, 'schueler'], ['09.11.', 'Schulung PWE', 'D-EXMC', 72, 85, 40, 'ok'], ['09.11.', 'Schulung MKA', 'D-EXMA', 52, 65, 35, 'ok'], ['05.11.', 'Rundflug (mydays)', 'D-EXMA', 31, 40, 30, 'in']],
      OPE: [['12.11.', 'Simulator LHO', 'SIM 1', 0, 90, 30, 'buero'], ['11.11.', 'Simulator PWE', 'SIM 1', 0, 90, 30, 'ok'], ['10.11.', 'Rundflug (Jochen Schweizer)', 'D-EXMC', 32, 42, 30, 'in'], ['10.11.', 'Schulung LHO', 'D-EXMC', 62, 85, 40, 'ok'], ['07.11.', 'Schulung TBR', 'D-EXMA', 50, 62, 40, 'ok'], ['06.11.', 'Rundflug (mydays)', 'D-MXMU', 30, 40, 30, 'in']],
      MWI: [['07.11.', 'Rundflug (mydays)', 'D-EXMA', 33, 45, 30, 'in'], ['03.11.', 'Rundflug (direkt)', 'D-EXMC', 42, 52, 30, 'in']]
    };
  }

  fdBuild(o) {
    // Gemeinsamer Flugdaten-Block. Steht wortgleich im Bordbuch (Fenster „Flug“) und auf der Flug-Seite (Debriefing).
    const str = (x) => (x == null ? '' : String(x));
    const toMin = (s) => { const m = /^(\d{1,2}):([0-5]\d)$/.exec(str(s).trim()); return m ? parseInt(m[1], 10) * 60 + parseInt(m[2], 10) : null; };
    const clock = (s) => { const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(str(s).trim()); return m ? parseInt(m[1], 10) * 60 + parseInt(m[2], 10) : null; };
    const hm = (m) => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
    const num = (s) => { let t = str(s).trim(); if (t.indexOf(',') >= 0) t = t.replace(/\./g, '').replace(',', '.'); return /^\d+(\.\d+)?$/.test(t) ? parseFloat(t) : null; };
    const de1 = (x) => x.toFixed(1).replace('.', ',');
    const span = (a, b) => (b - a + 1440) % 1440;
    const v = (k) => str(o.val(k));
    const ed = !!o.editing;
    const base = 'height:40px;width:100%;box-sizing:border-box;border-radius:12px;padding:0 10px;font-size:15px;font-variant-numeric:tabular-nums;';
    const fld = (k, label, p) => {
      p = p || {};
      const edit = ed && !p.locked;
      const val = v(k);
      return {
        k: label, v: val, vShow: val.trim() ? val : '–', ph: p.ph || '', edit: edit, show: !edit, onChange: o.set(k),
        inStyle: base + 'color:var(--color-ink);' + (p.warn ? 'border:1.5px solid var(--color-warn);background:var(--color-warn-faint);' : 'border:1px solid var(--color-line-2);background:var(--color-white);'),
        vStyle: base + 'display:flex;align-items:center;border:1px solid var(--color-line);background:var(--color-paper);' + (o.changed(k) ? 'font-weight:600;color:var(--color-info-ink);' : 'color:var(--color-ink);')
      };
    };
    const ab = clock(v('ab')), st = clock(v('start')), la = clock(v('land')), an = clock(v('an'));
    const bl = toMin(v('block')), fl = toMin(v('flight')), br = o.hasBrief ? toMin(v('brief')) : null;
    const from = num(v('ctrFrom')), to = num(v('ctrTo'));
    const times = [fld('ab', 'Block ab (UTC)', { ph: '08:05' }), fld('start', 'Start (UTC)', { ph: '08:14' }), fld('land', 'Landung (UTC)', { ph: '09:12' }), fld('an', 'Block an (UTC)', { ph: '09:18' })];
    const main = [fld('block', 'Blockzeit (h:mm)', { ph: '1:13' }), fld('flight', 'Flugzeit (h:mm)', { ph: '0:58' }), fld('ldg', 'Landungen', { ph: '6' }), fld('route', 'Strecke', { ph: 'EDXX–EDXX' })];
    const ctr = o.unit ? [fld('ctrFrom', o.unit + ' vorher', { locked: !o.canEditPrev }), fld('ctrTo', o.unit + ' nachher')] : [];
    const brief = o.hasBrief ? [fld('brief', 'Briefingzeit vor und nach dem Flug (h:mm, Pflicht)', { warn: br === null, ph: 'selbst eintragen, z. B. 0:45' })] : [];
    const fuel = [fld('fuelL', 'Getankt (Liter, AVGAS)', { ph: 'leer = nicht getankt' }), fld('fuelWo', 'Wo', { ph: 'z. B. EDXX' }), fld('fuelRest', 'Restmenge nach dem Flug (optional)', { ph: 'z. B. 120 l' })];

    const sum = [['Blockzeit', bl === null ? '–' : hm(bl)], ['Flugzeit', fl === null ? '–' : hm(fl)]];
    if (o.hasBrief) { sum.push(['Briefing', br === null ? '–' : hm(br)]); sum.push(['Gesamt (Block + Briefing)', bl === null || br === null ? '–' : hm(bl + br)]); }
    sum.push(['Strecke', v('route').trim() || '–']);

    // Prüfzeilen: warnen nur, gespeichert wird trotzdem (Blockzeit und Flugzeit trägt man von Hand ein)
    const oks = [], rest = [];
    if (ab !== null && an !== null && bl !== null && span(ab, an) !== bl) rest.push(['c', 'Block ab–an ergibt ' + hm(span(ab, an)) + ', eingetragen sind ' + hm(bl) + ' Blockzeit. Bitte prüfen.']);
    if (st !== null && la !== null && fl !== null && span(st, la) !== fl) rest.push(['c', 'Start bis Landung ergibt ' + hm(span(st, la)) + ', eingetragen sind ' + hm(fl) + ' Flugzeit. Bitte prüfen.']);
    if (bl !== null && fl !== null && fl > bl) rest.push(['w', 'Die Flugzeit ist länger als die Blockzeit.']);
    if (o.unit) {
      if (from !== null && to !== null && bl !== null && fl !== null) {
        const d = Math.round((to - from) * 10) / 10;
        const exp = o.basis === 'block' ? bl / 60 : fl / 60 + (o.perFlight || 0);
        const ref = o.basis === 'block' ? 'Blockzeit' : 'Flugzeit';
        if (to < from) rest.push(['w', o.unit + ' nachher ist kleiner als vorher.']);
        else if (Math.abs(d - exp) <= 0.15) oks.push('Differenz ' + de1(d) + ' h passt zur ' + ref);
        else rest.push(['c', 'Differenz ' + de1(d) + ' h passt nicht zur ' + ref + ' (' + de1(exp) + ' h). Bitte prüfen.']);
      }
      if (o.gap) rest.push(['c', 'Der Stand schließt nicht an den Vorflug an (Lücke ' + de1(o.gap) + ' h).']);
      else if (from !== null) oks.push('der Stand schließt an den letzten Eintrag im Bordbuch an');
    } else rest.push(['i', 'Kein Zähler eingebaut (Einstellungen › Flugzeuge und Wartung). Abgerechnet wird nach den eingetragenen Zeiten, die Wartungsstunden zählen aus den Blockzeiten.']);
    const CK = { ok: ['OK', 'var(--color-ok)', 'var(--color-ok-soft)', 'var(--color-ok-ink)'], c: ['PRÜFEN', 'var(--color-warn)', 'var(--color-warn-faint)', 'var(--color-warn-ink)'], w: ['FEHLER', 'var(--color-bad)', 'var(--color-bad-soft)', 'var(--color-bad-ink)'], i: ['INFO', 'var(--color-mute)', 'var(--color-paper)', 'var(--color-ink-2)'] };
    const ck = (lvl, text) => { const c = CK[lvl]; return { tag: c[0], text: text, box: 'display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border-radius:12px;font-size:13px;background:' + c[2] + ';color:' + c[3] + ';', tagStyle: 'flex:0 0 auto;font-size:10px;font-weight:700;letter-spacing:0.04em;padding:2px 6px;border-radius:4px;background:' + c[1] + ';color:var(--color-white);margin-top:1px;' }; };
    const checks = (oks.length ? [ck('ok', oks.join('; ').replace(/^./, (x) => x.toUpperCase()) + '.')] : []).concat(rest.map((r) => ck(r[0], r[1])));

    // Pflichtfelder und Formate: ohne diese wird nicht gespeichert bzw. nicht abgezeichnet
    const err = [];
    const req = [['ab', 'Block ab'], ['start', 'Start'], ['land', 'Landung'], ['an', 'Block an'], ['block', 'Blockzeit'], ['flight', 'Flugzeit'], ['ldg', 'Landungen'], ['route', 'Strecke']];
    if (o.unit) req.push(['ctrFrom', o.unit + ' vorher'], ['ctrTo', o.unit + ' nachher']);
    if (o.hasBrief) req.push(['brief', 'Briefingzeit']);
    req.forEach((r) => { if (!v(r[0]).trim()) err.push(r[1] + ' fehlt'); });
    [['ab', 'Block ab'], ['start', 'Start'], ['land', 'Landung'], ['an', 'Block an']].forEach((r) => { if (v(r[0]).trim() && clock(v(r[0])) === null) err.push(r[1] + ' bitte als hh:mm'); });
    [['block', 'Blockzeit'], ['flight', 'Flugzeit']].concat(o.hasBrief ? [['brief', 'Briefingzeit']] : []).forEach((r) => { if (v(r[0]).trim() && toMin(v(r[0])) === null) err.push(r[1] + ' bitte als h:mm'); });
    if (bl !== null && fl !== null && fl > bl) err.push('Flugzeit ist länger als die Blockzeit');
    if (v('ldg').trim() && !/^\d+$/.test(v('ldg').trim())) err.push('Landungen bitte als ganze Zahl');
    if (o.unit) {
      if (v('ctrFrom').trim() && from === null) err.push(o.unit + ' vorher bitte als Zahl');
      if (v('ctrTo').trim() && to === null) err.push(o.unit + ' nachher bitte als Zahl');
      if (from !== null && to !== null && to < from) err.push(o.unit + ' nachher ist kleiner als vorher');
    }
    if (v('fuelL').trim() && num(v('fuelL')) === null) err.push('Getankt bitte in Litern');

    const DT = { block: ['SPERREND', 'var(--color-bad)', 'var(--color-bad-soft)', 'var(--color-bad-ink)'], open: ['OFFEN', 'var(--color-mute)', 'var(--color-paper)', 'var(--color-ink-2)'], fixed: ['BEHOBEN', 'var(--color-link)', 'var(--color-sky-faint)', 'var(--color-sky-ink)'], neu: ['NEU', 'var(--color-warn)', 'var(--color-warn-faint)', 'var(--color-warn-ink)'] };
    const dBox = (t) => 'display:flex;flex-direction:column;gap:10px;padding:10px 12px;border-radius:12px;background:' + t[2] + ';color:' + t[3] + ';';
    const dTag = (t) => 'flex:0 0 auto;font-size:10px;font-weight:700;letter-spacing:0.04em;padding:2px 6px;border-radius:4px;background:' + t[1] + ';color:var(--color-white);margin-top:1px;';
    const defects = (o.defects || []).map((d) => { const t = DT[d.kind] || DT.open; return { title: d.title, meta: d.meta, tag: t[0], box: dBox(t), tagStyle: dTag(t) }; });
    let nd = null;
    if (o.newDefect) {
      const n = o.newDefect;
      const t = n.sperrend === 'ja' ? DT.block : (n.sperrend === 'nein' ? DT.open : DT.neu);
      const sb = (on, w) => 'height:32px;padding:0 12px;border-radius:12px;font-size:13px;cursor:pointer;' + (on ? (w ? 'background:var(--color-bad);color:var(--color-white);border:1px solid var(--color-bad);font-weight:600;' : 'background:var(--color-night);color:var(--color-white);border:1px solid var(--color-night);font-weight:600;') : 'background:var(--color-white);color:var(--color-ink);border:1px solid var(--color-line-2);');
      nd = { text: str(n.text), show: !ed, edit: ed, onText: n.onText, meta: n.meta || '', tag: t[0], box: dBox(t), tagStyle: dTag(t), pickNo: n.pickNo, pickYes: n.pickYes, noStyle: sb(n.sperrend === 'nein', false), yesStyle: sb(n.sperrend === 'ja', true) };
      if (!str(n.text).trim()) err.push('Beim neuen Mangel fehlt die Beschreibung');
      if (!n.sperrend) err.push('Beim neuen Mangel wählen, ob das Flugzeug weiter fliegen darf');
    }
    const none = () => {};
    return {
      title: o.title, hasHint: !!o.hint, hint: o.hint || '',
      times: times, main: main, hasCtr: ctr.length > 0, ctr: ctr, hasBrief: brief.length > 0, brief: brief, briefNote: o.briefNote || '',
      sum: sum.map((s) => ({ k: s[0], v: s[1] })), checks: checks, fuel: fuel, fuelMarks: o.fuelMarks || [],
      defects: defects, hasNew: !!nd, nd: nd || { text: '', show: false, edit: false, onText: none, meta: '', tag: '', box: '', tagStyle: '', pickNo: none, pickYes: none, noStyle: '', yesStyle: '' },
      noDefects: !defects.length && !nd, noDefectText: o.noDefectText || 'Keine Mängel aus diesem Flug.',
      canAddDefect: !!o.canAddDefect && !nd, addDefect: o.addDefect || none, defectLabel: o.defectLabel || 'Mangel melden',
      errors: err, blockMin: bl, flightMin: fl, briefMin: br
    };
  }

  cbBuild(o) {
    // Suchliste zum Auswählen (Person oder Flugzeug). Steht wortgleich in Kalender, Buchung, Rundflüge, Flugzeuge und Bordbuch.
    const norm = (t) => String(t || '').toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/([aou])e/g, '$1').replace(/[^a-z0-9 ]/g, '').trim();
    const DOT = { ok: 'var(--color-ok)', caution: 'var(--color-warn)', block: 'var(--color-bad)' }, INK = { caution: 'var(--color-warn-ink)', block: 'var(--color-bad-ink)' };
    const items = o.items || [], tok = norm(o.query).split(/\s+/).filter((x) => x);
    const isOn = (it) => (o.multi ? (o.value || []).indexOf(it.id) >= 0 : it.id === o.value);
    const byCode = (a, b) => (a.code < b.code ? -1 : (a.code > b.code ? 1 : 0));
    const rate = (it) => {
      const c = norm(it.code), n = norm(it.name), all = c + ' ' + n + ' ' + norm(it.sub);
      if (!tok.every((t) => all.indexOf(t) >= 0)) return -1;
      return c.indexOf(tok[0]) === 0 ? 0 : (n.split(' ').some((w) => w.indexOf(tok[0]) === 0) ? 1 : 2);
    };
    const groups = [];
    if (tok.length) {
      const hit = items.map((it) => [rate(it), it]).filter((x) => x[0] >= 0).sort((a, b) => a[0] - b[0] || byCode(a[1], b[1])).map((x) => x[1]);
      if (hit.length) groups.push([hit.length + ' Treffer', hit]);
    } else {
      const top = items.filter((it) => it.pinned), rest = items.filter((it) => !it.pinned).sort(byCode);
      if (top.length) groups.push(['', top]);
      if (o.recent) {
        const rc = o.recent.map((id) => rest.filter((it) => it.id === id)[0]).filter((x) => x), more = rest.filter((it) => rc.indexOf(it) < 0);
        if (rc.length) groups.push(['Zuletzt gebucht', rc]);
        if (more.length) groups.push(['Weitere von A bis Z · ' + more.length, more]);
      } else {
        const fr = rest.filter((it) => it.state !== 'block'), no = rest.filter((it) => it.state === 'block');
        if (fr.length) groups.push([(o.freeLabel || 'Frei zu dieser Zeit') + ' · ' + fr.length, fr]);
        if (no.length) groups.push([(o.blockLabel || 'Nicht frei') + ' · ' + no.length, no]);
      }
    }
    const flat = groups.reduce((a, g) => a.concat(g[1]), []);
    const onAt = flat.map(isOn).indexOf(true);
    const idx = o.index >= 0 ? Math.min(o.index, flat.length - 1) : (o.multi ? 0 : Math.max(0, onAt));
    const take = (it) => { if (it && !it.dis) o.onPick(it.id); };
    const rows = [];
    let i = -1;
    groups.forEach((g) => {
      if (g[0]) rows.push({ isHead: true, isItem: false, title: g[0] });
      g[1].forEach((it) => {
        i += 1;
        const on = isOn(it), hi = i === idx;
        rows.push({
          isHead: false, isItem: true, i: String(i), code: it.code, name: it.name, sub: it.sub || '', hasSub: !!it.sub, on: on, sel: on ? 'true' : 'false',
          hasState: !!it.stateText, state: it.stateText || '', dot: 'flex:0 0 7px;height:7px;border-radius:50%;background:' + (DOT[it.state] || 'var(--color-grey-2)') + ';',
          stateStyle: 'margin-left:auto;display:inline-flex;align-items:center;gap:6px;font-size:12px;white-space:nowrap;color:' + (INK[it.state] || 'var(--color-ink-2)') + ';',
          codeStyle: 'flex:0 0 ' + (o.codeW || 46) + 'px;font-size:13px;font-weight:600;white-space:nowrap;color:' + (on ? 'var(--color-sky-ink)' : 'var(--color-ink)') + ';',
          style: 'width:100%;box-sizing:border-box;display:flex;align-items:center;gap:10px;min-height:44px;padding:5px 10px;border:0;border-radius:12px;text-align:left;cursor:pointer;color:var(--color-ink);font-family:inherit;' + (on ? 'background:var(--color-sky-soft);' : (hi ? 'background:var(--color-well);' : '')) + (hi && on ? 'box-shadow:inset 0 0 0 1px var(--color-sky-line);' : '') + (it.dis ? 'cursor:not-allowed;opacity:0.75;' : ''),
          pick: () => take(it)
        });
      });
    });
    const cur = o.multi ? null : items.filter(isOn)[0];
    const many = o.multi ? (o.value || []).length : 0;
    this._cbFocus = this._cbFocus || ((el) => { if (el) { try { el.focus({ preventScroll: true }); } catch (x) { el.focus(); } } });
    this._cbListRef = this._cbListRef || ((el) => { this._cbList = el; });
    const move = (k) => {
      const n = Math.max(0, Math.min(flat.length - 1, idx + k));
      o.onIndex(n);
      const box = this._cbList, el = box && box.querySelector ? box.querySelector('[data-i="' + n + '"]') : null;
      if (el) { if (el.offsetTop < box.scrollTop + 28) box.scrollTop = n === 0 ? 0 : el.offsetTop - 28; else if (el.offsetTop + el.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = el.offsetTop + el.offsetHeight - box.clientHeight + 6; }
    };
    const title = o.multi ? (many ? many + ' ausgewählt' : o.choose) : (cur ? (cur.title || cur.name) : o.choose);
    const sub = o.multi ? (o.hint || 'Liste öffnen und antippen') : (cur ? (cur.state && cur.state !== 'ok' && cur.stateText ? cur.stateText : [cur.fieldSub || cur.sub, cur.stateText].filter((x) => x).join(' · ')) : '');
    return {
      label: o.label, markers: o.markers || [], fixed: !!o.fixed, choose: !o.fixed, open: !!o.open && !o.fixed, expanded: o.open ? 'true' : 'false',
      toggle: () => o.onOpen(!o.open), close: () => o.onOpen(false),
      aria: o.label + ': ' + title + (o.fixed ? '' : ', Liste öffnen'),
      hasBadge: !!(cur && cur.badge), badge: cur ? cur.badge || '' : '',
      title: title, titleStyle: 'font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:' + (cur || many ? 'var(--color-ink)' : 'var(--color-mute)') + ';',
      hasSub: !!sub, sub: sub, hasDot: !!(cur && cur.stateText), dot: 'flex:0 0 7px;height:7px;border-radius:50%;background:' + (DOT[cur && cur.state] || 'var(--color-grey-2)') + ';',
      subStyle: 'font-size:12px;font-weight:400;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:' + (INK[cur && cur.state] || 'var(--color-mute)') + ';',
      wrap: 'position:relative;flex:1 1 200px;min-width:0;display:flex;flex-direction:column;gap:6px;',
      field: 'width:100%;height:54px;box-sizing:border-box;display:flex;align-items:center;gap:10px;padding:0 12px;border-radius:12px;text-align:left;font-family:inherit;color:var(--color-ink);' + (o.fixed ? 'background:var(--color-paper);border:1px solid var(--color-line);' : 'background:var(--color-white);cursor:pointer;' + (o.open ? 'border:1.5px solid var(--color-sky-600);' : 'border:1px solid var(--color-line-2);')),
      panel: 'position:absolute;top:calc(100% + 6px);' + (o.right ? 'right:0;' : 'left:0;') + 'z-index:41;width:max(100%, 380px);max-width:calc(100vw - 48px);box-sizing:border-box;background:var(--color-white);border:1px solid var(--color-line);border-radius:16px;box-shadow:0 12px 32px rgba(22,25,29,0.18);padding:8px;display:flex;flex-direction:column;gap:6px;',
      query: o.query || '', placeholder: o.placeholder || 'Kürzel oder Name', focus: this._cbFocus, list: this._cbListRef,
      onQuery: (ev) => { if (this._cbList) this._cbList.scrollTop = 0; o.onQuery(ev && ev.target ? ev.target.value : ''); },
      onKey: (ev) => {
        const k = ev && ev.key;
        if (k === 'ArrowDown') { ev.preventDefault(); move(1); } else if (k === 'ArrowUp') { ev.preventDefault(); move(-1); }
        else if (k === 'Enter') { ev.preventDefault(); take(flat[idx]); } else if (k === 'Escape') { ev.preventDefault(); o.onOpen(false); }
      },
      rows: rows, empty: !flat.length, emptyText: 'Kein Treffer für „' + (o.query || '') + '“'
    };
  }

  dpBuild(o) {
    // Kleiner Monatskalender zur Tagesauswahl. Steht wortgleich in „Neuer Rundflug“ und „Buchung anlegen“.
    const pad = (n) => String(n).padStart(2, '0');
    const WD = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
    const WDL = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
    const MN = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
    const ymd = (s) => s.split('-').map((x) => parseInt(x, 10));
    const v = ymd(o.value), t = ymd(o.today);
    const vw = ymd(o.view + '-01');
    const y = vw[0], m = vw[1];
    const first = new Date(Date.UTC(y, m - 1, 1));
    const offset = (first.getUTCDay() + 6) % 7;
    const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const cells = [];
    for (let i = 0; i < offset; i++) cells.push({ isDay: false, blank: true, label: '', style: '', dot: '', aria: '', dis: 'true', pick: () => {} });
    for (let d = 1; d <= days; d++) {
      const dk = y + '-' + pad(m) + '-' + pad(d);
      const past = dk < (o.min || o.today);
      const sel = dk === o.value;
      const today = dk === o.today;
      const free = past || o.noDots ? null : o.dayFree(dk);
      const wd = WDL[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
      cells.push({
        isDay: true, blank: false, label: String(d), dis: past ? 'true' : 'false',
        aria: wd + ', ' + d + '. ' + MN[m - 1] + (past ? ', nicht wählbar' : (o.noDots ? '' : (free === false ? ', voll' : ', frei'))),
        style: 'height:36px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border-radius:12px;font-size:13px;font-family:inherit;padding:0;'
          + (sel ? 'background:var(--color-night);color:var(--color-white);border:1px solid var(--color-night);font-weight:600;cursor:pointer;' : (past ? 'background:transparent;color:var(--color-grey);border:1px solid transparent;cursor:not-allowed;' : 'background:var(--color-white);color:var(--color-ink);cursor:pointer;' + (today ? 'border:1.5px solid var(--color-sky-600);font-weight:600;' : 'border:1px solid transparent;'))),
        dot: 'width:4px;height:4px;border-radius:50%;background:' + (past || o.noDots ? 'transparent' : (sel ? 'var(--color-white)' : (free === false ? 'var(--color-grey-2)' : 'var(--color-ok)'))) + ';',
        pick: () => { if (!past) o.onPick(dk); }
      });
    }
    const mn = ymd(o.min || o.today);
    const curYm = mn[0] * 12 + mn[1], viewYm = y * 12 + m;
    const shift = (n) => { const k = viewYm - 1 + n; return Math.floor(k / 12) + '-' + pad((k % 12) + 1); };
    const canPrev = viewYm > curYm;
    const wdv = WDL[new Date(Date.UTC(v[0], v[1] - 1, v[2])).getUTCDay()];
    return {
      fieldLabel: o.fieldLabel || 'Tag',
      label: wdv + ', ' + pad(v[2]) + '.' + pad(v[1]) + '.' + v[0] + (o.value === o.today ? ' · heute' : ''),
      open: !!o.open, expanded: o.open ? 'true' : 'false', toggle: o.onToggle,
      fieldStyle: 'display:flex;align-items:center;gap:8px;height:40px;min-width:220px;align-self:flex-start;padding:0 12px;border-radius:12px;font-size:14px;font-weight:600;color:var(--color-ink);cursor:pointer;font-family:inherit;background:var(--color-white);' + (o.open ? 'border:1.5px solid var(--color-sky-600);' : 'border:1px solid var(--color-line-2);'),
      title: MN[m - 1] + ' ' + y,
      prev: () => { if (canPrev) o.onView(shift(-1)); }, next: () => o.onView(shift(1)),
      prevStyle: 'width:32px;height:32px;border:1px solid var(--color-line-2);border-radius:12px;background:var(--color-white);font-size:15px;' + (canPrev ? 'cursor:pointer;color:var(--color-ink);' : 'cursor:not-allowed;color:var(--color-grey-2);'),
      weekdays: WD.map((w) => ({ w: w })), cells: cells,
      legend: o.legend || 'Grüner Punkt: noch frei · grauer Punkt: voll'
    };
  }

  leute() {
    // Beispiel-Flugschüler. Steht wortgleich in Kalender, Buchung und Rundflüge.
    const L = [
      ['SNO', 'Sara Nolte', 'PPL(A)', 23.4, 45], ['MKA', 'Mira Kahl', 'PPL(A)', 2.9, 45], ['LHO', 'Lena Hoff', 'PPL(A)', 16.2, 45], ['TBR', 'Tim Brandt', 'PPL(A)', 31.5, 45], ['PWE', 'Paul Weber', 'PPL(A)', 41.2, 45], ['JEN', 'Jan Ens', 'LAPL(A)', 0, 30], ['LUM', 'Lukas Meier', 'ATPL(A)', 88.5, 195],
      ['ADE', 'Aylin Demir', 'PPL(A)', 12.3, 45], ['BFI', 'Ben Fischer', 'PPL(A)', 38.6, 45], ['CVO', 'Carla Voss', 'LAPL(A)', 9.4, 30], ['DLO', 'David Lorenz', 'PPL(A)', 5.2, 45], ['ESA', 'Elif Sahin', 'PPL(A)', 27.8, 45], ['FHA', 'Finn Harder', 'LAPL(A)', 21.7, 30], ['GPA', 'Greta Paulsen', 'PPL(A)', 1.1, 45], ['HRI', 'Hannes Riek', 'PPL(A)', 33.9, 45], ['ICL', 'Ida Clausen', 'PPL(A)', 18.5, 45], ['JMA', 'Jule Matthies', 'LAPL(A)', 26.3, 30], ['KRA', 'Kian Rahimi', 'PPL(A)', 7.6, 45], ['LST', 'Leon Stark', 'PPL(A)', 14.9, 45],
      ['MEN', 'Moritz Engel', 'PPL(A)', 43.8, 45], ['MTH', 'Marie Thode', 'PPL(A)', 10.7, 45], ['NJE', 'Nils Jepsen', 'LAPL(A)', 4.5, 30], ['OGR', 'Olivia Groth', 'PPL(A)', 29.2, 45], ['PSI', 'Pia Sievers', 'PPL(A)', 20.1, 45], ['RCO', 'Rafael Costa', 'PPL(A)', 36.4, 45], ['SUN', 'Sophie Unger', 'PPL(A)', 2.3, 45], ['TLI', 'Theo Lindner', 'LAPL(A)', 15.6, 30], ['UKA', 'Umut Kaya', 'PPL(A)', 25.0, 45], ['VHO', 'Vera Holm', 'PPL(A)', 8.8, 45], ['WBR', 'Willi Brock', 'PPL(A)', 39.7, 45], ['YST', 'Yara Stein', 'PPL(A)', 13.4, 45], ['ZAL', 'Zoe Albrecht', 'LAPL(A)', 11.2, 30]
    ];
    return L.map((l) => ({ code: l[0], name: l[1], prog: l[2], h: l[3], info: l[2] + ' · ' + (l[3] ? l[3].toFixed(1).replace('.', ',') : '0') + ' / ' + l[4] + ' h' }));
  }

  kalNum(dk) { const p = dk.split('-').map((x) => parseInt(x, 10)); return Math.round(Date.UTC(p[0], p[1] - 1, p[2]) / 86400000); }

  kalKey(n) { return new Date(n * 86400000).toISOString().slice(0, 10); }

  rundfl() {
    // Rund- und Schnupperflüge in Ortszeit, die eine Quelle. Steht wortgleich in Kalender, Buchung und Rundflüge.
    return [
      { id: 'r1', dk: '2026-11-12', s: 12, e: 12.75, kind: 'Schnupperflug', gast: 'K. Sommer', pax: 1, dur: 30, prov: 'mydays', code: 'MD-49011-SO', phone: '0151 0000001', mail: 'k.sommer@example.com', art: 'Schnupperflug 30 Minuten', ac: 'EXMA', pilot: 'JKR', asked: ['JKR'], st: 'kommend' },
      { id: 'r2', dk: '2026-11-13', s: 15, e: 16, kind: 'Rundflug', gast: 'Fam. Petersen', pax: 2, dur: 30, prov: 'mydays', code: 'MD-48990-PE', phone: '0160 0000000', mail: 'petersen@example.com', art: 'Rundflug 30 Minuten', note: 'Überraschung zum 60. Geburtstag, bitte nichts verraten.', ac: 'EXMA', pilot: 'JKR', asked: ['JKR'], st: 'kommend', wx: true },
      { id: 'r3', dk: '2026-11-14', s: 10, e: 11.5, kind: 'Rundflug', gast: 'Fam. Neumann', pax: 3, dur: 60, prov: 'js', code: 'JS-82A1-5521', phone: '0172 0000002', mail: 'neumann@example.com', art: 'Rundflug 60 Minuten', ac: 'EXMC', pilot: null, asked: ['JKR', 'OPE', 'MWI'], st: 'kommend' },
      { id: 'r4', dk: '2026-11-14', s: 13.5, e: 14.5, kind: 'Schnupperflug', gast: 'L. Winter', pax: 1, dur: 30, prov: 'direkt', code: '–', phone: '0176 0000003', mail: 'l.winter@example.com', art: 'Schnupperflug im Ultraleicht', price: 109, ac: 'MXMU', pilot: null, asked: ['ABG', 'OPE'], st: 'kommend' },
      { id: 'r5', dk: '2026-11-15', s: 14.5, e: 15.5, kind: 'Rundflug', gast: 'Fam. Albers', pax: 2, dur: 30, prov: 'mydays', code: 'MD-49120-AL', phone: '0157 0000004', mail: '', art: 'Rundflug 30 Minuten', ac: 'EXMA', pilot: null, asked: [], st: 'kommend' },
      { id: 'd', dk: '2026-11-10', s: 14, e: 15, kind: 'Rundflug', gast: 'Fam. Lorenz', pax: 2, dur: 30, prov: 'js', code: 'JS-80M1-2207', phone: '0171 0000005', mail: 'lorenz@example.com', art: 'Rundflug 30 Minuten', ac: 'EXMC', pilot: 'OPE', asked: ['OPE'], st: 'geflogen',
        fd: { ab: '13:00', start: '13:06', land: '13:38', an: '13:42', block: '0:42', flight: '0:32', ldg: '1', route: 'EDXX–EDXX', ctrFrom: '2.310,1', ctrTo: '2.310,8', brief: '0:20', fuelL: '', fuelWo: '', fuelRest: '' } },
      { id: 'b', dk: '2026-11-06', s: 14, e: 15, kind: 'Rundflug', gast: 'T. Hansen', pax: 1, dur: 30, prov: 'mydays', code: 'MD-48550-HA', phone: '0152 0000006', mail: 't.hansen@example.com', art: 'Rundflug 30 Minuten', ac: 'MXMU', pilot: 'OPE', asked: ['OPE'], st: 'geflogen',
        fd: { ab: '13:00', start: '13:06', land: '13:36', an: '13:40', block: '0:40', flight: '0:30', ldg: '1', route: 'EDXX–EDXX', ctrFrom: '', ctrTo: '', brief: '0:20', fuelL: '', fuelWo: '', fuelRest: '' } },
      { id: 'e1', dk: '2026-10-25', s: 13, e: 14, kind: 'Rundflug', gast: 'H. Brandt', pax: 1, dur: 30, prov: 'mydays', code: 'MD-47702-BR', phone: '0159 0000007', mail: 'h.brandt@example.com', art: 'Rundflug 30 Minuten', ac: 'MXMU', pilot: 'OPE', asked: ['OPE'], st: 'eingeloest', redeemedOn: 'am 27.10. von BLA',
        fd: { ab: '12:00', start: '12:06', land: '12:36', an: '12:40', block: '0:40', flight: '0:30', ldg: '1', route: 'EDXX–EDXX', ctrFrom: '', ctrTo: '', brief: '0:20', fuelL: '', fuelWo: '', fuelRest: '' } }
    ];
  }

  merk(neu) {
    // Im Entwurf angelegte Buchungen, die eine Quelle. Steht wortgleich in Kalender, Buchung und Rundflüge.
    // list: eigene Buchungen im Format von kalBase, Feld 14 = Bemerkung · weg: umgebuchte Beispielbuchungen · zuletzt: Kennung der neuesten. Gemerkt, bis der Browser-Tab geschlossen wird.
    try {
      if (neu) sessionStorage.setItem('fo-buchungen', JSON.stringify(neu));
      const s = JSON.parse(sessionStorage.getItem('fo-buchungen') || 'null');
      if (s && Array.isArray(s.list) && Array.isArray(s.weg)) return s;
    } catch (e) {}
    return neu || { list: [], weg: [], zuletzt: '' };
  }

  eigene(dk, list) {
    // Eigene Buchungen eines Tages; mehrtägige laufen am Folgetag weiter
    return list.map((a) => { const o = 24 * (this.kalNum(dk) - this.kalNum(a[12])); return o === 0 ? a : (o > 0 && a[5] > o ? a.slice(0, 4).concat([a[4] - o, a[5] - o], a.slice(6)) : null); }).filter((a) => a);
  }

  rundStand() {
    // Was in „Rundflüge“ angelegt, zugesagt oder umgebucht wurde. Steht wortgleich in Kalender, Buchung und Rundflüge. Gemerkt, bis der Browser-Tab geschlossen wird.
    try { const s = JSON.parse(sessionStorage.getItem('fo-rundfluege') || 'null'); if (s && Array.isArray(s.added) && s.pz && s.redeemed) return s; } catch (e) {}
    return { added: [], pz: {}, redeemed: {}, moved: false, informed: false };
  }

  rundAlle() {
    // Alle Rund- und Schnupperflüge mit ihrem aktuellen Stand
    const R = this.rundStand();
    return this.rundfl().concat(R.added, this.marktplatz()).map((f0) => {
      const f = Object.assign({}, f0), z = R.pz[f.id];
      if (f.id === 'r2' && R.moved) { f.dk = '2026-11-15'; f.s = 11; f.e = 12; f.wx = false; }
      if (z) { f.pilot = z.pilot; f.asked = z.asked; }
      return f;
    });
  }

  rundZeile(f) {
    // Ein Rundflug als Kalenderzeile, dasselbe Format wie kalBase
    const PROV = { mydays: 'mydays', js: 'Jochen Schweizer', direkt: 'direkt gebucht', cleardeck: 'ClearDeck-Marktplatz' }, N = { ABG: 'Anna Berg', JKR: 'Jonas Kröger', OPE: 'Ole Peters', MWI: 'Malte Wiese' };
    const past = f.dk < '2026-11-12', open = !f.pilot && !past, asked = f.asked.length > 0;
    return [f.dk + '-' + f.id, f.ac, f.pilot ? [f.pilot] : [], f.pilot ? [f.pilot] : [], f.s, f.e, 'rundflug', (f.kind === 'Schnupperflug' ? 'Schnupper' : 'Rundflug') + ' · ' + (f.pilot || 'offen'), f.kind + ' · ' + f.gast + (f.pilot ? ' · ' + N[f.pilot] : ''),
      past ? 'durchgeführt' : (open ? (asked ? 'Pilot offen' : 'kein Pilot frei') : 'zugesagt'), open ? (asked ? 'caution' : 'warning') : (f.wx && !past ? 'caution' : ''),
      [f.art, PROV[f.prov], open ? (asked ? 'angefragt: ' + f.asked.join(', ') : 'mit dem Kunden einen neuen Termin finden') : '', f.wx ? 'Wetter fraglich, Gäste anrufen' : ''].filter((x) => x).join(' · '), f.dk, '', f.note || ''];
  }

  kalTag(dk) {
    // kalBase mit dem aktuellen Stand der Rundflüge
    return this.kalBase(dk).filter((b) => b[6] !== 'rundflug').concat(this.rundAlle().filter((f) => f.dk === dk).map((f) => this.rundZeile(f)));
  }

  hatEigenes() { const M = this.merk(), R = this.rundStand(); return M.list.length > 0 || M.weg.length > 0 || R.added.length > 0 || R.moved || Object.keys(R.pz).length > 0 || Object.keys(R.redeemed).length > 0; }

  leeren() { this.merk({ list: [], weg: [], zuletzt: '' }); try { sessionStorage.removeItem('fo-rundfluege'); } catch (e) {} }

  kalBase(dk) {
    // Alle Buchungen eines Tages, die eine Quelle. Steht wortgleich in Kalender, Buchung und Rundflüge. Fest sind die Tage vom 27.10. bis 15.11. und einzelne Termine, der Rest sind erzeugte Beispieldaten.
    // Felder: id, Ressource, Personen, Fluglehrer/Pilot, Start, Ende, Art, Kurztitel, Titel, Stand, Warnstufe, Hinweis, Tag, Ende als Text
    this._kb = this._kb || {};
    if (this._kb[dk]) return this._kb[dk];
    const n = this.kalNum(dk), lead = n - this.kalNum('2026-11-12'), wd = (n + 3) % 7;
    const N = { FOH: 'Frank Ohm', ABG: 'Anna Berg', JKR: 'Jonas Kröger', OPE: 'Ole Peters', MWI: 'Malte Wiese' };
    this.leute().forEach((l) => { N[l.code] = l.name; });
    const TEAM = ['ABG', 'JKR', 'OPE', 'MWI'];
    const out = [], occ = [];
    const busy = (c, s, e) => occ.some((o) => o[0] === c && o[1] < e && o[2] > s);
    const taken = (ac, s, e) => out.some((b) => b[1] === ac && b[4] < e && b[5] > s);
    // Ressource, Person oder Bezeichnung, Fluglehrer/Pilot, Start, Ende, Art, Merker (x = betroffen durch Sperre, a = angefragt, w = Wind am Limit)
    const add = (res, who, fi, s, e, kind, flag) => {
      const priv = kind === 'charter' && TEAM.indexOf(who) >= 0;
      const short = kind === 'allein' ? who + ' allein' : (kind === 'charter' ? who + (priv ? ' privat' : '') : who + ' · ' + fi);
      const title = kind === 'schulung' ? 'Schulung ' + N[who] + ' mit ' + N[fi] : (kind === 'simulator' ? 'Simulator ' + N[who] + ' mit ' + N[fi] : (kind === 'allein' ? 'Alleinflug ' + N[who] : (kind === 'charter' ? 'Charter ' + N[who] + (priv ? ' (privat)' : '') : 'Theorie ' + who + ' mit ' + N[fi])));
      const status = lead < 0 ? 'durchgeführt' : (flag === 'x' ? 'betroffen durch Sperre' : (flag === 'a' ? 'angefragt' : (kind === 'theorie' ? 'geplant' : 'bestätigt')));
      [who, fi].forEach((c) => { if (N[c]) occ.push([c, s, e]); });
      out.push([dk + '-' + out.length, res, [who, fi].filter((c) => N[c]), fi ? [fi] : (priv ? [who] : []), s, e, kind, short, title, status, flag === 'x' ? 'warning' : (flag === 'w' ? 'caution' : ''), flag === 'x' ? 'Betroffen durch die Sperre von D-EXMB (Bremse links). Das Büro bucht um oder storniert.' : (flag === 'w' ? 'Freigegeben von ABG. Vorhergesagt sind Böen bis 22 kt, sein persönliches Limit ist 20 kt.' : ''), dk]);
    };
    const flights = () => this.rundfl().filter((f) => f.dk === dk).forEach((f) => { if (f.pilot) occ.push([f.pilot, f.s, f.e]); out.push(this.rundZeile(f)); });
    if (lead === 0) {
      [
        ['b1', 'EXMA', ['PWE', 'ABG'], ['ABG'], 8.5, 10, 'schulung', 'PWE · ABG', 'Schulung Paul Weber mit Anna Berg', 'durchgeführt', '', 'Flugstunde 28, 2. Versuch. Das Debriefing von Anna ist noch offen'],
        ['b2', 'SIM', ['LHO', 'OPE'], ['OPE'], 8.5, 10, 'simulator', 'LHO · OPE', 'Simulator Lena Hoff mit Ole Peters', 'durchgeführt', '', ''],
        ['b3', 'EXMB', ['SNO', 'JKR'], ['JKR'], 9.5, 10.75, 'schulung', 'SNO · JKR', 'Schulung Sara Nolte mit Jonas Kröger', 'durchgeführt', '', 'Flugstunde 13, 2. Versuch. Von Jonas abgezeichnet, wartet auf Saras Bestätigung'],
        ['b4', 'EXMA', ['TBR'], [], 10.25, 11.75, 'allein', 'TBR allein', 'Alleinflug Tim Brandt · Platzrunden', 'in der Luft', 'advisory', 'Freigegeben von ABG · Böen bis 22 kt'],
        ['b5', 'EXMB', [], [], 11, 22, 'sperre', 'Werkstatt', 'Sperre D-EXMB · Bremse links schleift', 'bis Sa, 14.11., 12:00', '', '', dk, 'Sa 12:00'],
        ['b7', 'EXMB', ['SNO', 'ABG'], ['ABG'], 14, 15.5, 'schulung', 'SNO · ABG', 'Schulung Sara Nolte mit Anna Berg', 'betroffen durch Sperre', 'warning', 'Betroffen durch die Sperre von D-EXMB (Bremse links). Das Büro bucht um oder storniert; frei wäre D-EXMC.'],
        ['b8', 'MXMU', ['JKR'], ['JKR'], 15, 16.5, 'charter', 'JKR privat', 'Charter Jonas Kröger (privat)', 'bestätigt', '', ''],
        ['b9', 'EXMA', ['FOH'], [], 15, 17.5, 'charter', 'FOH', 'Charter Frank Ohm · Nordinsel', 'angefragt', 'caution', 'Landung nach der Dämmerung (17:07)'],
        ['b10', 'RAUM', ['OPE'], ['OPE'], 18, 19.5, 'theorie', 'Meteo · OPE', 'Theorie Meteorologie und Navigation · 6 Schüler', 'geplant', '', ''],
        ['b11', 'EXMD', [], [], 6, 22, 'sperre', 'Angaben fehlen', 'D-EXMD gesperrt · letzte 100-h-Kontrolle fehlt', 'bis Angaben nachgetragen', '', '']
      ].forEach((b) => out.push(b));
      flights();
      this._kb[dk] = out;
      return out;
    }
    out.push([dk + '-0', 'EXMD', [], [], 6, 22, 'sperre', 'Angaben fehlen', 'D-EXMD gesperrt · letzte 100-h-Kontrolle fehlt', 'bis Angaben nachgetragen', '', '', dk]);
    if (lead === 1 || lead === 2) out.push([dk + '-1', 'EXMB', [], [], 6, lead === 1 ? 22 : 12, 'sperre', 'Werkstatt', 'Sperre D-EXMB · Bremse links schleift', 'bis Sa, 14.11., 12:00', '', '', dk, lead === 1 ? 'Sa 12:00' : '']);
    flights();
    const FIX = {
      // Vergangene Tage: dieselben Flüge wie im Bordbuch
      '-20': [['EXMC', 'PWE', '', 10, 12.5, 'allein']],
      '-16': [['EXMC', 'TBR', 'ABG', 10, 11.5, 'schulung']],
      '-15': [['EXMA', 'PWE', 'ABG', 13.5, 15.5, 'schulung'], ['RAUM', 'Navigation', 'ABG', 18, 19.5, 'theorie']],
      '-14': [['RAUM', 'Meteo', 'OPE', 18, 19.5, 'theorie']],
      '-13': [['EXMB', 'SNO', 'ABG', 15, 16.5, 'schulung']],
      '-12': [['EXMA', 'LHO', 'ABG', 9, 10.5, 'schulung']],
      '-11': [['MXMU', 'ABG', '', 13, 14.5, 'charter']],
      '-10': [['EXMA', 'MKA', 'ABG', 10, 11.5, 'schulung'], ['RAUM', 'Luftrecht', 'JKR', 18, 19.5, 'theorie']],
      '-9': [['EXMB', 'SNO', 'ABG', 10, 11.5, 'schulung'], ['RAUM', 'Prüfungsvorbereitung', 'OPE', 17, 19, 'theorie']],
      '-8': [['EXMA', 'FOH', '', 14, 16, 'charter'], ['RAUM', 'Meteorologie', 'OPE', 18, 19.5, 'theorie']],
      '-7': [['EXMA', 'TBR', 'ABG', 9, 10.5, 'schulung'], ['EXMA', 'LHO', 'ABG', 11, 12.5, 'schulung'], ['EXMC', 'SNO', 'ABG', 13.5, 15, 'schulung']],
      '-6': [['RAUM', 'Navigation', 'OPE', 18, 19.5, 'theorie']],
      '-5': [['EXMC', 'PWE', 'ABG', 8.5, 10.5, 'schulung'], ['EXMA', 'TBR', 'OPE', 10, 11, 'schulung']],
      '-4': [['MXMU', 'JKR', '', 11, 12.5, 'charter'], ['EXMB', 'FOH', '', 14, 16, 'charter']],
      '-3': [['EXMA', 'MKA', 'JKR', 9, 10.5, 'schulung'], ['EXMA', 'TBR', '', 14, 15, 'allein'], ['EXMC', 'PWE', 'JKR', 14, 15.5, 'schulung'], ['RAUM', 'Luftrecht', 'JKR', 18, 19.5, 'theorie']],
      '-2': [['EXMC', 'LHO', 'OPE', 8.5, 10, 'schulung'], ['EXMB', 'SNO', 'ABG', 11, 12.5, 'schulung']],
      '-1': [['EXMA', 'LHO', 'ABG', 9, 10.5, 'schulung'], ['EXMA', 'JKR', '', 13, 15.5, 'charter'], ['SIM', 'LUM', 'JKR', 9, 11, 'simulator'], ['SIM', 'PWE', 'OPE', 17, 18.5, 'simulator'], ['RAUM', 'Navigation', 'ABG', 18, 19.5, 'theorie']],
      '1': [['EXMB', 'LHO', 'JKR', 9, 10.5, 'schulung', 'x'], ['EXMB', 'FOH', '', 14, 17, 'charter', 'x'], ['EXMA', 'PWE', '', 9, 10.5, 'allein', 'w'], ['EXMA', 'LHO', 'ABG', 12.5, 14, 'schulung'], ['EXMC', 'SNO', 'ABG', 10, 11.5, 'schulung']],
      '2': [['EXMB', 'PWE', 'ABG', 8, 9.5, 'schulung', 'x'], ['EXMA', 'MKA', 'ABG', 10, 11.5, 'schulung'], ['EXMA', 'FOH', '', 13.5, 16, 'charter'], ['EXMC', 'TBR', 'JKR', 8, 9.5, 'schulung']],
      '3': [['EXMB', 'SNO', 'JKR', 13.5, 15, 'schulung'], ['EXMC', 'FOH', '', 9, 12, 'charter'], ['EXMC', 'MWI', '', 13, 16, 'charter'], ['MXMU', 'ABG', '', 11, 12.5, 'charter']],
      '9': [['EXMA', 'ADE', 'JKR', 7.5, 9, 'schulung'], ['EXMA', 'FOH', '', 9, 16, 'charter'], ['EXMB', 'TBR', '', 8, 9.5, 'allein'], ['EXMB', 'BFI', 'JKR', 9.5, 11, 'schulung'], ['EXMB', 'ESA', 'JKR', 12, 13.5, 'schulung'], ['EXMB', 'UKA', 'JKR', 14, 15.5, 'schulung'], ['EXMC', 'SNO', 'ABG', 8, 9.5, 'schulung'], ['EXMC', 'LHO', 'ABG', 10, 11.5, 'schulung'], ['EXMC', 'HRI', 'ABG', 12, 13.5, 'schulung'], ['EXMC', 'PWE', 'ABG', 14, 15.5, 'schulung'], ['MXMU', 'OPE', '', 8, 16, 'charter']]
    };
    if (FIX[lead]) FIX[lead].forEach((f) => add(f[0], f[1], f[2], f[3], f[4], f[5], f[6]));
    else if (['12-24', '12-25', '12-26', '12-31', '01-01'].indexOf(dk.slice(5)) < 0) {
      if (lead === 4) add('EXMA', 'SNO', 'ABG', 10, 11.5, 'schulung', 'a');
      let sd = (n * 2654435761) % 4294967296;
      const rnd = () => { sd = (sd + 0x6D2B79F5) >>> 0; let t = sd; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      const pick = (L, s, e) => { const P = L.filter((c) => !busy(c, s, e)); return P.length ? P[Math.floor(rnd() * P.length)] : ''; };
      const STUD = ['SNO', 'LHO', 'TBR', 'PWE', 'MKA'].concat(this.leute().map((l) => l.code).filter((c) => c !== 'LUM' && c !== 'JEN')).filter((c) => lead > 0 || (c !== 'SNO' && c !== 'PWE'));
      // gebuchte Stunden je Tag ab Do 12.11., wie in der Wartungsprognose unter „Flugzeuge“
      const BOOK = { EXMA: [3.25, 6, 8, 7, 4, 5, 6, 4, 6, 8, 7, 3, 5, 6, 4, 7, 8, 6, 3], EXMB: [0, 0, 2, 6, 5, 7, 4, 6, 5, 8, 6, 4, 6, 7, 5, 6, 4, 3, 7], EXMC: [0, 3, 4.5, 2, 5, 4, 3, 5, 2, 4, 6, 3, 2, 4, 5, 3, 2, 4, 3], MXMU: [2.5, 0, 3, 2, 0, 0, 1.5, 2, 0, 3, 4, 0, 0, 2, 1.5, 0, 3, 2, 0] };
      const SHARE = { EXMA: 1, EXMB: 0.9, EXMC: 0.6, MXMU: 0.35 };
      const fade = lead < 0 ? 0.45 : (lead <= 35 ? 0.55 : (lead <= 60 ? 0.4 : (lead <= 100 ? 0.15 : 0)));
      ['EXMA', 'EXMB', 'EXMC', 'MXMU'].forEach((ac) => {
        let h = lead >= 0 && lead < 19 ? BOOK[ac][lead] : [5, 4, 5, 5, 6, 8, 7][wd] * SHARE[ac] * fade * (0.6 + 0.8 * rnd());
        let t = 8 + Math.floor(rnd() * 4) * 0.5;
        while (h >= 0.75 && t < 16) {
          const z = rnd();
          const kind = ac === 'MXMU' ? 'charter' : (wd > 4 ? (z < 0.35 ? 'charter' : 'schulung') : (z < 0.76 ? 'schulung' : (z < 0.86 ? 'allein' : 'charter')));
          const e = t + (kind === 'charter' && h > 2 ? 2.5 : 1.5);
          if (e > 17) break;
          const who = kind === 'schulung' ? pick(STUD, t, e) : (kind === 'allein' ? pick(['TBR'], t, e) : pick(ac === 'MXMU' ? ['ABG', 'JKR'] : ['FOH', 'FOH', 'JKR'], t, e));
          const fi = kind === 'schulung' ? pick(e <= 11 ? ['ABG', 'JKR', 'OPE'] : ['ABG', 'JKR'], t, e) : '';
          if (who && (fi || kind !== 'schulung') && !taken(ac, t, e)) {
            add(ac, who, fi, t, e, kind, lead > 0 && kind !== 'allein' && rnd() < 0.12 ? 'a' : '');
            h -= e - t; t = e + Math.floor(rnd() * 3) * 0.5;
          } else t += 0.5;
        }
      });
      if (lead <= 60) {
        const lec = { 0: 'JKR', 2: 'ABG', 3: 'OPE' }[wd];
        if (lec) add('RAUM', ['Luftrecht', 'Navigation', 'Meteo', 'Flugleistung', 'Technik'][(Math.floor((n + 3) / 7) + wd) % 5], lec, 18, 19.5, 'theorie');
        if (wd < 5 && rnd() < 0.35 && !busy('OPE', 17, 18.5)) add('SIM', pick(STUD, 17, 18.5) || 'LHO', 'OPE', 17, 18.5, 'simulator');
      }
    }
    this._kb[dk] = out;
    return out;
  }

  planBuild(st) {
    // Probe-Ausbildungsplan PPL(A) nach AMC1 FCL.210: 34 Flugstunden, 45:00 h Blockzeit. Steht wortgleich in „Meine Daten“, „Schüler“ und „Buchung“.
    const PH = ['Phase 1 · Grundlagen', 'Phase 2 · Platzrunde', 'Phase 3 · Fortgeschritten', 'Phase 4 · Navigation', 'Phase 5 · Prüfung'];
    const PL = [
      [1, 0, 'Übung 1–5: Flugzeug kennenlernen, Notfallverfahren, Vor- und Nachbereitung, erster Flug, Ruderwirkung, Rollen', 60, 0],
      [2, 0, 'Übung 6: Geradeausflug', 60, 0],
      [3, 0, 'Übung 7 + 8: Steigflug, Sinkflug', 60, 0],
      [4, 0, 'Übung 9: Kurvenflug', 60, 0],
      [5, 0, 'Übung 10a: Langsamflug', 60, 0],
      [6, 0, 'Übung 10b + 11: Überziehen, Trudeln vermeiden', 60, 0],
      [7, 0, 'Wiederholung Übung 6–11', 60, 0],
      [8, 1, 'Übung 12 + 13: Einführung Platzrunde', 60, 0],
      [9, 1, 'Übung 13: normale Platzrunden', 60, 0],
      [10, 1, 'Übung 13: ohne Klappen, Durchstarten', 60, 0],
      [11, 1, 'Übung 13: Seitenwind, Kurzstart und Kurzlandung', 60, 0],
      [12, 1, 'Übung 12/13: Notfälle (Startabbruch, Motorausfall nach dem Start)', 60, 0],
      [13, 1, 'Übung 13: Wiederholung', 60, 0],
      [14, 1, 'Check vor dem ersten Alleinflug', 60, 0],
      [15, 1, 'Übung 14: Erster Alleinflug', 30, 15],
      [16, 2, 'Alleinflug Platzrunden', 0, 60],
      [17, 2, 'Übung 15: Steilkurven, ungewöhnliche Fluglagen', 60, 0],
      [18, 2, 'Übung 16: Notlandung ohne Motor', 60, 0],
      [19, 2, 'Übung 17: Sicherheitslandung', 60, 0],
      [20, 2, 'Alleinflug Übungsraum', 0, 60],
      [21, 2, 'Wiederholung Übung 16 + 17', 60, 0],
      [22, 2, 'Übung 19: Grundlagen Instrumentenflug', 60, 0],
      [23, 2, 'Alleinflug Platzrunden und Übungsraum', 0, 60],
      [24, 3, 'Übung 18a: Navigation 1', 150, 0],
      [25, 3, 'Übung 18a: Navigation 2, Landung auf fremdem Platz', 150, 0],
      [26, 3, 'Übung 18a: Navigation 3, Kontrollzone', 120, 0],
      [27, 3, 'Übung 18b: geringe Höhe, schlechte Sicht', 90, 0],
      [28, 3, 'Übung 18c: Funknavigation', 90, 0],
      [29, 3, 'Check vor dem Überland-Alleinflug', 150, 0],
      [30, 3, 'Überlandflug allein', 0, 120],
      [31, 3, 'Langer Überlandflug allein: mind. 270 km, 2 Landungen auf anderen Plätzen', 0, 180],
      [32, 4, 'Alleinflug Wiederholung', 0, 105],
      [33, 4, 'Wiederholung aller Übungen', 90, 0],
      [34, 4, 'Probeprüfung', 90, 0]
    ];
    const hm = (m) => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
    const s = st || {};
    const rep = s.rep || {}, tries = s.tries || {};
    const isOk = (n) => !rep[n] && (n <= (s.upTo || 0) || (s.ok || []).indexOf(n) >= 0);
    const repN = Object.keys(rep).map(Number).sort((a, b) => a - b);
    const open = PL.filter((l) => !isOk(l[0]) && !rep[l[0]]);
    const next = repN.length ? repN[0] : (open.length ? open[0][0] : null);
    const time = (l) => (l[3] && l[4] ? hm(l[3]) + ' + ' + hm(l[4]) + ' allein' : (l[4] ? hm(l[4]) + ' allein' : hm(l[3])));
    const state = (n) => (isOk(n) ? 'ok' : (rep[n] ? 'rep' : (n === next ? 'next' : 'open')));
    const ROW = { ok: 'background:var(--color-ok-soft);border:1px solid var(--color-ok-line);color:var(--color-ok-ink);', rep: 'background:var(--color-warn-soft);border:1px solid var(--color-warn-line);color:var(--color-warn-ink);', next: 'background:var(--color-white);border:1.5px solid var(--color-sky-600);color:var(--color-ink);', open: 'background:var(--color-white);border:1px solid var(--color-line);color:var(--color-ink);' };
    const PILL = { ok: 'background:var(--color-ok-ink);color:var(--color-white);', rep: 'background:var(--color-warn-ink);color:var(--color-white);', next: 'background:var(--color-night);color:var(--color-white);', open: '' };
    const lab = (n) => { const k = state(n); const t = tries[n] || 1; if (k === 'ok') return t > 1 ? 'bestanden · ' + t + '. Versuch' : 'bestanden'; if (k === 'rep') return 'wiederholen · ' + (t + 1) + '. Versuch'; if (k === 'next') return 'als Nächstes'; return ''; };
    const rows = PL.map((l) => { const k = state(l[0]); return { nr: String(l[0]), n: l[0], t: l[2], time: time(l), min: l[3] + l[4], kind: k, st: lab(l[0]), hasSt: k !== 'open', note: rep[l[0]] || '', hasNote: !!rep[l[0]], row: 'display:flex;align-items:center;flex-wrap:wrap;gap:6px 10px;padding:8px 10px;border-radius:12px;font-size:13px;' + ROW[k], pill: 'flex:0 0 auto;font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;white-space:nowrap;' + PILL[k] }; });
    const phases = PH.map((title, i) => ({ title: title, sum: hm(PL.filter((l) => l[1] === i).reduce((a, l) => a + l[3] + l[4], 0)) + ' h', rows: rows.filter((x, j) => PL[j][1] === i) }));
    const nOk = rows.filter((r) => r.kind === 'ok').length;
    const SEG = { ok: 'background:var(--color-ok);', rep: 'background:var(--color-warn);', next: 'background:var(--color-white);box-shadow:inset 0 0 0 2px var(--color-sky-600);', open: 'background:var(--color-well);' };
    const segs = rows.map((r, j) => ({ title: 'Flugstunde ' + r.nr + ': ' + r.t + (r.st ? ' · ' + r.st : ''), style: 'flex:1 1 0;min-width:4px;height:12px;border-radius:3px;' + (j > 0 && PL[j][1] !== PL[j - 1][1] ? 'margin-left:6px;' : '') + SEG[r.kind] }));
    const phaseCards = PH.map((title, i) => { const r = rows.filter((x, j) => PL[j][1] === i); const k = r.filter((x) => x.kind === 'ok').length; const cur = r.some((x) => x.n === next); return { title: title.replace(/^Phase \d · /, ''), count: k + ' / ' + r.length, bar: 'height:100%;width:' + Math.round((k / r.length) * 100) + '%;background:var(--color-ok);', box: 'display:flex;flex-direction:column;gap:4px;padding:10px 12px;border-radius:12px;' + (k === r.length ? 'background:var(--color-ok-soft);border:1px solid var(--color-ok-line);' : (cur ? 'background:var(--color-white);border:1.5px solid var(--color-sky-600);' : 'background:var(--color-paper);border:1px solid var(--color-line);')) }; });
    const nr = next ? rows[next - 1] : null;
    const nRep = !!nr && nr.kind === 'rep';
    const otherReps = rows.filter((r) => r.kind === 'rep' && r.n !== next);
    return {
      phases: phases, rows: rows, next: next, total: PL.length, segs: segs, phaseCards: phaseCards, barLabel: nOk + ' von ' + PL.length + ' Flugstunden bestanden',
      hasNext: !!nr, nextTitle: nr ? nr.t : '', nextTime: nr ? 'Dauer ' + nr.time : '', nextNote: nr ? nr.note : '', nextHasNote: !!(nr && nr.note),
      nextTag: nr ? (nRep ? 'Wiederholen · Flugstunde ' + nr.nr + ' · ' + ((tries[next] || 1) + 1) + '. Versuch' : 'Als Nächstes · Flugstunde ' + nr.nr) : '',
      nextTagStyle: 'font-size:11px;font-weight:600;padding:3px 9px;border-radius:999px;color:var(--color-white);background:' + (nRep ? 'var(--color-warn-ink)' : 'var(--color-sky-600)') + ';',
      nextBox: 'display:flex;flex-direction:column;gap:6px;padding:12px 14px;border-radius:12px;' + (nRep ? 'background:var(--color-warn-soft);border:1px solid var(--color-warn-line);color:var(--color-warn-ink);' : 'background:var(--color-sky-faint);border:1px solid var(--color-sky-line);color:var(--color-sky-ink);'),
      otherReps: otherReps, hasOtherReps: otherReps.length > 0,
      summary: nOk + ' von ' + PL.length + ' Flugstunden bestanden' + (repN.length ? ' · ' + repN.length + ' zu wiederholen' : ''),
      nextText: next ? 'Nächste Flugstunde: ' + next + (rep[next] ? ' (Wiederholung, ' + ((tries[next] || 1) + 1) + '. Versuch)' : '') + ' · ' + PL[next - 1][2] : 'Alle Flugstunden bestanden.'
    };
  }

  flugArten() {
    // Rundflug- und Schnupperflugarten, die eine Quelle. Steht wortgleich in „Einstellungen“ und „Rundflüge“.
    // Angelegt in den Einstellungen, wählbar im neuen Rundflug. Im Entwurf gemerkt, bis der Browser-Tab geschlossen wird.
    const base = {
      list: [
        { id: 'r30', kind: 'Rundflug', name: 'Rundflug 30 Minuten', dur: 30, price: 149, pax: 3, ac: ['EXMA', 'EXMB', 'EXMC', 'MXMU'], note: '' },
        { id: 'r60', kind: 'Rundflug', name: 'Rundflug 60 Minuten', dur: 60, price: 269, pax: 3, ac: ['EXMA', 'EXMB', 'EXMC'], note: '' },
        { id: 'rcd', kind: 'Rundflug', name: 'Candlelight-Dinner-Rundflug', dur: 45, price: 349, pax: 2, ac: ['EXMA', 'EXMB', 'EXMC'], note: 'Flug in den Sonnenuntergang, danach Dinner für zwei bei uns am Platz. Tisch 3 Tage vorher reservieren.' },
        { id: 's30', kind: 'Schnupperflug', name: 'Schnupperflug 30 Minuten', dur: 30, price: 129, pax: 1, ac: ['EXMA', 'EXMB', 'EXMC'], note: 'Der Gast sitzt vorn und darf selbst steuern.' },
        { id: 's60', kind: 'Schnupperflug', name: 'Schnupperflug 60 Minuten', dur: 60, price: 229, pax: 1, ac: ['EXMA', 'EXMB', 'EXMC'], note: 'Mit ausführlichem Briefing und Teilnahme-Urkunde.' },
        { id: 'sul', kind: 'Schnupperflug', name: 'Schnupperflug im Ultraleicht', dur: 30, price: 109, pax: 1, ac: ['MXMU'], note: '' }
      ],
      mails: { termin: true, erinnerung: true, absage: true, danke: true }
    };
    try { const s = JSON.parse(sessionStorage.getItem('fo-flugarten') || 'null'); if (s && Array.isArray(s.list) && s.mails) return Object.assign({ own: true }, s); } catch (e) {}
    return Object.assign({ own: false }, base);
  }

  fristBuild(code, o) {
    // Ausbildungsfristen nach FCL.025 und Part-FCL Appendix 3. Steht wortgleich in „Meine Daten“ und „Schüler“.
    o = o || {};
    const pad = (n) => String(n).padStart(2, '0');
    const P = (s) => { const a = s.split('-').map(Number); return Date.UTC(a[0], a[1] - 1, a[2]); };
    const F = (t) => { const d = new Date(t); return pad(d.getUTCDate()) + '.' + pad(d.getUTCMonth() + 1) + '.' + d.getUTCFullYear(); };
    const addM = (t, n) => { const d = new Date(t); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, d.getUTCDate()); };
    const eomPlus = (t, n) => { const d = new Date(t); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1 + n, 0); };
    const TODAY = Date.UTC(2026, 10, 12), DAY = 86400000;
    const SUBJ = {
      PPL: ['Luftrecht', 'Menschliches Leistungsvermögen', 'Meteorologie', 'Kommunikation', 'Grundlagen des Fliegens', 'Betriebliche Verfahren', 'Flugleistung und Flugplanung', 'Luftfahrzeugkunde', 'Navigation'],
      ATPL: ['010 Luftrecht', '021 Luftfahrzeugkunde', '022 Instrumentenkunde', '031 Masse und Schwerpunkt', '032 Flugleistung', '033 Flugplanung', '040 Menschliches Leistungsvermögen', '050 Meteorologie', '061 Allgemeine Navigation', '062 Funknavigation', '070 Betriebliche Verfahren', '081 Grundlagen des Fliegens', '090 Kommunikation']
    };
    const K = {
      PPL: { name: 'PPL(A)', org: 'DTO', subj: 'PPL', course: 0, win: 18, sit: 0, tries: 4, valid: 24, validTxt: '24 Monate bis zur praktischen Prüfung' },
      LAPL: { name: 'LAPL(A)', org: 'DTO', subj: 'PPL', course: 0, win: 18, sit: 0, tries: 4, valid: 24, validTxt: '24 Monate bis zur praktischen Prüfung' },
      CPLI: { name: 'CPL/IR integriert', org: 'ATO', subj: 'ATPL', course: 30, win: 18, sit: 6, tries: 4, valid: 36, validTxt: '36 Monate für CPL und IR' },
      ATPLI: { name: 'ATPL(A) integriert', org: 'ATO', subj: 'ATPL', course: 36, win: 18, sit: 6, tries: 4, valid: 36, validTxt: '36 Monate für CPL und IR, für die ATPL 7 Jahre ab dem letzten Gültigkeitsdatum der IR' }
    };
    const ST = {
      SNO: { k: 'PPL', start: '2026-04-01', ex: [['2026-09-15', 0, 1], ['2026-09-15', 1, 1], ['2026-09-15', 2, 0], ['2026-10-20', 3, 1], ['2026-10-20', 7, 0], ['2026-11-03', 7, 1]] },
      MKA: { k: 'PPL', start: '2026-10-05', ex: [] },
      LHO: { k: 'PPL', start: '2026-06-15', ex: [['2026-10-02', 0, 1]] },
      TBR: { k: 'PPL', start: '2026-02-01', ex: [['2026-06-01', 0, 1], ['2026-06-01', 1, 1], ['2026-06-01', 3, 1], ['2026-08-14', 4, 1], ['2026-08-14', 5, 1], ['2026-09-22', 7, 1], ['2026-09-22', 2, 0]] },
      PWE: { k: 'PPL', start: '2025-10-10', ex: [['2026-03-10', 0, 1], ['2026-03-10', 1, 1], ['2026-03-10', 3, 1], ['2026-05-05', 4, 1], ['2026-05-05', 5, 1], ['2026-05-05', 2, 0], ['2026-07-07', 6, 1], ['2026-07-07', 7, 1], ['2026-07-07', 2, 0], ['2026-09-29', 8, 0]] },
      JEN: { k: 'LAPL', start: '2026-11-02', ex: [] },
      LUM: { k: 'ATPLI', start: '2025-09-01', ext: 3, why: 'angepasst von BLA am 03.10.2026: +3 Monate · Ausbildung zwei Monate unterbrochen, mit der ATO-Leitung abgestimmt', ex: [['2026-07-20', 0, 1], ['2026-07-20', 6, 1], ['2026-07-20', 12, 1], ['2026-07-20', 7, 0], ['2026-10-14', 7, 1], ['2026-10-14', 8, 1], ['2026-10-14', 3, 0]] }
    };
    const s = ST[code];
    if (!s) return { has: false, items: [], subj: [], hasOpenMore: false, openMore: '', examLine: '', courseLine: '', openSubj: [], family: '', k: '', ext: 0, hasCourse: false, K: K };
    const kk = o.ovr && o.ovr.k ? o.ovr.k : s.k;
    const K0 = K[kk];
    const hasOvr = !!o.ovr;
    const ext = hasOvr && o.ovr.ext !== undefined ? o.ovr.ext : (s.ext || 0);
    const why = hasOvr ? 'angepasst von BLA am 12.11.2026' + (ext ? ': +' + ext + ' Monate' : '') + (o.ovr.why ? ' · ' + o.ovr.why : '') : (s.why || '');
    const ex = s.ex.concat(o.extra || []);
    const names = SUBJ[K0.subj];
    const start = P(s.start);
    const PILL = { ok: 'background:var(--color-ok-soft);color:var(--color-ok-ink);', caution: 'background:var(--color-warn-soft);color:var(--color-warn-ink);', warning: 'background:var(--color-bad-soft);color:var(--color-bad-ink);', none: 'background:var(--color-well);color:var(--color-ink-2);', done: 'background:var(--color-ok-ink);color:var(--color-white);' };
    const BAR = { ok: 'var(--color-ok)', caution: 'var(--color-warn)', warning: 'var(--color-bad)', none: 'var(--color-grey-2)', done: 'var(--color-ok)' };
    const left = (end) => { const d = Math.round((end - TODAY) / DAY); if (d < 0) return ['abgelaufen', 'warning']; if (d <= 90) return ['noch ' + d + ' Tage', 'caution']; return ['noch ' + Math.round(d / 30.44) + ' Monate', 'ok']; };
    const item = (label, rule, until, txt, lvl, pct, src) => ({ label: label, rule: rule, until: until, left: txt, pill: 'font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;white-space:nowrap;' + PILL[lvl], hasBar: pct !== null, bar: 'height:100%;border-radius:3px;width:' + Math.max(2, Math.min(100, Math.round((pct || 0) * 100))) + '%;background:' + BAR[lvl] + ';', src: src || '', hasSrc: !!src });
    const items = [];
    if (K0.course) {
      const total = K0.course + ext;
      const end = addM(start, total) - DAY;
      const L = left(end);
      const mNo = Math.floor((TODAY - start) / (30.44 * DAY)) + 1;
      items.push(item('Kursdauer', 'höchstens ' + total + ' Monate ab Kursbeginn am ' + F(start) + (ext ? ' (Vorlage ' + K0.course + ' + ' + ext + ' Monate)' : ''), 'bis ' + F(end), 'Monat ' + mNo + ' von ' + total, L[1], (TODAY - start) / (end - start), why));
    }
    const res = names.map((n, i) => { const e = ex.filter((x) => x[1] === i); return { name: n, tries: e.length, passed: e.some((x) => x[2]), last: e.length ? e.map((x) => x[0]).sort().slice(-1)[0] : '' }; });
    const nPass = res.filter((r) => r.passed).length;
    const all = nPass === names.length;
    const dates = ex.map((x) => x[0]).sort();
    const sittings = dates.filter((d, i) => dates.indexOf(d) === i).length;
    if (dates.length) {
      const first = P(dates[0]);
      const end = eomPlus(first, K0.win);
      const L = all ? ['alle bestanden', 'done'] : left(end);
      items.push(item('Theorieprüfungen', 'alle Fächer innerhalb von ' + K0.win + ' Monaten ab Ende des Monats der ersten Prüfung (' + F(first) + ')' + (K0.sit ? ', höchstens ' + K0.sit + ' Sitzungen' : ''), 'bis ' + F(end), L[0], L[1], all ? 1 : (TODAY - first) / (end - first), ''));
    } else items.push(item('Theorieprüfungen', 'alle Fächer innerhalb von ' + K0.win + ' Monaten; die Frist beginnt mit der ersten Prüfung', '–', 'noch nicht begonnen', 'none', null, ''));
    if (all) {
      const lastPass = P(res.map((r) => r.last).sort().slice(-1)[0]);
      const end = addM(lastPass, K0.valid);
      const L = left(end);
      items.push(item('Theorie gültig', K0.validTxt, 'bis ' + F(end), L[0], L[1], (TODAY - lastPass) / (end - lastPass), ''));
    } else items.push(item('Theorie gültig', K0.validTxt + '; zählt ab der letzten bestandenen Prüfung', '–', 'noch offen', 'none', null, ''));
    (o.docs || []).forEach((v) => items.push(item(v[0], 'Nachweis · pflegt das Büro', v[1] === '–' ? '–' : 'bis ' + v[1], v[3], ['ok', 'caution', 'warning'].indexOf(v[2]) >= 0 ? v[2] : 'none', null, '')));
    const SP = { ok: 'background:var(--color-ok-soft);color:var(--color-ok-ink);border:1px solid var(--color-ok-line);', fail: 'background:var(--color-warn-soft);color:var(--color-warn-ink);border:1px solid var(--color-warn-line);', last: 'background:var(--color-bad-soft);color:var(--color-bad-ink);border:1px solid var(--color-bad-line);' };
    const subj = res.filter((r) => r.tries > 0).map((r) => { const k = r.passed ? 'ok' : (r.tries >= K0.tries - 1 ? 'last' : 'fail'); return { t: r.name + (r.passed ? (r.tries > 1 ? ' · bestanden im ' + r.tries + '. Versuch' : ' · bestanden') : ' · ' + r.tries + ' von ' + K0.tries + ' Versuchen' + (k === 'last' ? ', nur noch 1 Versuch' : '')), style: 'font-size:12px;padding:4px 10px;border-radius:999px;' + SP[k] }; });
    const nOpen = res.filter((r) => r.tries === 0).length;
    return {
      has: true, items: items, subj: subj, hasOpenMore: nOpen > 0, openMore: nOpen + (nOpen === 1 ? ' Fach' : ' Fächer') + ' noch ohne Prüfung',
      examLine: nPass + ' von ' + names.length + ' Fächern bestanden · ' + sittings + (K0.sit ? ' von ' + K0.sit + ' Sitzungen' : (sittings === 1 ? ' Sitzung' : ' Sitzungen')),
      courseLine: K0.name + ' · ' + K0.org + ' · Kursbeginn ' + F(start),
      openSubj: res.map((r, i) => ({ i: i, name: r.name, passed: r.passed })).filter((r) => !r.passed),
      family: K0.subj, k: kk, ext: ext, hasCourse: !!K0.course, K: K
    };
  }

  logBuild(code, all, foot) {
    // Block „Flugstunden und Einheiten“. Steht wortgleich in „Meine Daten“ und „Schüler“.
    // [Datum, Art, Titel, Inhalt, Fluglehrer · Flugzeug · Blockzeit, Bemerkung, Ergebnis, Ziel]
    const L = {
      SNO: [['12.11.', 'flug', 'Flugstunde 13 · 2. Versuch', 'Übung 13: Wiederholung', 'JKR · D-EXMB · Block 1:06', 'Gute Platzrunden, Funk sicher. Beim Ausschweben noch zu früh gezogen.', 'rep'], ['10.11.', 'flug', 'Flugstunde 13 · 1. Versuch', 'Übung 13: Wiederholung', 'ABG · D-EXMB · Block 1:08', 'Ausschweben zu früh gezogen, Anflüge noch unruhig.', 'rep'], ['05.11.', 'flug', 'Flugstunde 12 · 2. Versuch', 'Übung 12/13: Notfälle', 'ABG · D-EXMC · Block 1:10', 'Startabbruch sauber, Motorausfall nach dem Start jetzt sicher.', 'ok'], ['04.11.', 'theorie', 'Meteorologie', 'Wolken und Fronten', 'OPE · Schulungsraum · 1:30 h · anwesend', '', 'none'], ['03.11.', 'flug', 'Flugstunde 12 · 1. Versuch', 'Übung 12/13: Notfälle', 'ABG · D-EXMB · Block 1:10', 'Motorausfall nach dem Start: Landefeld zu spät gewählt.', 'rep'], ['30.10.', 'flug', 'Flugstunde 11', 'Übung 13: Seitenwind, Kurzstart und Kurzlandung', 'ABG · D-EXMB · Block 1:20', 'Seitenwind bis 10 kt sicher.', 'ok']],
      MKA: [['09.11.', 'flug', 'Flugstunde 3', 'Übung 7 + 8: Steigflug, Sinkflug', 'JKR · D-EXMA · Block 1:05', 'Steig- und Sinkflug sauber getrimmt.', 'ok'], ['02.11.', 'flug', 'Flugstunde 2', 'Übung 6: Geradeausflug', 'ABG · D-EXMA · Block 1:04', 'Kurs und Höhe gut gehalten.', 'ok'], ['26.10.', 'flug', 'Flugstunde 1', 'Schnupperflug, nachträglich angerechnet', 'ABG · D-EXMA · Block 0:42', '', 'ok']],
      LHO: [['12.11.', 'sim', 'Platzrundenverfahren', 'Seitenwind und Checklisten', 'OPE · SIM 1 · 1:30 h', 'Vorhaltewinkel wird früher gesetzt.', 'none'], ['11.11.', 'flug', 'Flugstunde 11 · 1. Versuch', 'Übung 13: Seitenwind, Kurzstart und Kurzlandung', 'ABG · D-EXMA · Block 1:15', 'Seitenwindlandung noch unsicher, Vorhaltewinkel zu spät.', 'rep'], ['10.11.', 'flug', 'Flugstunde 10', 'Übung 13: ohne Klappen, Durchstarten', 'OPE · D-EXMC · Block 1:25', 'Durchstarten zügig und sauber.', 'ok'], ['08.11.', 'theorie', 'Briefing am Boden', 'Notverfahren', 'ABG · 1:00 h · anwesend', '', 'none'], ['05.11.', 'flug', 'Flugstunde 9', 'Übung 13: normale Platzrunden', 'ABG · D-EXMA · Block 1:16', 'Platzrunden gleichmäßig, Funk sicher.', 'ok']],
      TBR: [['12.11.', 'flug', 'Alleinflug · Platzrunden', 'Zusätzliche Übung, freigegeben von ABG', 'D-EXMA · gerade in der Luft, bis 11:45', '', 'none', '/app/bordbuch'], ['09.11.', 'flug', 'Alleinflug · Platzrunden', 'Zusätzliche Übung, freigegeben von ABG', 'D-EXMA · Block 0:54 · selbst eingetragen', '', 'none', '/app/bordbuch'], ['07.11.', 'flug', 'Flugstunde 18 · 1. Versuch', 'Übung 16: Notlandung ohne Motor', 'OPE · D-EXMA · Block 1:02', 'Notlandefeld zu spät gewählt, Checkliste gut.', 'rep'], ['06.11.', 'theorie', 'Navigation', 'Koppelnavigation', 'OPE · Schulungsraum · 1:30 h · anwesend', '', 'none'], ['05.11.', 'flug', 'Flugstunde 17', 'Übung 15: Steilkurven, ungewöhnliche Fluglagen', 'ABG · D-EXMA · Block 1:15', 'Steilkurven mit 45° sicher, Höhe gut gehalten.', 'ok']],
      PWE: [['12.11.', 'flug', 'Flugstunde 28 · 2. Versuch', 'Übung 18c: Funknavigation', 'ABG · D-EXMA · Block 1:15', '', 'open'], ['11.11.', 'sim', 'Funknavigation', 'VOR- und NDB-Standlinien', 'OPE · SIM 1 · 1:30 h', 'Standlinien jetzt deutlich sicherer.', 'none'], ['09.11.', 'flug', 'Zusatzstunde', 'Übung 13: Platzrunden und Ziellandungen', 'JKR · D-EXMC · Block 1:25', 'Ziellandungen sauber, Fahrt im Anflug konstant.', 'ok'], ['07.11.', 'flug', 'Flugstunde 28 · 1. Versuch', 'Übung 18c: Funknavigation', 'ABG · D-EXMC · Block 1:20', 'Standlinie mit VOR noch unsicher.', 'rep'], ['03.11.', 'theorie', 'Prüfungsvorbereitung', 'Navigation', 'OPE · 2:00 h · anwesend', '', 'none'], ['28.10.', 'flug', 'Flugstunde 27', 'Übung 18b: geringe Höhe, schlechte Sicht', 'ABG · D-EXMA · Block 1:40', 'Höhe und Abstand zu Hindernissen gut gehalten.', 'ok'], ['23.10.', 'flug', 'Flugstunde 30', 'Überlandflug allein', 'D-EXMC · Block 2:05 · selbst eingetragen', '', 'ok', '/app/bordbuch']],
      JEN: [['04.11.', 'theorie', 'Luftrecht', 'Einführung', 'OPE · Schulungsraum · 1:30 h · anwesend', '', 'none']],
      LUM: [['11.11.', 'sim', 'Holding und Anflüge', 'FNPT II · IFR-Verfahren', 'JKR · SIM 1 · 2:00 h', 'Holdings sauber, ILS stabil.', 'ok'], ['21.10.', 'flug', 'IFR-Überland', 'EDXX–EDDH–EDXX', 'JKR · D-EXMC · Block 2:10', 'Funk in der Kontrollzone noch zögerlich.', 'ok'], ['14.10.', 'theorie', 'ATPL-Theorieprüfung · 2. Sitzung', 'Meteorologie, Allgemeine Navigation, Masse und Schwerpunkt', 'beim LBA · selbst eingetragen', '2 von 3 Fächern bestanden', 'none']],
      FOH: [['08.11.', 'flug', 'Charterflug', 'Cessna C172 · EDXX–EDXX', 'D-EXMB · Block 1:45 · 1 Landung', '', 'none', '/app/bordbuch'], ['04.11.', 'flug', 'Charterflug', 'Cessna C172 · EDXX–EDXF–EDXX', 'D-EXMA · Block 1:55 · 2 Landungen', '', 'none', '/app/bordbuch'], ['02.10.', 'flug', 'Charterflug', 'Piper PA-28', 'D-EXMC · Block 1:25 · 1 Landung', '', 'none', '/app/bordbuch']],
      HSE: [['31.10.', 'flug', 'Charterflug', 'Cessna C172', 'D-EXMA · Block 2:10', '', 'none', '/app/bordbuch']]
    };
    const MON = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
    const rowsAll = L[code] || [];
    const KB = { flug: ['Flug', 'background:var(--color-sky-soft);color:var(--color-sky-ink);'], theorie: ['Theorie', 'background:#F6EBF0;color:#6B2C47;'], sim: ['Simulator', 'background:#EFEBF7;color:#47336E;'] };
    const RS = { ok: ['bestanden', 'background:var(--color-ok-ink);color:var(--color-white);'], rep: ['wiederholen', 'background:var(--color-warn-ink);color:var(--color-white);'], open: ['nicht abgezeichnet', 'background:var(--color-well);color:var(--color-ink-2);'] };
    const mk = (r, i) => { const d = r[0].split('.'); const rs = RS[r[6]]; return { day: d[0], mon: MON[parseInt(d[1], 10) - 1], kind: KB[r[1]][0], kindStyle: 'font-size:11px;font-weight:600;padding:2px 7px;border-radius:999px;' + KB[r[1]][1], title: r[2], sub: r[3], meta: r[4], quote: r[5] ? '„' + r[5] + '“' : '', hasQuote: !!r[5], res: rs ? rs[0] : '', hasRes: !!rs, resStyle: rs ? 'font-size:11px;font-weight:600;padding:3px 9px;border-radius:999px;white-space:nowrap;' + rs[1] : '', href: r[7] || (r[1] === 'flug' ? '/app/debriefings' : '/app/theorie'), row: 'display:flex;align-items:center;gap:12px;padding:12px 0;text-decoration:none;color:var(--color-ink);' + (i ? 'border-top:1px solid var(--color-line);' : '') }; };
    const shown = all ? rowsAll : rowsAll.slice(0, 3);
    let block = 0;
    rowsAll.forEach((r) => { const m = /Block (\d+):(\d+)/.exec(r[4]); if (m) block += parseInt(m[1], 10) * 60 + parseInt(m[2], 10); });
    const nF = rowsAll.filter((r) => r[1] === 'flug').length, nG = rowsAll.length - nF;
    const charter = code === 'FOH' || code === 'HSE';
    return {
      title: charter ? 'Letzte Flüge' : 'Flugstunden und Einheiten', rows: shown.map(mk), hasMore: rowsAll.length > 3, total: rowsAll.length, empty: !rowsAll.length,
      summary: rowsAll.length ? 'seit ' + rowsAll[rowsAll.length - 1][0] + ' · ' + nF + (nF === 1 ? ' Flug' : ' Flüge') + ' · ' + Math.floor(block / 60) + ':' + String(block % 60).padStart(2, '0') + ' h Block' + (nG ? ' · ' + nG + ' am Boden' : '') : '',
      foot: foot || ''
    };
  }

  dokBuild(o) {
    // Dokumente einer Person: Liste, Hochladen, Prüfen. Steht wortgleich in „Schüler“ (Büro) und „Meine Daten“ (Person selbst).
    // [Name, Gültigkeit, Stand, Ablage (pdf | orig | seen | leer), Datum, eingereicht [Gültigkeit, wann]]
    const S = this.state, self = !!o.self, code = o.code, first = o.name.split(' ')[0];
    const AUS = 'Personalausweis oder Reisepass', ZUP = 'Zuverlässigkeitsüberprüfung', MED = 'Medical', FUNK = 'Flugfunkzeugnis', LIZ = 'Lizenz';
    const VTR = { FOH: 'Chartervertrag', HSE: 'Chartervertrag', ABG: 'Arbeitsvertrag' }[code] || 'Ausbildungsvertrag';
    const list = ({
      SNO: [[AUS, 'bis 08.07.2031', 'ok', 'orig', '02.04.2026'], [ZUP, 'beantragt am 28.10.2026', 'caution', '', ''], [MED, 'Klasse 2 · bis 22.11.2026', 'caution', 'orig', '14.05.2026'], [VTR, 'unterschrieben', 'ok', 'pdf', '02.04.2026']],
      MKA: [[AUS, 'bis 19.02.2034', 'ok', 'orig', '29.10.2026'], [ZUP, 'beantragt am 04.11.2026', 'caution', '', ''], [MED, 'Klasse 2 · bis 18.10.2031', 'ok', 'orig', '29.10.2026'], [VTR, 'unterschrieben', 'ok', 'pdf', '29.10.2026']],
      LHO: [[AUS, 'bis 30.05.2030', 'ok', 'orig', '08.06.2026'], [ZUP, 'bis 11.06.2031', 'ok', 'pdf', '17.06.2026'], [MED, 'Klasse 2 · bis 14.03.2028', 'ok', 'orig', '22.03.2026'], [VTR, 'unterschrieben', 'ok', 'pdf', '08.06.2026']],
      TBR: [[AUS, 'bis 12.01.2029', 'ok', 'orig', '17.01.2026'], [ZUP, 'bis 20.01.2031', 'ok', 'pdf', '26.01.2026'], [MED, 'Klasse 2 · bis 30.09.2027', 'ok', 'orig', '17.01.2026'], [FUNK, 'BZF I · unbefristet', 'ok', 'pdf', '21.08.2026'], [VTR, 'unterschrieben', 'ok', 'pdf', '17.01.2026']],
      PWE: [[AUS, 'bis 25.09.2032', 'ok', 'orig', '14.10.2025'], [ZUP, 'bis 04.11.2030', 'ok', 'pdf', '10.11.2025'], [MED, 'Klasse 2 · bis 26.11.2026', 'caution', 'orig', '30.11.2024', ['Klasse 2 · bis 26.11.2028', 'heute 10:55']], [FUNK, 'BZF I · unbefristet', 'ok', 'pdf', '03.03.2026'], [VTR, 'unterschrieben', 'ok', 'pdf', '14.10.2025']],
      JEN: [[AUS, 'fehlt noch', 'warning', '', ''], [ZUP, 'fehlt noch', 'warning', '', ''], [MED, 'LAPL · bis 12.02.2031', 'ok', 'orig', '04.11.2026'], [VTR, 'unterschrieben', 'ok', 'pdf', '04.11.2026']],
      LUM: [[AUS, 'bis 03.03.2033', 'ok', 'orig', '01.09.2025'], [ZUP, 'bis 12.08.2030', 'ok', 'pdf', '01.09.2025'], [MED, 'Klasse 1 · bis 15.05.2027', 'ok', 'orig', '20.05.2026'], [FUNK, 'AZF · unbefristet', 'ok', 'pdf', '01.09.2025'], ['Sprachkenntnis Englisch', 'Level 5 · bis 30.06.2030', 'ok', 'pdf', '01.09.2025'], [VTR, 'unterschrieben', 'ok', 'pdf', '01.09.2025']],
      FOH: [[AUS, 'bis 17.06.2030', 'ok', 'orig', '05.12.2025'], [LIZ, 'PPL(A) · unbefristet', 'ok', 'pdf', '05.12.2025'], [MED, 'Klasse 2 · bis 17.12.2026', 'caution', 'orig', '05.12.2025'], [FUNK, 'BZF I · unbefristet', 'ok', 'pdf', '05.12.2025'], [VTR, 'unterschrieben', 'ok', 'pdf', '05.12.2025']],
      HSE: [[AUS, 'bis 22.10.2031', 'ok', 'orig', '07.05.2026'], [LIZ, 'PPL(A) · unbefristet', 'ok', 'pdf', '07.05.2026'], [MED, 'Klasse 2 · bis 30.04.2028', 'ok', 'orig', '07.05.2026'], [VTR, 'unterschrieben', 'ok', 'pdf', '07.05.2026']],
      ABG: [[AUS, 'bis 11.03.2030', 'ok', 'orig', '22.06.2026'], [LIZ, 'PPL(A) mit FI(A) · unbefristet', 'ok', 'pdf', '22.06.2026'], [MED, 'Klasse 2 · bis 15.06.2027', 'ok', 'orig', '22.06.2026'], [VTR, 'unterschrieben', 'ok', 'pdf', '22.06.2026']]
    })[code] || [];
    // Eingaben aus dem Entwurf übernehmen: abgelegt, eingereicht, zurückgegeben
    const put = (n) => { const at = list.map((x) => x[0]).indexOf(n[0]); if (at >= 0) list[at] = n; else list.push(n); };
    (S.upl[code] || []).forEach(put);
    (S.pend[code] || []).forEach((n) => { const x = list.filter((y) => y[0] === n[0])[0]; if (x) x[5] = n[1]; else list.push([n[0], '', 'ok', '', '', n[1]]); });
    list.forEach((x) => { if (S.back[code + x[0]]) x[5] = null; });
    const say = (m) => () => this.setState({ docMsg: m, chk: null });
    const upOpen = (k) => () => this.setState({ up: { kind: k, until: '', file: false, orig: false }, docMsg: '', chk: null });
    const review = (n) => () => { this.setState({ chk: n, up: null, docMsg: '' }); setTimeout(() => { if (this._dokEl && this._dokEl.scrollIntoView) this._dokEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 80); };
    this._dokRef = this._dokRef || ((el) => { this._dokEl = el; });
    const INK = { ok: 'var(--color-ink-2)', caution: 'var(--color-warn-ink)', warning: 'var(--color-bad-ink)', info: 'var(--color-info-ink)' };
    const btn = (main) => 'flex:0 0 auto;min-height:32px;padding:0 10px;border-radius:12px;font-size:12px;font-weight:500;cursor:pointer;font-family:inherit;' + (main ? 'background:var(--color-night);border:1px solid var(--color-night);color:var(--color-white);' : 'background:var(--color-white);border:1px solid var(--color-line-2);color:var(--color-ink);');
    const rows = list.map((x) => {
      const has = !!x[3], noFile = x[3] === 'orig' || x[3] === 'seen', pend = x[5], onlyNew = pend && !has, lvl = onlyNew ? 'info' : x[2];
      const det = x[3] === 'orig' ? 'Original gesehen vom Büro am ' + x[4] + '. Es ist keine Kopie gespeichert.' : 'Vom Büro geprüft, die Kopie ist gelöscht. Gespeichert ist nur die Gültigkeit.';
      const act = pend ? (self ? ['Status', false, say(x[0] + ': eingereicht ' + pend[1] + ' (' + pend[0] + '). Das Büro prüft es noch.' + (has ? ' Bis dahin gilt der bisherige Stand.' : ''))] : ['Prüfen', true, review(x[0])])
        : (!has ? ['Hochladen', true, upOpen(x[0])]
          : (self && x[2] !== 'ok' ? ['Neu hochladen', true, upOpen(x[0])]
            : (noFile ? ['Details', false, say(x[0] + ': ' + det)] : ['Ansehen', false, say('Im echten System öffnet sich hier die Datei „' + x[0] + '“' + (self ? '.' : ' von ' + o.name + '.'))])));
      return {
        name: x[0].replace('keitsüber', 'keits\u00ADüber'), until: onlyNew ? pend[0] : x[1], style: 'font-weight:' + (lvl === 'ok' ? '400' : '600') + ';color:' + INK[lvl] + ';',
        info: (x[3] === 'orig' ? ' · Original gesehen' : (x[3] === 'seen' ? ' · geprüft, ohne Kopie' : '')) + (x[4] === 'heute' ? ' · neu' : ''),
        hasPend: !!pend, pend: pend ? (onlyNew ? 'eingereicht' : 'neues eingereicht') + (self ? ', wird geprüft' : ', bitte prüfen') : '',
        ext: noFile ? '✓' : (has || pend ? 'PDF' : '–'),
        tile: 'flex:0 0 34px;height:38px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;font-weight:700;letter-spacing:0.02em;font-size:' + (noFile ? '15' : '10') + 'px;' + (noFile ? 'background:var(--color-ok-soft);color:var(--color-ok-ink);' : (has ? 'background:var(--color-sky-soft);color:var(--color-sky-ink);' : (pend ? 'background:var(--color-info-soft);color:var(--color-info-ink);' : 'background:var(--color-white);box-sizing:border-box;' + (x[2] === 'caution' ? 'color:var(--color-warn-ink);border:1.5px dashed var(--color-warn-line);' : 'color:var(--color-bad-ink);border:1.5px dashed var(--color-bad-line);')))),
        cta: act[0], btn: btn(act[1]), pick: act[2], aria: x[0] + ': ' + act[0]
      };
    });
    const nHas = list.filter((x) => x[3]).length, nPend = list.filter((x) => x[5]).length;

    // Prüfen (nur Büro)
    const cx = !self && S.chk ? list.filter((x) => x[0] === S.chk && x[5])[0] : null;
    const finish = (mode) => () => this.setState({ chk: null, upl: Object.assign({}, S.upl, { [code]: (S.upl[code] || []).filter((y) => y[0] !== cx[0]).concat([[cx[0], cx[5][0], 'ok', mode, 'heute']]) }), docMsg: cx[0] + ' bestätigt: ' + cx[5][0] + '. ' + (mode === 'seen' ? 'Die Kopie ist gelöscht, gespeichert bleibt nur die Gültigkeit. ' : '') + first + ' bekommt eine Nachricht.' });
    const chk = cx ? {
      has: true, title: first + ' hat ein neues Dokument eingereicht: ' + cx[0], text: cx[5][0] + ' · hochgeladen ' + cx[5][1], sens: cx[0] === MED || cx[0] === AUS,
      view: () => this.setState({ docMsg: 'Im echten System öffnet sich hier die eingereichte Datei.' }), okLabel: cx[0] === MED || cx[0] === AUS ? 'Bestätigen, Kopie löschen' : 'Bestätigen', ok: finish(cx[0] === MED || cx[0] === AUS ? 'seen' : 'pdf'), keep: finish('pdf'),
      back: () => this.setState({ chk: null, back: Object.assign({}, S.back, { [code + cx[0]]: true }), docMsg: cx[0] + ' zurückgegeben. ' + first + ' bekommt eine Nachricht und lädt es neu hoch.' })
    } : { has: false, title: '', text: '', sens: false, okLabel: '' };

    // Hochladen
    const U = S.up, sens = !!U && (U.kind === AUS || U.kind === MED), noCopy = !self && sens && U.orig, ready = !!U && !!U.kind && (U.file || noCopy);
    const patchUp = (n) => () => this.setState({ up: Object.assign({}, U, n), docMsg: '' });
    const kinds = [AUS].concat(code === 'FOH' || code === 'HSE' || code === 'ABG' ? [LIZ] : [ZUP]).concat([MED, FUNK]).concat(self ? [] : [VTR]).concat(['Sonstiges']);
    const up = {
      closed: !U && !chk.has, open: !!U, start: upOpen(''), cancel: () => this.setState({ up: null, docMsg: '' }),
      kinds: kinds.map((k) => { const on = !!U && U.kind === k; return { label: k, on: on ? 'true' : 'false', pick: patchUp({ kind: k }), style: 'min-height:32px;padding:4px 11px;border-radius:24px;font-size:12px;cursor:pointer;font-family:inherit;' + (on ? 'background:var(--color-night);color:var(--color-white);border:1px solid var(--color-night);font-weight:600;' : 'background:var(--color-white);color:var(--color-ink);border:1px solid var(--color-line-2);') }; }),
      sens: sens, hasModes: !self, sensText: self ? 'Das Büro prüft die Kopie und kann sie danach löschen. Gespeichert bleibt dann nur, bis wann das Dokument gültig ist.' : (U && U.kind === MED ? 'Im Medical können Gesundheitsangaben stehen. Meist reicht der Vermerk, dass das Original vorlag.' : 'Eine Ausweiskopie braucht die Zustimmung der Person. Meist reicht der Vermerk, dass das Original vorlag.'),
      modes: [[false, 'Kopie ablegen'], [true, 'Nur Original gesehen']].map((m) => { const on = !!U && U.orig === m[0]; return { label: m[1], on: on ? 'true' : 'false', pick: patchUp({ orig: m[0] }), style: 'height:30px;padding:0 12px;border-radius:12px;border:0;font-size:12px;cursor:pointer;font-family:inherit;' + (on ? 'background:var(--color-white);color:var(--color-ink);font-weight:600;box-shadow:0 1px 2px rgba(22,25,29,0.08);' : 'background:transparent;color:var(--color-ink-2);') }; }),
      needFile: !noCopy, until: U ? U.until : '', onUntil: (ev) => this.setState({ up: Object.assign({}, U, { until: ev && ev.target ? ev.target.value : '' }) }),
      pickFile: patchUp({ file: true }),
      fileText: U && U.file ? '✓ ' + (U.kind || 'Dokument').replace(/ /g, '_') + '_' + code + '.pdf' : 'Datei auswählen oder Foto aufnehmen',
      fileStyle: 'width:100%;box-sizing:border-box;min-height:44px;padding:8px 12px;border-radius:12px;font-size:13px;cursor:pointer;overflow-wrap:anywhere;font-family:inherit;' + (U && U.file ? 'background:var(--color-ok-soft);border:1px solid var(--color-ok-line);color:var(--color-ok-ink);font-weight:500;' : 'background:var(--color-white);border:1.5px dashed var(--color-sky-line);color:var(--color-sky-ink);'),
      saveLabel: self ? 'Einreichen' : 'Speichern', saveStyle: 'height:36px;padding:0 14px;border-radius:12px;font-size:13px;font-weight:500;cursor:pointer;font-family:inherit;' + (ready ? 'background:var(--color-night);color:var(--color-white);border:1px solid var(--color-night);' : 'background:var(--color-well);color:var(--color-mute);border:1px solid var(--color-line-2);'),
      save: () => {
        const no = (m) => this.setState({ docMsg: m });
        if (!ready) return no(U.kind ? 'Bitte noch eine Datei auswählen.' : 'Bitte zuerst die Art des Dokuments wählen.');
        const m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(U.until.trim());
        if (U.until.trim() && !m) return no('Bitte das Datum als TT.MM.JJJJ eingeben oder das Feld leer lassen.');
        if (!m && [AUS, ZUP, MED].indexOf(U.kind) >= 0) return no('Bitte noch eintragen, bis wann das Dokument gültig ist.');
        const days = m ? Math.round((Date.UTC(+m[3], +m[2] - 1, +m[1]) - Date.UTC(2026, 10, 12)) / 864e5) : 999;
        const old = list.filter((x) => x[0] === U.kind)[0], pre = old && /^(Klasse \d|LAPL|BZF I|AZF|PPL\(A\)[^·]*) · /.exec(old[1]);
        const until = (pre ? pre[0].replace(/ $/, ' ') : '') + (m ? (days < 0 ? 'abgelaufen am ' : 'bis ') + m[1].padStart(2, '0') + '.' + m[2].padStart(2, '0') + '.' + m[3] : (U.kind === VTR ? 'unterschrieben' : 'unbefristet'));
        if (self) {
          this.setState({ up: null, back: Object.assign({}, S.back, { [code + U.kind]: false }), pend: Object.assign({}, S.pend, { [code]: (S.pend[code] || []).filter((x) => x[0] !== U.kind).concat([[U.kind, [until, 'heute']]]) }), docMsg: U.kind + ' ist eingereicht. Das Büro bekommt eine Meldung und prüft es.' + (old && old[3] ? ' Bis dahin gilt der bisherige Stand.' : '') });
        } else {
          this.setState({ up: null, upl: Object.assign({}, S.upl, { [code]: (S.upl[code] || []).filter((x) => x[0] !== U.kind).concat([[U.kind, until, days < 0 ? 'warning' : (days <= 60 ? 'caution' : 'ok'), noCopy ? 'orig' : 'pdf', 'heute']]) }), docMsg: U.kind + ' ist bei ' + o.name + (noCopy ? ' als gesehen vermerkt, ohne Kopie.' : ' abgelegt.') + (m && days >= 0 ? ' Vor dem Ablauf erinnert ClearDeck ' + first + ' und das Büro.' : '') });
        }
      }
    };
    return {
      title: self ? 'Deine Dokumente' : 'Dokumente', badge: self ? 'sehen nur du und das Büro' : 'nur für das Büro sichtbar',
      count: nHas + ' von ' + list.length + ' vorhanden' + (nPend ? ' · ' + nPend + (self ? ' wird geprüft' : ' zu prüfen') : ''),
      rows: rows, raw: list, chk: chk, up: up, box: this._dokRef, hasMsg: !!S.docMsg, msg: S.docMsg, open: nPend, review: review,
      hint: 'PDF oder Foto, z. B. Personalausweis oder Reisepass, ' + (kinds.indexOf(ZUP) >= 0 ? 'Zuverlässigkeitsüberprüfung' : 'Lizenz') + ' oder Medical',
      foot: self ? 'Du lädst hoch, das Büro prüft und bestätigt. Fluglehrer sehen nur, bis wann Medical und Berechtigungen gültig sind.' : 'Fluglehrer sehen davon nur, bis wann Medical und Berechtigungen gültig sind.'
    };
  }
}
