// @ts-nocheck – Prototyp-Logik aus den Entwürfen, bewusst ohne strenge Typen
"use client";

import { Fragment } from "react";
import { css, liste } from "./Seite";
import { Verweis } from "./Verweis";
import { Gemeinsam } from "./gemeinsam";

export default class Debriefing extends Gemeinsam {
  constructor(props) {
    super(props);
    this.state = this.initial();
  }

  // Zwei Flüge von heute: Paul mit Anna (Debriefing offen) und Sara mit Jonas (abgezeichnet, wartet auf Sara)
  flug(w) {
    return {
      PWE: {
        code: 'PWE', name: 'Paul Weber', first: 'Paul', stu: 'Flugschüler', gen: 'Pauls', er: 'er', dat: 'seiner', bezS: 'Schüler', wait: 'WARTET AUF SCHÜLER',
        fi: 'ABG', fiName: 'Anna Berg', fiFirst: 'Anna', bezF: 'Fluglehrerin', ac: 'D-EXMA', type: 'C172', zeit: '08:30–10:00', nr: 28, von: 'Flugstunde 28 von 34 · 2. Versuch', plan: 'Flugstunde 28 · Übung 18c: Funknavigation · Probe-Plan PPL(A)', nextOk: 'Flugstunde 31', nextTry: '3. Versuch',
        t: [['08:00–08:30'], ['08:30–10:00'], ['10:00–10:30']], freiAb: '10:00', fiAb: '10:30', unit: 'Tacho', signF: '10:25 UTC', signS: '10:31 UTC', signB: '10:40 UTC',
        ex: [['v', 'Übung 18c · Standlinie mit VOR', 'zuletzt am 11.11. im Simulator: erreicht'], ['n', 'Übung 18c · Standlinie mit NDB', 'zuletzt am 11.11. im Simulator: geübt'], ['g', 'Übung 18c · GPS als Hilfe', 'zuletzt am 07.11.: sicher']],
        acNote: ['var(--color-link)', 'D-EXMA: nach diesem Flug noch 37,7 h bis zur 50-Stunden-Kontrolle.'], offen: 'Leselampe links ohne Funktion (nicht sperrend)', folge: '3 künftige Buchungen sind betroffen, das Büro ist informiert.',
        prev: 'Im Dummy ohne Wirkung: öffnet Pauls Simulatorstunde vom 11.11.', letzte: 'Das ist Pauls neueste Flugstunde.', best: 'erreicht'
      },
      SNO: {
        code: 'SNO', name: 'Sara Nolte', first: 'Sara', stu: 'Flugschülerin', gen: 'Saras', er: 'sie', dat: 'ihrer', bezS: 'Schülerin', wait: 'WARTET AUF SCHÜLERIN',
        fi: 'JKR', fiName: 'Jonas Kröger', fiFirst: 'Jonas', bezF: 'Fluglehrer', ac: 'D-EXMB', type: 'C172', zeit: '09:30–10:45', nr: 13, von: 'Flugstunde 13 von 34 · 2. Versuch', plan: 'Flugstunde 13 · Übung 13: Wiederholung · Probe-Plan PPL(A)', nextOk: 'Flugstunde 14', nextTry: '3. Versuch',
        t: [['09:00–09:30'], ['09:30–10:45'], ['10:45–11:15']], freiAb: '10:45', fiAb: '11:15', unit: 'Tacho', signF: '09:50 UTC', signS: '10:21 UTC', signB: '10:35 UTC',
        ex: [['v', 'Übung 12 · Start und Steigflug in den Gegenanflug', 'zuletzt am 10.11.: geübt'], ['n', 'Übung 13 · Platzrunde, Anflug und Landung', 'zuletzt am 10.11.: geübt'], ['g', 'Übung 10b · Überziehen (Wiederholung)', 'zuletzt am 30.10.: geübt']],
        acNote: ['var(--color-bad)', 'Jonas hat dabei die Bremse links gemeldet: D-EXMB ist gesperrt, voraussichtlich bis Sa, 14.11., 12:00. 4 Buchungen sind betroffen.'], offen: 'Sitzschiene rechts schwergängig (nicht sperrend)', folge: '4 künftige Buchungen sind betroffen, das Büro ist informiert.',
        prev: 'Im Dummy ohne Wirkung: öffnet Saras Flugstunde vom 10.11. (D-EXMB).', letzte: 'Das ist Saras neueste Flugstunde.', best: 'erreicht'
      }
    }[w];
  }

  // Eingaben, die zu genau einem der beiden Flüge gehören
  eintrag(w) {
    return w === 'SNO' ? {
      ratings: { vier: { v: 'erreicht', n: 'geübt', g: 'nicht geübt' }, noten: {}, zwei: {} }, remarks: { n: 'Beim Ausschweben zu früh gezogen.', g: 'Keine Zeit mehr, wegen der Bremse früher zurück.' }, scale: 'vier',
      note: 'Gute Platzrunden, Funk sicher. Beim Ausschweben noch zu früh gezogen.', next: 'Landung ohne Klappen und Durchstarten aus geringer Höhe.',
      signedFI: true, signedS: false, confirmed: false, brief: '0:45', result: 'rep',
      fdv: { ab: '08:35', start: '08:44', land: '09:32', an: '09:41', block: '1:06', flight: '0:48', ldg: '5', route: 'EDXX–EDXX', ctrFrom: '3.103,8', ctrTo: '3.104,8', fuelL: '', fuelWo: '', fuelRest: '' },
      defText: 'Bremse links schleift', defect: true, sperrend: 'ja'
    } : {
      ratings: { vier: { v: 'erreicht', n: null, g: 'sicher' }, noten: {}, zwei: {} }, remarks: {}, scale: 'vier',
      note: 'Standlinie mit VOR ohne Hilfe geflogen, Anschneiden sauber.', next: 'Weiter mit dem langen Überlandflug, NDB dabei noch einmal mitnehmen.',
      signedFI: false, signedS: false, confirmed: false, brief: '', result: null,
      fdv: { ab: '07:30', start: '07:38', land: '08:39', an: '08:45', block: '1:15', flight: '1:01', ldg: '3', route: 'EDXX–EDXH–EDXX', ctrFrom: '4.811,1', ctrTo: '4.812,3', fuelL: '45', fuelWo: 'EDXX, Flugschul-Tankstelle', fuelRest: '' },
      defText: 'Funkgerät 2 rauscht stark beim Senden', defect: false, sperrend: null
    };
  }

  // Zwischen Sara und Paul wechseln, ohne die Eingaben zu verlieren
  wechsel(w) {
    const S = this.state; if (w === S.who) return {};
    this._merk = this._merk || {}; const k = {}; Object.keys(this.eintrag(S.who)).forEach((f) => { k[f] = S[f]; }); this._merk[S.who] = k;
    return Object.assign({ who: w }, this._merk[w] || this.eintrag(w));
  }

  initial() {
    this._merk = {};
    const w = this.rolleVon('', { SNO: 'SNO', PWE: 'PWE' }) || this.wahlVon('PWE', ['SNO', 'PWE']);
    return Object.assign({ role: this.rolleVon('fi', { buero: 'buero', fi: 'fi', schueler: 'schueler', charter: 'charter' }), who: w, v38: 'in', fragen: false, q: null, toast: '' }, this.eintrag(w));
  }

