// @ts-nocheck – Prototyp-Logik aus den Entwürfen, bewusst ohne strenge Typen
"use client";

import { Fragment } from "react";
import { css, liste } from "./Seite";
import { Verweis } from "./Verweis";
import { Gemeinsam } from "./gemeinsam";

export default class Debriefings extends Gemeinsam {
  constructor(props) {
    super(props);
    this.state = { ich: this.rolleVon('SNO', { SNO: 'SNO', PWE: 'PWE' }), role: this.rolleVon('buero', { buero: 'buero', fi: 'fi', schueler: 'schueler' }), sel: this.wahlVon('SNO', ['SNO', 'LHO', 'TBR', 'PWE', 'MKA', 'LUM']), cb: null, cbQ: '', cbI: -1, only: 'alle', open: {} };
  }

  renderVals() {
    const S = this.state;
    this.ich = S.role === 'schueler' ? S.ich : '';
    const ME = { buero: { code: 'BLA', name: 'Birte Lange', role: 'Flugschulleitung' }, fi: { code: 'ABG', name: 'Anna Berg', role: 'Fluglehrerin' }, schueler: S.ich === 'PWE' ? { code: 'PWE', name: 'Paul Weber', role: 'Flugschüler' } : { code: 'SNO', name: 'Sara Nolte', role: 'Flugschülerin' } };
    const me = ME[S.role];
    const stu = S.role === 'schueler';
    const FI = { ABG: 'Anna Berg', JKR: 'Jonas Kröger', OPE: 'Ole Peters' };
    // Skala wie im Debriefing: 0 nicht geübt, 1 geübt, 2 erreicht, 3 sicher; null = noch nicht bewertet
    const LV = ['nicht geübt', 'geübt', 'erreicht', 'sicher'];
    const lvl = (v) => (v === null ? 'noch offen' : LV[v]);
    // Je Debriefing: [Datum, Titel, Inhalt, Fluglehrer, Flugzeug und Zeit, Ergebnis, Bemerkung zur Stunde, Für die nächste Stunde, Bewertungen [Übung, Name, Stufe, Bemerkung]]
    const DB = {
      SNO: [
        ['12.11.', 'Flugstunde 13 · 2. Versuch', 'Übung 13: Wiederholung Platzrunde', 'JKR', 'D-EXMB · Block 1:06', 'rep', 'Gute Platzrunden, Funk sicher. Beim Ausschweben noch zu früh gezogen.', 'Landung ohne Klappen und Durchstarten aus geringer Höhe.', [['Übung 12', 'Start und Steigflug', 2, ''], ['Übung 13', 'Platzrunde, Anflug und Landung', 1, 'Beim Ausschweben zu früh gezogen.'], ['Übung 10b', 'Überziehen', 0, 'Keine Zeit mehr, wegen der Bremse früher zurück.']]],
        ['10.11.', 'Flugstunde 13 · 1. Versuch', 'Übung 13: Wiederholung Platzrunde', 'ABG', 'D-EXMB · Block 1:08', 'rep', 'Ausschweben zu früh gezogen, Anflüge noch unruhig.', 'Platzrunde mit festen Werten je Abschnitt fliegen, dann wird der Anflug ruhiger.', [['Übung 12', 'Start und Steigflug', 1, 'Fahrt im Steigflug schwankt noch.'], ['Übung 13', 'Platzrunde, Anflug und Landung', 1, 'Anflüge unruhig, zu früh ausgeschwebt.']]],
        ['05.11.', 'Flugstunde 12 · 2. Versuch', 'Übung 12/13: Notfälle', 'ABG', 'D-EXMC · Block 1:10', 'ok', 'Startabbruch sauber, Motorausfall nach dem Start jetzt sicher.', 'Weiter mit der Wiederholung der Platzrunde.', [['Übung 12/13', 'Startabbruch', 3, ''], ['Übung 12/13', 'Motorausfall nach dem Start', 3, 'Landefeld früh und klar gewählt.']]],
        ['03.11.', 'Flugstunde 12 · 1. Versuch', 'Übung 12/13: Notfälle', 'ABG', 'D-EXMB · Block 1:10', 'rep', 'Motorausfall nach dem Start: Landefeld zu spät gewählt.', 'Vor jedem Start das Landefeld laut ansagen lassen.', [['Übung 12/13', 'Startabbruch', 2, ''], ['Übung 12/13', 'Motorausfall nach dem Start', 1, 'Landefeld zu spät gewählt.']]],
        ['30.10.', 'Flugstunde 11', 'Übung 13: Seitenwind, Kurzstart und Kurzlandung', 'ABG', 'D-EXMB · Block 1:20', 'ok', 'Seitenwind bis 10 kt sicher.', 'Weiter mit den Notfällen, Überziehen noch einmal auffrischen.', [['Übung 13', 'Seitenwind', 3, 'Bis 10 kt geflogen.'], ['Übung 13', 'Kurzstart und Kurzlandung', 2, ''], ['Übung 10b', 'Überziehen', 1, 'Leitet noch zögerlich aus.']]]
      ],
      LHO: [
        ['11.11.', 'Flugstunde 11 · 1. Versuch', 'Übung 13: Seitenwind, Kurzstart und Kurzlandung', 'ABG', 'D-EXMA · Block 1:15', 'rep', 'Seitenwindlandung noch unsicher, Vorhaltewinkel zu spät gesetzt.', 'Mit Seitenwindlandungen anfangen, erst danach Kurzstart und Kurzlandung.', [['Übung 13', 'Seitenwind', 1, 'Vorhaltewinkel zu spät gesetzt.'], ['Übung 13', 'Kurzstart und Kurzlandung', 1, 'Erst einmal geflogen.'], ['Übung 13', 'Platzrunde, Anflug und Landung', 2, '']]],
        ['10.11.', 'Flugstunde 10', 'Übung 13: ohne Klappen, Durchstarten', 'OPE', 'D-EXMC · Block 1:25', 'ok', 'Durchstarten zügig und sauber.', 'Weiter mit Seitenwind, sobald das Wetter passt.', [['Übung 13', 'Landung ohne Klappen', 2, ''], ['Übung 13', 'Durchstarten', 3, '']]],
        ['05.11.', 'Flugstunde 9', 'Übung 13: normale Platzrunden', 'ABG', 'D-EXMA · Block 1:16', 'ok', 'Platzrunden gleichmäßig, Funk sicher.', 'Bereit für Landungen ohne Klappen.', [['Übung 13', 'Platzrunde, Anflug und Landung', 2, 'Gleichmäßig, Aufsetzpunkt getroffen.']]]
      ],
      TBR: [
        ['07.11.', 'Flugstunde 18 · 1. Versuch', 'Übung 16: Notlandung ohne Motor', 'OPE', 'D-EXMA · Block 1:02', 'rep', 'Notlandefeld zu spät gewählt, Checkliste gut.', 'Feldwahl zuerst am Boden durchsprechen, dann aus verschiedenen Höhen üben.', [['Übung 16', 'Notlandefeld wählen', 1, 'Entscheidung kam zu spät.'], ['Übung 16', 'Gleitflug und Einteilung', 2, ''], ['Übung 16', 'Checkliste bei Motorausfall', 3, '']]],
        ['05.11.', 'Flugstunde 17', 'Übung 15: Steilkurven, ungewöhnliche Fluglagen', 'ABG', 'D-EXMA · Block 1:15', 'ok', 'Steilkurven mit 45° sicher, Höhe gut gehalten.', 'Weiter mit Übung 16.', [['Übung 15', 'Steilkurven', 3, ''], ['Übung 15', 'Ungewöhnliche Fluglagen', 2, '']]]
      ],
      PWE: [
        ['12.11.', 'Flugstunde 28 · 2. Versuch', 'Übung 18c: Funknavigation', 'ABG', 'D-EXMA · Block 1:15', 'open', 'Standlinie mit VOR ohne Hilfe geflogen, Anschneiden sauber.', 'Weiter mit dem langen Überlandflug, NDB dabei noch einmal mitnehmen.', [['Übung 18c', 'Standlinie mit VOR', 2, ''], ['Übung 18c', 'Standlinie mit NDB', null, ''], ['Übung 18c', 'GPS als Hilfe', 3, '']]],
        ['11.11.', 'Simulator', 'VOR- und NDB-Standlinien', 'OPE', 'SIM 1 · 1:30 h', 'none', 'Standlinien jetzt deutlich sicherer.', 'Im Flugzeug bestätigen: zwei Standlinien ohne Hilfe.', [['Übung 18c', 'Standlinie mit VOR', 2, ''], ['Übung 18c', 'Standlinie mit NDB', 1, 'Braucht noch zu lange.']]],
        ['09.11.', 'Zusatzstunde', 'Übung 13: Platzrunden und Ziellandungen', 'JKR', 'D-EXMC · Block 1:25', 'ok', 'Ziellandungen sauber, Fahrt im Anflug konstant.', 'Weiter mit der Funknavigation, vorher eine Stunde im Simulator.', [['Übung 13', 'Ziellandung', 3, ''], ['Übung 13', 'Platzrunde, Anflug und Landung', 3, '']]],
        ['07.11.', 'Flugstunde 28 · 1. Versuch', 'Übung 18c: Funknavigation', 'ABG', 'D-EXMC · Block 1:20', 'rep', 'Standlinie mit VOR noch unsicher.', 'Vor dem nächsten Versuch eine Stunde im Simulator.', [['Übung 18c', 'Standlinie mit VOR', 1, 'Anzeige richtig eingestellt, falsch gedeutet.'], ['Übung 18c', 'GPS als Hilfe', 3, '']]],
        ['28.10.', 'Flugstunde 27', 'Übung 18b: geringe Höhe, schlechte Sicht', 'ABG', 'D-EXMA · Block 1:40', 'ok', 'Höhe und Abstand zu Hindernissen gut gehalten.', 'Weiter mit der Funknavigation.', [['Übung 18b', 'Navigation in geringer Höhe', 2, ''], ['Übung 18b', 'Umkehrentscheidung', 3, '']]]
      ],
      MKA: [
        ['09.11.', 'Flugstunde 3', 'Übung 7 + 8: Steigflug, Sinkflug', 'JKR', 'D-EXMA · Block 1:00', 'ok', 'Steig- und Sinkflug sauber getrimmt.', 'Bereit für den Kurvenflug.', [['Übung 7', 'Steigflug', 2, ''], ['Übung 8', 'Sinkflug', 2, ''], ['Übung 6', 'Geradeausflug', 3, '']]],
        ['02.11.', 'Flugstunde 2', 'Übung 6: Geradeausflug', 'ABG', 'D-EXMA · Block 1:02', 'ok', 'Kurs und Höhe gut gehalten.', 'Weiter mit Steig- und Sinkflug.', [['Übung 6', 'Geradeausflug', 2, '']]]
      ],
      LUM: [
        ['11.11.', 'Simulator', 'Holding und Anflüge · FNPT II', 'JKR', 'SIM 1 · 2:00 h', 'ok', 'Holdings sauber, ILS stabil.', 'Funk in der Kontrollzone üben, Freigaben vollständig zurücklesen.', [['IFR', 'Holding', 3, ''], ['IFR', 'ILS-Anflug', 2, '']]],
        ['21.10.', 'IFR-Überland', 'EDXX–EDDH–EDXX', 'JKR', 'D-EXMC · Block 2:10', 'ok', 'Funk in der Kontrollzone noch zögerlich.', 'Holdings und Anflüge im Simulator festigen.', [['IFR', 'Funk in der Kontrollzone', 1, 'Freigaben nur teilweise zurückgelesen.'], ['IFR', 'Streckenflug nach Instrumenten', 2, '']]]
      ]
    };
    // Nächste Schulung laut Kalender: [Flugstunde, Inhalt, Termin, Fluglehrer, Wiederholung]
    const NX = {
      SNO: ['Flugstunde 13', 'Übung 13: Wiederholung Platzrunde', 'heute 14:00', 'ABG', true],
      LHO: ['Flugstunde 11', 'Übung 13: Seitenwind, Kurzstart und Kurzlandung', 'Fr, 13.11. · 09:00', 'JKR', true],
      TBR: ['Flugstunde 18', 'Übung 16: Notlandung ohne Motor', 'Sa, 14.11. · 08:00', 'JKR', true],
      PWE: ['Flugstunde 28', 'Übung 18c: Funknavigation', 'Sa, 14.11. · 08:00', 'ABG', true],
      MKA: ['Flugstunde 4', 'Übung 9: Kurvenflug', 'Sa, 14.11. · 10:00', 'ABG', false],
      LUM: ['IFR-Schulung', 'Funk in der Kontrollzone', 'noch kein Termin', '', false]
    };
    const LE = this.leute(), N = {};
    LE.forEach((l) => { N[l.code] = l.name; });
    const code = stu ? S.ich : S.sel;
    this.wahl = code;
    // Solange der Fluglehrer nicht abgezeichnet hat, sieht der Schüler nur, dass das Debriefing noch kommt
    const all = DB[code].map((d) => (stu && d[5] === 'open' ? d.slice(0, 5).concat(['wait', 'Anna schreibt das Debriefing noch. Du siehst es, sobald sie es abgezeichnet hat.', '', []]) : d)), last = all.filter((d) => d[7])[0], nx = NX[code];
    const go = (o) => () => this.setState(o);
    const pickStu = (c) => this.setState({ sel: c, cb: null, cbQ: '', cbI: -1, only: 'alle', open: {} });

    const RES = { ok: ['bestanden', 'background:var(--color-ok-ink);color:var(--color-white);'], rep: ['wiederholen', 'background:var(--color-warn-ink);color:var(--color-white);'], open: ['nicht abgezeichnet', 'background:var(--color-well);color:var(--color-ink-2);'], wait: ['folgt noch', 'background:var(--color-well);color:var(--color-ink-2);'] };
    const PILL = ['background:var(--color-well);color:var(--color-ink-2);', 'background:var(--color-warn-soft);color:var(--color-warn-ink);', 'background:var(--color-ok-soft);color:var(--color-ok-ink);', 'background:var(--color-ok-ink);color:var(--color-white);'];
    const CELL = ['var(--color-well)', 'var(--color-warn)', 'var(--color-ok-line)', 'var(--color-ok)'];
    const pill = (st) => 'flex:0 0 auto;font-size:11px;font-weight:600;padding:3px 9px;border-radius:999px;white-space:nowrap;' + st;
    const MON = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];

