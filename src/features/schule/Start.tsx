// @ts-nocheck – Prototyp-Logik aus den Entwürfen, bewusst ohne strenge Typen
"use client";

import { Fragment } from "react";
import { css, liste } from "./Seite";
import { Verweis } from "./Verweis";
import { Gemeinsam } from "./gemeinsam";
import Flugbuch from "./Flugbuch";

export default class Start extends Gemeinsam {
  constructor(props) {
    super(props);
    const rolle = this.rolleVon('', { buero: 'buero', fi: 'fi', schueler: 'schueler', charter: 'charter' });
    this.state = { ich: this.rolleVon('SNO', { SNO: 'SNO', PWE: 'PWE' }), screen: rolle ? 'home' : 'login', role: rolle || 'buero', rf: null, sb: false, umb: false, conf: false, foh: false, korr: false, tf: 'alle', filter: 'alle', sel: null };
  }

  renderVals() {
    const S = this.state;
    this.ich = S.role === 'schueler' ? S.ich : '';
    const C = { ok: 'var(--color-ok)', caution: 'var(--color-warn)', warning: 'var(--color-bad)', info: 'var(--color-mute)', advisory: 'var(--color-info-ink)' };
    const P = {
      buero: { code: 'BLA', name: 'Birte Lange', first: 'Birte', role: 'Flugschulleitung', email: 'buero@musterhafen.example', sub: 'Leitung und Büro' },
      fi: { code: 'ABG', name: 'Anna Berg', first: 'Anna', role: 'Fluglehrerin', email: 'anna.berg@musterhafen.example', sub: 'unterrichtet' },
      schueler: S.ich === 'PWE' ? { code: 'PWE', name: 'Paul Weber', first: 'Paul', role: 'Flugschüler · PPL(A)', email: 'paul.weber@musterhafen.example' } : { code: 'SNO', name: 'Sara Nolte', first: 'Sara', role: 'Flugschülerin · PPL(A)', email: 'sara.nolte@musterhafen.example' },
      charter: { code: 'FOH', name: 'Frank Ohm', first: 'Frank', role: 'Charterpilot', email: 'frank.ohm@musterhafen.example', sub: 'mietet Flugzeuge' }
    };
    const me = P[S.role];
    const staff = S.role === 'buero' || S.role === 'fi';
    const dot = (c) => 'flex:0 0 7px;height:7px;border-radius:50%;transform:translateY(-1px);background:' + c + ';';
    const tagSt = (lvl) => 'flex:0 0 auto;font-size:10px;font-weight:700;letter-spacing:0.04em;padding:3px 7px;border-radius:4px;color:var(--color-white);margin-top:3px;background:' + C[lvl] + ';';
    const setS = (o) => () => this.setState(o);
    const A = (label, prim, fn) => ({ label: label, pick: fn, style: 'min-height:34px;padding:0 12px;border-radius:12px;font-size:13px;font-weight:500;cursor:pointer;white-space:nowrap;font-family:inherit;' + (prim ? 'background:var(--color-night);color:var(--color-white);border:0;' : 'background:var(--color-white);color:var(--color-ink);border:1px solid var(--color-line-2);') });
    const undo = (o) => A('Rückgängig', false, setS(o));
    // Eintrag in „Zu erledigen“: Gruppe, Stufe, Titel, Text, Link-Text, Ziel, Knöpfe
    const T = (grp, lvl, title, meta, go, href, acts, wahl) => ({ wahl: wahl || '', grp: grp, lvl: lvl, title: title, meta: meta, go: go || '', href: href || '#', hasGo: !!go, acts: acts || [] });
    const KS = { Schulung: 'var(--color-sky-soft);color:var(--color-sky-ink)', Charter: 'var(--color-info-soft);color:var(--color-info-ink)', Alleinflug: '#EEF5EC;color:#2E5A27', Theorie: '#F4F0F8;color:#4F3A6B', Sperre: 'var(--color-paper);color:var(--color-ink-2)', Simulator: '#EFEBF7;color:#47336E', Rundflug: '#FDF1E7;color:#7A3E0E' };
    // Zeile in „Heute im Betrieb“: Zeit, Art, Wer, Flugzeug/Raum, Stand, Stufe, betrifft mich, Hinweis, geflogen
    const D = (time, kind, who, res, state, lvl, mine, note, flown, wahl) => ({ wahl: wahl || '', time: time, kind: kind, who: who, res: res, state: state, lvl: lvl, mine: !!mine, note: note || '', flown: !!flown });
    const umb = S.umb, sb = S.sb;

    // lead = ein Satz zum Tag, nf = nächster Flug (nur Schüler und Charterpilot), todoTitle/items = was zu tun ist, rows = Termine, cards = Infos rechts
    let lead, nf = null, items, todoTitle, rows, dayTitle, cards;
    const NF = (lvl, tag, title, text, facts, btns) => ({ lvl: lvl, tag: tag, title: title, text: text, facts: facts, btns: btns });
    if (S.role === 'buero') {
      lead = umb ? 'Heute 9 Buchungen: 3 sind durch, 1 ist in der Luft, alle anderen können stattfinden.' : 'Heute 9 Buchungen: 3 sind durch, 1 ist in der Luft, 1 kann so nicht stattfinden.';
      todoTitle = 'Zu erledigen';
      items = [
        umb
          ? T('Flugzeuge', 'ok', 'Schulung SNO / ABG 14:00 auf D-EXMC umgebucht', 'Sara und Anna haben eine Nachricht bekommen.', 'Kalender', '/app/kalender', [undo({ umb: false })])
          : T('Flugzeuge', 'warning', 'Schulung SNO / ABG heute 14:00 · D-EXMB gesperrt', 'Betroffen durch Sperre. Zeit und Fluglehrerin bleiben, frei wäre D-EXMC.', 'Kalender', '/app/kalender', [A('Auf D-EXMC umbuchen', true, setS({ umb: true }))]),
        T('Flugzeuge', 'caution', '3 weitere Buchungen bis Sa von der Sperre betroffen', 'Schulung PWE / ABG Sa 08:00, Schulung LHO / JKR Fr 09:00 und Charter FOH Fr 14:00. Umbuchen oder stornieren; nichts wird automatisch gelöscht.', 'Kalender', '/app/kalender'),
        T('Flugzeuge', 'caution', 'Werkstatttermin für D-EXMC planen', 'Laut Prognose ist die Toleranz der 50-Stunden-Kontrolle ca. So, 15.11. aufgebraucht; danach ist D-EXMC gesperrt.', 'Flugzeuge', '/app/flugzeuge'),
        S.conf
          ? T('Bestätigen', 'ok', 'Schulung SNO / ABG vom 10.11. bestätigt', 'Geht jetzt an die Abrechnung.', 'Flug öffnen', '/app/bordbuch', [undo({ conf: false })], 'SNO')
          : T('Bestätigen', 'caution', 'Schulung SNO / ABG vom 10.11. bestätigen', 'Eingetragen von Anna, von Sara bestätigt. Der Zähler von D-EXMB schließt nicht an den Vorflug an, es fehlen 0,3 h. Im Bordbuch prüfen, dann bestätigen.', 'Flug öffnen', '/app/bordbuch', [A('Bestätigen', true, setS({ conf: true }))], 'SNO'),
        T('Bestätigen', 'caution', 'Neues Medical von Paul Weber prüfen', 'Heute um 10:55 hochgeladen, gültig bis 26.11.2028. Das alte läuft in 14 Tagen ab.', 'Prüfen', '/app/schueler', null, 'PWE-dok'),
        S.foh
          ? T('Anfragen', 'ok', 'Charter FOH heute 15:00 bestätigt', 'Frank hat eine Nachricht. Der Hinweis zur Dämmerung bleibt an der Buchung.', 'Kalender', '/app/kalender', [undo({ foh: false })])
          : T('Anfragen', 'caution', 'Charter FOH heute 15:00–17:30 · D-EXMA', 'Angefragt gestern 19:12. Landung nach der Dämmerung (17:07), Frank hat eine Nachtflugberechtigung. Ablehnen geht über die Buchungsseite, weil ein Grund Pflicht ist.', 'Ablehnen', '/app/buchung', [A('Bestätigen', true, setS({ foh: true }))]),
        T('Rundflüge', 'warning', 'Rundflug So 15.11. 14:30 · kein Pilot frei', 'Fam. Albers · mydays. Alle Piloten mit CPL sind dann belegt oder abwesend. Neuen Termin mit dem Kunden finden?', 'Rundflüge', '/app/rundfluege')
      ];
      if (sb) items.splice(4, 0, T('Bestätigen', 'caution', 'Schulung SNO / JKR heute 09:30 bestätigen', 'Von Sara bestätigt um 11:20.', 'Flug öffnen', '/app/bordbuch', null, 'SNO'));
      if (S.korr) items.splice(4, 0, T('Bestätigen', 'caution', 'Korrektur 05.11. SNO / ABG bestätigen', 'Du hattest Landungen 6 → 7 korrigiert; Sara hat neu bestätigt.', 'Flug öffnen', '/app/bordbuch', null, 'SNO'));
      dayTitle = 'Heute im Betrieb';
      rows = [
        D('08:30–10:00', 'Schulung', 'PWE / ABG', 'D-EXMA', 'Debriefing offen', 'info', false, 'Eingetragen von ABG um 10:12. Das Debriefing fehlt noch.', true, 'PWE'),
        D('08:30–10:00', 'Simulator', 'LHO / OPE', 'SIM 1', 'durchgeführt', 'ok', false, '', true),
        D('09:30–10:45', 'Schulung', 'SNO / JKR', 'D-EXMB', sb ? 'wartet auf dich' : 'wartet auf Sara', sb ? 'caution' : 'info', sb, 'Abgezeichnet von JKR um 10:50, Ergebnis: wiederholen.', true, 'SNO'),
        D('10:15–11:45', 'Alleinflug', 'TBR', 'D-EXMA', 'in der Luft', 'info', false, 'Platzrunden · freigegeben von ABG · Böen bis 22 kt.'),
        D('11:00 – Sa', 'Sperre', 'Werkstatt', 'D-EXMB', 'gilt', 'info', false, 'Bremse links schleift · bis Sa 14.11., 12:00.'),
        D('12:00–12:45', 'Rundflug', 'JKR', 'D-EXMA', 'zugesagt', 'ok', false, 'Schnupperflug mit K. Sommer, Gutschein von mydays.'),
        D('14:00–15:30', 'Schulung', 'SNO / ABG', umb ? 'D-EXMC' : 'D-EXMB', umb ? 'umgebucht' : 'Flugzeug gesperrt', umb ? 'ok' : 'warning', !umb, umb ? 'Umgebucht von D-EXMB.' : 'Frei wäre D-EXMC.', false, 'SNO'),
        D('15:00–16:30', 'Charter', 'JKR (privat)', 'D-MXMU', 'bestätigt', 'info', false, ''),
        D('15:00–17:30', 'Charter', 'FOH', 'D-EXMA', S.foh ? 'bestätigt' : 'angefragt', S.foh ? 'info' : 'caution', !S.foh, 'Nordinsel · Landung nach der Dämmerung (17:07).'),
        D('18:00–19:30', 'Theorie', 'OPE · 6 Schüler', 'Raum', 'geplant', 'info', false, 'Meteorologie und Navigation im Schulungsraum, auch Sara und Paul sind dabei.')
      ];
    } else if (S.role === 'fi') {
      lead = umb ? 'Paul ist heute schon geflogen. Um 14:00 kommt Sara, alles passt.' : 'Paul ist heute schon geflogen. Um 14:00 kommt Sara, ihr braucht ein anderes Flugzeug.';
      todoTitle = 'Zu erledigen';
      items = [
        umb
          ? T('Flugzeuge', 'ok', 'Schulung 14:00 mit Sara auf D-EXMC getauscht', 'Getauscht; Sara und das Büro haben eine Nachricht.', '', '', [undo({ umb: false })])
          : T('Flugzeuge', 'warning', 'Schulung 14:00 mit Sara · D-EXMB gesperrt', 'D-EXMC ist frei, Wartung in der Toleranz (noch 4,2 h). Zeit bleibt gleich, Sara und das Büro bekommen eine Nachricht.', 'Kalender', '/app/kalender', [A('Auf D-EXMC tauschen', true, setS({ umb: true }))]),
        S.rf === 'yes'
          ? T('Rundflüge', 'ok', 'Schnupperflug Sa 14.11. 13:30 zugesagt', 'Du bist eingetragen; OPE sieht die Anfrage nicht mehr.', '', '', [undo({ rf: null })])
          : (S.rf === 'no'
            ? T('Rundflüge', 'ok', 'Schnupperflug Sa 14.11. 13:30 abgelehnt', 'Die Anfrage bleibt bei OPE offen.', '', '', [undo({ rf: null })])
            : T('Rundflüge', 'caution', 'Schnupperflug Sa 14.11. 13:30 · D-MXMU', 'Gast L. Winter, angefragt bei dir und OPE. Wer zuerst zusagt, fliegt.', 'Rundflüge', '/app/rundfluege', [A('Zusagen', true, setS({ rf: 'yes' })), A('Ablehnen', false, setS({ rf: 'no' }))])),
        T('Debriefing', 'caution', 'Debriefing für Paul schreiben · heute 08:30', 'Flugstunde 28, 2. Versuch auf D-EXMA. Eine Übung ist noch nicht bewertet, danach abzeichnen.', 'Weiterschreiben', '/app/debriefing', null, 'PWE'),
        T('Schüler', 'caution', 'Alleinflugfreigabe von Paul läuft in 5 Tagen ab', '„Überland“ gilt bis 17.11. Morgen um 09:00 fliegt er allein auf D-EXMA; vorhergesagt sind Böen bis 22 kt, sein Limit ist 20 kt.', 'Schüler', '/app/schueler', null, 'PWE')
      ];
      dayTitle = 'Dein Tag';
      rows = [
        D('08:30–10:00', 'Schulung', 'Paul Weber', 'D-EXMA', 'Debriefing offen', 'caution', true, 'Flugstunde 28, eingetragen. Bewertung und Bemerkung fehlen noch.', true, 'PWE'),
        D('10:15–11:45', 'Alleinflug', 'Tim Brandt', 'D-EXMA', 'Wind prüfen', 'caution', true, 'Platzrunden, von dir freigegeben. Böen bis 22 kt, Limit 20 kt.'),
        D('14:00–15:30', 'Schulung', 'Sara Nolte', umb ? 'D-EXMC' : 'D-EXMB', umb ? 'getauscht' : 'Flugzeug gesperrt', umb ? 'ok' : 'warning', true, umb ? 'Getauscht von D-EXMB.' : 'Frei wäre D-EXMC.', false, 'SNO')
      ];
    } else if (S.role === 'schueler' && S.ich === 'PWE') {
      lead = 'Heute noch Theorie um 18:00. Morgen früh fliegst du allein.';
      nf = NF('caution', 'WIND PRÜFEN', 'Morgen, Fr 13.11. · 09:00–10:30 · Alleinflug', 'Vorhergesagt sind Böen bis 22 kt, dein persönliches Limit ist 20 kt. Anna schaut morgen früh noch einmal mit dir.',
        [['Flugzeug', 'D-EXMA · C172'], ['Freigabe', '„Überland“, bis 17.11.'], ['Medical', 'gültig bis 26.11.'], ['Danach', 'Sa 08:00 Flugstunde 28']],
        [['Im Kalender ansehen', '/app/kalender', true], ['Strecke vorbereiten', '/app/praxis', false]]);
      todoTitle = 'Zu erledigen';
      items = [
        T('Ausbildung', 'advisory', 'Debriefing von heute Morgen kommt noch', 'Anna schreibt es gerade. Danach bestätigst du den Eintrag mit deiner digitalen Unterschrift.', 'Flug öffnen', '/app/debriefing'),
        T('Abläufe', 'caution', 'Alleinflugfreigabe läuft in 5 Tagen ab', '„Überland“, gültig bis 17.11.2026. Für den langen Überlandflug brauchst du eine neue Freigabe; sprich Anna am Samstag an.', 'Meine Daten', '/app/meine-daten'),
        T('Abläufe', 'info', 'Neues Medical ist beim Büro', 'Heute um 10:55 hochgeladen, gültig bis 26.11.2028. Das Büro prüft es noch.', 'Meine Daten', '/app/meine-daten')
      ];
      dayTitle = 'Deine nächsten Termine';
      rows = [
        D('Heute 08:30', 'Schulung', 'Anna Berg', 'D-EXMA', 'Debriefing folgt', 'info', true, 'Flugstunde 28. Eingetragen von Anna um 10:12.', true),
        D('Heute 18:00', 'Theorie', 'Ole Peters', 'Raum', 'geplant', 'info', true, 'Meteorologie und Navigation im Schulungsraum. Danach hast du alle 102 Theoriestunden zusammen.'),
        D('Fr 13.11. 09:00', 'Alleinflug', 'allein, Überland', 'D-EXMA', 'Wind prüfen', 'caution', true, 'Freigegeben von Anna. Böen bis 22 kt vorhergesagt, dein Limit ist 20 kt.'),
        D('Sa 14.11. 08:00', 'Schulung', 'Anna Berg', 'D-EXMB', 'Flugzeug gesperrt', 'warning', true, 'Flugstunde 28. Bremse links, voraussichtlich bis Sa 12:00. Das Büro bucht um, Zeit und Fluglehrerin bleiben.'),
        D('Di 17.11. 11:30', 'Schulung', 'Jonas Kröger', 'D-EXMC', 'bestätigt', 'info', true, '')
      ];
    } else if (S.role === 'schueler') {
      lead = 'Heute noch Schulung um 14:00 und Theorie um 18:00.';
      nf = NF(umb ? 'ok' : 'caution', umb ? 'FINDET STATT' : 'FLUGZEUG GESPERRT', 'Heute · 14:00–15:30 · Schulung mit Anna', umb ? 'Umgebucht auf D-EXMC. Zeit und Fluglehrerin bleiben gleich.' : 'D-EXMB ist gesperrt. Das Büro sucht ein anderes Flugzeug, Zeit und Fluglehrerin bleiben. Du musst nichts tun und bekommst eine Nachricht.',
        [['Flugzeug', umb ? 'D-EXMC · PA-28' : 'noch offen'], ['Flugstunde', '13 · 3. Versuch'], ['Üben', 'ohne Klappen, Durchstarten'], ['Vorbereitet', 'noch nicht']],
        [['Jetzt vorbereiten', '/app/praxis', true], ['Im Kalender ansehen', '/app/kalender', false]]);
      todoTitle = 'Zu erledigen';
      items = [
        sb
          ? T('Bestätigen', 'ok', 'Schulung heute 09:30 mit Jonas bestätigt', 'Digital unterschrieben um 11:20 · geht jetzt ans Büro', '', '', [undo({ sb: false })])
          : T('Bestätigen', 'caution', 'Schulung heute 09:30 mit Jonas bestätigen', 'Jonas hat eingetragen: Block 1:06, Flug 0:48, 5 Landungen. Flugstunde 13 wird noch einmal wiederholt. Bestätigen gilt als digitale Unterschrift; stimmt etwas nicht, melde dich beim Büro.', 'Flug öffnen', '/app/debriefing', [A('Bestätigen', true, setS({ sb: true }))]),
        S.korr
          ? T('Bestätigen', 'ok', 'Schulung 05.11. mit Anna neu bestätigt', 'Neu bestätigt nach der Korrektur durch das Büro.', '', '', [undo({ korr: false })])
          : T('Bestätigen', 'caution', 'Schulung 05.11. mit Anna neu bestätigen', 'Das Büro hat korrigiert: Landungen 6 → 7. Bitte im Flug prüfen und neu bestätigen.', 'Flug öffnen', '/app/bordbuch', [A('Neu bestätigen', true, setS({ korr: true }))]),
        T('Abläufe', 'caution', 'Medical erneuern · läuft in 10 Tagen ab', 'Klasse 2, gültig bis 22.11.2026. Ohne gültiges Medical keine Alleinflüge.', 'Meine Daten', '/app/meine-daten')
      ];
      dayTitle = 'Deine nächsten Termine';
      rows = [
        D('Heute 09:30', 'Schulung', 'Jonas Kröger', 'D-EXMB', sb ? 'bestätigt' : 'bitte bestätigen', sb ? 'ok' : 'caution', true, 'Flugstunde 13, von Jonas um 10:50 abgezeichnet.', true),
        D('Heute 14:00', 'Schulung', 'Anna Berg', umb ? 'D-EXMC' : 'D-EXMB', umb ? 'umgebucht' : 'Flugzeug gesperrt', umb ? 'ok' : 'warning', true, umb ? 'Umgebucht von D-EXMB.' : 'Das Büro bucht um.'),
        D('Heute 18:00', 'Theorie', 'Ole Peters', 'Raum', 'geplant', 'info', true, 'Meteorologie und Navigation im Schulungsraum.'),
        D('Fr 13.11. 10:00', 'Schulung', 'Anna Berg', 'D-EXMC', 'bestätigt', 'info', true, ''),
        D('So 15.11. 13:30', 'Schulung', 'Jonas Kröger', 'D-EXMB', 'bestätigt', 'info', true, 'D-EXMB soll ab Sa 12:00 wieder fliegen.'),
        D('Mo 16.11. 10:00', 'Schulung', 'Anna Berg', 'D-EXMA', 'angefragt', 'info', true, 'Das Büro oder ein Fluglehrer bestätigt noch.')
      ];
    } else {
      lead = S.foh ? 'Heute fliegst du um 15:00 zur Nordinsel.' : 'Heute um 15:00 zur Nordinsel, das Büro muss noch bestätigen.';
      nf = NF(S.foh ? 'ok' : 'caution', S.foh ? 'BESTÄTIGT' : 'ANGEFRAGT', 'Heute · 15:00–17:30 · Charter Nordinsel', 'Du darfst heute fliegen. Du landest nach der Dämmerung (17:07): Deine Nachtflugberechtigung gilt, Passagiere darfst du dann aber nicht mitnehmen, weil dir eine Nachtlandung in den letzten 90 Tagen fehlt.',
        [['Flugzeug', 'D-EXMA · C172'], ['Passagiere', 'auf diesem Flug nicht'], ['Medical', 'gültig bis 17.12.'], ['Einweisung', 'C172 aktuell']],
        [['Im Kalender ansehen', '/app/kalender', true], ['Flugzeug chartern', '/app/buchung', false]]);
      todoTitle = 'Zu erledigen';
      items = [
        T('Abläufe', 'caution', 'Medical erneuern · läuft in 35 Tagen ab', 'Klasse 2, gültig bis 17.12.2026. Nächste Erinnerung am 17.11..', 'Meine Daten', '/app/meine-daten'),
        T('Abläufe', 'advisory', 'SEP bis 31.03.2027 verlängern', 'Noch 2:40 h, 2 Landungen und 1 h mit Fluglehrer; bei deinem Tempo etwa Mitte Januar erreicht.', 'Meine Daten', '/app/meine-daten')
      ];
      dayTitle = 'Deine Buchungen';
      rows = [
        D('Heute 15:00', 'Charter', 'Nordinsel', 'D-EXMA', S.foh ? 'bestätigt' : 'angefragt', S.foh ? 'ok' : 'caution', true, 'Landung nach der Dämmerung (17:07).'),
        D('Fr 13.11. 14:00', 'Charter', 'FOH', 'D-EXMB', 'Flugzeug gesperrt', 'warning', true, 'Das Büro bucht um.'),
        D('Sa 21.11. 09:00', 'Charter', 'bis 16:00', 'D-EXMA', 'bestätigt', 'info', true, '')
      ];
    }

    // ---- Infos rechts: Titel, Link [Text, Ziel, Schüler], Kernaussage, Zeilen [Name, Zusatz, Wert, Stufe], Balken [Name, Wert, Prozent], Fußzeile
    const wind = (extra) => ({ t: 'Wetter am Platz', flat: true, lead: 'Sichtflug möglich, der Wind nimmt ab', rows: [['Jetzt', 'SW · 12 kt', 'Böen 22 kt', 'caution'], ['14 Uhr', 'SW · 10 kt', 'Böen 17 kt', ''], ['16 Uhr', 'SW · 8 kt', 'Böen 14 kt', ''], ['Morgen 9 Uhr', 'W · 14 kt', 'Böen 22 kt', 'caution']], note: extra, foot: 'Sicht über 10 km · Wolken 2.500 ft · 9 °C · Dämmerung bis 17:07' });
    const fleet = (o) => ({ t: 'Flugzeuge', flat: true, link: ['Flotte', '/app/flugzeuge'], rows: [['D-EXMA', 'C172', 'in der Luft bis 11:45', 'ok'], ['D-EXMB', 'C172', 'gesperrt bis Sa 12:00', 'warning'], ['D-EXMC', 'PA-28 · noch 4,2 h', umb ? 'ab 14:00 Sara' : 'heute frei', 'caution'], ['D-MXMU', 'Ultraleicht', 'frei bis 15:00', 'ok'], ['D-EXMD', 'PA-28', 'Angaben fehlen', 'warning']].filter((r) => !o || o.indexOf(r[0]) >= 0) });
    const lastDeb = (who, von, was, next, ueb) => ({ t: 'Letztes Debriefing', link: ['Alle lesen', '/app/debriefings', who], lead: was, rows: [['Für die nächste Stunde', next, '', ''], ['Noch üben', ueb, '', '']], foot: von, wide: true });
    const eurN = (ks) => ks.reduce((a, k) => a + this.rechSum(k), 0).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
    const kosten = (sum, sub, open) => ({ t: 'Deine Kosten', link: ['Öffnen', '/app/meine-abrechnung'], rows: [['Im November bisher', sub, sum, 'bold'], ['Offene Rechnungen', open ? open[1] : '', open ? open[0] : 'keine', open ? 'caution' : 'ok']] });
    if (S.role === 'buero') cards = [
      { t: 'Läuft bald ab', link: ['Dokumente', '/app/dokumente'], rows: [['Freigabe Paul Weber', 'Alleinflug „Überland“', 'in 5 Tagen', 'caution'], ['Medical Sara Nolte', 'Klasse 2', 'in 10 Tagen', 'caution'], ['SEP Ole Peters', 'Klassenberechtigung', 'in 18 Tagen', 'caution'], ['Freigabe Tim Brandt', 'Alleinflug „Platzrunden“', 'in 20 Tagen', 'caution'], ['D-MXMU', 'Jahresnachprüfung', 'in 21 Tagen', 'caution'], ['Medical Frank Ohm', 'Klasse 2', 'in 35 Tagen', 'caution']] },
      { t: 'Team heute', link: ['Mitarbeiter', '/app/mitarbeiter'], rows: [['Anna Berg', 'bis 17:00', 'nächste Stunde 14:00', ''], ['Jonas Kröger', 'bis 17:00', 'Schnupperflug 12:00', ''], ['Ole Peters', 'ab 17:00 wieder da', 'Theorie 18:00', ''], ['Malte Wiese', 'auf Anfrage', 'heute frei', '']] },
      wind('Tim fliegt gerade allein, die Böen liegen über seinem Limit (20 kt).'),
      fleet(),
      { t: 'Abrechnung November', link: ['Öffnen', '/app/abrechnung'], rows: [['Bereit zum Übergeben', '3 Rechnungen', eurN(['PWE', 'TBR', 'JKR']), 'bold'], ['Wartet auf Bestätigung', 'Sara, Lena', S.conf ? '3 Einträge' : '4 Einträge', '']] }
    ];
    else if (S.role === 'fi') cards = [
      { t: 'Deine nächste Stunde', link: ['Debriefing', '/app/debriefings', 'SNO'], lead: '14:00 · Sara Nolte · Flugstunde 13, 3. Versuch', rows: [['Jonas empfiehlt', 'Landung ohne Klappen und Durchstarten aus geringer Höhe.', '', ''], ['Noch üben', 'Ausschweben: zieht noch zu früh. Überziehen auffrischen.', '', ''], ['Vorbereitung', 'Sara hat das Häkchen noch nicht gesetzt.', '', '']], foot: 'Medical bis 22.11. · keine Alleinflugfreigabe', wide: true },
      wind('Tim fliegt gerade allein, die Böen liegen über seinem Limit (20 kt).'),
      fleet(),
      { t: 'Deine Stunden im November', link: ['Öffnen', '/app/meine-daten'], rows: [['Block + Briefing', '10 Flüge', '17:43 h', 'bold'], ['Noch unbestätigt', 'Paul 12.11., Sara 10.11. und 05.11.', '3 Flüge', 'caution']] }
    ];
    else if (S.role === 'schueler' && S.ich === 'PWE') cards = [
      lastDeb('PWE', 'Ole Peters · Simulator, 11.11.', '„Standlinien jetzt deutlich sicherer.“', 'Im Flugzeug bestätigen: zwei Standlinien ohne Hilfe.', 'Standlinie mit NDB'),
      wind('Morgen um 9 Uhr liegen die Böen über deinem Limit (20 kt).'),
      { t: 'Weg zur PPL(A)', link: ['Ausbildungsplan', '/app/meine-daten'], lead: '29 von 34 Flugstunden bestanden', bars: [['Gesamtflugzeit', '41:12 von 45:00 h', 92], ['Mit Fluglehrer', '29:00 von 25:00 h', 100], ['Allein', '12:12 von 10:00 h', 100], ['Allein Überland', '3:24 von 5:00 h', 68], ['Theorieprüfung', '7 von 9 Fächern', 78]], foot: 'Es fehlen noch 1:36 h Überland allein und der Flug über 270 km.' },
      kosten(eurN(['PWE']), '3 Schulungen, 1 Simulator')
    ];
    else if (S.role === 'schueler') cards = [
      lastDeb('SNO', 'Jonas Kröger · Flugstunde 13, heute 09:30', '„Gute Platzrunden, Funk sicher. Beim Ausschweben noch zu früh gezogen.“', 'Landung ohne Klappen und Durchstarten aus geringer Höhe.', 'Platzrunde und Landung, Überziehen'),
      Object.assign(wind('Um 14 Uhr passt der Wind für deine Schulung.'), { good: true }),
      { t: 'Weg zur PPL(A)', link: ['Ausbildungsplan', '/app/meine-daten'], lead: '12 von 34 Flugstunden bestanden', bars: [['Gesamtflugzeit', '23:24 von 45:00 h', 52], ['Mit Fluglehrer', '23:24 von 25:00 h', 94], ['Allein', '0:00 von 10:00 h', 0], ['Theorieprüfung', '4 von 9 Fächern', 44]], foot: 'Noch 2 Flugstunden bis zum ersten Alleinflug.' },
      kosten(eurN(['SNO']), '3 Flüge noch unbestätigt')
    ];
    else cards = [
      wind('Bei deiner Landung um 17:30 ist es dunkel.'),
      { t: 'Deine Berechtigungen', link: ['Meine Daten', '/app/meine-daten'], rows: [['Passagiere bei Tag', '4 Landungen in 90 Tagen', 'bis 02.02.', 'ok'], ['Passagiere bei Nacht', 'Nachtlandung fehlt', 'zurzeit nicht', 'caution'], ['Medical Klasse 2', 'bis 17.12.2026', 'in 35 Tagen', 'caution'], ['SEP (Land)', 'bis 31.03.2027', 'gültig', 'ok'], ['PA-28', 'letzter Flug vor 41 Tagen', 'Checkflug in 49 Tagen', '']] },
      Object.assign(fleet(['D-EXMA', 'D-EXMB', 'D-EXMC']), { t: 'Flugzeuge zum Chartern' }),
      kosten(eurN(['FOH2']), '1 Charter', ['426,50 €', 'fällig am 20.11.'])
    ];
    const INK = { ok: 'var(--color-ok-ink)', caution: 'var(--color-warn-ink)', warning: 'var(--color-bad-ink)', info: 'var(--color-mute)', advisory: 'var(--color-info-ink)', bold: 'var(--color-ink)' };
    cards = cards.map((c) => ({
      t: c.t, hasLink: !!c.link, link: c.link ? c.link[0] : '', href: c.link ? c.link[1] : '#', wahl: c.link && c.link[2] ? c.link[2] : '',
      hasLead: !!c.lead, lead: c.lead || '', hasNote: !!c.note, note: c.note || '', noteStyle: 'font-size:12px;line-height:1.45;border-radius:12px;padding:8px 10px;' + (c.good ? 'color:var(--color-sky-ink);background:var(--color-sky-faint);' : 'color:var(--color-warn-ink);background:var(--color-warn-soft);'), hasFoot: !!c.foot, foot: c.foot || '',
      rows: (c.rows || []).map((r) => ({ k: r[0], sub: r[1], hasSub: !!r[1], v: r[2], hasV: !!r[2],
        left: 'flex:1;min-width:0;display:flex;' + (c.flat ? 'flex-wrap:wrap;gap:1px 8px;align-items:baseline;' : 'flex-direction:column;gap:1px;'), kStyle: c.wide ? 'font-size:12px;color:var(--color-mute);' : 'font-size:13px;font-weight:500;', subStyle: c.wide ? 'font-size:13px;line-height:1.45;color:var(--color-ink);' : 'font-size:12px;line-height:1.4;color:var(--color-mute);',
        vStyle: 'flex:0 0 auto;max-width:52%;text-align:right;font-size:' + (r[3] === 'bold' ? '14px' : '12px') + ';font-weight:' + (r[3] ? '600' : '400') + ';color:' + (INK[r[3]] || 'var(--color-ink-2)') + ';' })),
      bars: (c.bars || []).map((b) => ({ k: b[0], v: b[1], bar: 'height:100%;border-radius:3px;background:' + (b[2] >= 100 ? 'var(--color-ok)' : 'var(--color-sky-600)') + ';width:' + b[2] + '%;' }))
    }));

    // ---- Zu erledigen: nach Dringlichkeit sortiert. Beim Büro und bei der Fluglehrerin steht die dringendste Aufgabe groß oben, alles andere darunter
    const RANK = { warning: 0, caution: 1, advisory: 2, info: 3, ok: 4 };
    const grpNames = [];
    items.forEach((it) => { if (grpNames.indexOf(it.grp) < 0) grpNames.push(it.grp); });
    const tf = S.tf === 'alle' || grpNames.indexOf(S.tf) >= 0 ? S.tf : 'alle';
    const open = items.filter((it) => it.lvl !== 'ok').length;
    const seg = (on) => 'height:28px;padding:0 10px;border:0;border-radius:6px;font-size:12px;cursor:pointer;font-family:inherit;' + (on ? 'background:var(--color-white);color:var(--color-ink);font-weight:500;box-shadow:0 1px 2px rgba(0,0,0,0.08);' : 'background:transparent;color:var(--color-mute);');
    const topics = [['alle', 'Alle', open]].concat(grpNames.map((g) => [g, g, items.filter((it) => it.grp === g && it.lvl !== 'ok').length])).map((x) => ({ label: x[1] + ' ' + x[2], on: tf === x[0] ? 'true' : 'false', style: seg(tf === x[0]), pick: setS({ tf: x[0], sel: null }) }));
    const sorted = items.map((it, i) => Object.assign({ key: 't' + i, i: i }, it)).filter((it) => tf === 'alle' || it.grp === tf).sort((a, b) => RANK[a.lvl] - RANK[b.lvl] || a.i - b.i);
    const first = staff && sorted.length && sorted[0].lvl !== 'ok' ? sorted[0] : null;
    const BOX = { ok: 'background:var(--color-sky-faint);border:1px solid var(--color-sky-line);', caution: 'background:var(--color-warn-faint);border:1px solid var(--color-warn-line);', warning: 'background:var(--color-bad-soft);border:1px solid var(--color-bad-line);', advisory: 'background:var(--color-info-soft);border:1px solid var(--color-info-line);', info: 'background:var(--color-paper);border:1px solid var(--color-line);' };
    const linkBtn = (prim) => 'min-height:38px;box-sizing:border-box;padding:0 14px;border-radius:12px;font-size:13px;font-weight:500;display:inline-flex;align-items:center;text-decoration:none;white-space:nowrap;' + (prim ? 'background:var(--color-night);color:var(--color-white);border:1px solid var(--color-night);' : 'background:var(--color-white);color:var(--color-ink);border:1px solid var(--color-line-2);');
    const topOf = (o) => Object.assign({ box: 'border-radius:16px;padding:16px 18px;display:flex;flex-direction:column;gap:12px;' + BOX[o.lvl], tagStyle: tagSt(o.lvl).replace('margin-top:3px;', '') }, o);
    const top = first
      ? topOf({ lvl: first.lvl, tag: 'ZUERST', head: '', title: first.title, text: first.meta, facts: [], acts: first.acts, links: first.hasGo ? [{ label: first.acts.length ? first.go + ' öffnen' : first.go, href: first.href, wahl: first.wahl, style: linkBtn(!first.acts.length) }] : [] })
      : (nf ? topOf({ lvl: nf.lvl, tag: nf.tag, head: 'Dein nächster Flug', title: nf.title, text: nf.text, facts: nf.facts.map((f) => ({ k: f[0], v: f[1] })), acts: [], links: nf.btns.map((b) => ({ label: b[0], href: b[1], wahl: '', style: linkBtn(b[2]) })) }) : null);
    if (top) { top.hasHead = !!top.head; top.hasFacts = top.facts.length > 0; top.links.forEach((l) => { l.label = l.label.replace(/ öffnen öffnen$/, ' öffnen'); }); }
    const todos = sorted.filter((it) => it !== first).map((it) => {
      const on = S.sel === it.key, done = it.lvl === 'ok';
      return { title: it.title, meta: it.meta, acts: it.acts, showGo: !it.acts.length && it.hasGo, go: it.go, href: it.href, wahl: it.wahl, open: on, openGo: on && it.acts.length > 0 && it.hasGo,
        dot: 'flex:0 0 8px;height:8px;margin-top:6px;border-radius:50%;background:' + C[it.lvl] + ';',
        titleStyle: 'font-size:14px;font-weight:500;line-height:1.4;color:' + (done ? 'var(--color-mute)' : 'var(--color-ink)') + ';' + (done ? 'text-decoration:line-through;' : ''),
        metaStyle: 'font-size:12px;line-height:1.45;color:var(--color-mute);' + (on ? '' : 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;'),
        row: 'display:flex;flex-wrap:wrap;gap:6px 10px;align-items:flex-start;padding:10px 8px;border-top:1px solid var(--color-line);' + (on ? 'background:var(--color-paper);border-radius:12px;' : ''),
        exp: on ? 'true' : 'false', aria: (on ? 'Weniger zu: ' : 'Mehr zu: ') + it.title, pick: setS({ sel: on ? null : it.key }) };
    });

    // ---- Termine: Tabelle mit Filtern, ein Tipp auf die Zeile zeigt mehr
    const F = S.role === 'buero' ? [['alle', 'Alle'], ['meine', 'Braucht dich'], ['probleme', 'Nur Probleme']] : [['alle', 'Alle'], ['probleme', 'Nur Probleme']];
    const flt = F.some((f) => f[0] === S.filter) ? S.filter : 'alle';
    const filters = F.map((f) => ({ label: f[1], on: flt === f[0] ? 'true' : 'false', style: seg(flt === f[0]), pick: setS({ filter: f[0], sel: null }) }));
    const keep = (d) => flt === 'alle' || (flt === 'meine' && d.mine) || (flt === 'probleme' && (d.lvl === 'warning' || d.lvl === 'caution'));
    const SC = { info: 'var(--color-mute)', caution: 'var(--color-warn-ink)', warning: 'var(--color-bad-ink)', ok: 'var(--color-ok-ink)', advisory: 'var(--color-info-ink)' };
    const day = rows.map((d, i) => Object.assign({ key: 'd' + i }, d)).filter(keep).map((d) => {
      const on = S.sel === d.key;
      return { time: d.time, kind: d.kind, who: d.who, res: d.res, state: d.state, open: on, exp: on ? 'true' : 'false',
        tr: 'cursor:pointer;' + (on ? 'background:var(--color-paper);' : ''),
        kindStyle: 'font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;white-space:nowrap;background:' + KS[d.kind] + ';',
        stateStyle: 'font-size:12px;line-height:1.35;font-weight:' + (d.lvl === 'info' ? '400' : '600') + ';color:' + SC[d.lvl] + ';',
        chev: on ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6',
        verdict: d.lvl === 'warning' ? 'Kann so nicht stattfinden.' : (d.lvl === 'caution' ? 'Offen: ' + d.state + '.' : (d.flown ? 'Durchgeführt und eingetragen.' : 'Kann stattfinden.')), note: d.note,
        href: d.flown && d.kind !== 'Simulator' ? '/app/bordbuch' : '/app/kalender', link: d.flown && d.kind !== 'Simulator' ? 'Flug öffnen' : 'Im Kalender öffnen', wahl: d.wahl,
        aria: (on ? 'Weniger zu ' : 'Mehr zu ') + d.kind + ' ' + d.time, pick: setS({ sel: on ? null : d.key }) };
    });
    const quick = { buero: [['Neue Buchung', '/app/buchung', true], ['Neuer Rundflug', '/app/rundfluege', false]], fi: [['Neue Buchung', '/app/buchung', true], ['Schüler ansehen', '/app/schueler', false]], schueler: [['Flug anfragen', '/app/buchung', true], ['Meine Daten', '/app/meine-daten', false]], charter: [['Flugzeug chartern', '/app/buchung', true], ['Meine Daten', '/app/meine-daten', false]] }[S.role].map((b) => ({ label: b[0], href: b[1], style: linkBtn(b[2]) }));
    const dark = (on) => 'height:28px;padding:0 12px;border-radius:6px;font-size:12px;cursor:pointer;border:0;' + (on ? 'background:var(--color-white);color:var(--color-ink);font-weight:600;' : 'background:var(--color-night);color:var(--color-paper);');
    const keys = [['buero', 'Birte (Büro)', 'Leitung und Büro'], ['fi', 'Anna (Fluglehrerin)', 'unterrichtet'], ['schueler', 'Sara (Schülerin)', 'vor dem ersten Alleinflug', 'SNO'], ['schueler', 'Paul (Schüler)', 'fliegt schon allein', 'PWE'], ['charter', 'Frank (Charterpilot)', 'mietet Flugzeuge']];
    const isKey = (r) => S.role === r[0] && (!r[3] || S.ich === r[3]);
    const pickRole = (r) => () => this.setState({ role: r[0], ich: r[3] || S.ich, sel: null, tf: 'alle', filter: 'alle' });
    const roles = keys.map((r) => ({ label: r[1], style: dark(isKey(r)), pick: pickRole(r) }));
    const loginRoles = keys.map((r) => ({ label: r[1], sub: r[2], pick: pickRole(r), style: 'display:flex;flex-direction:column;gap:2px;align-items:flex-start;min-height:52px;padding:8px 12px;border-radius:12px;cursor:pointer;text-align:left;' + (isKey(r) ? 'background:var(--color-sky-soft);border:1.5px solid var(--color-sky-600);' : 'background:var(--color-white);border:1px solid var(--color-line-2);') }));
    return {
      isLogin: S.screen === 'login', loggedIn: S.screen === 'home', isNeu: S.screen === 'neu', isFertig: S.screen === 'fertig',
      neuGo: () => this.setState({ screen: 'neu' }), neuDone: (h) => this.setState({ screen: 'fertig', neuH: h || '' }),
      neuText: S.neuH && S.neuH !== '0:00' ? 'Dein Flugbuch startet mit ' + S.neuH + ' h. Du findest es unter „Meine Daten“. Dort kannst du die Startwerte jederzeit ändern und einzelne Flüge nachtragen.' : 'Dein Flugbuch startet bei null. Bisherige Stunden kannst du jederzeit unter „Meine Daten“ im Flugbuch nachtragen.',
      login: () => this.setState({ screen: 'home' }), logout: () => this.setState({ screen: 'login' }),
      email: me.email, roles: roles, loginRoles: loginRoles, me: me,
      lead: lead, quick: quick, hasTop: !!top, top: top || {}, todoTitle: todoTitle, todoCount: open ? open + ' offen' : 'alles erledigt', topics: topics, showTopics: items.length > 4, todos: todos, noTodos: !todos.length && !first, hasTodos: todos.length > 0, showTodo: true,
      topInTodo: !!first, nextFlight: !!top && !first,
      dayTitle: dayTitle, filters: filters, day: day, noRows: day.length === 0, cards: cards,
      nav: this.navStd('Heute', me.role)
    };
  }

  render() {
    const v = this.renderVals();
    return (
<>
{v.isLogin ? <><div className="flex-1 flex items-center justify-center py-12 px-4"><div className="w-full max-w-100 flex flex-col gap-5"><div className="flex items-center gap-2.5 justify-center"><div className="w-9 h-9 rounded-xl bg-sky-600 flex items-center justify-center"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-white)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 16l20-8-8 20-3-9z" /></svg></div>
<span className="text-[22px] font-semibold tracking-[-0.01em]">ClearDeck</span></div>
<section className="bg-white border border-line rounded-2xl p-6 flex flex-col gap-3.5 karte"><h1 className="m-0 text-[26px] sm:text-[30px] font-medium leading-tight tracking-tight">Anmelden</h1>
<label className="flex flex-col gap-1 text-[13px] text-ink-2"><span>E-Mail</span>
<input className="h-11 border border-line-2 rounded-xl py-0 px-3 text-[15px] text-ink" type="email" value={v.email ?? ""} readOnly /></label>
<label className="flex flex-col gap-1 text-[13px] text-ink-2"><span>Passwort</span>
<input className="h-11 border border-line-2 rounded-xl py-0 px-3 text-[15px] text-ink" type="password" value="beispielpasswort" readOnly /></label>
<button className="h-11 border-0 rounded-xl bg-night text-white text-[15px] font-medium cursor-pointer" onClick={v.login}>Anmelden</button>
<span className="text-[12px] text-mute leading-[1.5]">Nach 5 Fehlversuchen ist das Konto 15 Minuten gesperrt. Zugänge vergibt nur die Flugschulleitung.</span></section>
<section className="flex flex-col gap-2"><span className="text-[12px] text-mute text-center">Für den Entwurf: als wer anmelden?</span>
<div className="grid [grid-template-columns:repeat(2,_minmax(0,_1fr))] gap-2">{liste(v.loginRoles).map((r: any, i0: number) => (<button key={i0} style={css(r?.style)} onClick={r?.pick}><span className="text-[13px] font-semibold">{r?.label}</span>
{" "}
<span className="text-[11px] text-mute">{r?.sub}</span></button>))}</div>
<button className="h-11 border border-dashed border-sky-600 rounded-xl bg-white text-link text-[13px] font-medium cursor-pointer" type="button" onClick={v.neuGo}>Erste Anmeldung ansehen (neues Konto)</button></section></div></div></> : null}
{v.isNeu ? <><div className="flex-1 flex justify-center px-4 pt-8 pb-12"><div className="w-full max-w-215 flex flex-col gap-4"><div><div className="text-[13px] text-mute">Konto einrichten · Schritt 2 von 2</div>
<h1 className="mx-0 mt-1 mb-0 text-[26px] sm:text-[30px] font-medium leading-tight tracking-tight">Willkommen, Nora</h1>
<p className="mx-0 mt-1.5 mb-0 text-[14px] leading-[1.5] text-ink-2">Dein Passwort steht. Wenn du schon geflogen bist, trägst du hier einmal deine bisherigen Stunden ein.</p></div>
<section className="bg-white border border-line rounded-2xl pt-4.5 karte"><Flugbuch code="NEU" mode="start" onDone={v.neuDone} /></section></div></div></> : null}
{v.isFertig ? <><div className="flex-1 flex items-center justify-center py-12 px-4"><section className="w-full max-w-110 bg-white border border-line rounded-2xl p-6 flex flex-col gap-3 karte"><h1 className="m-0 text-[26px] sm:text-[30px] font-medium leading-tight tracking-tight">Dein Konto ist eingerichtet</h1>
<p className="m-0 text-[14px] leading-[1.5] text-ink-2">{v.neuText}</p>
<button className="h-11 border-0 rounded-xl bg-night text-white text-[15px] font-medium cursor-pointer" type="button" onClick={v.logout}>Zur Anmeldung</button></section></div></> : null}
{v.loggedIn ? <><div className="min-w-0 flex flex-col gap-4 seite-voll"><div className="flex flex-wrap items-end gap-3"><div className="flex-[1_1_380px] min-w-0"><div className="text-[13px] text-mute">Do, 12.11.2026 · 11:20 · Musterhafen (EDXX)</div>
<h1 className="mx-0 mt-0.5 mb-0 text-[26px] sm:text-[30px] font-medium leading-tight tracking-tight">{"Guten Tag, "}{v.me?.first}</h1>
<div className="text-[14px] text-ink-2 mt-1 leading-[1.45]">{v.lead}</div></div>
<div className="flex gap-2 flex-wrap">{liste(v.quick).map((b: any, i0: number) => (<Verweis key={i0} className="text-link hover:text-sky-ink" style={css(b?.style)} href={b?.href}>{b?.label}</Verweis>))}</div></div>
<div className="flex flex-wrap gap-4 items-start zeile-voll"><div className="flex-[5_1_540px] min-w-0 flex flex-col gap-4">{v.nextFlight ? <><div style={css(v.top?.box)}><div className="flex items-center gap-2 flex-wrap"><span style={css(v.top?.tagStyle)}>{v.top?.tag}</span>
{v.top?.hasHead ? <><span className="text-[13px] text-mute">{v.top?.head}</span></> : null}</div>
<div className="flex flex-col gap-1"><span className="text-[18px] font-semibold leading-[1.35]">{v.top?.title}</span>
<span className="text-[14px] leading-[1.5] text-ink-2">{v.top?.text}</span></div>
{v.top?.hasFacts ? <><div className="grid [grid-template-columns:repeat(auto-fit,_minmax(108px,_1fr))] gap-y-2.5 gap-x-3.5">{liste(v.top?.facts).map((f: any, i0: number) => (<div key={i0} className="flex flex-col gap-0.5"><span className="text-[12px] text-mute">{f?.k}</span>
<span className="text-[14px] font-medium">{f?.v}</span></div>))}</div></> : null}
<div className="flex gap-2 flex-wrap items-center">{liste(v.top?.acts).map((a: any, i0: number) => (<button key={i0} style={css(a?.style)} onClick={a?.pick}>{a?.label}</button>))}
{liste(v.top?.links).map((l: any, i0: number) => (<Verweis key={i0} className="text-link hover:text-sky-ink" style={css(l?.style)} data-wahl={l?.wahl} href={l?.href}>{l?.label}</Verweis>))}</div></div></> : null}
<section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-3 karte"><div className="flex flex-wrap justify-between items-center gap-y-2 gap-x-3"><span className="flex items-baseline gap-2"><span className="text-[15px] font-semibold">{v.todoTitle}</span>
<span className="text-[12px] text-mute">{v.todoCount}</span></span>
{v.showTopics ? <><div className="flex flex-wrap bg-well rounded-xl p-0.75 gap-0.5" role="group" aria-label="Themen">{liste(v.topics).map((f: any, i0: number) => (<button key={i0} style={css(f?.style)} onClick={f?.pick} aria-pressed={f?.on}>{f?.label}</button>))}</div></> : null}</div>
{v.topInTodo ? <><div style={css(v.top?.box)}><div className="flex items-center gap-2 flex-wrap"><span style={css(v.top?.tagStyle)}>{v.top?.tag}</span>
{v.top?.hasHead ? <><span className="text-[13px] text-mute">{v.top?.head}</span></> : null}</div>
<div className="flex flex-col gap-1"><span className="text-[18px] font-semibold leading-[1.35]">{v.top?.title}</span>
<span className="text-[14px] leading-[1.5] text-ink-2">{v.top?.text}</span></div>
{v.top?.hasFacts ? <><div className="grid [grid-template-columns:repeat(auto-fit,_minmax(108px,_1fr))] gap-y-2.5 gap-x-3.5">{liste(v.top?.facts).map((f: any, i0: number) => (<div key={i0} className="flex flex-col gap-0.5"><span className="text-[12px] text-mute">{f?.k}</span>
<span className="text-[14px] font-medium">{f?.v}</span></div>))}</div></> : null}
<div className="flex gap-2 flex-wrap items-center">{liste(v.top?.acts).map((a: any, i0: number) => (<button key={i0} style={css(a?.style)} onClick={a?.pick}>{a?.label}</button>))}
{liste(v.top?.links).map((l: any, i0: number) => (<Verweis key={i0} className="text-link hover:text-sky-ink" style={css(l?.style)} data-wahl={l?.wahl} href={l?.href}>{l?.label}</Verweis>))}</div></div></> : null}
{v.hasTodos ? <><div className="flex flex-col">{liste(v.todos).map((t: any, i0: number) => (<div key={i0} style={css(t?.row)}><button className="flex-[1_1_260px] min-w-0 flex gap-2.5 items-start p-0 border-0 bg-transparent text-left cursor-pointer" onClick={t?.pick} aria-expanded={t?.exp} aria-label={t?.aria}><span style={css(t?.dot)} />
<span className="flex-1 min-w-0 flex flex-col gap-0.5"><span style={css(t?.titleStyle)}>{t?.title}</span>
<span style={css(t?.metaStyle)}>{t?.meta}</span></span></button>
{" "}
<span className="flex-[0_0_auto] ml-auto flex justify-end items-center gap-1.5 min-h-9">{liste(t?.acts).map((a: any, i1: number) => (<button key={i1} style={css(a?.style)} onClick={a?.pick}>{a?.label}</button>))}
{t?.showGo ? <><Verweis className="text-[13px] text-link font-medium whitespace-nowrap no-underline py-2 px-1" data-wahl={t?.wahl} href={t?.href}>{t?.go}{" ›"}</Verweis></> : null}
{t?.openGo ? <><Verweis className="text-[13px] text-link font-medium whitespace-nowrap no-underline py-2 px-1" data-wahl={t?.wahl} href={t?.href}>{t?.go}{" ›"}</Verweis></> : null}</span></div>))}</div></> : null}
{v.noTodos ? <><div className="text-[13px] text-mute">Hier ist nichts zu tun.</div></> : null}</section>
<section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-3 karte"><div className="flex flex-wrap justify-between items-center gap-y-2 gap-x-3"><span className="text-[15px] font-semibold">{v.dayTitle}</span>
<div className="flex items-center gap-3 flex-wrap"><div className="flex bg-well rounded-xl p-0.75 gap-0.5" role="group" aria-label="Filter">{liste(v.filters).map((f: any, i0: number) => (<button key={i0} style={css(f?.style)} onClick={f?.pick} aria-pressed={f?.on}>{f?.label}</button>))}</div>
<Verweis className="text-link hover:text-sky-ink text-[12px] font-medium no-underline" href="/app/kalender">Kalender ›</Verweis></div></div>
<div className="overflow-x-auto"><table className="w-full min-w-117.5 border-collapse text-[13px]"><thead><tr><th className="text-left p-1.5 text-[12px] font-medium text-mute border-b border-b-line">Zeit</th>
<th className="text-left p-1.5 text-[12px] font-medium text-mute border-b border-b-line">Art</th>
<th className="text-left p-1.5 text-[12px] font-medium text-mute border-b border-b-line">Wer</th>
<th className="text-left p-1.5 text-[12px] font-medium text-mute border-b border-b-line">Flugzeug</th>
<th className="text-left p-1.5 text-[12px] font-medium text-mute border-b border-b-line">Stand</th>
<th className="w-8 border-b border-b-line" /></tr></thead>
<tbody>{liste(v.day).map((d: any, i0: number) => (<Fragment key={i0}><tr style={css(d?.tr)} onClick={d?.pick}><td className="py-2.25 px-1.5 border-b border-b-line font-medium whitespace-nowrap">{d?.time}</td>
<td className="py-2.25 px-1.5 border-b border-b-line"><span style={css(d?.kindStyle)}>{d?.kind}</span></td>
<td className="py-2.25 px-1.5 border-b border-b-line text-ink-2">{d?.who}</td>
<td className="py-2.25 px-1.5 border-b border-b-line text-ink-2 whitespace-nowrap">{d?.res}</td>
<td className="py-2.25 px-1.5 border-b border-b-line"><span style={css(d?.stateStyle)}>{d?.state}</span></td>
<td className="py-0.5 px-1 border-b border-b-line text-right"><button className="w-8 h-8 p-0 border-0 rounded-xl bg-transparent text-mute cursor-pointer inline-flex items-center justify-center" aria-label={d?.aria} aria-expanded={d?.exp}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d?.chev} /></svg></button></td></tr>
{d?.open ? <><tr className="bg-paper"><td className="px-2 pt-1 pb-3 border-b border-b-line" colSpan={6}><div className="flex flex-wrap items-center gap-y-1.5 gap-x-3.5 text-[13px] leading-[1.45]"><span className="flex-[1_1_260px] min-w-0"><strong className="font-semibold">{d?.verdict}</strong>
{" "}{d?.note}</span>
<Verweis className="text-link hover:text-sky-ink font-medium no-underline whitespace-nowrap py-2 px-0" data-wahl={d?.wahl} href={d?.href}>{d?.link}{" ›"}</Verweis></div></td></tr></> : null}</Fragment>))}</tbody></table></div>
{v.noRows ? <><div className="text-[13px] text-mute py-1 px-0">Für diesen Filter gibt es nichts.</div></> : null}</section></div>
<div className="flex-[3_1_320px] min-w-0 [columns:280px] [column-gap:16px]">{liste(v.cards).map((c: any, i0: number) => (<section key={i0} className="[break-inside:avoid] mb-4 bg-white border border-line rounded-2xl p-4 flex flex-col gap-2.5 karte"><div className="flex justify-between items-baseline gap-2"><span className="text-[14px] font-semibold">{c?.t}</span>
{c?.hasLink ? <><Verweis className="text-link hover:text-sky-ink text-[12px] font-medium no-underline whitespace-nowrap py-1 px-0" data-wahl={c?.wahl} href={c?.href}>{c?.link}{" ›"}</Verweis></> : null}</div>
{c?.hasLead ? <><span className="text-[14px] leading-[1.45]">{c?.lead}</span></> : null}
<div className="flex flex-col gap-2.25">{liste(c?.rows).map((r: any, i1: number) => (<div key={i1} className="flex justify-between gap-2.5 items-baseline"><span style={css(r?.left)}><span style={css(r?.kStyle)}>{r?.k}</span>
{r?.hasSub ? <><span style={css(r?.subStyle)}>{r?.sub}</span></> : null}</span>
{r?.hasV ? <><span style={css(r?.vStyle)}>{r?.v}</span></> : null}</div>))}
{liste(c?.bars).map((p: any, i1: number) => (<div key={i1} className="flex flex-col gap-1"><div className="flex justify-between gap-2 text-[12px]"><span>{p?.k}</span>
<span className="text-mute">{p?.v}</span></div>
<div className="h-1.25 rounded-[3px] bg-well overflow-hidden"><div style={css(p?.bar)} /></div></div>))}</div>
{c?.hasNote ? <><span style={css(c?.noteStyle)}>{c?.note}</span></> : null}
{c?.hasFoot ? <><span className="text-[12px] leading-[1.45] text-mute">{c?.foot}</span></> : null}</section>))}</div></div></div></> : null}
</>
    );
  }
}