  renderVals() {
    const S = this.state, F = this.flug(S.who);
    this.ich = S.role === 'schueler' ? S.who : ''; this.wahl = S.who;
    const set = (o) => () => this.setState(Object.assign({ toast: '' }, o));
    const meMap = { fi: ['ABG', 'Anna Berg', 'Fluglehrerin'], schueler: [F.code, F.name, F.stu], buero: ['BLA', 'Birte Lange', 'Flugschulleitung'], charter: ['FOH', 'Frank Ohm', 'Charterpilot'] };
    const me = { code: meMap[S.role][0], name: meMap[S.role][1], role: meMap[S.role][2] };
    const fi = S.role === 'fi';
    const canEdit = (fi && F.fi === 'ABG' && !S.signedFI) || S.role === 'buero';

    const SC = {
      vier: ['4 Stufen', ['nicht geübt', 'geübt', 'erreicht', 'sicher'], 2],
      noten: ['Noten 1–5', ['1', '2', '3', '4', '5'], 3],
      zwei: ['Erreicht / nicht erreicht', ['nicht erreicht', 'erreicht'], 1]
    };
    const sc = SC[S.scale];
    const R = S.ratings[S.scale] || {};
    const isWeak = (v) => { if (!v) return false; const i = sc[1].indexOf(v); return S.scale === 'noten' ? i >= sc[2] : i < sc[2]; };
    const EX = F.ex;
    const exercises = EX.map((e) => {
      const v = R[e[0]];
      const weak = isWeak(v);
      const hasRemark = !!(S.remarks[e[0]] || '').trim();
      return {
        name: e[1], last: e[2], remark: S.remarks[e[0]] || '', ro: !canEdit,
        gridStyle: 'display:grid;grid-template-columns:repeat(' + sc[1].length + ',minmax(0,1fr));gap:6px;',
        opts: sc[1].map((r) => ({ label: r, on: v === r ? 'true' : 'false', pick: () => (canEdit ? this.setState({ toast: '', ratings: Object.assign({}, S.ratings, { [S.scale]: Object.assign({}, R, { [e[0]]: r }) }) }) : this.setState({ toast: fi ? 'Abgezeichnet: Ändern jetzt nur noch durch das Büro, protokolliert.' : 'Bewerten kann nur der Fluglehrer; das Büro darf korrigieren.' })), style: 'min-height:44px;padding:4px;border-radius:12px;font-size:13px;cursor:pointer;line-height:1.2;' + (v === r ? (isWeak(r) ? 'background:var(--color-warn-soft);border:1.5px solid var(--color-warn);color:var(--color-warn-ink);font-weight:600;' : 'background:var(--color-sky-soft);border:1.5px solid var(--color-sky-600);color:var(--color-sky-ink);font-weight:600;') : 'background:var(--color-white);border:1px solid var(--color-line-2);color:var(--color-ink-2);') })),
        remarkLabel: weak ? 'Bemerkung (Pflicht bei dieser Bewertung)' : 'Bemerkung (optional)',
        remarkStyle: 'height:40px;border-radius:12px;padding:0 10px;font-size:14px;color:var(--color-ink);' + (weak && !hasRemark ? 'border:1.5px solid var(--color-warn);background:var(--color-warn-faint);' : 'border:1px solid var(--color-line-2);background:var(--color-white);'),
        onRemark: (ev) => canEdit && this.setState({ remarks: Object.assign({}, S.remarks, { [e[0]]: ev && ev.target ? ev.target.value : '' }) })
      };
    });
    const missing = EX.filter((e) => !R[e[0]]).length;
    const missingRemark = EX.filter((e) => isWeak(R[e[0]]) && !(S.remarks[e[0]] || '').trim()).length;
    const anyWeak = EX.some((e) => isWeak(R[e[0]]));
    const res = S.result || (anyWeak ? 'rep' : 'ok');
    const resOpts = [['ok', 'Bestanden'], ['rep', 'Wiederholen']].map((x) => ({ label: x[1], on: res === x[0] ? 'true' : 'false', pick: () => (canEdit ? this.setState({ result: x[0], toast: '' }) : this.setState({ toast: fi ? 'Abgezeichnet: Ändern jetzt nur noch durch das Büro, protokolliert.' : 'Das Ergebnis legt der Fluglehrer fest; das Büro darf korrigieren.' })), style: 'min-height:40px;padding:0 16px;border-radius:12px;font-size:13px;cursor:pointer;font-family:inherit;' + (res === x[0] ? (x[0] === 'ok' ? 'background:var(--color-ok-ink);color:var(--color-white);border:1px solid var(--color-ok-ink);font-weight:600;' : 'background:var(--color-warn-ink);color:var(--color-white);border:1px solid var(--color-warn-ink);font-weight:600;') : 'background:var(--color-white);color:var(--color-ink);border:1px solid var(--color-line-2);') }));
    const fl = 'Flugstunde ' + F.nr;
    const resHint = (S.result ? '' : 'Vorschlag von ClearDeck aus den Bewertungen: ') + (res === 'ok' ? fl + ' gilt als bestanden und wird in ' + F.gen + ' Ausbildungsplan grün. Bei der nächsten Buchung schlägt ClearDeck ' + F.nextOk + ' vor.' : fl + ' wird in ' + F.gen + ' Ausbildungsplan gelb markiert und bei der nächsten Buchung als ' + F.nextTry + ' zuerst vorgeschlagen.') + (anyWeak && res === 'ok' ? ' Achtung: Mindestens eine Übung ist nur „geübt“ oder schwächer bewertet.' : '');
    const resBox = 'display:flex;flex-direction:column;gap:8px;padding:12px 14px;border-radius:12px;' + (res === 'ok' ? 'background:var(--color-ok-soft);border:1px solid var(--color-ok-line);color:var(--color-ok-ink);' : 'background:var(--color-warn-soft);border:1px solid var(--color-warn-line);color:var(--color-warn-ink);');
    const sb = (on, lvl) => 'height:32px;padding:0 12px;border-radius:12px;font-size:13px;cursor:pointer;' + (on ? (lvl === 'w' ? 'background:var(--color-bad);color:var(--color-white);border:1px solid var(--color-bad);font-weight:600;' : 'background:var(--color-night);color:var(--color-white);border:1px solid var(--color-night);font-weight:600;') : 'background:var(--color-white);color:var(--color-ink);border:1px solid var(--color-line-2);');
    const scales = Object.keys(SC).map((k) => ({ label: SC[k][0], style: 'height:30px;padding:0 10px;border-radius:12px;font-size:12px;cursor:pointer;' + (S.scale === k ? 'background:var(--color-info-ink);color:var(--color-white);border:1px solid var(--color-info-ink);font-weight:600;' : 'background:var(--color-white);color:var(--color-info-ink);border:1px solid #C3CEE8;'), pick: set({ scale: k }) }));

    let lvl, tag, answer, reasons = [];
    const dot = (c) => 'flex:0 0 7px;height:7px;border-radius:50%;background:' + c + ';transform:translateY(-1px);';
    if (S.defect && S.sperrend === 'ja' && S.who !== 'SNO') reasons.push(['var(--color-bad)', 'Sperrender Mangel gemeldet: ' + F.ac + ' ist ab jetzt nicht buchbar. ' + F.folge]);
    if (!S.signedFI) {
      lvl = 'caution'; tag = 'OFFEN';
      if (missing) answer = 'Debriefing noch offen: ' + missing + (missing === 1 ? ' Übung ist' : ' Übungen sind') + ' noch nicht bewertet, danach abzeichnen.';
      else if (missingRemark) answer = 'Debriefing noch offen: Bei ' + missingRemark + (missingRemark === 1 ? ' Übung fehlt' : ' Übungen fehlt') + ' die Bemerkung, danach abzeichnen.';
      else answer = 'Debriefing fertig zum Abzeichnen.';
      if (S.role === 'schueler') answer = F.fiFirst + ' hat deinen Flug eingetragen. Das Debriefing kommt noch.';
      reasons.push(['var(--color-link)', 'Flug ist eingetragen, im Bordbuch und in den Flugbüchern als „unbestätigt“ markiert.']);
      reasons.push(['var(--color-warn)', S.role === 'schueler' ? 'Danach bestätigst du den Eintrag, dann prüft das Büro.' : 'Mit dem Abzeichnen bekommt ' + F.first + ' den Eintrag zum Bestätigen, danach das Büro.']);
    } else if (!S.signedS) {
      lvl = 'caution'; tag = F.wait;
      answer = S.role === 'schueler' ? F.fiFirst + ' hat deinen Flug eingetragen und abgezeichnet. Bitte lies alles durch und bestätige unten.' : 'Abgezeichnet von ' + F.fiName + '. ' + F.first + ' muss den Eintrag noch bestätigen, erst dann prüft das Büro.';
      if (fi && F.fi !== 'ABG') reasons.push(['var(--color-link)', 'Deine Stunde mit ' + F.first + ' ist heute um 14:00. ' + F.fiFirst + ' empfiehlt dafür: ' + S.next]);
      reasons.push(['var(--color-warn)', (S.role === 'schueler' ? 'Dein Bestätigen gilt als digitale Unterschrift.' : 'Der Eintrag bleibt offen, bis ' + F.first + ' bestätigt.') + ' Erinnerung 60 Minuten nach dem Eintrag, eine zweite 120 Minuten danach.']);
      reasons.push(['var(--color-mute)', S.role === 'schueler' ? 'Stimmt etwas nicht, melde dich beim Büro. Nach der Korrektur bestätigst du noch einmal.' : 'Stimmt etwas nicht, meldet sich ' + F.first + ' beim Büro; nach der Korrektur bestätigt ' + F.er + ' erneut.']);
    } else if (!S.confirmed) {
      lvl = 'caution'; tag = 'WARTET AUF BÜRO';
      answer = 'Von ' + F.first + ' bestätigt. Das Büro prüft und bestätigt den Flug jetzt im Bordbuch ' + F.ac + '.';
      reasons.push(['var(--color-warn)', 'Meldung ans Büro ist raus. Bis zur Bestätigung zählt der Eintrag als unbestätigt.']);
      reasons.push(['var(--color-mute)', 'Das Büro kann jeden Wert korrigieren; jede Änderung steht im Änderungsprotokoll. Danach muss ' + F.first + ' die Korrektur neu bestätigen.']);
    } else {
      lvl = 'ok'; tag = 'ABGESCHLOSSEN';
      answer = 'Debriefing abgeschlossen: abgezeichnet, von ' + F.first + ' bestätigt und vom Büro bestätigt.';
      reasons.push(['var(--color-link)', 'Eingetragen in Bordbuch ' + F.ac + ', Flugbuch ' + F.code + ' und ' + F.fi + ', Ausbildungsnachweis ' + F.code + '.']);
    }
    reasons.push(F.acNote);
    const answerBox = 'border-radius:16px;padding:16px 18px;' + ({ caution: 'background:var(--color-warn-faint);border:1px solid var(--color-warn-line);', advisory: 'background:var(--color-info-soft);border:1px solid var(--color-info-line);', ok: 'background:var(--color-sky-faint);border:1px solid var(--color-sky-line);' }[lvl]);
    const answerTagStyle = 'flex:0 0 auto;font-size:10px;font-weight:700;letter-spacing:0.04em;padding:3px 7px;border-radius:4px;color:var(--color-white);margin-top:3px;background:' + ({ caution: 'var(--color-warn)', advisory: 'var(--color-info-ink)', ok: 'var(--color-sky-600)' }[lvl]) + ';';

    const vbtn = (on) => 'height:28px;padding:0 10px;border-radius:6px;font-size:12px;cursor:pointer;' + (on ? 'background:var(--color-info-ink);color:var(--color-white);border:1px solid var(--color-info-ink);font-weight:600;' : 'background:var(--color-white);color:var(--color-info-ink);border:1px solid #C3CEE8;');
    const v38 = [['in', 'In der Buchung'], ['eigen', 'Eigener Termin'], ['ohne', 'Nicht planen']].map((v) => ({ label: v[1], style: vbtn(S.v38 === v[0]), pick: set({ v38: v[0] }) }));
    const seg = (label, time, who, kind, grow) => ({ label: label, time: time, who: who, style: 'flex:' + grow + ' 0 120px;display:flex;flex-direction:column;gap:2px;padding:8px 10px;border-radius:12px;' + ({ fi: 'background:var(--color-paper);border:1px dashed var(--color-grey-2);color:var(--color-ink-2);', flug: 'background:var(--color-sky-soft);border:1px solid var(--color-sky-line);color:var(--color-sky-ink);', sep: 'background:var(--color-white);border:1px dashed #C3CEE8;color:var(--color-info-ink);' }[kind]) });
    let timeline, v38text;
    const nurF = 'nur ' + F.bezF + ' belegt', dabei = [F.fiFirst, F.first, F.ac].join(', ');
    if (S.v38 === 'in') { timeline = [seg('Briefing', F.t[0][0], nurF, 'fi', 1), seg('Flug', F.t[1][0], dabei, 'flug', 3), seg('Debriefing', F.t[2][0], nurF, 'fi', 1)]; v38text = 'Briefing und Debriefing sind Teil der Buchung. Das Flugzeug ist ab ' + F.freiAb + ' wieder frei, ' + F.fiFirst + ' erst ab ' + F.fiAb + ' (kein Puffer).'; }
    else if (S.v38 === 'eigen') { timeline = [seg('Briefing', 'eigener Termin', 'Ausbildungseinheit ohne Flugzeug', 'sep', 1), seg('Flug', F.t[1][0], dabei, 'flug', 3), seg('Debriefing', 'eigener Termin', 'Ausbildungseinheit ohne Flugzeug', 'sep', 1)]; v38text = 'Briefing und Debriefing werden wie eine Theoriestunde gebucht (Bildschirm 7) und zählen als Ausbildung am Boden.'; }
    else { timeline = [seg('Flug', F.t[1][0], dabei, 'flug', 1)]; v38text = 'Nur der Flug wird geplant. ' + F.fiFirst + ' kann direkt danach wieder gebucht werden (kein Puffer).'; }

    const fdHint = S.role === 'charter' ? 'Alle sehen alle Flüge. Ändern kann nur das Büro; stimmt etwas nicht, meldet der Pilot es dem Büro.' : (S.signedFI ? 'Abgezeichnet. Ändern kann jetzt nur noch das Büro, protokolliert mit vorher und nachher. Danach muss ' + F.first + ' neu bestätigen.' : 'Eintragen kann die Fluglehrerin bis zum Abzeichnen. Danach ändert nur noch das Büro.');
    const fd = this.fdBuild({
      title: '1 · Flugdaten', editing: canEdit, val: (k) => (k === 'brief' ? S.brief : S.fdv[k]),
      set: (k) => (ev) => { const x = ev && ev.target ? ev.target.value : ''; if (k === 'brief') this.setState({ brief: x, toast: '' }); else this.setState({ fdv: Object.assign({}, this.state.fdv, { [k]: x }), toast: '' }); },
      changed: () => false, unit: F.unit, basis: 'flight', perFlight: 0.15, canEditPrev: S.role === 'buero', hasBrief: true, gap: 0, hint: fdHint,
      briefNote: 'Reine Arbeitszeit von ' + F.fiFirst + ', wird nicht vorbelegt. Bezahlt wird ' + (this.pilotMin('Schulung', 1, 0) ? 'Flugzeit' : 'Blockzeit') + ' plus Briefingzeit; die Stunden stehen in der Stundenübersicht unter „Meine Daten“.',
      defects: [],
      newDefect: S.defect ? {
        text: S.defText, sperrend: S.sperrend, meta: 'Gemeldet von ' + F.fi + ' beim Debriefing · geht ins Bordbuch ' + F.ac + '',
        onText: (ev) => this.setState({ defText: ev && ev.target ? ev.target.value : '', toast: '' }),
        pickNo: () => (canEdit ? this.setState({ sperrend: 'nein', toast: '' }) : null), pickYes: () => (canEdit ? this.setState({ sperrend: 'ja', toast: '' }) : null)
      } : null,
      canAddDefect: canEdit, addDefect: set({ defect: true, sperrend: null }), defectLabel: 'Mangel melden',
      noDefectText: 'Keine Mängel aus diesem Flug. Offen am Flugzeug: ' + F.offen + '.'
    });

    const briefMin = fd.briefMin;
    const hm = (m) => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
    const briefShow = briefMin === null ? '–' : hm(briefMin);
    const totalShow = briefMin === null || fd.blockMin === null ? '–' : hm(fd.blockMin + briefMin);
    const fiDone = S.signedFI;
    const signFI = () => {
      if (!fi) return this.setState({ toast: 'Abzeichnen kann nur die Fluglehrerin der Buchung.' });
      if (missing) return this.setState({ toast: 'Bitte zuerst jede Übung bewerten (auch „nicht geübt“).' });
      if (missingRemark) return this.setState({ toast: 'Bei schwacher Bewertung bitte eine kurze Bemerkung schreiben.' });
      if (fd.errors.length) return this.setState({ toast: 'Flugdaten unvollständig: ' + fd.errors.join(' · ') + '.' });
      if (S.defect && !S.sperrend) return this.setState({ toast: 'Bitte beim gemeldeten Mangel wählen, ob das Flugzeug weiter fliegen darf.' });
      this.setState({ signedFI: true, toast: '' });
    };
    const signS = () => this.setState({ signedS: true, toast: '' });
    const signB = () => this.setState({ confirmed: true, toast: 'Bestätigt von BLA. ' + F.fiFirst + ' sieht den Haken an der Buchung.' });

    const tg = (t, kind) => ({ tag: t, tagStyle: 'font-size:10px;font-weight:700;letter-spacing:0.04em;padding:2px 6px;border-radius:4px;white-space:nowrap;' + ({ ok: 'background:var(--color-night);color:var(--color-white);', wait: 'background:var(--color-paper);color:var(--color-mute);border:1px solid var(--color-line-2);' }[kind]) });
    const targets = [
      Object.assign({ name: 'Bordbuch ' + F.ac, isLink: true, text: '12.11. · ' + S.fdv.ab + '–' + S.fdv.an + ' UTC · ' + S.fdv.ldg + ' Landungen · ' + F.unit + ' ' + S.fdv.ctrFrom + ' → ' + S.fdv.ctrTo + (S.fdv.fuelL ? ' · ' + S.fdv.fuelL + ' l getankt' : '') + (S.defect ? ' · Mangel: ' + S.defText : '') }, S.confirmed ? tg('BESTÄTIGT', 'ok') : tg('UNBESTÄTIGT', 'wait')),
      Object.assign({ name: 'Flugbuch ' + F.first + ' und ' + F.fiFirst, isLink: false, text: F.first + ': Schulung mit Fluglehrer ' + S.fdv.block + ', ' + S.fdv.ldg + ' Landungen. ' + F.fiFirst + ': als ' + F.bezF + ' ' + S.fdv.block + '. Stundenübersicht ' + F.fiFirst + ': Block ' + S.fdv.block + ', Briefing ' + briefShow + ', gesamt ' + totalShow + '.' }, S.confirmed ? tg('BESTÄTIGT', 'ok') : tg('UNBESTÄTIGT', 'wait')),
      Object.assign({ name: 'Ausbildungsnachweis ' + F.first, isLink: false, text: 'Flugstunde ' + F.nr + ': ' + (res === 'ok' ? 'bestanden' : 'wiederholen') + '. 3 Übungen mit Bewertung und Bemerkung, Abzeichnung, Bestätigung von ' + F.first + ' und Büro mit Zeitstempel.' }, S.confirmed ? tg('BESTÄTIGT', 'ok') : (fiDone ? tg('UNBESTÄTIGT', 'wait') : tg('NACH ABZEICHNEN', 'wait')))
    ].map((t) => Object.assign(t, { box: 'display:flex;flex-direction:column;gap:4px;padding:10px 12px;border-radius:12px;background:var(--color-paper);' }));

    const marker = (num) => ({ num: num, pick: () => this.setState({ q: num }), style: 'height:20px;padding:0 7px;border-radius:12px;border:0;background:' + (S.q === num ? 'var(--color-sky-600)' : 'var(--color-night)') + ';color:var(--color-white);font-size:11px;font-weight:600;cursor:pointer;' });
    const M = (arr) => (S.fragen ? arr.map(marker) : []);
    const Q = [
      ['F38', 'Briefing in der Buchung oder außerhalb?', 'Wie plant ihr heute Briefing und Debriefing? Sollen sie in der Buchung stehen (nur der Fluglehrer ist belegt), als eigener Termin oder gar nicht? Wie lange jeweils?'],
      ['F39', 'Bewertungsskala', 'Welche Skala steht in eurem Ausbildungsprogramm? Reichen vier Stufen, oder braucht ihr Noten oder nur erreicht/nicht erreicht? Wann ist eine Bemerkung Pflicht?'],
      ['E54', 'Abzeichnen und Kenntnisnahme', 'Entschieden: Der Fluglehrer zeichnet ab, der Schüler bestätigt mit „Bestätigen“ (digitale Unterschrift), erst dann prüft das Büro. Erinnerung nach 60 und nach weiteren 120 Minuten. Offen: Reicht das als Unterschrift?'],
      ['F43', 'Bestätigung durch das Büro', 'Prüft das Büro heute jeden Schulungsflug? Auch Alleinflüge und Charter? Wie schnell, und was passiert, wenn ein Wert nicht stimmt?'],
      ['F04', 'Kraftstoff', 'Wird bei euch nach jedem Flug getankt? Muss die Menge ins Bordbuch, und wird Fremdbetankung abgerechnet?'],
      ['F36', 'Bewertung je Schüler', 'Gibt es Flüge mit zwei Schülern (z. B. zweiter Schüler hinten bei einem Navigationsflug), die beide bewertet werden?']
    ];
    const questions = Q.map((q) => ({ num: q[0], title: q[1], text: q[2], pick: set({ q: q[0] }), boxStyle: 'display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:12px;border:1px solid ' + (S.q === q[0] ? 'var(--color-sky-600)' : 'var(--color-line)') + ';background:' + (S.q === q[0] ? 'var(--color-sky-faint)' : 'var(--color-white)') + ';' }));

    const dark = (on) => 'height:28px;padding:0 12px;border-radius:6px;font-size:12px;cursor:pointer;border:0;' + (on ? 'background:var(--color-white);color:var(--color-ink);font-weight:600;' : 'background:var(--color-night);color:var(--color-paper);');
    const roles = [['buero', 'Büro'], ['fi', 'Anna (Fluglehrerin)'], ['schueler', 'Sara (Schülerin)', 'SNO'], ['schueler', 'Paul (Schüler)', 'PWE'], ['charter', 'Anderer Pilot']].map((r) => ({ label: r[1], style: dark(S.role === r[0] && (!r[2] || S.who === r[2])), pick: () => this.setState(Object.assign({ role: r[0], toast: '' }, r[2] ? this.wechsel(r[2]) : {})) }));
    const fluege = ['PWE', 'SNO'].map((w) => { const f = this.flug(w), on = S.who === w; return { label: f.first + ' · ' + f.zeit.split('–')[0] + ' mit ' + f.fiFirst, on: on ? 'true' : 'false', pick: () => this.setState(Object.assign({ toast: '' }, this.wechsel(w))), style: 'height:32px;padding:0 14px;border-radius:12px;border:0;font-size:13px;cursor:pointer;white-space:nowrap;' + (on ? 'background:var(--color-white);color:var(--color-ink);font-weight:600;box-shadow:0 1px 2px rgba(22,25,29,0.08);' : 'background:transparent;color:var(--color-ink-2);') }; });
    const box = (done) => 'display:flex;flex-direction:column;gap:6px;padding:14px;border-radius:12px;' + (done ? 'background:var(--color-sky-faint);border:1px solid var(--color-sky-line);' : 'background:var(--color-white);border:1px solid var(--color-line);');

    fd.fuelMarks = M(['F04']);
    const navStaff = typeof me !== 'undefined' && !!me && /Fluglehrer|leitung|Leitung|Büro/.test(me.role || '');
    return {
      navStaff: navStaff, navOffice: S.role === 'buero',
      roles: roles, me: me, readonly: !canEdit, fluege: fluege, showFluege: S.role !== 'schueler', F: F, fTitel: 'Flug · Schulung ' + F.code + ' · ' + F.ac,
      kopf: F.name + ' (' + F.bezS + ', PPL(A)) · ' + F.fiName + ' (' + F.bezF + ') · ' + F.type + ' · ' + F.zeit + ' Ortszeit',
      note: S.note, onNote: (ev) => canEdit && this.setState({ note: ev && ev.target ? ev.target.value : '', toast: '' }), next: S.next, onNext: (ev) => canEdit && this.setState({ next: ev && ev.target ? ev.target.value : '', toast: '' }),
      bewLesen: S.role !== 'schueler' || S.signedFI, bewWarten: S.role === 'schueler' && !S.signedFI,
      answer: answer, answerTag: tag, answerBox: answerBox, answerTagStyle: answerTagStyle,
      reasons: reasons.map((r) => ({ text: r[1], dot: dot(r[0]) })),
      v38: v38, timeline: timeline, v38text: v38text, fd: fd, brief: S.brief, briefShow: briefShow, totalShow: totalShow,
      onBrief: (ev) => this.setState({ brief: ev && ev.target ? ev.target.value : '', toast: '' }),
      briefStyle: 'height:40px;border-radius:12px;padding:0 10px;font-size:15px;color:var(--color-ink);' + (briefMin === null ? 'border:1.5px solid var(--color-warn);background:var(--color-warn-faint);' : 'border:1px solid var(--color-line-2);background:var(--color-white);'),
      scales: scales, exercises: exercises, resOpts: resOpts, resHint: resHint, resBox: resBox,
      canEdit: canEdit, hasDefect: S.defect, noDefect: !S.defect,
      addDefect: set({ defect: true, sperrend: null }),
      pickNicht: () => (canEdit ? this.setState({ sperrend: 'nein', toast: '' }) : null), pickSperr: () => (canEdit ? this.setState({ sperrend: 'ja', toast: '' }) : null),
      sperrNo: sb(S.sperrend === 'nein', 'o'), sperrYes: sb(S.sperrend === 'ja', 'w'),
      defectTag: S.sperrend === 'ja' ? 'SPERREND' : (S.sperrend === 'nein' ? 'OFFEN' : 'NEU'),
      defectTagStyle: 'flex:0 0 auto;font-size:10px;font-weight:700;letter-spacing:0.04em;padding:2px 6px;border-radius:4px;color:var(--color-white);margin-top:1px;background:' + (S.sperrend === 'ja' ? 'var(--color-bad)' : (S.sperrend === 'nein' ? 'var(--color-mute)' : 'var(--color-warn)')) + ';',
      defectBox: 'display:flex;flex-direction:column;gap:10px;padding:10px 12px;border-radius:12px;' + (S.sperrend === 'ja' ? 'background:var(--color-bad-soft);color:var(--color-bad-ink);' : 'background:var(--color-paper);color:var(--color-ink-2);'),
      signBoxFI: box(fiDone), signBoxS: box(S.signedS),
      signFIText: fiDone ? 'Abgezeichnet' : 'Noch nicht abgezeichnet',
      signFISub: fiDone ? F.fi + ' · 12.11.2026 · ' + F.signF + ' · danach ändert nur noch das Büro' : 'Bis zum Abzeichnen ist alles änderbar.',
      signBoxB: box(S.confirmed), signBText: S.confirmed ? 'Bestätigt' : (S.signedS ? 'Prüft im Bordbuch' : 'Wartet auf ' + F.first),
      signBSub: S.confirmed ? 'BLA · 12.11.2026 · ' + F.signB : 'Das Büro bestätigt im Bordbuch des Flugzeugs, nicht hier. Das gilt dann auch für Flugbuch und Ausbildungsnachweis.',
      showSignB: fiDone && S.signedS && S.role === 'buero', signB: signB,
      showSignFI: !fiDone && fi && F.fi === 'ABG', signFI: signFI,
      signSText: S.signedS ? 'Bestätigt (digitale Unterschrift)' : (fiDone ? 'Noch nicht bestätigt' : 'Wartet auf Abzeichnen'),
      signSSub: S.signedS ? F.code + ' · 12.11.2026 · ' + F.signS : (fiDone ? 'Erinnerung nach 60 Minuten, die zweite 120 Minuten danach.' : 'Erst danach sieht ' + F.first + ' Eintrag und Bewertung.'),
      showSignS: fiDone && !S.signedS && S.role === 'schueler', signS: signS,
      targets: targets,
      seeDeb: S.role !== 'charter', noDeb: S.role === 'charter', toastOut: S.role === 'charter' && !!S.toast,
      flugHint: fdHint,
      showKorr: S.role === 'buero' && S.signedS, korr: () => this.setState({ signedS: false, confirmed: false, toast: 'Korrigiert von BLA, im Protokoll mit vorher und nachher. ' + F.first + ' bekommt eine Nachricht und muss die Korrektur neu bestätigen.' }),
      prevFlight: set({ toast: F.prev }), nextFlight: set({ toast: F.letzte }),
      tabNote: set({ toast: 'Im Dummy ist nur der Reiter „Debriefing“ ausgearbeitet.' }),
      hasToast: !!S.toast, toast: S.toast,
      mF38: M(['F38']), mF39: M(['F39']), mF41: M(['E54', 'F43']), mF04: M(['F04']),
      fragen: S.fragen, questions: questions,
      toggleFragen: () => this.setState({ fragen: !S.fragen, q: null }),
      fragenLabel: S.fragen ? 'Fragen ausblenden' : 'Fragen einblenden', navLegacy: false, navStd: this.navStd(S.role === 'charter' ? 'Bordbuch' : 'Debriefing', me.role),
      fragenBtn: 'height:30px;padding:0 12px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;border:1px solid ' + (S.fragen ? 'var(--color-sky-line)' : 'var(--color-night-line)') + ';background:' + (S.fragen ? 'var(--color-sky-600)' : 'transparent') + ';color:var(--color-white);',
      resetBtn: 'height:30px;padding:0 12px;border-radius:6px;font-size:12px;cursor:pointer;border:1px solid var(--color-night-line);background:transparent;color:var(--color-paper);',
      reset: () => this.setState(this.initial())
    };
  }