    // Letzter Stand je Übung
    const skills = [], by = {};
    all.forEach((d) => d[8].forEach((r) => {
      const k = r[0] + '|' + r[1];
      if (!by[k]) { by[k] = { ex: r[0], name: r[1], at: {}, now: null }; skills.push(by[k]); }
      by[k].at[d[0]] = r[2];
      if (by[k].now === null && r[2]) by[k].now = r[2];
    }));
    const weak = skills.filter((s) => s.now !== null && s.now < 2).sort((a, b) => a.now - b.now);
    const good = skills.filter((s) => s.now >= 2).sort((a, b) => b.now - a.now);
    const one = (s) => ({ name: s.name, lvl: LV[s.now] });

    const dates = all.filter((d) => d[8].length).map((d) => d[0]).reverse();
    const tpl = 'display:grid;grid-template-columns:minmax(120px,1fr) repeat(' + dates.length + ',38px) 62px;gap:6px;align-items:center;';
    const grid = {
      box: 'display:flex;flex-direction:column;min-width:' + (188 + dates.length * 44) + 'px;', row: tpl + 'padding-bottom:6px;', line: tpl + 'padding:7px 0;border-top:1px solid var(--color-line);',
      dates: dates.map((d) => ({ t: d })),
      rows: skills.slice().sort((a, b) => (a.now === null ? 9 : a.now) - (b.now === null ? 9 : b.now)).map((s) => ({
        ex: s.ex, name: s.name, now: lvl(s.now),
        cells: dates.map((d) => {
          const v = s.at[d], has = v !== undefined;
          return { title: d + ': ' + (has ? lvl(v) : 'nicht dran'), style: 'height:16px;border-radius:5px;' + (!has ? 'height:2px;margin:0 12px;background:var(--color-well);' : (v === null ? 'box-shadow:inset 0 0 0 1.5px var(--color-grey-2);background:var(--color-white);' : 'background:' + CELL[v] + ';')) };
        })
      }))
    };
    const legend = [1, 2, 3].map((v) => ({ t: LV[v], sw: 'width:14px;height:10px;border-radius:3px;background:' + CELL[v] + ';' })).concat([{ t: 'noch nicht bewertet', sw: 'width:14px;height:10px;border-radius:3px;box-shadow:inset 0 0 0 1.5px var(--color-grey-2);' }, { t: 'nicht dran', sw: 'width:14px;height:2px;border-radius:2px;background:var(--color-grey-2);' }]);

