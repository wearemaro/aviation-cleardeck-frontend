// @ts-nocheck – Prototyp-Logik aus den Entwürfen, bewusst ohne strenge Typen
"use client";

import { Fragment } from "react";
import { css, liste } from "./Seite";
import { Verweis } from "./Verweis";
import { Gemeinsam } from "./gemeinsam";
import Flugbuch from "./Flugbuch";

export default class Profil extends Gemeinsam {
  constructor(props) {
    super(props);
    this.state = { who: this.rolleVon('SNO', { BLA: 'BLA', ABG: 'ABG', FOH: 'FOH', SNO: 'SNO', MKA: 'MKA', LHO: 'LHO', TBR: 'TBR', PWE: 'PWE', LUM: 'LUM', buero: 'BLA', fi: 'ABG', schueler: 'SNO', charter: 'FOH' }), role: 'buero', fragen: false, q: null, toast: '', month: 'nov', planOpen: false, logAll: false, fb: false, exOpen: false, exD: '12.11.2026', exS: null, exR: null, exExtra: {}, exErr: '', up: null, upl: {}, pend: {}, back: {}, chk: null, docMsg: '' };
  }

  renderVals() {
    const S = this.state;
    this.ich = S.who;
    this.wahl = S.who;
    const set = (o) => () => this.setState(Object.assign({ toast: '' }, o));
    const self = true;
    const meMap = { buero: ['BLA', 'Birte Lange', 'Flugschulleitung'], fi: ['ABG', 'Anna Berg', 'Fluglehrerin'], self: { SNO: ['SNO', 'Sara Nolte', 'Flugschülerin'], LHO: ['LHO', 'Lena Hoff', 'Flugschülerin'], TBR: ['TBR', 'Tim Brandt', 'Flugschüler'], PWE: ['PWE', 'Paul Weber', 'Flugschüler'], MKA: ['MKA', 'Mira Kahl', 'Flugschülerin'], LUM: ['LUM', 'Lukas Meier', 'Flugschüler'], FOH: ['FOH', 'Frank Ohm', 'Charterpilot'], ABG: ['ABG', 'Anna Berg', 'Fluglehrerin'] }[S.who] };
    const me = S.who === 'BLA' ? { code: 'BLA', name: 'Birte Lange', role: 'Flugschulleitung' } : { code: meMap.self[0], name: meMap.self[1], role: meMap.self[2] };
    const PILL = { ok: 'background:var(--color-sky-soft);color:var(--color-sky-ink);', caution: 'background:var(--color-warn-soft);color:var(--color-warn-ink);', warning: 'background:var(--color-bad-soft);color:var(--color-bad-ink);', none: 'background:var(--color-well);color:var(--color-ink-2);' };
    const pill = (l) => 'font-size:12px;font-weight:500;padding:3px 9px;border-radius:999px;white-space:nowrap;' + PILL[l];
    const doc = (name, until, lvl, state, meta) => ({ name: name, until: until, state: state, pill: pill(lvl), meta: meta || '', hasMeta: !!meta });

    const D = {
      SNO: {
        code: 'SNO', name: 'Sara Nolte', tags: [{ t: 'Flugschülerin' }, { t: 'PPL(A)' }, { t: 'seit April 2026' }],
        docs: [
          doc('Medical Klasse 2', '22.11.2026', 'caution', 'in 10 Tagen', 'Original gesehen von BLA am 14.05.2026 · keine Kopie gespeichert'),
          doc('Alleinflugfreigabe', '–', 'none', 'keine', 'Wird vom Fluglehrer erteilt, sobald Platzrunden sicher sitzen'),
          doc('Flugfunkzeugnis (BZF I)', '–', 'none', 'in Ausbildung', ''),
          doc('Theorieprüfung', '–', 'none', '4 von 9 Fächern', 'Luftrecht, Menschliches Leistungsvermögen, Kommunikation, Luftfahrzeugkunde'),
          doc('Zuverlässigkeitsüberprüfung', '–', 'none', 'beantragt', 'Beantragt am 28.10.2026 · muss vor dem ersten Alleinflug vorliegen')
        ],
        go: [['caution', 'Medical läuft in 10 Tagen ab (22.11.2026). Ohne gültiges Medical keine Alleinflüge. Ob Schulungen weitergehen, legt die Flugschule fest. Erinnerungen 90, 60, 30 und 14 Tage vorher sind verschickt, die nächste kommt am 15.11. (7 Tage vorher), im System und per E-Mail.'], ['advisory', 'Zuverlässigkeitsüberprüfung beantragt am 28.10.2026. Sie muss vor dem ersten Alleinflug vorliegen.'], ['advisory', 'Keine Alleinflugfreigabe: nur Schulungen mit Fluglehrer.']],
        goTitle: 'Darf heute fliegen, mit Fluglehrer', goLvl: 'ok',
        totals: [{ k: 'Gesamt', v: '23:24' }, { k: 'Mit Fluglehrer', v: '23:24' }, { k: 'Allein', v: '0:00' }, { k: 'Landungen', v: '142' }],
        prior: 'Vorerfahrung: 4:10 h Segelflug (nicht angerechnet).',
        contact: [{ k: 'E-Mail', v: 'sara.nolte@beispiel.de' }, { k: 'Telefon', v: '+49 151 0000 0000' }, { k: 'Notfallkontakt', v: 'Jens Nolte (Vater) · +49 160 0000 0000' }]
      },
      FOH: {
        code: 'FOH', name: 'Frank Ohm', tags: [{ t: 'Charterpilot' }, { t: 'PPL(A)' }, { t: 'Mitglied seit 2019' }],
        docs: [
          doc('PPL(A) Lizenz', 'unbefristet', 'ok', 'gültig', 'Kopie hochgeladen'),
          doc('Klassenberechtigung SEP (Land)', '31.03.2027', 'ok', 'gültig', 'Verlängerung per Übungsflug oder Erfahrung möglich'),
          doc('Nachtflugberechtigung', 'unbefristet', 'ok', 'gültig', ''),
          doc('Medical Klasse 2', '17.12.2026', 'caution', 'in 35 Tagen', 'Original gesehen von BLA am 05.12.2025 · keine Kopie gespeichert'),
          doc('Sprachkenntnis Englisch', '31.08.2028', 'ok', 'Level 4', ''),
          doc('Flugfunkzeugnis (BZF I)', 'unbefristet', 'ok', 'gültig', '')
        ],
        go: [['caution', 'Bei Nacht keine Passagiere: In den letzten 90 Tagen fehlt ein Start mit Landung bei Nacht, zuletzt am 21.12.2024.'], ['ok', '90-Tage-Regel bei Tag erfüllt: 3 Flüge, 5:05 h und 4 Landungen. Passagiere sind bis 02.02.2027 möglich.'], ['advisory', 'PA-28: letzter Flug vor 41 Tagen. Ab 90 Tagen wäre ein Checkflug fällig.'], ['advisory', 'Medical läuft am 17.12.2026 ab. Erinnerungen kommen 90, 60, 30, 14 und 7 Tage vorher, im System und per E-Mail. Die nächste kommt am 17.11.']],
        goTitle: 'Darf heute fliegen, nachts ohne Passagiere', goLvl: 'caution',
        totals: [{ k: 'Gesamt', v: '412:36' }, { k: 'Letzte 90 Tage', v: '5:05' }, { k: 'Bei uns', v: '186:05' }, { k: 'Landungen 90 Tage', v: '4' }],
        prior: 'Davon 226:31 h aus dem bisherigen Flugbuch, von dir als Startwert eingetragen.',
        contact: [{ k: 'E-Mail', v: 'frank.ohm@beispiel.de' }, { k: 'Telefon', v: '+49 171 0000 0000' }, { k: 'Notfallkontakt', v: 'Ute Ohm · +49 172 0000 0000' }]
      },
      ABG: {
        code: 'ABG', name: 'Anna Berg', tags: [{ t: 'Fluglehrerin' }, { t: 'FI(A) · UL' }, { t: 'seit 2021 bei uns' }],
        docs: [
          doc('PPL(A) Lizenz', 'unbefristet', 'ok', 'gültig', ''),
          doc('Lehrberechtigung FI(A)', '30.04.2028', 'ok', 'gültig', 'Ausbildung für PPL(A) und LAPL(A)'),
          doc('Klassenberechtigung SEP (Land)', '31.07.2027', 'ok', 'gültig', ''),
          doc('UL-Lizenz (Luftsportgeräteführer)', 'unbefristet', 'ok', 'gültig', 'Berechtigt für Rund- und Schnupperflüge im UL'),
          doc('Medical Klasse 2', '15.06.2027', 'ok', 'gültig', 'Original gesehen von BLA am 22.06.2026 · keine Kopie gespeichert'),
          doc('Sprachkenntnis Englisch', '31.03.2029', 'ok', 'Level 5', '')
        ],
        go: [['ok', 'Lehrberechtigung, Medical und Klassenberechtigung gültig.'], ['advisory', 'Kein CPL: Rundflüge nur im UL (UL-Lizenz), Schnupperflüge auch im Flugzeug.']],
        goTitle: 'Darf heute fliegen und unterrichten', goLvl: 'ok',
        totals: [{ k: 'Gesamt', v: '1.146:20' }, { k: 'Als Fluglehrerin', v: '512:45' }, { k: 'Letzte 90 Tage', v: '35:00' }, { k: 'Landungen 90 Tage', v: '201' }],
        prior: 'Davon 634:05 h aus dem bisherigen Flugbuch, von dir als Startwert eingetragen.',
        contact: [{ k: 'E-Mail', v: 'anna.berg@beispiel.de' }, { k: 'Telefon', v: '+49 152 0000 0000' }, { k: 'Notfallkontakt', v: 'Tom Berg · +49 160 0000 0001' }]
      },
      MKA: {
        code: 'MKA', name: 'Mira Kahl', tags: [{ t: 'Flugschülerin' }, { t: 'PPL(A)' }, { t: 'seit Oktober 2026' }],
        docs: [
          doc('Medical Klasse 2', '18.10.2031', 'ok', 'gültig', 'Original gesehen von BLA am 29.10.2026 · keine Kopie gespeichert'),
          doc('Alleinflugfreigabe', '–', 'none', 'keine', 'Wird vom Fluglehrer erteilt, sobald Platzrunden sicher sitzen'),
          doc('Flugfunkzeugnis (BZF I)', '–', 'none', 'noch nicht begonnen', ''),
          doc('Theorieprüfung', '–', 'none', '0 von 9 Fächern', 'Theorieunterricht hat im Oktober begonnen'),
          doc('Zuverlässigkeitsüberprüfung', '–', 'none', 'beantragt', 'Beantragt am 04.11.2026 · muss vor dem ersten Alleinflug vorliegen')
        ],
        go: [['advisory', 'Zuverlässigkeitsüberprüfung beantragt am 04.11.2026. Sie muss vor dem ersten Alleinflug vorliegen.'], ['advisory', 'Keine Alleinflugfreigabe: nur Schulungen mit Fluglehrer.']],
        goTitle: 'Darf heute fliegen, mit Fluglehrer', goLvl: 'ok',
        totals: [{ k: 'Gesamt', v: '2:51' }, { k: 'Mit Fluglehrer', v: '2:51' }, { k: 'Allein', v: '0:00' }, { k: 'Landungen', v: '14' }],
        prior: 'Keine Vorerfahrung. Ihr Schnupperflug vom 26.10. (0:42 h, D-EXMA, ABG) wurde nachträglich zugeordnet und angerechnet.',
        contact: [{ k: 'E-Mail', v: 'mira.kahl@beispiel.de' }, { k: 'Telefon', v: '+49 151 0000 0004' }, { k: 'Notfallkontakt', v: 'Eva Kahl (Mutter) · +49 160 0000 0004' }],
        min: [['Gesamt', 2.9, 45], ['Mit Fluglehrer', 2.9, 25], ['Allein', 0, 10], ['Allein Überland', 0, 5], ['Überlandflug 270 km', 0, 1], ['Landungen allein', 0, 10]],
        exr: [['1–5 Grundlagen', 'geübt']]
      },
      LHO: {
        code: 'LHO', name: 'Lena Hoff', tags: [{ t: 'Flugschülerin' }, { t: 'PPL(A)' }, { t: 'seit Juni 2026' }],
        docs: [
          doc('Medical Klasse 2', '14.03.2028', 'ok', 'gültig', 'Original gesehen von BLA am 22.03.2026 · keine Kopie gespeichert'),
          doc('Alleinflugfreigabe', '–', 'none', 'keine', 'Wird vom Fluglehrer erteilt, sobald Platzrunden sicher sitzen'),
          doc('Flugfunkzeugnis (BZF I)', '–', 'none', 'in Ausbildung', ''),
          doc('Theorieprüfung', '–', 'none', '1 von 9 Fächern', 'Luftrecht bestanden'),
          doc('Zuverlässigkeitsüberprüfung', '11.06.2031', 'ok', 'gültig', '')
        ],
        go: [['ok', 'Medical und Zuverlässigkeitsüberprüfung gültig.'], ['advisory', 'Keine Alleinflugfreigabe: nur Schulungen mit Fluglehrer.']],
        goTitle: 'Darf heute fliegen, mit Fluglehrer', goLvl: 'ok',
        totals: [{ k: 'Gesamt', v: '16:12' }, { k: 'Mit Fluglehrer', v: '16:12' }, { k: 'Allein', v: '0:00' }, { k: 'Landungen', v: '98' }],
        prior: 'Keine Vorerfahrung.',
        contact: [{ k: 'E-Mail', v: 'lena.hoff@beispiel.de' }, { k: 'Telefon', v: '+49 151 0000 0001' }, { k: 'Notfallkontakt', v: 'Mark Hoff · +49 160 0000 0002' }],
        min: [['Gesamt', 16.2, 45], ['Mit Fluglehrer', 16.2, 25], ['Allein', 0, 10], ['Allein Überland', 0, 5], ['Überlandflug 270 km', 0, 1], ['Landungen allein', 0, 10]],
        exr: [['1–5 Grundlagen', 'sicher'], ['6 Geradeausflug', 'sicher'], ['7 Steigflug', 'erreicht'], ['8 Sinkflug', 'erreicht'], ['9 Kurvenflug', 'geübt'], ['12 Start und Steigflug', 'geübt'], ['13 Platzrunde und Landung', 'geübt']]
      },
      TBR: {
        code: 'TBR', name: 'Tim Brandt', tags: [{ t: 'Flugschüler' }, { t: 'PPL(A)' }, { t: 'seit Januar 2026' }],
        docs: [
          doc('Medical Klasse 2', '30.09.2027', 'ok', 'gültig', 'Original gesehen von BLA am 17.01.2026 · keine Kopie gespeichert'),
          doc('Alleinflugfreigabe', '02.12.2026', 'caution', 'in 20 Tagen', 'Erteilt von ABG am 12.10.2026 · nur Platzrunden am Heimatflugplatz'),
          doc('Flugfunkzeugnis (BZF I)', 'unbefristet', 'ok', 'gültig', ''),
          doc('Theorieprüfung', '–', 'none', '6 von 9 Fächern', 'Offen: Meteorologie, Flugleistung und Flugplanung, Navigation'),
          doc('Zuverlässigkeitsüberprüfung', '20.01.2031', 'ok', 'gültig', '')
        ],
        go: [['caution', 'Alleinflugfreigabe „Platzrunden“ läuft in 20 Tagen ab (gültig bis 02.12.2026, erteilt von ABG).'], ['advisory', 'Allein nur Platzrunden am Heimatflugplatz. Überland nur mit Fluglehrer, bis die Freigabe erweitert ist.']],
        goTitle: 'Darf heute allein fliegen, nur Platzrunden', goLvl: 'ok',
        totals: [{ k: 'Gesamt', v: '31:30' }, { k: 'Mit Fluglehrer', v: '27:00' }, { k: 'Allein', v: '4:30' }, { k: 'Landungen', v: '186' }],
        prior: 'Keine Vorerfahrung.',
        contact: [{ k: 'E-Mail', v: 'tim.brandt@beispiel.de' }, { k: 'Telefon', v: '+49 151 0000 0002' }, { k: 'Notfallkontakt', v: 'Jana Brandt · +49 160 0000 0003' }],
        min: [['Gesamt', 31.5, 45], ['Mit Fluglehrer', 27, 25], ['Allein', 4.5, 10], ['Allein Überland', 0, 5], ['Überlandflug 270 km', 0, 1], ['Landungen allein', 22, 10]],
        exr: [['1–5 Grundlagen', 'sicher'], ['6 Geradeausflug', 'sicher'], ['7 Steigflug', 'sicher'], ['8 Sinkflug', 'sicher'], ['9 Kurvenflug', 'sicher'], ['10a Langsamflug', 'sicher'], ['10b Überziehen', 'erreicht'], ['11 Trudeln vermeiden', 'erreicht'], ['12 Start und Steigflug', 'sicher'], ['13 Platzrunde und Landung', 'sicher'], ['14 Erster Alleinflug', 'erreicht'], ['15 Fortgeschrittener Kurvenflug', 'geübt'], ['16 Notlandung ohne Motor', 'geübt']]
      },
      PWE: {
        code: 'PWE', name: 'Paul Weber', tags: [{ t: 'Flugschüler' }, { t: 'PPL(A)' }, { t: 'seit Oktober 2025' }],
        docs: [
          doc('Medical Klasse 2', '26.11.2026', 'caution', 'in 14 Tagen', 'Original gesehen von BLA am 30.11.2024 · keine Kopie gespeichert'),
          doc('Alleinflugfreigabe', '17.11.2026', 'caution', 'in 5 Tagen', 'Überland · erteilt von ABG am 17.08.2026'),
          doc('Flugfunkzeugnis (BZF I)', 'unbefristet', 'ok', 'gültig', ''),
          doc('Theorieprüfung', '–', 'none', '7 von 9 Fächern', 'Offen: Meteorologie, Navigation'),
          doc('Zuverlässigkeitsüberprüfung', '04.11.2030', 'ok', 'gültig', '')
        ],
        go: [['caution', 'Medical läuft in 14 Tagen ab (26.11.2026). Dein neues Medical ist eingereicht und wartet auf das Büro.'], ['caution', 'Alleinflugfreigabe „Überland“ läuft in 5 Tagen ab (17.11.2026). Danach allein nur nach neuer Freigabe durch einen Fluglehrer.'], ['advisory', 'Bis zur Prüfung fehlen noch 1,6 h Überland allein und der lange Überlandflug (270 km).']],
        goTitle: 'Darf heute allein fliegen, auch Überland', goLvl: 'ok',
        totals: [{ k: 'Gesamt', v: '41:12' }, { k: 'Mit Fluglehrer', v: '29:00' }, { k: 'Allein', v: '12:12' }, { k: 'Landungen', v: '244' }],
        prior: 'Keine Vorerfahrung.',
        contact: [{ k: 'E-Mail', v: 'paul.weber@beispiel.de' }, { k: 'Telefon', v: '+49 151 0000 0003' }, { k: 'Notfallkontakt', v: 'Lisa Weber · +49 160 0000 0005' }],
        min: [['Gesamt', 41.2, 45], ['Mit Fluglehrer', 29, 25], ['Allein', 12.2, 10], ['Allein Überland', 3.4, 5], ['Überlandflug 270 km', 0, 1], ['Landungen allein', 38, 10]],
        exr: [['1–13 Grundausbildung', 'sicher'], ['14 Erster Alleinflug', 'sicher'], ['15 Fortgeschrittener Kurvenflug', 'sicher'], ['16 Notlandung ohne Motor', 'erreicht'], ['17 Sicherheitslandung', 'erreicht'], ['18a Navigation', 'sicher'], ['18b Navigation bei schlechter Sicht', 'erreicht'], ['18c Funknavigation', 'geübt'], ['19 Instrumentenflug (Grundlagen)', 'geübt']]
      },
      LUM: {
        code: 'LUM', name: 'Lukas Meier', tags: [{ t: 'Flugschüler' }, { t: 'ATPL(A) integriert' }, { t: 'seit September 2025' }],
        docs: [
          doc('Medical Klasse 1', '15.05.2027', 'ok', 'gültig', 'Original gesehen von BLA am 20.05.2026 · keine Kopie gespeichert'),
          doc('Alleinflugfreigabe', '31.01.2027', 'ok', 'Überland', 'Erteilt von JKR am 31.07.2026'),
          doc('Flugfunkzeugnis (AZF)', 'unbefristet', 'ok', 'gültig', ''),
          doc('Sprachkenntnis Englisch', '30.06.2030', 'ok', 'Level 5', ''),
          doc('Zuverlässigkeitsüberprüfung', '12.08.2030', 'ok', 'gültig', '')
        ],
        go: [['ok', 'Medical Klasse 1, Alleinflugfreigabe und Zuverlässigkeitsüberprüfung gültig.'], ['advisory', 'Deine Ausbildungsfristen laufen: Kurs bis 30.11.2028, Theorieprüfungen bis 31.01.2028.']],
        goTitle: 'Darf heute fliegen, auch allein Überland', goLvl: 'ok',
        totals: [{ k: 'Gesamt', v: '88:30' }, { k: 'Mit Fluglehrer', v: '52:00' }, { k: 'Als PIC', v: '31:00' }, { k: 'Landungen', v: '214' }],
        prior: 'Keine Vorerfahrung.',
        contact: [{ k: 'E-Mail', v: 'lukas.meier@beispiel.de' }, { k: 'Telefon', v: '+49 151 0000 0007' }, { k: 'Notfallkontakt', v: 'Anke Meier (Mutter) · +49 160 0000 0007' }],
        min: [['Gesamt', 88.5, 195], ['Mit Fluglehrer', 52, 95], ['Als verantwortlicher Pilot', 31, 70], ['Überland als PIC', 12, 50]],
        exr: []
      },
      BLA: {
        code: 'BLA', name: 'Birte Lange', office: true, tags: [{ t: 'Flugschulleitung' }, { t: 'Büro' }, { t: 'seit 2015' }],
        docs: [], go: [], goTitle: '', goLvl: 'ok', totals: [], prior: '',
        contact: [{ k: 'E-Mail', v: 'birte.lange@beispiel.de' }, { k: 'Telefon', v: '+49 151 0000 0009' }, { k: 'Zugang', v: 'Flugschulleitung · Zwei-Faktor-Anmeldung aktiv' }]
      }
    };
    const p = D[S.who];
    const HR = {
      nov: [['12.11.', 'Schulung PWE', 'D-EXMA', 61, 75, 0, 'deb'], ['11.11.', 'Schulung LHO', 'D-EXMA', 61, 75, 40, 'ok'], ['10.11.', 'Schnupperflug (Gutschein)', 'D-MXMU', 31, 40, 30, 'in'], ['10.11.', 'Schulung SNO', 'D-EXMB', 55, 68, 50, 'wait'], ['07.11.', 'Schulung PWE', 'D-EXMC', 58, 80, 45, 'ok'], ['05.11.', 'Schulung SNO', 'D-EXMC', 55, 70, 40, 'stu'], ['05.11.', 'Schulung LHO', 'D-EXMA', 61, 76, 40, 'ok'], ['05.11.', 'Schulung TBR', 'D-EXMA', 60, 75, 40, 'ok'], ['03.11.', 'Schulung SNO', 'D-EXMB', 57, 70, 45, 'ok'], ['02.11.', 'Schulung MKA', 'D-EXMA', 50, 64, 40, 'ok']],
      okt: [['31.10.', 'Schulung LHO', 'D-EXMA', 57, 70, 40, 'ok'], ['30.10.', 'Schulung SNO', 'D-EXMB', 65, 80, 45, 'ok'], ['28.10.', 'Schulung PWE', 'D-EXMA', 85, 100, 50, 'ok'], ['27.10.', 'Schulung TBR', 'D-EXMC', 74, 90, 40, 'ok'], ['26.10.', 'Schnupperflug (Gutschein)', 'D-EXMA', 30, 42, 30, 'in'], ['12.10.', 'Schulung TBR', 'D-EXMA', 55, 68, 40, 'ok']]
    };
    const hm = (m) => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
    const STD = { ok: ['bestätigt', 'ok'], wait: ['wartet auf Büro', 'caution'], stu: ['wartet auf Schüler', 'caution'], deb: ['Debriefing offen', 'caution'], in: ['eingetragen', 'none'] };
    const hList = HR[S.month] || HR.nov;
    const hsum = (i) => hList.reduce((a, r) => a + r[i], 0);
    const sF = hsum(3), sB = hsum(4), sBr = hsum(5);
    // Bezahlte Zeit nach der Regel aus den Einstellungen; abgeschlossene Monate bleiben bei Blockzeit
    const bz = (r) => (S.month === 'okt' ? r[4] : this.pilotMin(r[1], r[3], r[4])), sBz = hList.reduce((a, r) => a + bz(r), 0), nurB = S.month === 'okt' || this.pilotSatz() === 'Blockzeit plus Briefingzeit';
    const hOpen = hList.filter((r) => ['wait', 'stu', 'deb'].indexOf(r[6]) >= 0).reduce((a, r) => a + bz(r) + r[5], 0);
    const hRows = hList.map((r) => ({ date: r[0], art: r[1], ac: r[2], flug: hm(r[3]), block: hm(r[4]), brief: hm(r[5]), total: hm(bz(r) + r[5]), state: STD[r[6]][0], pill: pill(STD[r[6]][1]) }));
    const hBox = (hl) => 'border-radius:12px;padding:10px 12px;' + (hl ? 'background:var(--color-sky-soft);' : 'background:var(--color-paper);');
    const hTiles = [['Flugzeit', hm(sF), hList.length + ' Flüge', false], ['Blockzeit', hm(sB), 'wie im Bordbuch', false], ['Briefingzeit', hm(sBr), 'vor und nach dem Flug', false], ['Gesamt', hm(sBz + sBr), (nurB ? 'Block + Briefing' : 'bezahlt je Flugart') + (hOpen ? ' · davon ' + hm(hOpen) + ' unbestätigt' : ''), true]].map((t) => ({ k: t[0], v: t[1], sub: t[2], box: hBox(t[3]) }));
    const months = [['nov', 'November'], ['okt', 'Oktober']].map((m) => ({ label: m[1], pick: set({ month: m[0] }), style: 'height:28px;padding:0 12px;border:0;border-radius:6px;font-size:12px;cursor:pointer;' + (S.month === m[0] ? 'background:var(--color-white);color:var(--color-ink);font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,0.08);' : 'background:transparent;color:var(--color-mute);') }));
    const TAG = { ok: ['OK', 'var(--color-ok)', 'var(--color-ok-soft)', 'var(--color-ok-ink)'], advisory: ['HINWEIS', 'var(--color-sky-ink)', 'var(--color-info-soft)', 'var(--color-sky-ink)'], caution: ['VORSICHT', 'var(--color-warn)', 'var(--color-warn-soft)', 'var(--color-warn-ink)'], warning: ['WARNUNG', 'var(--color-bad)', 'var(--color-bad-soft)', 'var(--color-bad-ink)'] };
    const items = p.go.map((g) => { const t = TAG[g[0]]; return { tag: t[0], text: g[1], tagStyle: 'flex:0 0 auto;font-size:10px;font-weight:700;letter-spacing:0.04em;padding:2px 6px;border-radius:4px;background:' + t[1] + ';color:var(--color-white);margin-top:1px;', box: 'display:flex;gap:10px;align-items:flex-start;padding:9px 11px;border-radius:12px;background:var(--color-white);color:' + t[3] + ';' }; });
    const goBg = { ok: ['var(--color-ok-soft)', 'var(--color-sky-line)', 'var(--color-ok-ink)', 'var(--color-ok)', 'M5 12l5 5 9-10'], caution: ['var(--color-warn-faint)', 'var(--color-warn-line)', 'var(--color-warn-ink)', 'var(--color-warn)', 'M12 8v5M12 16v.5'] }[p.goLvl];
    const go = {
      title: p.goTitle, sub: 'Go/No-Go heute, Do 12.11.2026 · ' + (p.goLvl === 'ok' ? 'alle Pflichtnachweise gültig' : 'mit Einschränkung'),
      items: items, icon: goBg[4],
      box: 'border-radius:16px;padding:16px 18px;display:flex;flex-direction:column;gap:12px;background:' + goBg[0] + ';border:1px solid ' + goBg[1] + ';color:' + goBg[2] + ';',
      iconWrap: 'width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:var(--color-white);background:' + goBg[3] + ';'
    };

    const MIN = p.min || [['Gesamt', 23.4, 45], ['Mit Fluglehrer', 23.4, 25], ['Allein', 0, 10], ['Allein Überland', 0, 5], ['Überlandflug 270 km', 0, 1], ['Landungen allein', 0, 10]];
    const mins = MIN.map((m) => ({ name: m[0], val: String(m[1]).replace('.', ',') + ' / ' + m[2] + (m[0].indexOf('Landungen') >= 0 || m[0].indexOf('Überlandflug') >= 0 ? '' : ' h'), bar: 'height:100%;width:' + Math.round(Math.min(1, m[1] / m[2]) * 100) + '%;background:' + (m[1] >= m[2] ? 'var(--color-ok)' : 'var(--color-sky-600)') + ';' }));
    const PS = { SNO: { upTo: 12, tries: { 10: 2, 12: 2, 13: 2 }, rep: { 13: '1. Versuch am 10.11., 2. Versuch heute 09:30: Beim Ausschweben noch zu früh gezogen' } }, MKA: { upTo: 3 }, LHO: { upTo: 10, rep: { 11: '1. Versuch am 11.11.: Seitenwindlandung noch unsicher' } }, TBR: { upTo: 17, tries: { 14: 2 }, rep: { 18: '1. Versuch am 07.11.: Notlandefeld zu spät gewählt' } }, PWE: { upTo: 27, ok: [29, 30], tries: { 24: 2 }, rep: { 28: '1. Versuch am 07.11.: Standlinie mit VOR noch unsicher · 2. Versuch heute 08:30, Debriefing noch offen' } } };
    const plan = this.planBuild(PS[S.who]);
    const EXR = p.exr || [['1–5 Grundlagen', 'sicher'], ['6 Geradeausflug', 'sicher'], ['7 Steigflug', 'sicher'], ['8 Sinkflug', 'sicher'], ['9 Kurvenflug', 'erreicht'], ['10a Langsamflug', 'erreicht'], ['10b Überziehen', 'geübt'], ['11 Trudeln vermeiden', 'geübt'], ['12 Start und Steigflug', 'erreicht'], ['13 Platzrunde und Landung', 'geübt']];
    const exStyle = { sicher: 'background:var(--color-ok-soft);color:var(--color-ok-ink);', erreicht: 'background:var(--color-sky-soft);color:var(--color-sky-ink);', 'geübt': 'background:var(--color-well);color:var(--color-ink-2);' };
    const exercises = EXR.map((e) => ({ t: e[0] + ' · ' + e[1], style: 'font-size:12px;padding:4px 9px;border-radius:999px;' + exStyle[e[1]] }));
    const types = [
      { name: 'Cessna C172', meta: 'Eingewiesen 2019 · letzter Flug vor 4 Tagen', state: 'aktuell', pill: pill('ok') },
      { name: 'Piper PA-28', meta: 'Eingewiesen 2021 · letzter Flug vor 41 Tagen', state: 'Checkflug in 49 Tagen', pill: pill('none') },
      { name: 'Ultraleicht (D-MXMU)', meta: 'Keine UL-Berechtigung', state: 'nicht buchbar', pill: pill('none') }
    ];

    const marker = (num) => ({ num: num, pick: () => this.setState({ fragen: true, q: num }), style: 'height:20px;padding:0 7px;border-radius:12px;border:0;background:' + (S.q === num ? 'var(--color-sky-600)' : 'var(--color-night)') + ';color:var(--color-white);font-size:11px;font-weight:600;cursor:pointer;' });
    const M = (arr) => (S.fragen ? arr.map(marker) : []);
    const Q = [
      ['F08', 'Go/No-Go: sperren oder warnen?', 'Abgelaufene Nachweise sperren, die 90-Tage-Regel warnt nur (keine Passagiere). Passt diese Gewichtung? Wer darf im Einzelfall übersteuern?'],
      ['F05', 'Welche Zähler braucht die Ausbildung?', 'Gezeigt sind Gesamt, mit Fluglehrer, allein, allein Überland, der lange Überlandflug und Landungen. Welche Zähler schaut ihr euch heute an, und stimmen die Vorgaben eures Programms?'],
      ['F07', 'Einweisung und Checkflug', 'Charterpiloten brauchen eine Einweisung je Muster, nach 90 Tagen ohne Flug auf dem Muster einen Checkflug. Ist das bei euch so, und wer trägt die Einweisung ein?'],
      ['F11', 'DTO oder ATO?', 'Sara lernt in einem DTO-Programm. Seid ihr DTO oder ATO, und braucht ihr je nach Status andere Nachweise im Profil?'],
      ['F12', 'Ultraleicht', 'Frank hat keine UL-Berechtigung, D-MXMU ist für ihn deshalb nicht buchbar. Bildet ihr UL aus, und sollen UL-Lizenzen gleich mit erfasst werden?']
    ];
    const questions = Q.map((q) => ({ num: q[0], title: q[1], text: q[2], pick: set({ q: q[0] }), boxStyle: 'display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:12px;border:1px solid ' + (S.q === q[0] ? 'var(--color-sky-600)' : 'var(--color-line)') + ';background:' + (S.q === q[0] ? 'var(--color-sky-faint)' : 'var(--color-white)') + ';' }));

    const dark = (on) => 'height:28px;padding:0 12px;border-radius:6px;font-size:12px;cursor:pointer;border:0;' + (on ? 'background:var(--color-white);color:var(--color-ink);font-weight:600;' : 'background:var(--color-night);color:var(--color-paper);');
    const persons = [['BLA', 'Birte (Büro)'], ['ABG', 'Anna (Fluglehrerin)'], ['SNO', 'Sara (Schülerin)'], ['PWE', 'Paul (Schüler)'], ['FOH', 'Frank (Charterpilot)'], ['MKA', 'Mira (Schülerin)'], ['LHO', 'Lena (Schülerin)'], ['TBR', 'Tim (Schüler)'], ['LUM', 'Lukas (ATPL)']].map((r) => ({ label: r[1], style: dark(S.who === r[0]), pick: set({ who: r[0], up: null, chk: null, docMsg: '' }) }));
    const roles = [['buero', 'Büro'], ['fi', 'Fluglehrer'], ['self', 'Person selbst']].map((r) => ({ label: r[1], style: dark(S.role === r[0]), pick: set({ role: r[0] }) }));
    const canEdit = true;
    const hasSep = S.who === 'FOH';
    const sepWin = [['Letzte 90 Tage', '5:05', '4 Landungen · seit 14.08.2026'], ['6 Monate', '6:50', '7 Landungen · seit 12.05.2026'], ['12 Monate', '12:05', '14 Landungen · seit 12.11.2025'], ['24 Monate', '27:40', '31 Landungen · seit 12.11.2024']].map((w) => ({ k: w[0], v: w[1], sub: w[2] }));
    const sepRows = [['Flugzeit gesamt', 560, 720, 't'], ['davon als verantwortlicher Pilot', 560, 360, 't'], ['Starts und Landungen', 10, 12, 'n'], ['Auffrischungsschulung mit Fluglehrer', 0, 60, 't']].map((r) => {
      const done = r[1] >= r[2];
      const f = (x) => (r[3] === 't' ? hm(x) : String(x));
      const unit = r[3] === 't' ? ' h' : '';
      return {
        name: r[0],
        val: f(r[1]) + ' / ' + f(r[2]) + unit,
        rest: done ? 'erfüllt' : (r[1] === 0 && r[3] === 't' ? 'offen · mind. ' + f(r[2]) + ' h' : 'noch ' + f(r[2] - r[1]) + unit),
        restStyle: 'font-size:12px;font-weight:600;color:' + (done ? 'var(--color-ok-ink)' : 'var(--color-warn-ink)') + ';',
        bar: 'height:100%;width:' + Math.round(Math.min(1, r[1] / r[2]) * 100) + '%;background:' + (done ? 'var(--color-ok)' : 'var(--color-sky-600)') + ';'
      };
    });
    const sep = {
      paxTitle: 'Passagiere bei Tag: ja, bis 02.02.2027',
      paxSub: '4 Starts und Landungen in den letzten 90 Tagen, 3 sind nötig. Bei Nacht noch nicht: Dafür fehlt ein Start mit Landung bei Nacht, der letzte war am 21.12.2024.',
      title: 'SEP per Erfahrung verlängern: noch 2:40 h, 2 Landungen und 1 h mit Fluglehrer',
      sub: 'Klassenberechtigung SEP (Land) gültig bis 31.03.2027 · für die Verlängerung zählen nur Flüge ab 01.04.2026 (12 Monate vor Ablauf), bisher 9:20 h · noch 139 Tage',
      forecast: 'Bei deinem Tempo seit April (rund 1:15 h im Monat) erreichst du die 12 Stunden etwa Mitte Januar. Die Auffrischungsschulung zählt mit zu den 12 Stunden, du kannst sie also in einen deiner nächsten Flüge legen.',
      alt: 'Nach FCL.740.A b)(1), gilt genauso für TMG. Alternative: Befähigungsüberprüfung mit einem Prüfer in den 3 Monaten vor Ablauf (ab 01.01.2027). Die Kriterien sperren nichts, sie zeigen nur, was bis zum Stichtag fehlt.'
    };

    const PD = {
      SNO: { name: 'Sara Nolte', geb: '14.03.2001 in Kiel', nat: 'deutsch', adr: 'Musterweg 12, 22083 Hamburg', mail: 'sara.nolte@beispiel.de', tel: '+49 151 0000 0000', nf: 'Jens Nolte · Vater · +49 160 0000 0000', re: 'wie Anschrift', prog: 'PPL(A) seit 01.04.2026', st: true },
      LHO: { name: 'Lena Hoff', geb: '22.07.1998 in Lübeck', nat: 'deutsch', adr: 'Beispielstraße 3, 22765 Hamburg', mail: 'lena.hoff@beispiel.de', tel: '+49 151 0000 0001', nf: 'Mark Hoff · Partner · +49 160 0000 0002', re: 'Hoff Logistik GmbH, Hafenstraße 8, 20457 Hamburg', prog: 'PPL(A) seit 15.06.2026', st: true },
      TBR: { name: 'Tim Brandt', geb: '09.11.1995 in Hamburg', nat: 'deutsch', adr: 'Lindenallee 21, 22549 Hamburg', mail: 'tim.brandt@beispiel.de', tel: '+49 151 0000 0002', nf: 'Jana Brandt · Schwester · +49 160 0000 0003', re: 'wie Anschrift', prog: 'PPL(A) seit 01.02.2026', st: true },
      PWE: { name: 'Paul Weber', geb: '30.01.1990 in Bremen', nat: 'deutsch', adr: 'Am Deich 4, 21029 Hamburg', mail: 'paul.weber@beispiel.de', tel: '+49 151 0000 0003', nf: 'Lisa Weber · Ehefrau · +49 160 0000 0005', re: 'wie Anschrift', prog: 'PPL(A) seit 10.10.2025', st: true },
      MKA: { name: 'Mira Kahl', geb: '05.05.2010 in Hamburg · 16 Jahre', nat: 'deutsch', adr: 'Birkenweg 7, 22359 Hamburg', mail: 'mira.kahl@beispiel.de', tel: '+49 151 0000 0004', nf: 'Eva Kahl · Mutter · +49 160 0000 0004', re: 'Eva Kahl, Birkenweg 7, 22359 Hamburg', prog: 'PPL(A) seit 02.11.2026', st: true, minor: 'Eva Kahl (Mutter) · +49 160 0000 0004 · Zustimmung liegt vor, gesehen 02.11.2026 von BLA' },
      LUM: { name: 'Lukas Meier', geb: '03.03.2003 in Bremen', nat: 'deutsch', adr: 'Hafenkante 9, 20457 Hamburg', mail: 'lukas.meier@beispiel.de', tel: '+49 151 0000 0007', nf: 'Anke Meier · Mutter · +49 160 0000 0007', re: 'wie Anschrift', prog: 'ATPL(A) integriert seit 01.09.2025', st: true },
      FOH: { name: 'Frank Ohm', geb: '18.08.1979 in Hannover', adr: 'Wiesenweg 15, 22145 Hamburg', mail: 'frank.ohm@beispiel.de', tel: '+49 171 0000 0000', nf: 'Ute Ohm · Ehefrau · +49 172 0000 0000' },
      ABG: { name: 'Anna Berg', geb: '02.02.1988 in Rostock', adr: 'Kanalstraße 30, 22085 Hamburg', mail: 'anna.berg@beispiel.de', tel: '+49 152 0000 0000', nf: 'Tom Berg · Partner · +49 160 0000 0001' },
      BLA: { name: 'Birte Lange', geb: '11.06.1975 in Hamburg', adr: 'Flugplatzweg 1, 22000 Musterhafen', mail: 'birte.lange@beispiel.de', tel: '+49 151 0000 0009', nf: 'nicht hinterlegt (freiwillig)' }
    };
    const pd = PD[S.who] || PD.SNO;
    const R = (k, v, office) => ({ k: k, v: v, office: !!office });
    const pers = [
      { title: 'PERSON', rows: [R('Name wie im Ausweis', pd.name), R('Kürzel', S.who, true), R('Geburtsdatum und -ort', pd.geb)].concat(pd.st ? [R('Staatsangehörigkeit', pd.nat)] : []) },
      { title: 'KONTAKT', rows: [R('Anschrift', pd.adr), R('E-Mail', pd.mail), R('Mobil', pd.tel)] },
      { title: 'NOTFALLKONTAKT', rows: [R('Name · Beziehung · Telefon', pd.nf)] }
    ];
    if (pd.minor) pers.push({ title: 'ERZIEHUNGSBERECHTIGTE (MINDERJÄHRIG)', rows: [R('Kontakt und Zustimmung', pd.minor)] });
    if (pd.st) pers.push({ title: 'AUSBILDUNG UND RECHNUNG', rows: [R('Programm und Beginn', pd.prog, true), R('Rechnung an', pd.re)] });
    if (S.who === 'BLA') pers.push({ title: 'ZUGANG', rows: [R('Rolle', 'Flugschulleitung · Zwei-Faktor-Anmeldung aktiv', true)] });
    const persNote = 'Du und das Büro könnt alles ändern, außer was „nur Büro“ trägt. Fluglehrer sehen diese Daten nicht; ob sie den Notfallkontakt sehen, klären wir. Lizenz, Medical und weitere Nachweise stehen oben bei den Nachweisen.';

    const eurN = (k) => this.rechSum(k).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
    const BILL = {
      TBR: [[eurN('TBR'), '8 Positionen · Rechnung Anfang Dezember'], ['0,00 €', 'alles bezahlt'], ['Oktober', '1.124,60 € · bezahlt am 06.11.'], 'ca. 7.900 €', 'Der Alleinflug von heute kommt nach dem Eintragen dazu.'],
      SNO: [[eurN('SNO'), '3 Positionen · 3 Flüge noch unbestätigt'], ['0,00 €', 'alles bezahlt'], ['Oktober', '1.205,10 € · bezahlt am 05.11.'], 'ca. 9.300 €', ''],
      LHO: [[eurN('LHO'), '9 Positionen · 1 Eintrag noch unbestätigt'], ['0,00 €', 'alles bezahlt'], ['Oktober', '612,40 € · bezahlt am 04.11.'], 'ca. 9.900 €', ''],
      PWE: [[eurN('PWE'), '8 Positionen · Rechnung Anfang Dezember'], ['0,00 €', 'alles bezahlt'], ['Oktober', '1.388,20 € · bezahlt am 03.11.'], 'ca. 2.500 €', 'Der Flug von heute kommt dazu, sobald Anna das Debriefing abgezeichnet hat und du bestätigt hast.'],
      MKA: [['0,00 €', 'neue Flüge kommen hier dazu'], ['0,00 €', 'alles bezahlt'], ['RE-2026-0409', eurN('MKA') + ' · bezahlt am 10.11.'], 'ca. 12.000 €', ''],
      LUM: [['1.842,00 €', '5 Positionen · Simulator und IFR-Schulung'], ['0,00 €', 'alles bezahlt'], ['Oktober', '2.310,50 € · bezahlt am 07.11.'], '', 'Für ATPL(A) integriert gibt es noch keinen Ausbildungsplan, deshalb noch keine Prognose.'],
      FOH: [[eurN('FOH2'), '1 Charter · Rechnung Anfang Dezember'], ['426,50 €', 'RE-2026-0412 · fällig am 20.11.'], ['RE-2026-0412', '04.11. · übergeben am 06.11.'], '', ''],
      ABG: [[eurN('ABG'), '1 Charter privat (D-MXMU)'], ['0,00 €', 'alles bezahlt'], ['Oktober', '186,00 € · bezahlt am 04.11.'], '', 'Hier stehen nur deine privaten Charter. Deine Stunden als Fluglehrerin stehen oben in der Stundenübersicht.']
    };
    const bb = BILL[S.who];
    const billBox = (warn) => 'display:flex;flex-direction:column;gap:3px;padding:12px 14px;border-radius:12px;' + (warn ? 'background:var(--color-info-soft);border:1px solid var(--color-info-line);' : 'background:var(--color-paper);border:1px solid var(--color-line);');
    const bill = bb ? { tiles: [['Im November bisher', bb[0][0], bb[0][1], false], ['Offene Rechnungen', bb[1][0], bb[1][1], bb[1][0] !== '0,00 €'], ['Letzte Rechnung', bb[2][0], bb[2][1], false]].map((t) => ({ k: t[0], v: t[1], sub: t[2], box: billBox(t[3]) })), hasProg: !!bb[3], prog: bb[3], hasNote: !!bb[4], note: bb[4] } : { tiles: [], hasProg: false, prog: '', hasNote: false, note: '' };
    const isStu = ['SNO', 'LHO', 'TBR', 'PWE', 'MKA', 'LUM'].indexOf(S.who) >= 0;
    const frO = this.fristBuild(S.who, { extra: (S.exExtra || {})[S.who] || [] });
    const chipE = (on) => 'min-height:34px;padding:0 12px;border-radius:999px;font-size:13px;cursor:pointer;font-family:inherit;' + (on ? 'background:var(--color-sky-soft);border:1.5px solid var(--color-sky-600);color:var(--color-sky-ink);font-weight:600;' : 'background:var(--color-white);border:1px solid var(--color-line-2);color:var(--color-ink);');
    const exSubj = frO.openSubj.map((r) => ({ label: r.name, style: chipE(S.exS === r.i), pick: () => this.setState({ exS: r.i, exErr: '' }) }));
    const exRes = [['ok', 'Bestanden'], ['no', 'Nicht bestanden']].map((x) => ({ label: x[1], pick: () => this.setState({ exR: x[0], exErr: '' }), style: 'min-height:34px;padding:0 14px;border-radius:12px;font-size:13px;cursor:pointer;font-family:inherit;' + (S.exR === x[0] ? (x[0] === 'ok' ? 'background:var(--color-ok-ink);color:var(--color-white);border:1px solid var(--color-ok-ink);font-weight:600;' : 'background:var(--color-warn-ink);color:var(--color-white);border:1px solid var(--color-warn-ink);font-weight:600;') : 'background:var(--color-white);color:var(--color-ink);border:1px solid var(--color-line-2);') }));
    const exSave = () => {
      const m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(String(S.exD || '').trim());
      if (!m) { this.setState({ exErr: 'Bitte das Datum als TT.MM.JJJJ eintragen.' }); return; }
      if (S.exS === null) { this.setState({ exErr: 'Bitte das Fach wählen.' }); return; }
      if (!S.exR) { this.setState({ exErr: 'Bitte das Ergebnis wählen.' }); return; }
      const iso = m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0');
      const allX = Object.assign({}, S.exExtra || {});
      allX[S.who] = (allX[S.who] || []).concat([[iso, S.exS, S.exR === 'ok' ? 1 : 0]]);
      this.setState({ exExtra: allX, exOpen: false, exS: null, exR: null, exErr: '', toast: 'Eingetragen. Fristen und Sitzungen sind neu berechnet; die Flugschule sieht den Eintrag im Reiter „Schüler“. Im Dummy nur bis zum Neuladen.' });
    };
    const canEx = S.role === 'self' || S.role === 'buero';
    const navStaff = typeof me !== 'undefined' && !!me && /Fluglehrer|leitung|Leitung|Büro/.test(me.role || '');
    return {
      paySatz: S.month === 'okt' ? 'Blockzeit plus Briefingzeit' : this.pilotSatz(),
      navStaff: navStaff, navOffice: S.who === 'BLA',
      persons: persons, roles: roles, me: me, p: p, go: go,
      pers: pers, persNote: persNote, persEdit: set({ toast: 'Im Dummy ohne Wirkung. Name, Geburtsdatum, Kontakt, Notfallkontakt und Rechnungsadresse ändern du und das Büro; Kürzel und Ausbildung pflegt das Büro. Jede Änderung steht im Protokoll.' }),
      crumb: 'Meine Daten',
      canEdit: canEdit, editLabel: self ? 'Kontakt ändern' : 'Nachweise pflegen',
      fakeEdit: set({ toast: self ? 'Du kannst Kontakt und Notfallkontakt ändern. Nachweise pflegt die Flugschulleitung.' : 'Im Dummy ohne Wirkung. Nur die Flugschulleitung pflegt Nachweise.' }),
      docsNote: 'Prüft das Büro, Hochladen unter „Deine Dokumente“', dok: this.dokBuild({ code: S.who, name: p.name, self: true }),
      myFlights: (({
        SNO: [['12.11.', 'Schulung D-EXMB mit JKR · 1:06 h · 5 Ldg', 'bitte bestätigen', 1, '/app/debriefing'], ['10.11.', 'Schulung D-EXMB mit ABG · 1:08 h · 7 Ldg', 'wartet auf das Büro', 0, '/app/debriefings'], ['05.11.', 'Schulung D-EXMC mit ABG · 1:10 h · 7 Ldg', 'vom Büro korrigiert, bitte bestätigen', 1, '/app/bordbuch']],
        PWE: [['12.11.', 'Schulung D-EXMA mit ABG · 1:15 h · 3 Ldg', 'Debriefing folgt', 0, '/app/debriefing'], ['09.11.', 'Schulung D-EXMC mit JKR · 1:25 h · 5 Ldg', 'bestätigt', 0, '/app/debriefings'], ['07.11.', 'Schulung D-EXMC mit ABG · 1:20 h · 3 Ldg', 'bestätigt', 0, '/app/debriefings']],
        TBR: [['09.11.', 'Alleinflug D-EXMA · 0:54 h · 6 Ldg', 'eingetragen', 0, '/app/bordbuch'], ['07.11.', 'Schulung D-EXMA mit OPE · 1:02 h · 7 Ldg', 'bestätigt', 0, '/app/debriefings']],
        LHO: [['11.11.', 'Schulung D-EXMA mit ABG · 1:15 h · 9 Ldg', 'bestätigt', 0, '/app/debriefings'], ['10.11.', 'Schulung D-EXMC mit OPE · 1:25 h · 6 Ldg', 'bestätigt', 0, '/app/debriefings'], ['05.11.', 'Schulung D-EXMA mit ABG · 1:16 h · 8 Ldg', 'bestätigt', 0, '/app/debriefings']],
        FOH: [['08.11.', 'Charter D-EXMB · 1:45 h · 1 Ldg', 'eingetragen', 0, '/app/bordbuch'], ['04.11.', 'Charter D-EXMA · 1:55 h · 2 Ldg', 'eingetragen', 0, '/app/bordbuch']],
        ABG: [['12.11.', 'Schulung PWE auf D-EXMA · 1:15 h', 'Debriefing schreiben', 1, '/app/debriefing'], ['10.11.', 'Schulung SNO auf D-EXMB · 1:08 h', 'wartet auf das Büro', 0, '/app/debriefings'], ['01.11.', 'Charter D-MXMU (privat) · 1:10 h', 'eingetragen', 0, '/app/bordbuch']]
      })[S.who] || [['10.11.', 'Schulungsflug · 1:10 h', 'bestätigt', 0, '/app/debriefing']]).map((f) => ({ date: f[0], text: f[1], st: f[2], href: f[4], stStyle: 'font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;white-space:nowrap;' + (f[3] ? 'background:var(--color-warn-soft);color:var(--color-warn-ink);' : 'background:var(--color-paper);color:var(--color-mute);') })),
      isPilot: !p.office, isOffice: !!p.office, isStudent: ['SNO', 'LHO', 'TBR', 'PWE', 'MKA', 'LUM'].indexOf(S.who) >= 0, isCharter: S.who === 'FOH', isFI: S.who === 'ABG', hasSep: hasSep, sep: sep, sepWin: sepWin, sepRows: sepRows, hTiles: hTiles, hRows: hRows, months: months,
      mins: mins, exercises: exercises, types: types, plan: plan,
      hasPlan: !!PS[S.who], noPlan: isStu && !PS[S.who], noPlanText: 'Für ATPL(A) integriert ist noch kein Ausbildungsplan hinterlegt. Die Flugschule lädt ihn in den Einstellungen hoch.',
      progLabel: (S.who === 'LUM' ? 'ATPL(A) integriert · ATO' : 'PPL(A) · DTO') + ' · gezählt wird die Blockzeit',
      log: this.logBuild(S.who, S.logAll, 'Ein Klick öffnet den Flug mit deinem Debriefing.'), logExp: S.logAll ? 'true' : 'false', logBtn: S.logAll ? 'Weniger anzeigen' : 'Alle anzeigen', toggleLog: () => this.setState({ logAll: !S.logAll }),
      fbShow: !!S.fb && !p.office, fbHas: !p.office, fbAns: S.fb === 'flug' ? 'flug' : 'ueber', fbNew: () => this.setState({ fb: 'flug', toast: '' }), fbCode: S.who, fbOpen: () => this.setState({ fb: true, toast: '' }), fbClose: () => this.setState({ fb: false }),
      showMyFlights: !p.office && !isStu, bill: bill, hasBill: !!bb,
      fr: frO, hasFr: isStu && frO.has,
      exOpen: !!S.exOpen, exExp: S.exOpen ? 'true' : 'false', exBtn: S.exOpen ? 'Schließen' : '+ Prüfung eintragen',
      exToggle: () => (canEx ? this.setState({ exOpen: !S.exOpen, exErr: '', toast: '' }) : this.setState({ toast: 'Prüfungsergebnisse trägt der Schüler selbst ein. Schalte oben auf „Person selbst“.' })),
      exD: S.exD, onExD: (ev) => this.setState({ exD: ev && ev.target ? ev.target.value : '', exErr: '' }), exSubj: exSubj, exRes: exRes, exSave: exSave, exCancel: () => this.setState({ exOpen: false, exErr: '' }), exHasErr: !!S.exErr, exErr: S.exErr,
      planOpen: !!S.planOpen, planExp: S.planOpen ? 'true' : 'false', planBtn: S.planOpen ? 'Plan einklappen' : 'Ganzen Plan anzeigen · 34 Flugstunden', togglePlan: () => this.setState({ planOpen: !S.planOpen }),
      mGo: M(['F08']), mF05: M(['F05', 'F11']), mF07: M(['F07', 'F12']),
      hasToast: !!S.toast, toast: S.toast,
      fragen: S.fragen, toggleFragen: () => this.setState({ fragen: !S.fragen, q: null }),
      fragenLabel: S.fragen ? 'Fragen ausblenden' : 'Fragen einblenden', navLegacy: false, navStd: this.navStd('Meine Daten', ({ BLA: 'Flugschulleitung', ABG: 'Fluglehrerin', FOH: 'Charterpilot' })[S.who] || 'Flugschüler'),
      fragenBtn: 'height:30px;padding:0 12px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;border:1px solid ' + (S.fragen ? 'var(--color-sky-line)' : 'var(--color-night-line)') + ';background:' + (S.fragen ? 'var(--color-sky-600)' : 'transparent') + ';color:var(--color-white);',
      questions: questions
    };
  }