  render() {
    const v = this.renderVals();
    return (
<>
<div className="min-w-0 flex flex-col gap-4 seite-voll"><div className="flex flex-wrap items-end gap-3"><div><div className="text-[13px] text-mute">{v.seeDeb ? <><Verweis className="text-link hover:text-sky-ink" href="/app/debriefings">‹ Alle Debriefings</Verweis>
{" "}·{" "}</> : null}
<Verweis className="text-link hover:text-sky-ink" href="/app/bordbuch">Zum Bordbuch</Verweis>
{" "}· Do, 12.11.2026</div>
<h1 className="mx-0 mt-0.5 mb-0 text-[26px] sm:text-[30px] font-medium leading-tight tracking-tight">{v.fTitel}</h1>
<div className="flex items-center gap-2 mt-1.5 text-[13px]"><button className="h-7 py-0 px-2.5 border border-line-2 rounded-xl bg-white text-[12px] cursor-pointer" onClick={v.prevFlight}>‹ vorige</button>
<span className="font-medium">{v.F?.name}{" · "}{v.F?.von}</span>
<button className="h-7 py-0 px-2.5 border border-line-2 rounded-xl bg-white text-[12px] cursor-pointer" onClick={v.nextFlight}>nächste ›</button></div>
<div className="text-[13px] text-ink-2 mt-1">{v.kopf}</div></div>
<div className="ml-auto flex gap-1 bg-well p-0.75 rounded-xl" role="tablist" aria-label="Buchung"><button className="h-8 py-0 px-3.5 rounded-xl border-0 bg-transparent text-ink-2 text-[13px] cursor-pointer" role="tab" aria-selected="false" onClick={v.tabNote}>Buchung</button>
<button className="h-8 py-0 px-3.5 rounded-xl border-0 bg-white text-ink text-[13px] font-semibold [box-shadow:0_1px_2px_rgba(22,25,29,0.08)]" role="tab" aria-selected="true">Flug</button>
<button className="h-8 py-0 px-3.5 rounded-xl border-0 bg-transparent text-ink-2 text-[13px] cursor-pointer" role="tab" aria-selected="false" onClick={v.tabNote}>Nachrichten</button></div></div>
{v.showFluege ? <><div className="flex items-center gap-2.5 flex-wrap"><span className="text-[13px] text-mute">Flug von heute:</span>
<div className="flex gap-1 flex-wrap bg-well p-0.75 rounded-xl" role="group" aria-label="Flug von heute">{liste(v.fluege).map((f: any, i0: number) => (<button key={i0} style={css(f?.style)} onClick={f?.pick} aria-pressed={f?.on}>{f?.label}</button>))}</div></div></> : null}
<section style={css(v.answerBox)}><div className="flex items-start gap-2.5 flex-wrap"><span style={css(v.answerTagStyle)}>{v.answerTag}</span>
<div className="flex-[1_1_320px] min-w-0"><div className="text-[17px] font-semibold leading-[1.35]">{v.answer}</div>
<div className="flex flex-col gap-1 mt-2">{liste(v.reasons).map((x: any, i0: number) => (<div key={i0} className="flex gap-2 items-baseline text-[13px] text-ink-2"><span style={css(x?.dot)} />
<span>{x?.text}</span></div>))}</div></div></div></section>
<section className="bg-white border border-line rounded-2xl py-4 px-4.5 flex flex-col gap-2.5 karte"><div className="flex items-center gap-2 flex-wrap"><span className="text-[14px] font-semibold">Ablauf der Buchung</span>
<span className="text-[10px] font-bold tracking-[0.04em] py-0.5 px-1.5 rounded-[4px] border border-dashed border-info bg-info-soft text-info-ink">VORSCHLAG</span>
<div className="ml-auto flex gap-1 flex-wrap">{liste(v.v38).map((v: any, i0: number) => (<button key={i0} style={css(v?.style)} onClick={v?.pick}>{v?.label}</button>))}</div></div>
<div className="flex gap-1 items-stretch overflow-x-auto">{liste(v.timeline).map((t: any, i0: number) => (<div key={i0} style={css(t?.style)}><span className="text-[12px] font-semibold">{t?.label}</span>
{" "}
<span className="text-[12px]">{t?.time}</span>
{" "}
<span className="text-[11px] opacity-[0.85]">{t?.who}</span></div>))}</div>
<div className="text-[12px] text-mute">{v.v38text}</div></section>
<div className="flex flex-wrap gap-4 items-start zeile-voll zeile-ruhig"><div className="flex-[3_1_560px] min-w-0 flex flex-col gap-4"><section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-3.5 karte"><div className="flex flex-col gap-3.5"><div className="flex justify-between items-baseline gap-2 flex-wrap"><span className="text-[15px] font-semibold">{v.fd?.title}</span>
<span className="text-[12px] text-mute">Alle Zeiten in UTC</span></div>
{v.fd?.hasHint ? <><div className="text-[12px] text-ink-2 bg-paper rounded-xl py-2 px-2.5 leading-[1.45]">{v.fd?.hint}</div></> : null}
<div className="grid [grid-template-columns:repeat(auto-fit,_minmax(120px,_1fr))] gap-2.5">{liste(v.fd?.times).map((f: any, i0: number) => (<label key={i0} className="flex flex-col gap-1 text-[12px] text-mute min-w-0"><span>{f?.k}</span>
{f?.edit ? <><input style={css(f?.inStyle)} type="text" value={f?.v ?? ""} placeholder={f?.ph} onChange={f?.onChange} /></> : null}
{f?.show ? <><span style={css(f?.vStyle)}>{f?.vShow}</span></> : null}</label>))}</div>
<div className="grid [grid-template-columns:repeat(auto-fit,_minmax(120px,_1fr))] gap-2.5">{liste(v.fd?.main).map((f: any, i0: number) => (<label key={i0} className="flex flex-col gap-1 text-[12px] text-mute min-w-0"><span>{f?.k}</span>
{f?.edit ? <><input style={css(f?.inStyle)} type="text" value={f?.v ?? ""} placeholder={f?.ph} onChange={f?.onChange} /></> : null}
{f?.show ? <><span style={css(f?.vStyle)}>{f?.vShow}</span></> : null}</label>))}</div>
{v.fd?.hasCtr ? <><div className="grid [grid-template-columns:repeat(auto-fit,_minmax(150px,_1fr))] gap-2.5">{liste(v.fd?.ctr).map((f: any, i0: number) => (<label key={i0} className="flex flex-col gap-1 text-[12px] text-mute min-w-0"><span>{f?.k}</span>
{f?.edit ? <><input style={css(f?.inStyle)} type="text" value={f?.v ?? ""} placeholder={f?.ph} onChange={f?.onChange} /></> : null}
{f?.show ? <><span style={css(f?.vStyle)}>{f?.vShow}</span></> : null}</label>))}</div></> : null}
{v.fd?.hasBrief ? <><div className="flex flex-col gap-1.5 max-w-90">{liste(v.fd?.brief).map((f: any, i0: number) => (<label key={i0} className="flex flex-col gap-1 text-[12px] text-mute min-w-0"><span>{f?.k}</span>
{f?.edit ? <><input style={css(f?.inStyle)} type="text" value={f?.v ?? ""} placeholder={f?.ph} onChange={f?.onChange} /></> : null}
{f?.show ? <><span style={css(f?.vStyle)}>{f?.vShow}</span></> : null}</label>))}
<span className="text-[12px] text-mute leading-[1.45]">{v.fd?.briefNote}</span></div></> : null}
<div className="flex flex-wrap gap-y-2 gap-x-5.5 text-[13px] bg-paper rounded-xl py-2.5 px-3">{liste(v.fd?.sum).map((s: any, i0: number) => (<span key={i0}>{s?.k}{" "}
<strong className="font-semibold">{s?.v}</strong></span>))}</div>
{liste(v.fd?.checks).map((c: any, i0: number) => (<div key={i0} style={css(c?.box)}><span style={css(c?.tagStyle)}>{c?.tag}</span>
<span className="leading-[1.45]">{c?.text}</span></div>))}
<div className="border-t border-t-line pt-3 flex flex-col gap-2"><div className="flex items-center gap-2 flex-wrap"><span className="text-[13px] font-semibold">Kraftstoff</span>
<span className="text-[10px] font-bold tracking-[0.04em] py-0.5 px-1.5 rounded-[4px] border border-dashed border-info bg-info-soft text-info-ink">VORSCHLAG</span></div>
<div className="grid [grid-template-columns:repeat(auto-fit,_minmax(150px,_1fr))] gap-2.5">{liste(v.fd?.fuel).map((f: any, i0: number) => (<label key={i0} className="flex flex-col gap-1 text-[12px] text-mute min-w-0"><span>{f?.k}</span>
{f?.edit ? <><input style={css(f?.inStyle)} type="text" value={f?.v ?? ""} placeholder={f?.ph} onChange={f?.onChange} /></> : null}
{f?.show ? <><span style={css(f?.vStyle)}>{f?.vShow}</span></> : null}</label>))}</div></div>
<div className="border-t border-t-line pt-3 flex flex-col gap-2"><div className="flex items-center gap-2 flex-wrap"><span className="text-[13px] font-semibold">Mängel aus diesem Flug</span>
{v.fd?.canAddDefect ? <><button className="ml-auto h-8 py-0 px-3 border border-line-2 rounded-xl bg-white text-ink text-[13px] cursor-pointer" onClick={v.fd?.addDefect}>{v.fd?.defectLabel}</button></> : null}</div>
{liste(v.fd?.defects).map((d: any, i0: number) => (<div key={i0} style={css(d?.box)}><div className="flex gap-2.5 items-start"><span style={css(d?.tagStyle)}>{d?.tag}</span>
<div className="flex flex-col gap-0.5 min-w-0"><span className="text-[13px] font-medium">{d?.title}</span>
<span className="text-[12px] opacity-[0.85]">{d?.meta}</span></div></div></div>))}
{v.fd?.hasNew ? <><div style={css(v.fd?.nd?.box)}><div className="flex gap-2.5 items-start flex-wrap"><span style={css(v.fd?.nd?.tagStyle)}>{v.fd?.nd?.tag}</span>
<div className="flex-[1_1_220px] min-w-0 flex flex-col gap-1">{v.fd?.nd?.edit ? <><label className="flex flex-col gap-1 text-[12px]">Was ist aufgefallen?
<input className="h-9.5 w-full border border-line-2 rounded-xl py-0 px-2.5 text-[14px] text-ink bg-white" type="text" value={v.fd?.nd?.text ?? ""} onChange={v.fd?.nd?.onText} placeholder="z. B. Funkgerät 2 rauscht beim Senden" /></label></> : null}
{v.fd?.nd?.show ? <><span className="text-[13px] font-medium">{v.fd?.nd?.text}</span></> : null}
<span className="text-[12px] opacity-[0.85]">{v.fd?.nd?.meta}</span></div></div>
{v.fd?.nd?.edit ? <><div className="flex gap-1.5 flex-wrap"><span className="text-[12px] self-center">Darf das Flugzeug weiter fliegen?</span>
<button style={css(v.fd?.nd?.noStyle)} onClick={v.fd?.nd?.pickNo}>Ja, nicht sperrend</button>
<button style={css(v.fd?.nd?.yesStyle)} onClick={v.fd?.nd?.pickYes}>Nein, sperrend</button></div></> : null}</div></> : null}
{v.fd?.noDefects ? <><div className="text-[13px] text-mute leading-[1.45]">{v.fd?.noDefectText}</div></> : null}</div></div></section>
{v.noDeb ? <><section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-1.5 karte"><span className="text-[15px] font-semibold">2 · Debriefing</span>
<span className="text-[13px] text-mute leading-[1.5]">Das Debriefing ist privat. Es sehen nur Fluglehrer, die Schülerin dieses Flugs und das Büro.</span></section></> : null}
{v.seeDeb ? <>{v.bewLesen ? <><section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-3.5 karte"><div className="flex justify-between items-center gap-2 flex-wrap"><div className="flex items-center gap-2 flex-wrap"><span className="text-[15px] font-semibold">2 · Debriefing: Leistung je Übung</span>
<span className="text-[10px] font-semibold py-0.25 px-1.5 rounded-[4px] bg-well text-mute">{"privat: Fluglehrer, "}{v.F?.bezS}, Büro</span></div>
<span className="text-[12px] text-mute">{v.F?.plan}</span></div>
<div className="flex items-center gap-2 flex-wrap bg-info-soft border border-dashed border-info-line rounded-xl py-2 px-2.5"><span className="text-[10px] font-bold tracking-[0.04em] py-0.5 px-1.5 rounded-[4px] border border-dashed border-info bg-info-soft text-info-ink">VORSCHLAG</span>
<span className="text-[12px] text-info-ink">Bewertungsskala der Flugschule, in den Einstellungen wählbar:</span>
<div className="flex gap-1 flex-wrap ml-auto">{liste(v.scales).map((s: any, i0: number) => (<button key={i0} style={css(s?.style)} onClick={s?.pick}>{s?.label}</button>))}</div></div>
{liste(v.exercises).map((e: any, i0: number) => (<div key={i0} className="flex flex-col gap-2 pb-3.5 border-b border-b-line"><div className="flex justify-between gap-2 flex-wrap"><span className="text-[14px] font-medium">{e?.name}</span>
<span className="text-[12px] text-mute">{e?.last}</span></div>
<div style={css(e?.gridStyle)} role="group" aria-label={e?.name}>{liste(e?.opts).map((o: any, i1: number) => (<button key={i1} style={css(o?.style)} onClick={o?.pick} aria-pressed={o?.on}>{o?.label}</button>))}</div>
<label className="flex flex-col gap-1 text-[12px] text-mute"><span>{e?.remarkLabel}</span>
<input style={css(e?.remarkStyle)} type="text" placeholder="Bemerkung zur Übung" value={e?.remark ?? ""} onChange={e?.onRemark} /></label></div>))}
<label className="flex flex-col gap-1 text-[12px] text-mute"><span>{"Bemerkung zur Stunde (sieht "}{v.F?.first}{" in "}{v.F?.dat}{" Ausbildung)"}</span>
<textarea className="border border-line-2 rounded-xl p-2.5 text-[14px] text-ink resize-y leading-[1.5]" rows={3} value={v.note ?? ""} onChange={v.onNote} /></label>
<label className="flex flex-col gap-1 text-[12px] text-mute"><span>Für die nächste Stunde (liest der nächste Fluglehrer zuerst)</span>
<textarea className="border border-line-2 rounded-xl p-2.5 text-[14px] text-ink resize-y leading-[1.5]" rows={2} value={v.next ?? ""} onChange={v.onNext} /></label></section></> : null}
{v.bewWarten ? <><section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-1.5 karte"><span className="text-[15px] font-semibold">2 · Debriefing</span>
<span className="text-[14px] leading-[1.5]">{v.F?.fiFirst}{" schreibt das Debriefing noch. Du siehst Bewertung und Bemerkungen, sobald abgezeichnet ist, und bekommst dann eine Nachricht."}</span></section></> : null}
<section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-3 karte"><div className="flex items-center gap-2 flex-wrap"><span className="text-[15px] font-semibold">3 · Abzeichnen und Bestätigen</span></div>
{v.bewLesen ? <><div style={css(v.resBox)}><div className="flex items-center gap-2 flex-wrap"><span className="text-[14px] font-semibold">{"Ergebnis der Flugstunde "}{v.F?.nr}</span>
<div className="flex gap-1.5 ml-auto flex-wrap" role="group" aria-label="Ergebnis der Flugstunde">{liste(v.resOpts).map((r: any, i0: number) => (<button key={i0} style={css(r?.style)} onClick={r?.pick} aria-pressed={r?.on}>{r?.label}</button>))}</div></div>
<span className="text-[13px] leading-[1.45]">{v.resHint}</span></div></> : null}
<div className="grid [grid-template-columns:repeat(auto-fit,_minmax(200px,_1fr))] gap-2.5"><div style={css(v.signBoxFI)}><span className="text-[12px] text-mute">{v.F?.bezF}</span>
{" "}
<span className="text-[14px] font-semibold">{v.signFIText}</span>
{" "}
<span className="text-[12px] text-ink-2">{v.signFISub}</span>
{" "}
{v.showSignFI ? <>{" "}
<button className="self-start h-10 py-0 px-4 border-0 rounded-xl bg-night text-white text-[14px] font-medium cursor-pointer" onClick={v.signFI}>Abzeichnen</button>
{" "}</> : null}</div>
<div style={css(v.signBoxS)}><span className="text-[12px] text-mute">{v.F?.bezS}</span>
{" "}
<span className="text-[14px] font-semibold">{v.signSText}</span>
{" "}
<span className="text-[12px] text-ink-2">{v.signSSub}</span>
{" "}
{v.showSignS ? <>{" "}
<button className="self-start h-10 py-0 px-4 border-0 rounded-xl bg-night text-white text-[14px] font-medium cursor-pointer" onClick={v.signS}>Bestätigen</button>
{" "}</> : null}</div>
<div style={css(v.signBoxB)}><span className="flex items-center gap-1.5 flex-wrap"><span className="text-[12px] text-mute">Büro</span></span>
{" "}
<span className="text-[14px] font-semibold">{v.signBText}</span>
{" "}
<span className="text-[12px] text-ink-2">{v.signBSub}</span>
{" "}
{v.showSignB ? <>{" "}
<Verweis className="self-start h-10 py-0 px-4 rounded-xl bg-night text-white text-[14px] font-medium inline-flex items-center no-underline" href="/app/bordbuch">{"Im Bordbuch "}{v.F?.ac}{" prüfen"}</Verweis>
{" "}</> : null}
{" "}
{v.showKorr ? <>{" "}
<button className="self-start h-9 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-[13px] cursor-pointer" onClick={v.korr}>Korrigieren ({v.F?.first}{" bestätigt neu)"}</button>
{" "}</> : null}</div></div>
{v.hasToast ? <><div className="text-[12px] text-ink-2 bg-well rounded-xl py-2 px-2.5">{v.toast}</div></> : null}</section></> : null}
{v.toastOut ? <><div className="text-[12px] text-ink-2 bg-well rounded-xl py-2 px-2.5">{v.toast}</div></> : null}</div>
<div className="flex-[1_1_300px] min-w-0 flex flex-col gap-4"><section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-2.5 karte"><span className="text-[14px] font-semibold">Einmal eintragen, drei Stellen</span>
<span className="text-[12px] text-mute leading-[1.5]">Niemand trägt denselben Flug ein zweites Mal ein.</span>
{liste(v.targets).map((t: any, i0: number) => (<div key={i0} style={css(t?.box)}><div className="flex justify-between gap-2 items-baseline"><span className="text-[13px] font-semibold">{t?.name}</span>
<span style={css(t?.tagStyle)}>{t?.tag}</span></div>
<span className="text-[12px] text-ink-2 leading-[1.45]">{t?.text}</span>
{" "}
{t?.isLink ? <>{" "}
<Verweis className="text-link hover:text-sky-ink text-[12px] font-medium" href="/app/bordbuch">{"Bordbuch "}{v.F?.ac}{" öffnen"}</Verweis>
{" "}</> : null}</div>))}</section></div></div></div>
</>
    );
  }
}