    // Liste
    const reps = all.filter((d) => d[5] === 'rep');
    const shown = S.only === 'rep' ? reps : all;
    const list = shown.map((d, i) => {
      const p = d[0].split('.'), key = code + d[0], open = S.open[key] === undefined ? i === 0 : S.open[key], rs = RES[d[5]];
      return {
        wrap: 'padding:14px 0;border-top:1px solid var(--color-line);', day: p[0], mon: MON[parseInt(p[1], 10) - 1], title: d[1], sub: [d[2], FI[d[3]], d[4]].join(' · '), text: d[6],
        hasRes: !!rs, res: rs ? rs[0] : '', resStyle: rs ? pill(rs[1]) : '', open: open, exp: open ? 'true' : 'false', more: open ? 'Weniger anzeigen' : 'Bewertung je Übung anzeigen', toggle: go({ open: Object.assign({}, S.open, { [key]: !open }) }),
        hasNext: !!d[7], next: d[7],
        ratings: d[8].map((r) => ({ name: r[0] + ' · ' + r[1], hasNote: !!r[3], note: r[3], lvl: lvl(r[2]), pill: pill(r[2] === null ? 'background:var(--color-white);color:var(--color-mute);box-shadow:inset 0 0 0 1px var(--color-grey-2);' : PILL[r[2]]), row: 'display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:8px 0;border-top:1px solid var(--color-line);' })),
        hasMoreBtn: d[8].length > 0, code: code, canWrite: d[0] === '12.11.' && (code === 'SNO' || code === 'PWE') && d[5] !== 'wait', writeLabel: d[5] === 'open' ? (S.role === 'fi' ? 'Debriefing weiterschreiben ›' : 'Debriefing ansehen ›') : (stu ? 'Flug ansehen und bestätigen ›' : 'Flug mit Debriefing ansehen ›')
      };
    });
    const seg = (on) => 'height:30px;padding:0 12px;border-radius:12px;border:0;font-size:12px;cursor:pointer;' + (on ? 'background:var(--color-white);color:var(--color-ink);font-weight:600;box-shadow:0 1px 2px rgba(22,25,29,0.08);' : 'background:transparent;color:var(--color-ink-2);');
    const filters = [['alle', 'Alle ' + all.length], ['rep', 'Wiederholen ' + reps.length]].map((f) => ({ label: f[1], on: S.only === f[0] ? 'true' : 'false', style: seg(S.only === f[0]), pick: go({ only: f[0] }) }));