  render() {
    const v = this.renderVals();
    return (
<>
<div className="min-w-0 flex flex-col gap-4.5 seite-voll"><div className="flex flex-wrap items-center gap-4"><div className="w-14 h-14 rounded-full bg-sky-soft text-sky-ink flex items-center justify-center text-[16px] font-semibold">{v.p?.code}</div>
<div className="min-w-0"><div className="text-[13px] text-mute">{v.crumb}</div>
<h1 className="mx-0 mt-0.5 mb-0 text-[26px] sm:text-[30px] font-medium leading-tight tracking-tight">{v.p?.name}</h1>
<div className="flex gap-1.5 mt-1.5 flex-wrap">{liste(v.p?.tags).map((t: any, i0: number) => (<span key={i0} className="text-[12px] py-0.5 px-2 rounded-full bg-well text-ink-2">{t?.t}</span>))}</div></div>
<div className="ml-auto flex flex-wrap items-center gap-2">{v.fbHas ? <><button className="h-10 py-0 px-4 border-0 rounded-xl bg-night text-white text-[14px] font-semibold cursor-pointer inline-flex items-center gap-2" type="button" onClick={v.fbNew}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
Flug eintragen</button></> : null}
{v.canEdit ? <><button className="h-10 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-[13px] cursor-pointer" onClick={v.fakeEdit}>{v.editLabel}</button></> : null}</div></div>
{v.isPilot ? <><section style={css(v.go?.box)}><div className="flex items-center gap-3 flex-wrap"><span style={css(v.go?.iconWrap)}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={v.go?.icon} /></svg></span>
<div className="flex-1 min-w-50"><div className="text-[17px] font-semibold">{v.go?.title}</div>
<div className="text-[13px] mt-0.5">{v.go?.sub}</div></div></div>
<div className="flex flex-col gap-1.5">{liste(v.go?.items).map((w: any, i0: number) => (<div key={i0} style={css(w?.box)}><span style={css(w?.tagStyle)}>{w?.tag}</span>
{" "}
<span className="text-[13px] leading-[1.45]">{w?.text}</span></div>))}</div></section></> : null}
{v.hasToast ? <><div className="text-[12px] text-ink-2 bg-well rounded-xl py-2 px-2.5">{v.toast}</div></> : null}
<div className="flex flex-wrap gap-4.5 items-start zeile-voll zeile-ruhig"><div className="flex-[3_1_520px] min-w-0 flex flex-col gap-4 spalten-2">{v.isStudent ? <><section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-2.5 karte"><div className="flex items-center gap-2 flex-wrap"><span className="text-[15px] font-semibold">{v.log?.title}</span>
<span className="text-[12px] text-mute">{v.log?.summary}</span>
<button className="ml-auto h-9 py-0 px-3.5 border border-sky-600 rounded-xl bg-white text-link text-[13px] font-medium cursor-pointer" type="button" onClick={v.fbOpen}>Flugbuch öffnen</button></div>
<div className="flex flex-col">{liste(v.log?.rows).map((e: any, i0: number) => (<Verweis key={i0} className="text-link hover:text-sky-ink" style={css(e?.row)} href={e?.href}><span className="flex-[0_0_44px] h-12 rounded-xl bg-paper flex flex-col items-center justify-center gap-0.5"><span className="text-[17px] font-semibold leading-[1]">{e?.day}</span>
<span className="text-[11px] text-mute">{e?.mon}</span></span>
{" "}
<span className="flex-[1_1_240px] min-w-0 flex flex-col gap-0.75"><span className="flex items-center gap-2 flex-wrap"><span style={css(e?.kindStyle)}>{e?.kind}</span>
<span className="text-[14px] font-semibold">{e?.title}</span></span>
<span className="text-[13px] text-ink-2">{e?.sub}</span>
<span className="text-[12px] text-mute">{e?.meta}</span>
{e?.hasQuote ? <><span className="text-[12px] text-ink-2 italic border-l-[2px] border-l-line pl-2 whitespace-nowrap overflow-hidden text-ellipsis">{e?.quote}</span></> : null}</span>
{" "}
<span className="flex-[0_0_auto] flex items-center gap-2">{e?.hasRes ? <><span style={css(e?.resStyle)}>{e?.res}</span></> : null}
<span className="text-grey text-[16px]" aria-hidden="true">›</span></span></Verweis>))}
{v.log?.empty ? <><span className="text-[13px] text-mute">Noch keine Flüge oder Einheiten.</span></> : null}</div>
<div className="flex items-center gap-2.5 flex-wrap">{v.log?.hasMore ? <><button className="h-8.5 py-0 px-3 border border-line-2 rounded-xl bg-white text-[13px] cursor-pointer" onClick={v.toggleLog} aria-expanded={v.logExp}>{v.logBtn}</button></> : null}
<span className="text-[12px] text-mute">{v.log?.foot}</span></div></section></> : null}
{v.isPilot ? <><section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-1.5 karte"><div className="flex justify-between items-baseline mb-1"><span className="text-[14px] font-semibold">Lizenzen, Berechtigungen und Medical</span>
<span className="text-[12px] text-mute">{v.docsNote}</span></div>
<div className="overflow-x-auto"><table className="w-full min-w-120 border-collapse text-[13px]"><thead><tr className="text-left text-mute text-[12px]"><th className="font-medium pr-2 pl-0 pt-2 pb-2 border-b border-b-line">Nachweis</th>
<th className="font-medium p-2 border-b border-b-line">Gültig bis</th>
<th className="font-medium pr-0 pl-2 pt-2 pb-2 border-b border-b-line text-right">Stand</th></tr></thead>
<tbody>{liste(v.p?.docs).map((d: any, i0: number) => (<tr key={i0}><td className="pr-2 pl-0 pt-2.5 pb-2.5 border-b border-b-line"><div className="font-medium">{d?.name}</div>
{d?.hasMeta ? <><div className="text-[12px] text-mute mt-0.5">{d?.meta}</div></> : null}</td>
<td className="py-2.5 px-2 border-b border-b-line text-ink-2 whitespace-nowrap">{d?.until}</td>
<td className="pr-0 pl-2 pt-2.5 pb-2.5 border-b border-b-line text-right"><span style={css(d?.pill)}>{d?.state}</span></td></tr>))}</tbody></table></div></section></> : null}
{v.hasSep ? <><section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-3.5 karte"><div className="flex items-center gap-2 flex-wrap"><span className="text-[14px] font-semibold">Erfahrung und Verlängerung</span>
<span className="text-[11px] font-medium py-0.25 px-1.5 rounded-[4px] bg-well text-mute">Idee</span></div>
<div className="grid [grid-template-columns:repeat(auto-fit,_minmax(120px,_1fr))] gap-2.5">{liste(v.sepWin).map((w: any, i0: number) => (<div key={i0} className="bg-paper rounded-xl py-2.5 px-3"><div className="text-[12px] text-mute">{w?.k}</div>
<div className="text-[20px] font-semibold mt-0.5">{w?.v}</div>
<div className="text-[11px] text-mute mt-0.5">{w?.sub}</div></div>))}</div>
<div className="rounded-xl py-3 px-3.5 bg-ok-soft border border-ok-line text-ok-ink flex flex-col gap-1"><span className="text-[14px] font-semibold">{v.sep?.paxTitle}</span>
<span className="text-[13px] leading-[1.45]">{v.sep?.paxSub}</span></div>
<div className="border-t border-t-line pt-3.5 flex flex-col gap-3"><div><div className="text-[15px] font-semibold">{v.sep?.title}</div>
<div className="text-[12px] text-mute mt-0.75 leading-[1.45]">{v.sep?.sub}</div></div>
{liste(v.sepRows).map((r: any, i0: number) => (<div key={i0} className="grid [grid-template-columns:minmax(0,_200px)_minmax(0,_1fr)_150px] items-center gap-3 text-[13px]"><span>{r?.name}</span>
<div className="h-2 rounded-[4px] bg-well overflow-hidden"><div style={css(r?.bar)} /></div>
<div className="text-right"><div className="text-[12px] text-ink-2">{r?.val}</div>
<div style={css(r?.restStyle)}>{r?.rest}</div></div></div>))}
<div className="text-[13px] leading-[1.5] text-ink-2 bg-sky-faint rounded-xl py-2.5 px-3">{v.sep?.forecast}</div>
<div className="flex flex-wrap gap-2"><Verweis className="inline-flex items-center h-9 py-0 px-3.5 rounded-xl bg-night text-white text-[13px] font-medium no-underline" href="/app/buchung">Flug buchen</Verweis>
<Verweis className="inline-flex items-center h-9 py-0 px-3.5 rounded-xl border border-line-2 bg-white text-ink text-[13px] no-underline" href="/app/buchung">Auffrischung mit Fluglehrer buchen</Verweis></div>
<span className="text-[12px] text-mute leading-[1.5]">{v.sep?.alt}</span></div></section></> : null}
{v.showMyFlights ? <><section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-2.5 karte"><div className="flex items-center gap-2"><span className="text-[14px] font-semibold">Meine Flugstunden</span>
<button className="ml-auto h-9 py-0 px-3.5 border border-sky-600 rounded-xl bg-white text-link text-[13px] font-medium cursor-pointer" type="button" onClick={v.fbOpen}>Flugbuch öffnen</button></div>
{liste(v.myFlights).map((f: any, i0: number) => (<Verweis key={i0} className="flex items-center gap-2.5 py-2.5 px-3 border border-line rounded-xl no-underline text-ink text-[13px]" href={f?.href}><span className="flex-[0_0_52px] text-mute">{f?.date}</span>
<span className="flex-1 min-w-0">{f?.text}</span>
<span style={css(f?.stStyle)}>{f?.st}</span>
<span className="text-mute">›</span></Verweis>))}
<span className="text-[12px] text-mute leading-[1.45]">Ein Klick öffnet den Flug mit Zeiten, Landungen und Mängeln; bei Schulungsflügen auch dein Debriefing. Ist etwas falsch, meldest du es dort ans Büro.</span></section></> : null}
{v.isOffice ? <><section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-2 karte"><span className="text-[14px] font-semibold">Deine Rolle: Flugschulleitung</span>
<span className="text-[13px] leading-[1.5] text-ink-2">Du fliegst selbst nicht, deshalb stehen hier keine Lizenzen und kein Flugbuch. Schüler und Charterpiloten mit ihrem Ausbildungsstand findest du unter „Schüler“, dort pflegst du auch Stammdaten und Nachweise.</span>
<Verweis className="text-link hover:text-sky-ink text-[13px]" href="/app/schueler">Zu den Schülern</Verweis></section></> : null}
{v.isStudent ? <><section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-3 karte"><div className="flex items-center gap-2 flex-wrap"><span className="text-[14px] font-semibold">Ausbildungsstand</span>
<span className="ml-auto text-[12px] text-mute">{v.progLabel}</span></div>
{liste(v.mins).map((s: any, i0: number) => (<div key={i0} className="grid [grid-template-columns:minmax(0,_170px)_minmax(0,_1fr)_110px] items-center gap-3 text-[13px]"><span>{s?.name}</span>
<div className="h-2 rounded-[4px] bg-well overflow-hidden"><div style={css(s?.bar)} /></div>
<span className="text-right text-[12px] text-ink-2">{s?.val}</span></div>))}
{v.hasPlan ? <><div className="border-t border-t-line pt-3.5 flex flex-col gap-3.5"><div className="flex items-baseline gap-2 flex-wrap"><span className="text-[14px] font-semibold">Ausbildungsplan</span>
<span className="text-[12px] text-mute">{v.plan?.summary}</span>
<span className="ml-auto text-[11px] font-medium py-0.25 px-1.5 rounded-[4px] bg-well text-mute">Probe-Plan · 45:00 h Blockzeit</span></div>
<div className="flex gap-0.5 items-center" role="img" aria-label={v.plan?.barLabel}>{liste(v.plan?.segs).map((g: any, i0: number) => (<span key={i0} style={css(g?.style)} title={g?.title} />))}</div>
<div className="grid [grid-template-columns:repeat(auto-fit,_minmax(110px,_1fr))] gap-2">{liste(v.plan?.phaseCards).map((c: any, i0: number) => (<div key={i0} style={css(c?.box)}><span className="text-[12px] text-mute">{c?.title}</span>
{" "}
<span className="text-[16px] font-semibold">{c?.count}</span>
<div className="h-1 rounded-[2px] bg-well overflow-hidden"><div style={css(c?.bar)} /></div></div>))}</div>
{v.plan?.hasNext ? <><div style={css(v.plan?.nextBox)}><div className="flex items-center gap-2 flex-wrap"><span style={css(v.plan?.nextTagStyle)}>{v.plan?.nextTag}</span>
<span className="text-[12px]">{v.plan?.nextTime}</span></div>
<span className="text-[15px] font-semibold leading-[1.35]">{v.plan?.nextTitle}</span>
{" "}
{v.plan?.nextHasNote ? <>{" "}
<span className="text-[13px] leading-[1.45]">{v.plan?.nextNote}</span>
{" "}</> : null}</div></> : null}
{v.plan?.hasOtherReps ? <><div className="flex flex-col gap-1.5"><span className="text-[12px] font-semibold text-warn-ink">Außerdem zu wiederholen</span>
{liste(v.plan?.otherReps).map((l: any, i0: number) => (<div key={i0} style={css(l?.row)}><span className="flex-[0_0_24px] font-semibold">{l?.nr}</span>
{" "}
<span className="flex-[1_1_200px] min-w-0 flex flex-col gap-0.25"><span>{l?.t}</span>
<span className="text-[12px]">{l?.note}</span></span>
{" "}
<span style={css(l?.pill)}>{l?.st}</span></div>))}</div></> : null}
<button className="self-start h-9 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-ink text-[13px] cursor-pointer" onClick={v.togglePlan} aria-expanded={v.planExp}>{v.planBtn}</button>
{v.planOpen ? <><div className="flex flex-col gap-2.5"><div className="flex flex-wrap gap-3.5 text-[12px] text-mute"><span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-[3px] bg-ok-soft border border-ok-line" />
bestanden</span>
<span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-[3px] bg-warn-soft border border-warn-line" />
wiederholen</span>
<span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-[3px] bg-white border-[1.5px] border-sky-600" />
als Nächstes</span>
<span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-[3px] bg-white border border-line-2" />
offen</span></div>
{liste(v.plan?.phases).map((ph: any, i0: number) => (<div key={i0} className="flex flex-col gap-1"><div className="flex justify-between text-[11px] font-semibold tracking-[0.04em] text-grey pt-1"><span>{ph?.title}</span>
<span>{ph?.sum}</span></div>
{liste(ph?.rows).map((l: any, i1: number) => (<div key={i1} style={css(l?.row)}><span className="flex-[0_0_24px] font-semibold">{l?.nr}</span>
{" "}
<span className="flex-[1_1_200px] min-w-0 flex flex-col gap-0.25"><span>{l?.t}</span>
{l?.hasNote ? <><span className="text-[12px]">{l?.note}</span></> : null}</span>
{" "}
<span className="flex-[0_0_auto] text-[12px] whitespace-nowrap">{l?.time}</span>
{" "}
{l?.hasSt ? <><span style={css(l?.pill)}>{l?.st}</span></> : null}</div>))}</div>))}</div></> : null}
<span className="text-[12px] text-mute leading-[1.45]">Ob eine Flugstunde bestanden ist, legt der Fluglehrer beim Abzeichnen fest. Zu wiederholende Flugstunden schlägt ClearDeck bei der nächsten Buchung zuerst vor. Jede Flugschule hinterlegt ihren eigenen Plan.</span></div></> : null}
{v.noPlan ? <><div className="border-t border-t-line pt-3 text-[13px] text-mute leading-[1.45]">{v.noPlanText}</div></> : null}</section></> : null}
{v.hasFr ? <><section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-1 karte"><div className="flex items-center gap-2 flex-wrap mb-1.5"><span className="text-[15px] font-semibold">Fristen</span>
<span className="text-[12px] text-mute">{v.fr?.courseLine}</span></div>
{liste(v.fr?.items).map((f: any, i0: number) => (<div key={i0} className="grid [grid-template-columns:minmax(0,_1fr)_auto] gap-y-1.5 gap-x-3 items-center py-2.5 px-0 border-t border-t-line"><span className="flex flex-col gap-0.5 min-w-0"><span className="text-[14px] font-medium">{f?.label}</span>
<span className="text-[12px] text-mute leading-[1.4]">{f?.rule}</span></span>
<span className="flex flex-col gap-0.75 items-end"><span className="text-[13px] font-semibold whitespace-nowrap">{f?.until}</span>
<span style={css(f?.pill)}>{f?.left}</span></span>
{f?.hasBar ? <><div className="[grid-column:1_/_-1] h-1.5 rounded-[3px] bg-well overflow-hidden"><div style={css(f?.bar)} /></div></> : null}
{f?.hasSrc ? <><span className="[grid-column:1_/_-1] text-[12px] text-info-ink">{f?.src}</span></> : null}</div>))}
<div className="border-t border-t-line pt-3 flex flex-col gap-2.5"><div className="flex items-center gap-2 flex-wrap"><span className="text-[13px] font-semibold">Theorieprüfungen</span>
<span className="text-[12px] text-mute">{v.fr?.examLine}</span>
<button className="ml-auto h-8.5 py-0 px-3 border border-line-2 rounded-xl bg-white text-[13px] cursor-pointer" onClick={v.exToggle} aria-expanded={v.exExp}>{v.exBtn}</button></div>
{v.exOpen ? <><div className="flex flex-col gap-3 p-3.5 rounded-xl bg-paper border border-line"><label className="flex flex-col gap-1 text-[12px] text-mute">Datum der Prüfung
<input className="h-9.5 max-w-45 border border-line-2 rounded-xl py-0 px-2.5 text-[14px] text-ink bg-white" type="text" value={v.exD ?? ""} onChange={v.onExD} placeholder="TT.MM.JJJJ" /></label>
<div className="flex flex-col gap-1.5"><span className="text-[12px] text-mute">Fach</span>
<div className="flex flex-wrap gap-1.5">{liste(v.exSubj).map((o: any, i0: number) => (<button key={i0} style={css(o?.style)} onClick={o?.pick}>{o?.label}</button>))}</div></div>
<div className="flex flex-col gap-1.5"><span className="text-[12px] text-mute">Ergebnis</span>
<div className="flex flex-wrap gap-1.5">{liste(v.exRes).map((o: any, i0: number) => (<button key={i0} style={css(o?.style)} onClick={o?.pick}>{o?.label}</button>))}</div></div>
{v.exHasErr ? <><span className="text-[12px] text-bad-ink">{v.exErr}</span></> : null}
<div className="flex gap-2 flex-wrap"><button className="h-9.5 py-0 px-4 border-0 rounded-xl bg-night text-white text-[13px] font-medium cursor-pointer" onClick={v.exSave}>Speichern</button>
<button className="h-9.5 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-[13px] cursor-pointer" onClick={v.exCancel}>Abbrechen</button></div></div></> : null}
<div className="flex flex-wrap gap-1.5 items-center">{liste(v.fr?.subj).map((s: any, i0: number) => (<span key={i0} style={css(s?.style)}>{s?.t}</span>))}
{v.fr?.hasOpenMore ? <><span className="text-[12px] text-mute">{v.fr?.openMore}</span></> : null}</div>
<span className="text-[12px] text-mute leading-[1.45]">Trag jedes Prüfungsergebnis hier ein. Dann rechnet ClearDeck die Fristen für dich und die Flugschule aus. Fristen warnen nur; Erinnerungen kommen 90, 60, 30, 14 und 7 Tage vorher.</span></div></section></> : null}
{v.hasBill ? <><section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-3 karte"><div className="flex items-baseline gap-2 flex-wrap"><span className="text-[15px] font-semibold">Meine Abrechnung</span>
<span className="text-[12px] text-mute">Rechnung monatlich per E-Mail, bezahlt wird per Überweisung</span>
<Verweis className="text-link hover:text-sky-ink ml-auto text-[13px] font-medium" href="/app/meine-abrechnung">Alle Positionen ›</Verweis></div>
<div className="grid [grid-template-columns:repeat(auto-fit,_minmax(150px,_1fr))] gap-2.5">{liste(v.bill?.tiles).map((t: any, i0: number) => (<div key={i0} style={css(t?.box)}><span className="text-[12px] text-mute">{t?.k}</span>
{" "}
<span className="text-[18px] font-semibold">{t?.v}</span>
{" "}
<span className="text-[11px] text-mute leading-[1.4]">{t?.sub}</span></div>))}</div>
{v.bill?.hasProg ? <><Verweis className="flex items-center gap-3 flex-wrap py-3 px-3.5 rounded-xl bg-info-soft border border-dashed border-info-line no-underline text-ink" href="/app/meine-abrechnung"><span className="flex gap-1.5 flex-wrap"><span className="text-[10px] font-bold tracking-[0.04em] py-0.5 px-1.5 rounded-[4px] border border-dashed border-info bg-info-soft text-info-ink">IDEE</span>
<span className="text-[10px] font-bold tracking-[0.04em] py-0.5 px-1.5 rounded-[4px] bg-warn-soft text-warn-ink">SCHÄTZUNG</span></span>
<span className="flex-[1_1_200px] text-[14px]">Bis zur PPL(A) noch etwa{" "}
<span className="font-semibold">{v.bill?.prog}</span></span>
<span className="text-grey text-[16px]" aria-hidden="true">›</span></Verweis></> : null}
{v.bill?.hasNote ? <><span className="text-[12px] text-mute leading-[1.45]">{v.bill?.note}</span></> : null}</section></> : null}
{v.isCharter ? <><section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-2.5 karte"><div className="flex items-center gap-2"><span className="text-[14px] font-semibold">Einweisungen je Muster</span></div>
{liste(v.types).map((t: any, i0: number) => (<div key={i0} className="flex justify-between items-center gap-2.5 py-2.5 px-0 border-t border-t-line"><div className="min-w-0"><div className="text-[14px] font-medium">{t?.name}</div>
<div className="text-[12px] text-mute">{t?.meta}</div></div>
<span style={css(t?.pill)}>{t?.state}</span></div>))}</section></> : null}
{v.isFI ? <><section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-3 karte"><div className="flex items-center gap-2 flex-wrap"><span className="text-[14px] font-semibold">Stundenübersicht</span>
<div className="ml-auto flex gap-0.5 bg-well p-0.75 rounded-xl" role="group" aria-label="Monat">{liste(v.months).map((m: any, i0: number) => (<button key={i0} style={css(m?.style)} onClick={m?.pick}>{m?.label}</button>))}</div></div>
<div className="grid [grid-template-columns:repeat(auto-fit,_minmax(130px,_1fr))] gap-2.5">{liste(v.hTiles).map((t: any, i0: number) => (<div key={i0} style={css(t?.box)}><div className="text-[12px] text-mute">{t?.k}</div>
<div className="text-[20px] font-semibold mt-0.5">{t?.v}</div>
<div className="text-[11px] text-mute mt-0.5">{t?.sub}</div></div>))}</div>
<div className="overflow-x-auto"><table className="w-full min-w-160 border-collapse text-[13px]"><thead><tr className="text-left text-mute text-[12px]"><th className="font-medium pr-2 pl-0 pt-2 pb-2 border-b border-b-line">Datum</th>
<th className="font-medium p-2 border-b border-b-line">Art</th>
<th className="font-medium p-2 border-b border-b-line">Flugzeug</th>
<th className="font-medium p-2 border-b border-b-line text-right">Flug</th>
<th className="font-medium p-2 border-b border-b-line text-right">Block</th>
<th className="font-medium p-2 border-b border-b-line text-right">Briefing</th>
<th className="font-medium p-2 border-b border-b-line text-right">Gesamt</th>
<th className="font-medium pr-0 pl-2 pt-2 pb-2 border-b border-b-line text-right">Stand</th></tr></thead>
<tbody>{liste(v.hRows).map((r: any, i0: number) => (<tr key={i0}><td className="pr-2 pl-0 pt-2.25 pb-2.25 border-b border-b-line whitespace-nowrap font-medium">{r?.date}</td>
<td className="py-2.25 px-2 border-b border-b-line">{r?.art}</td>
<td className="py-2.25 px-2 border-b border-b-line whitespace-nowrap text-ink-2">{r?.ac}</td>
<td className="py-2.25 px-2 border-b border-b-line text-right">{r?.flug}</td>
<td className="py-2.25 px-2 border-b border-b-line text-right">{r?.block}</td>
<td className="py-2.25 px-2 border-b border-b-line text-right">{r?.brief}</td>
<td className="py-2.25 px-2 border-b border-b-line text-right font-semibold">{r?.total}</td>
<td className="pr-0 pl-2 pt-2.25 pb-2.25 border-b border-b-line text-right"><span style={css(r?.pill)}>{r?.state}</span></td></tr>))}</tbody></table></div>
<span className="text-[12px] text-mute leading-[1.5]">{"Nur Stunden, keine Beträge. Bezahlt wird "}{v.paySatz}; die Briefingzeit (vor und nach dem Flug zusammen) trägst du bei jedem Flug selbst ein. Unbestätigte Einträge können sich noch ändern. Briefingzeit gibt es nur bei Schulungs-, Rund- und Schnupperflügen, nicht bei Alleinflug und Charter. Jeder Pilot und Fluglehrer sieht seine eigene Übersicht, das Büro sieht alle.</span></section></> : null}</div>
<div className="flex-[1_1_320px] min-w-0 flex flex-col gap-4">{v.isPilot ? <><section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-3 karte"><span className="text-[14px] font-semibold">Flugbuch</span>
<div className="grid [grid-template-columns:repeat(2,_minmax(0,_1fr))] gap-2.5">{liste(v.p?.totals).map((t: any, i0: number) => (<div key={i0} className="bg-paper rounded-xl py-2.5 px-3"><div className="text-[12px] text-mute">{t?.k}</div>
<div className="text-[20px] font-semibold mt-0.5">{t?.v}</div></div>))}</div>
<div className="text-[12px] text-mute leading-[1.45]">{v.p?.prior}</div>
<button className="h-12 border-0 rounded-xl bg-night text-white text-[15px] font-semibold cursor-pointer" type="button" onClick={v.fbOpen}>Flugbuch öffnen</button>
<button className="h-11 border border-sky-600 rounded-xl bg-sky-soft text-sky-ink text-[14px] font-semibold cursor-pointer" type="button" onClick={v.fbNew}>+ Flug eintragen</button>
<span className="text-[12px] text-mute leading-[1.45]">Was gerade zählt, alle Flüge und die Karte deiner Strecken.</span></section></> : null}
{v.isPilot ? <><section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-3 karte" ref={v.dok?.box}><div className="flex items-baseline gap-y-1 gap-x-2 flex-wrap"><span className="text-[14px] font-semibold">{v.dok?.title}</span>
<span className="text-[12px] text-mute">{v.dok?.count}</span>
<span className="ml-auto text-[11px] font-medium py-0.25 px-1.5 rounded-[4px] bg-sky-soft text-sky-ink">{v.dok?.badge}</span></div>
<div className="grid [grid-template-columns:minmax(0,_1fr)] gap-y-0 gap-x-7">{liste(v.dok?.rows).map((x: any, i0: number) => (<div key={i0} className="flex items-center gap-2.5 py-2 px-0 border-t border-t-line"><span style={css(x?.tile)} aria-hidden="true">{x?.ext}</span>
<span className="flex-1 min-w-0 flex flex-col gap-0.5"><span className="text-[13px] font-medium leading-[1.3]">{x?.name}</span>
<span className="text-[12px] text-mute leading-[1.35]"><span style={css(x?.style)}>{x?.until}</span>
{x?.info}</span>
{x?.hasPend ? <><span className="text-[12px] font-semibold text-info-ink leading-[1.35]">{x?.pend}</span></> : null}</span>
<button style={css(x?.btn)} onClick={x?.pick} aria-label={x?.aria}>{x?.cta}</button></div>))}</div>
{v.dok?.chk?.has ? <><div className="flex flex-col gap-2.5 p-3.5 border border-info-line rounded-xl bg-info-soft"><span className="flex flex-col gap-0.75"><span className="text-[14px] font-semibold leading-[1.35]">{v.dok?.chk?.title}</span>
<span className="text-[13px] text-ink-2">{v.dok?.chk?.text}</span></span>
{v.dok?.chk?.sens ? <><span className="text-[12px] leading-[1.45] text-ink-2">Nach dem Prüfen muss die Kopie nicht bleiben. Gespeichert wird dann nur, bis wann das Dokument gültig ist.</span></> : null}
<div className="flex gap-2 flex-wrap"><button className="min-h-9 py-0 px-3.5 border border-night rounded-xl bg-night text-white text-[13px] font-medium cursor-pointer" onClick={v.dok?.chk?.ok}>{v.dok?.chk?.okLabel}</button>
{v.dok?.chk?.sens ? <><button className="min-h-9 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-ink text-[13px] cursor-pointer" onClick={v.dok?.chk?.keep}>Bestätigen, Kopie behalten</button></> : null}
<button className="min-h-9 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-ink text-[13px] cursor-pointer" onClick={v.dok?.chk?.view}>Datei ansehen</button>
<button className="min-h-9 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-ink text-[13px] cursor-pointer" onClick={v.dok?.chk?.back}>Zurückgeben</button></div></div></> : null}
{v.dok?.up?.closed ? <><button className="w-full flex items-center gap-3 p-3.5 border-[1.5px] border-dashed border-sky-line rounded-xl bg-sky-faint text-sky-ink text-left cursor-pointer" onClick={v.dok?.up?.start}><svg className="flex-[0_0_22px]" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4" /></svg>
<span className="min-w-0 flex flex-col gap-0.75"><span className="text-[13px] font-semibold">Dokument hochladen</span>
<span className="text-[12px] leading-[1.4] text-ink-2">{v.dok?.hint}</span></span></button></> : null}
{v.dok?.up?.open ? <><div className="flex flex-col gap-3 p-3.5 border border-sky-line rounded-xl bg-sky-faint"><div className="flex flex-col gap-1.5"><span className="text-[12px] font-medium text-ink-2">Welches Dokument?</span>
<div className="flex flex-wrap gap-1.5">{liste(v.dok?.up?.kinds).map((k: any, i0: number) => (<button key={i0} style={css(k?.style)} onClick={k?.pick} aria-pressed={k?.on}>{k?.label}</button>))}</div></div>
{v.dok?.up?.sens ? <><div className="flex flex-col gap-1.5">{v.dok?.up?.hasModes ? <><div className="self-start flex flex-wrap gap-1 bg-well p-0.75 rounded-xl" role="group" aria-label="Wie ablegen?">{liste(v.dok?.up?.modes).map((m: any, i0: number) => (<button key={i0} style={css(m?.style)} onClick={m?.pick} aria-pressed={m?.on}>{m?.label}</button>))}</div></> : null}
<span className="text-[12px] leading-[1.45] text-ink-2">{v.dok?.up?.sensText}</span></div></> : null}
<div className="grid [grid-template-columns:repeat(auto-fit,_minmax(210px,_1fr))] gap-3 [align-items:end]"><label className="flex flex-col gap-1.5 text-[12px] font-medium text-ink-2"><span>Gültig bis (leer lassen, wenn unbefristet)</span>
<input className="w-full h-11 border border-line-2 rounded-xl py-0 px-2.5 text-[14px] text-ink bg-white" type="text" inputMode="numeric" value={v.dok?.up?.until ?? ""} onChange={v.dok?.up?.onUntil} placeholder="TT.MM.JJJJ" /></label>
{v.dok?.up?.needFile ? <><button style={css(v.dok?.up?.fileStyle)} onClick={v.dok?.up?.pickFile}>{v.dok?.up?.fileText}</button></> : null}</div>
<div className="flex gap-2 flex-wrap"><button style={css(v.dok?.up?.saveStyle)} onClick={v.dok?.up?.save}>{v.dok?.up?.saveLabel}</button>
<button className="min-h-9 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-ink text-[13px] cursor-pointer" onClick={v.dok?.up?.cancel}>Abbrechen</button></div></div></> : null}
{v.dok?.hasMsg ? <><div className="text-[12px] text-ink-2 bg-well rounded-xl py-2 px-2.5 leading-[1.45]" role="status">{v.dok?.msg}</div></> : null}
<span className="text-[12px] text-mute leading-[1.45]">{v.dok?.foot}</span></section></> : null}
<section className="bg-white border border-line rounded-2xl p-4.5 flex flex-col gap-3.5 karte"><div className="flex items-center justify-between gap-2"><span className="text-[14px] font-semibold">Persönliche Daten</span>
<button className="min-h-8 py-0 px-3 border border-line-2 rounded-xl bg-white text-[13px] cursor-pointer" onClick={v.persEdit}>Ändern</button></div>
{liste(v.pers).map((g: any, i0: number) => (<div key={i0} className="flex flex-col gap-1.5"><span className="text-[11px] font-semibold tracking-[0.04em] text-grey">{g?.title}</span>
{liste(g?.rows).map((c: any, i1: number) => (<div key={i1} className="flex justify-between items-baseline gap-2.5 text-[13px]"><span className="text-mute flex-[0_0_auto]">{c?.k}</span>
<span className="text-right inline-flex items-baseline gap-1.5 flex-wrap justify-end"><span>{c?.v}</span>
{c?.office ? <><span className="text-[10px] font-semibold py-0.25 px-1.5 rounded-[4px] bg-well text-mute whitespace-nowrap">nur Büro</span></> : null}</span></div>))}</div>))}
<div className="text-[12px] text-mute leading-[1.45]">{v.persNote}</div></section></div></div></div>
{v.fbShow ? <><Flugbuch code={v.fbCode} readonly={false} ansicht={v.fbAns} onClose={v.fbClose} /></> : null}
</>
    );
  }
}