    const btn = (main) => 'min-height:36px;box-sizing:border-box;padding:8px 14px;border-radius:12px;font-size:13px;font-weight:500;text-decoration:none;' + (main ? 'background:var(--color-night);color:var(--color-white);border:1px solid var(--color-night);' : 'background:var(--color-white);color:var(--color-ink);border:1px solid var(--color-line-2);');
    const links = [];
    if (['SNO', 'LHO', 'TBR', 'PWE'].indexOf(code) >= 0) links.push({ label: 'Flugstunde vorbereiten', href: '/app/praxis', style: btn(true) });
    links.push(stu ? { label: 'Mein Ausbildungsplan', href: '/app/meine-daten', style: btn(false) } : { label: 'Ausbildungsstand', href: '/app/schueler', style: btn(false) });
    const hero = {
      tag: 'ALS NÄCHSTES · ' + nx[0].toUpperCase() + (nx[4] ? ' · WIEDERHOLUNG' : ''), tagStyle: 'font-size:10px;font-weight:700;letter-spacing:0.04em;padding:3px 7px;border-radius:4px;color:var(--color-white);background:' + (nx[4] ? 'var(--color-warn-ink)' : 'var(--color-sky-600)') + ';',
      when: nx[2] + (nx[3] ? ' · mit ' + FI[nx[3]] : ''), title: (stu ? '' : N[code] + ' · ') + nx[1], links: links,
      recHead: stu ? 'Für deine nächste Stunde' : (nx[3] && nx[3] !== last[3] ? 'Empfehlung an ' + FI[nx[3]] : 'Empfehlung für die nächste Stunde'),
      rec: last[7], recBy: FI[last[3]] + ' · ' + last[0] + (last[5] === 'open' ? ' · noch nicht abgezeichnet' : ''),
      weak: weak.map(one), noWeak: !weak.length, good: good.slice(0, 5).map(one)
    };

    const cards = ['SNO', 'PWE', 'LHO', 'TBR'].map((c) => {
      const on = c === code, l = DB[c][0];
      return { code: c, name: N[c], on: on ? 'true' : 'false', when: NX[c][2] + ' · mit ' + FI[NX[c][3]].split(' ')[0], last: 'Letztes Debriefing: ' + l[0] + ' von ' + FI[l[3]].split(' ')[0], pick: () => pickStu(c),
        box: 'display:flex;flex-direction:column;align-items:flex-start;gap:5px;padding:12px 14px;border-radius:16px;cursor:pointer;text-align:left;font-family:inherit;background:var(--color-white);' + (on ? 'border:1.5px solid var(--color-sky-600);box-shadow:0 1px 3px rgba(22,25,29,0.08);' : 'border:1px solid var(--color-line);') };
    });
    const combos = [this.cbBuild({
      label: 'Oder einen anderen Schüler suchen', choose: 'Schüler auswählen', placeholder: 'Kürzel oder Name', freeLabel: 'Mit Debriefing', blockLabel: 'Noch kein Debriefing',
      items: LE.map((l) => {
        const d = DB[l.code];
        return d ? { id: l.code, code: l.code, name: l.name, title: l.name, badge: l.code, sub: l.info, state: d[0][5] === 'rep' ? 'caution' : 'ok', stateText: 'zuletzt ' + d[0][0], fieldSub: l.info } : { id: l.code, code: l.code, name: l.name, sub: l.info, state: 'block', dis: true };
      }),
      value: code, open: S.cb === 'stu', query: S.cbQ, index: S.cbI,
      onOpen: (v) => this.setState({ cb: v ? 'stu' : null, cbQ: '', cbI: -1 }), onQuery: (q) => this.setState({ cbQ: q, cbI: -1 }), onIndex: (n) => this.setState({ cbI: n }), onPick: (id) => pickStu(id)
    })];
    combos.forEach((c) => { c.wrap = 'position:relative;flex:0 1 420px;min-width:0;display:flex;flex-direction:column;gap:6px;'; });

    const dark = (on) => 'height:28px;padding:0 12px;border-radius:6px;font-size:12px;cursor:pointer;border:0;' + (on ? 'background:var(--color-white);color:var(--color-ink);font-weight:600;' : 'background:var(--color-night);color:var(--color-paper);');
    const roles = [['buero', 'Büro'], ['fi', 'Anna (Fluglehrerin)'], ['schueler', 'Sara (Schülerin)', 'SNO'], ['schueler', 'Paul (Schüler)', 'PWE']].map((r) => ({ label: r[1], style: dark(S.role === r[0] && (!r[2] || S.ich === r[2])), pick: go({ role: r[0], ich: r[2] || S.ich, sel: r[2] || S.sel, cb: null, only: 'alle', open: {} }) }));
    return {
      roles: roles, me: me, navStd: this.navStd('Debriefing', me.role),
      heading: stu ? 'Deine Debriefings' : 'Debriefing',
      intro: stu ? 'Hier liest du nach jeder Flugstunde, was gut war und was als Nächstes dran ist.' : (S.role === 'buero' ? 'Hier siehst du, auf welchem Stand jeder Schüler ist und was die Fluglehrer nach den Stunden geschrieben haben.' : 'Lies vor der Stunde, auf welchem Stand der Schüler ist. Was du nach dem Flug schreibst, ist die Grundlage für den nächsten Fluglehrer.'),
      isStaff: !stu, hasTodo: !stu,
      todo: S.role === 'fi' ? { title: 'Paul Weber, Flugstunde 28 von heute:', text: 'Eine Übung ist noch nicht bewertet, danach abzeichnen.', cta: 'Weiterschreiben' } : { title: 'Ein Debriefing ist noch offen:', text: 'Anna Berg hat Flugstunde 28 von Paul Weber noch nicht abgezeichnet.', cta: 'Ansehen' },
      cards: cards, combos: combos, hero: hero,
      listTitle: stu ? 'Alle Debriefings' : 'Debriefings von ' + N[code], filters: filters, list: list, listEmpty: !list.length,
      grid: grid, legend: legend,
      foot: stu ? 'Privat: Deine Debriefings sehen nur du, die Fluglehrer und das Büro.' : 'Privat: Debriefings sehen nur die Fluglehrer, der jeweilige Schüler und das Büro. Der Schüler liest dabei denselben Text.'
    };
  }

  render() {
    const v = this.renderVals();
    return (
<>
<div className="min-w-0 flex flex-col gap-4 seite-voll"><div><div className="text-[13px] text-mute">Ausbildung · Do, 12.11.2026</div>
<h1 className="mx-0 mt-0.5 mb-0 text-[26px] sm:text-[30px] font-medium leading-tight tracking-tight">{v.heading}</h1>
<div className="text-[13px] text-ink-2 mt-1 leading-[1.45]">{v.intro}</div></div>
{v.hasTodo ? <><div className="flex items-center gap-2.5 flex-wrap py-3 px-4 rounded-2xl bg-warn-faint border border-warn-line text-warn-ink"><span className="text-[10px] font-bold tracking-[0.04em] py-0.75 px-1.75 rounded-[4px] text-white bg-warn-ink">OFFEN</span>
<span className="flex-[1_1_260px] min-w-0 text-[14px] leading-[1.4]"><strong className="font-semibold">{v.todo?.title}</strong>
{" "}{v.todo?.text}</span>
<Verweis className="min-h-9 py-2 px-3.5 rounded-xl bg-night text-white text-[13px] font-medium no-underline" data-wahl="PWE" href="/app/debriefing">{v.todo?.cta}</Verweis></div></> : null}
{v.isStaff ? <><section className="flex flex-col gap-2.5"><span className="text-[14px] font-semibold">Nächste Schulungen</span>
<div className="grid [grid-template-columns:repeat(auto-fit,_minmax(200px,_1fr))] gap-2.5">{liste(v.cards).map((k: any, i0: number) => (<button key={i0} style={css(k?.box)} onClick={k?.pick} aria-pressed={k?.on}><span className="flex items-center gap-2 w-full"><span className="flex-[0_0_30px] h-7.5 rounded-full bg-well text-ink-2 inline-flex items-center justify-center text-[11px] font-semibold">{k?.code}</span>
<span className="text-[14px] font-semibold text-ink">{k?.name}</span></span>
{" "}
<span className="text-[13px] text-ink">{k?.when}</span>
{" "}
<span className="text-[12px] text-mute">{k?.last}</span></button>))}</div>
<div className="flex flex-wrap items-start gap-3">{liste(v.combos).map((c: any, i0: number) => (<div key={i0} style={css(c?.wrap)}><div className="flex items-center gap-2"><span className="text-[12px] font-medium text-mute">{c?.label}</span></div>
{c?.fixed ? <><div style={css(c?.field)}>{c?.hasBadge ? <>{" "}
<span className="flex-[0_0_auto] text-[11px] font-semibold py-1.5 px-1.75 rounded-xl bg-sky-soft text-sky-ink">{c?.badge}</span>
{" "}</> : null}
{" "}
<span className="flex-1 min-w-0 flex flex-col gap-0.5"><span style={css(c?.titleStyle)}>{c?.title}</span>
{c?.hasSub ? <><span style={css(c?.subStyle)}>{c?.sub}</span></> : null}</span></div></> : null}
{" "}
{c?.choose ? <>{" "}
<button className="feld" style={css(c?.field)} onClick={c?.toggle} aria-haspopup="listbox" aria-expanded={c?.expanded} aria-label={c?.aria}>{c?.hasBadge ? <>{" "}
<span className="flex-[0_0_auto] text-[11px] font-semibold py-1.5 px-1.75 rounded-xl bg-sky-soft text-sky-ink">{c?.badge}</span>
{" "}</> : null}
{" "}
<span className="flex-1 min-w-0 flex flex-col gap-0.5"><span style={css(c?.titleStyle)}>{c?.title}</span>
{c?.hasSub ? <><span className="flex items-center gap-1.5 min-w-0">{c?.hasDot ? <><span style={css(c?.dot)} /></> : null}
<span style={css(c?.subStyle)}>{c?.sub}</span></span></> : null}</span>
{" "}
<svg className="flex-[0_0_14px]" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-mute)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg></button>
{" "}</> : null}
{" "}
{c?.open ? <><div className="aufklapp-liste animate-pop" style={css(c?.panel)}><label className="flex items-center gap-2 h-10 py-0 px-2.5 border border-line-2 rounded-xl bg-white text-mute"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" />
<path d="M20 20l-4-4" /></svg>
<input className="border-0 [outline:none] text-[14px] text-ink flex-1 min-w-0 bg-transparent" type="text" ref={c?.focus} value={c?.query ?? ""} onChange={c?.onQuery} onKeyDown={c?.onKey} placeholder={c?.placeholder} aria-label={c?.placeholder} /></label>
<div className="relative max-h-74 overflow-y-auto flex flex-col gap-0.5" ref={c?.list}>{liste(c?.rows).map((r: any, i1: number) => (<Fragment key={i1}>{r?.isHead ? <><div className="flex-[0_0_auto] px-2.5 pt-2 pb-1 text-[11px] font-semibold text-mute">{r?.title}</div></> : null}
{r?.isItem ? <><button className="cbrow" style={css(r?.style)} role="option" aria-selected={r?.sel} data-i={r?.i} onClick={r?.pick}><span style={css(r?.codeStyle)}>{r?.code}</span>
{" "}
<span className="flex-1 min-w-0 flex flex-col gap-0.25"><span className="text-[13px] whitespace-nowrap overflow-hidden text-ellipsis">{r?.name}</span>
{r?.hasSub ? <><span className="text-[11px] text-mute whitespace-nowrap overflow-hidden text-ellipsis">{r?.sub}</span></> : null}</span>
{" "}
{r?.hasState ? <>{" "}
<span style={css(r?.stateStyle)}><span style={css(r?.dot)} />
{r?.state}</span>
{" "}</> : null}
{" "}
{r?.on ? <>{" "}
<svg className="flex-[0_0_16px] ml-1" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-sky-600)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
{" "}</> : null}</button></> : null}</Fragment>))}
{c?.empty ? <><div className="py-4.5 px-2.5 text-[13px] text-mute text-center">{c?.emptyText}</div></> : null}</div></div>
<button className="fixed inset-0 z-40 border-0 p-0 bg-transparent cursor-default" onClick={c?.close} aria-label="Liste schließen" />
{" "}</> : null}</div>))}</div></section></> : null}
<section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-3.5 karte"><div className="flex flex-wrap items-start gap-2.5"><div className="flex-[1_1_320px] min-w-0 flex flex-col gap-1.25"><div className="flex items-center gap-2 flex-wrap"><span style={css(v.hero?.tagStyle)}>{v.hero?.tag}</span>
<span className="text-[13px] text-ink-2">{v.hero?.when}</span></div>
<span className="text-[18px] font-semibold leading-[1.35]">{v.hero?.title}</span></div>
<div className="flex flex-wrap gap-2">{liste(v.hero?.links).map((l: any, i0: number) => (<Verweis key={i0} className="text-link hover:text-sky-ink" style={css(l?.style)} href={l?.href}>{l?.label}</Verweis>))}</div></div>
<div className="grid [grid-template-columns:repeat(auto-fit,_minmax(230px,_1fr))] gap-2.5"><div className="flex flex-col gap-1.5 py-3 px-3.5 rounded-xl bg-sky-faint border border-sky-line text-sky-ink"><span className="text-[12px] font-semibold">{v.hero?.recHead}</span>
<span className="text-[14px] leading-[1.45] text-ink">{v.hero?.rec}</span>
<span className="text-[12px]">{v.hero?.recBy}</span></div>
<div className="flex flex-col gap-1.5 py-3 px-3.5 rounded-xl bg-warn-soft border border-warn-line text-warn-ink"><span className="text-[12px] font-semibold">Noch üben</span>
{liste(v.hero?.weak).map((w: any, i0: number) => (<span key={i0} className="flex justify-between gap-2.5 text-[13px] leading-[1.4]"><span className="text-ink">{w?.name}</span>
<span className="whitespace-nowrap">{w?.lvl}</span></span>))}
{v.hero?.noWeak ? <><span className="text-[13px]">Zurzeit nichts offen.</span></> : null}</div>
<div className="flex flex-col gap-1.5 py-3 px-3.5 rounded-xl bg-ok-soft border border-ok-line text-ok-ink"><span className="text-[12px] font-semibold">Klappt schon</span>
{liste(v.hero?.good).map((w: any, i0: number) => (<span key={i0} className="flex justify-between gap-2.5 text-[13px] leading-[1.4]"><span className="text-ink">{w?.name}</span>
<span className="whitespace-nowrap">{w?.lvl}</span></span>))}</div></div></section>
<div className="flex flex-wrap gap-4 items-start zeile-voll"><section className="flex-[3_1_520px] min-w-0 bg-white border border-line rounded-2xl p-4.5 flex flex-col karte"><div className="flex items-center gap-2.5 flex-wrap mb-2"><span className="text-[15px] font-semibold">{v.listTitle}</span>
<div className="ml-auto flex gap-1 bg-well p-0.75 rounded-xl" role="group" aria-label="Debriefings filtern">{liste(v.filters).map((f: any, i0: number) => (<button key={i0} style={css(f?.style)} onClick={f?.pick} aria-pressed={f?.on}>{f?.label}</button>))}</div></div>
{liste(v.list).map((e: any, i0: number) => (<div key={i0} style={css(e?.wrap)}><div className="flex items-start gap-3"><span className="flex-[0_0_44px] h-12 rounded-xl bg-paper flex flex-col items-center justify-center gap-0.5"><span className="text-[17px] font-semibold leading-[1]">{e?.day}</span>
<span className="text-[11px] text-mute">{e?.mon}</span></span>
<div className="flex-1 min-w-0 flex flex-col gap-1.25"><div className="flex items-center gap-2 flex-wrap"><span className="text-[14px] font-semibold">{e?.title}</span>
{e?.hasRes ? <><span style={css(e?.resStyle)}>{e?.res}</span></> : null}</div>
<span className="text-[12px] text-mute leading-[1.4]">{e?.sub}</span>
<span className="text-[14px] leading-[1.5]">{e?.text}</span>
{e?.open ? <><div className="flex flex-col gap-2.5 mt-1">{e?.hasNext ? <><div className="flex flex-col gap-0.75 py-2.5 px-3 rounded-xl bg-sky-faint border border-sky-line text-[13px] leading-[1.45]"><span className="text-[12px] font-semibold text-sky-ink">Für die nächste Stunde</span>
<span>{e?.next}</span></div></> : null}
<div className="flex flex-col">{liste(e?.ratings).map((r: any, i1: number) => (<div key={i1} style={css(r?.row)}><span className="flex-[1_1_200px] min-w-0 flex flex-col gap-0.5"><span className="text-[13px] font-medium">{r?.name}</span>
{r?.hasNote ? <><span className="text-[12px] text-mute">{r?.note}</span></> : null}</span>
{" "}
<span style={css(r?.pill)}>{r?.lvl}</span></div>))}</div>
{e?.canWrite ? <><Verweis className="text-link hover:text-sky-ink self-start text-[13px] font-medium" data-wahl={e?.code} href="/app/debriefing">{e?.writeLabel}</Verweis></> : null}</div></> : null}
{e?.hasMoreBtn ? <><button className="self-start min-h-8 p-0 border-0 bg-transparent text-link text-[13px] font-medium cursor-pointer" onClick={e?.toggle} aria-expanded={e?.exp}>{e?.more}</button></> : null}</div></div></div>))}
{v.listEmpty ? <><div className="py-3.5 px-0 text-[13px] text-mute">Keine Flugstunde zu wiederholen.</div></> : null}</section>
<section className="flex-[1_1_400px] min-w-0 bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-2.5 karte"><div className="flex items-baseline gap-2 flex-wrap"><span className="text-[15px] font-semibold">Entwicklung je Übung</span>
<span className="text-[12px] text-mute">älteste links, neueste rechts</span></div>
<div className="overflow-x-auto"><div style={css(v.grid?.box)}><div style={css(v.grid?.row)}><span />
{liste(v.grid?.dates).map((d: any, i0: number) => (<span key={i0} className="text-[11px] text-mute text-center whitespace-nowrap">{d?.t}</span>))}
<span /></div>
{liste(v.grid?.rows).map((g: any, i0: number) => (<div key={i0} style={css(v.grid?.line)}><span className="min-w-0 flex flex-col gap-0.25"><span className="text-[11px] text-mute">{g?.ex}</span>
<span className="text-[13px] leading-[1.3]">{g?.name}</span></span>
{liste(g?.cells).map((c: any, i1: number) => (<span key={i1} style={css(c?.style)} title={c?.title} />))}
<span className="text-[12px] font-medium whitespace-nowrap text-right">{g?.now}</span></div>))}</div></div>
<div className="flex flex-wrap gap-y-1.5 gap-x-3.5 text-[12px] text-ink-2 border-t border-t-line pt-2.5">{liste(v.legend).map((l: any, i0: number) => (<span key={i0} className="inline-flex items-center gap-1.5"><span style={css(l?.sw)} />
{l?.t}</span>))}</div></section></div>
<div className="text-[12px] text-mute leading-[1.5]">{v.foot}</div></div>
</>
    );
  }
}
