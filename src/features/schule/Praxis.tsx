// @ts-nocheck – Prototyp-Logik aus den Entwürfen, bewusst ohne strenge Typen
"use client";

import { Fragment } from "react";
import { css, istEng, liste } from "./Seite";
import { Verweis } from "./Verweis";
import { Gemeinsam } from "./gemeinsam";
import { Pfeil } from "./Felder";
import Fragen from "./Fragen";

export default class Praxis extends Gemeinsam {
  constructor(props) {
    super(props);
    this.state = { ich: this.rolleVon('SNO', { SNO: 'SNO', PWE: 'PWE' }), role: this.rolleVon('schueler', { buero: 'buero', fi: 'fi', schueler: 'schueler' }), stu: this.wahlVon('SNO', ['SNO', 'LHO', 'TBR', 'PWE']), sel: null, ph: {}, open: {}, ready: { SNO: false, LHO: true, TBR: false, PWE: true }, ein: {}, plan: false, stoff: false, toast: '' };
  }

  zeichnung(k) {
    // Zeichnungen der Praxis-Seite: kleine Bilder je Manöver und große Skizzen je Flugstunde (beginnen mit „S“). Gibt Adresse, Breite, Höhe und Beschreibung zurück.
    this._z = this._z || {};
    if (this._z[k]) return this._z[k];
    const T = '#0369a1', A = '#b45309', R = '#dc2626', G = '#5b6b80', K = '#334258', GR = '#059669', HI = '#E9F1F8', BO = '#E6EEDF', HB = '#C9D8BC';
    // Grundformen
    const ln = (x1, y1, x2, y2, c, w, d) => '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (c || G) + '" stroke-width="' + (w || 1.5) + '" stroke-linecap="round"' + (d ? ' stroke-dasharray="' + d + '"' : '') + '/>';
    const pa = (d, c, w, f, da) => '<path d="' + d + '" fill="' + (f || 'none') + '" stroke="' + (c || T) + '" stroke-width="' + (w === undefined ? 2.5 : w) + '" stroke-linecap="round" stroke-linejoin="round"' + (da ? ' stroke-dasharray="' + da + '"' : '') + '/>';
    const re = (x, y, w, h, f, r, s) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 0) + '" fill="' + f + '"' + (s ? ' stroke="' + s + '" stroke-width="1.5"' : '') + '/>';
    const ci = (x, y, r, f, s, w) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (f || A) + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 2) + '"' : '') + '/>';
    const tx = (x, y, s, o) => { const q = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + (q.s || 11) + '" fill="' + (q.c || K) + '"' + (q.b ? ' font-weight="600"' : '') + (q.a ? ' text-anchor="' + q.a + '"' : '') + '>' + s + '</text>'; };
    const M = { a: 'middle' }, E = { a: 'end' };
    // Pfeilspitze, Winkel 0 = rechts, 90 = unten
    const sp = (x, y, w, c, g) => '<polygon points="0,0 -10,-5 -10,5" fill="' + (c || T) + '" transform="translate(' + x + ' ' + y + ') rotate(' + w + ') scale(' + (g || 1) + ')"/>';
    const pf = (x1, y1, x2, y2, c, w, d) => { const a = Math.atan2(y2 - y1, x2 - x1); return ln(x1, y1, x2 - 7 * Math.cos(a), y2 - 7 * Math.sin(a), c || T, w || 2, d) + sp(x2, y2, a * 180 / Math.PI, c || T, 0.9); };
    // Flugzeug von der Seite (Nase rechts), n = Nase hoch in Grad, f = Klappen
    const fs = (x, y, n, g, f, c) => '<g transform="translate(' + x + ' ' + y + ') rotate(' + (-(n || 0)) + ') scale(' + (g || 1) + ')">'
      + '<path d="M-41,-3 L-12,-9 L-5,-13 L10,-13 L17,-5 L30,-3 Q35,1 30,5 L14,8 L-8,7 L-41,0 Z" fill="' + (c || T) + '"/><path d="M-40,-3 L-46,-18 L-38,-18 L-27,-6 Z" fill="' + (c || T) + '"/>'
      + '<path d="M-3,-11 L9,-11 L14,-5 L-3,-5 Z" fill="#ffffff" opacity="0.85"/><path d="M-48,-2 L-31,-2" stroke="' + (c || T) + '" stroke-width="3" stroke-linecap="round"/>'
      + '<path d="M-10,-14.5 L15,-14.5" stroke="#075985" stroke-width="4" stroke-linecap="round"/>' + (f ? '<path d="M-9,-14 L-19,' + (-14 + f / 2.6) + '" stroke="' + A + '" stroke-width="3.5" stroke-linecap="round"/>' : '')
      + '<path d="M35,-9 L35,11" stroke="#8794a7" stroke-width="2" stroke-linecap="round"/><path d="M22,6 L24,12 M-3,7 L-6,12" stroke="' + G + '" stroke-width="2"/><circle cx="24" cy="14" r="3.4" fill="#0b1626"/><circle cx="-6" cy="14.5" r="4" fill="#0b1626"/></g>';
    // Flugzeug von oben, Kurs 0 = nach oben
    const fo = (x, y, w, g, c) => '<g transform="translate(' + x + ' ' + y + ') rotate(' + (w || 0) + ') scale(' + (g || 1) + ')"><path d="M0,-28 Q5,-25 5,-15 L4,8 L2,27 L-2,27 L-4,8 L-5,-15 Q-5,-25 0,-28 Z" fill="' + (c || T) + '"/><rect x="-36" y="-13" width="72" height="10" rx="3" fill="' + (c || T) + '"/><rect x="-13" y="21" width="26" height="6" rx="2.5" fill="' + (c || T) + '"/><path d="M-9,-29 L9,-29" stroke="#8794a7" stroke-width="2" stroke-linecap="round"/></g>';
    // Flugzeug von hinten, q = Querlage nach rechts
    const fh = (x, y, q, g) => '<g transform="translate(' + x + ' ' + y + ') rotate(' + (q || 0) + ') scale(' + (g || 1) + ')"><path d="M-54,-9 L54,-9" stroke="' + T + '" stroke-width="5" stroke-linecap="round"/><path d="M-6,5 L-28,-8 M6,5 L28,-8" stroke="' + T + '" stroke-width="1.8"/><ellipse cx="0" cy="0" rx="8.5" ry="11" fill="' + T + '"/><path d="M0,-6 L0,-28" stroke="#075985" stroke-width="3.5" stroke-linecap="round"/><path d="M-17,-4 L17,-4" stroke="#075985" stroke-width="3" stroke-linecap="round"/><path d="M-5,9 L-13,17 M5,9 L13,17" stroke="' + G + '" stroke-width="2"/><rect x="-15.5" y="15" width="4" height="8" rx="1.5" fill="#0b1626"/><rect x="11.5" y="15" width="4" height="8" rx="1.5" fill="#0b1626"/></g>';
    const himmel = (w, h, b) => re(0, 0, w, h, HI) + re(0, b, w, h - b, BO) + ln(0, b, w, b, HB, 1.5);
    const bahn = (x, y, w, h) => re(x, y, w, h, G, 2) + ln(x + 10, y + h / 2, x + w - 10, y + h / 2, '#ffffff', 2, '9 7');
    const wind = (x, y, w, s) => '<g transform="translate(' + x + ' ' + y + ') rotate(' + w + ')">' + ln(-16, 0, 8, 0, '#5b78b8', 2.5) + sp(16, 0, 0, '#5b78b8') + '</g>' + (s === 0 ? '' : tx(x, y + (Math.abs(w % 180) > 45 ? 32 : 18), 'Wind', { a: 'middle', c: '#2b4478' }));
    // Blick durch die Scheibe: h = Horizont über der Haube, q = Querlage
    let nr = 0;
    const blick = (x, y, w, h, ho, q, s) => { const id = 'c' + k + (nr++), cx = x + w / 2, cy = y + h * 0.62 - ho; return '<clipPath id="' + id + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8"/></clipPath><g clip-path="url(#' + id + ')">' + re(x, y, w, h, '#DCE9F5') + '<g transform="rotate(' + (-(q || 0)) + ' ' + cx + ' ' + cy + ')">' + re(cx - w, cy, w * 2, h * 2, '#DDE8D2') + ln(cx - w, cy, cx + w, cy, '#8FA57C', 2) + '</g><path d="M' + (x - 4) + ',' + (y + h + 4) + ' L' + (x - 4) + ',' + (y + h * 0.86) + ' Q' + cx + ',' + (y + h * 0.52) + ' ' + (x + w + 4) + ',' + (y + h * 0.86) + ' L' + (x + w + 4) + ',' + (y + h + 4) + ' Z" fill="#334258"/>' + ci(cx, y + h * 0.62, 2.5, A) + '</g>' + '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8" fill="none" stroke="#8794a7" stroke-width="2"/>' + (s ? tx(cx, y + h + 15, s, M) : ''); };
    const folge = (L, y) => { const w = (240 - 16 - (L.length - 1) * 14) / L.length; return L.map((l, i) => { const x = 8 + i * (w + 14), z = l.split('|'); return re(x, y, w, 40, i === 0 ? T : '#e0f2fe', 8, i === 0 ? T : '#a5d8f5') + z.map((q, j) => tx(x + w / 2, y + (z.length > 1 ? 17 : 24) + j * 13, q, { a: 'middle', c: i === 0 ? '#ffffff' : '#075985', b: 1, s: 10.5 })).join('') + (i < L.length - 1 ? sp(x + w + 12, y + 20, 0, A, 0.9) : ''); }).join(''); };
    const liste = (L, x, y, st) => L.map((l, i) => re(x, y + i * (st || 21), 14, 14, '#e0f2fe', 3, T) + pa('M' + (x + 3) + ',' + (y + 7 + i * (st || 21)) + ' l3,3.5 l5,-7', T, 2) + tx(x + 21, y + 11.5 + i * (st || 21), l)).join('');
    const funk = (x, y, w, L) => pa('M' + (x + 8) + ',' + y + ' h' + (w - 16) + ' q8,0 8,8 v' + (L.length * 14 + 2) + ' q0,8 -8,8 h' + (-(w - 40)) + ' l-12,11 v-11 h-12 q-8,0 -8,-8 v' + (-(L.length * 14 + 2)) + ' q0,-8 8,-8 z', T, 1.8, '#f3faff') + L.map((l, i) => tx(x + 10, y + 17 + i * 14, l)).join('');
    const haken = (x, y) => ci(x, y, 9, GR) + pa('M' + (x - 4) + ',' + y + ' l3,3.5 l5.5,-7', '#ffffff', 2.2);
    const kreuz = (x, y) => ci(x, y, 9, R) + pa('M' + (x - 3.5) + ',' + (y - 3.5) + ' l7,7 M' + (x + 3.5) + ',' + (y - 3.5) + ' l-7,7', '#ffffff', 2.2);
    const runde = (x, y, w, h) => 'M' + (x + w * 0.62) + ',' + (y + h) + ' H' + (x + w - 14) + ' Q' + (x + w) + ',' + (y + h) + ' ' + (x + w) + ',' + (y + h - 14) + ' V' + (y + 14) + ' Q' + (x + w) + ',' + y + ' ' + (x + w - 14) + ',' + y + ' H' + (x + 14) + ' Q' + x + ',' + y + ' ' + x + ',' + (y + 14) + ' V' + (y + h - 14) + ' Q' + x + ',' + (y + h) + ' ' + (x + 14) + ',' + (y + h) + ' H' + (x + w * 0.36);
    const kreis = (x, y, r) => ci(x, y, r, '#ffffff', '#334258', 3);
    const horiz = (x, y, r, n, q) => { const id = 'h' + k + (nr++); return '<clipPath id="' + id + '"><circle cx="' + x + '" cy="' + y + '" r="' + r + '"/></clipPath><g clip-path="url(#' + id + ')"><g transform="rotate(' + (-(q || 0)) + ' ' + x + ' ' + y + ')">' + re(x - 2 * r, y - 3 * r + (n || 0), 4 * r, 3 * r, '#5b78b8') + re(x - 2 * r, y + (n || 0), 4 * r, 3 * r, '#A98457') + ln(x - 2 * r, y + (n || 0), x + 2 * r, y + (n || 0), '#ffffff', 2) + '</g></g>' + ci(x, y, r, 'none', '#334258', 3) + ln(x - r * 0.55, y, x - r * 0.18, y, A, 3) + ln(x + r * 0.18, y, x + r * 0.55, y, A, 3) + ci(x, y, 2, A); };
    const haus = (x, y) => re(x, y - 8, 12, 8, '#C98F6B') + '<polygon points="' + (x - 2) + ',' + (y - 8) + ' ' + (x + 6) + ',' + (y - 15) + ' ' + (x + 14) + ',' + (y - 8) + '" fill="#8A4B2A"/>';
    const baum = (x, y) => ln(x, y, x, y - 7, '#7A5B3A', 2.5) + ci(x, y - 12, 7, '#6F9A5B');
    const wolke = (x, y, g) => '<g transform="translate(' + x + ' ' + y + ') scale(' + (g || 1) + ')" fill="#C3CAD3"><circle cx="-16" cy="2" r="11"/><circle cx="0" cy="-5" r="15"/><circle cx="17" cy="1" r="12"/><rect x="-27" y="1" width="56" height="12" rx="6"/></g>';

    // Zeitprofil einer Flugstunde: [Text oben, Höhe 0–1, Text unten]
    const ablauf = (L) => { const n = L.length, dx = 500 / (n - 1), P = L.map((l, i) => [30 + i * dx, 178 - l[1] * 96]); let d = 'M' + P[0][0] + ',' + P[0][1]; for (let i = 1; i < n; i++) d += ' C' + (P[i - 1][0] + dx * 0.45) + ',' + P[i - 1][1] + ' ' + (P[i][0] - dx * 0.45) + ',' + P[i][1] + ' ' + P[i][0] + ',' + P[i][1]; return himmel(560, 230, 186) + pa(d, T, 3) + P.map((p, i) => { const z = L[i][0].split('|'), rand = i === 0 || i === n - 1, up = rand ? 204 : p[1] - 14 - (z.length - 1) * 13, a = i === 0 ? 'start' : (i === n - 1 ? 'end' : 'middle'), x = i === 0 ? 10 : (i === n - 1 ? 550 : p[0]); return ci(p[0], p[1], 10, T) + tx(p[0], p[1] + 4, String(i + 1), { a: 'middle', c: '#ffffff', b: 1 }) + z.map((q, j) => tx(x, up + j * 13, q, { a: a, b: j === 0, c: j === 0 ? '#0b1626' : K })).join('') + (L[i][2] && !rand ? tx(x, 206, L[i][2], { a: a, c: G }) : ''); }).join(''); };

    const B = {
      // ---------- Am Boden
      rund: () => ['Rundgang um das Flugzeug', re(0, 0, 240, 130, '#edf1f7') + fo(120, 66, 0, 1.35) + pa('M120,14 C190,10 206,60 190,92 C172,124 68,124 50,92 C34,60 50,10 112,14', A, 2, 'none', '5 5') + sp(114, 14, 2, A) + [[120, 14, 1], [193, 62, 2], [120, 117, 3], [47, 62, 4]].map((p) => ci(p[0], p[1], 9, A) + tx(p[0], p[1] + 4, p[2], { a: 'middle', c: '#ffffff', b: 1 })).join('')],
      rollen: () => ['Rollen auf der gelben Linie', re(0, 0, 240, 130, BO) + pa('M-10,96 H120 Q168,96 168,48 V-10', '#8794a7', 44) + pa('M-10,96 H120 Q168,96 168,48 V-10', '#F0C030', 2.5) + fo(92, 96, 90, 0.72) + pf(136, 95, 160, 78, A) + tx(16, 28, 'Schritttempo', { b: 1 }) + tx(16, 43, 'mit den Füßen lenken')],
      ruder: () => ['Wirkung der Ruder', re(0, 0, 240, 130, HI) + fs(120, 70, 0, 1.6) + pf(182, 62, 182, 26, A) + pf(182, 78, 182, 112, A) + tx(230, 24, 'ziehen', E) + tx(230, 122, 'drücken', E) + pf(52, 60, 52, 90, G) + tx(10, 122, 'Höhenruder am Heck', { c: G })],
      hebel: () => ['Leistung, Trimmung und Klappen', re(0, 0, 240, 130, '#f3f6fb') + re(18, 20, 58, 72, '#334258', 8) + ln(47, 78, 47, 40, '#8794a7', 5) + ci(47, 38, 10, '#0b1626', '#8794a7') + re(96, 20, 48, 72, '#334258', 8) + re(110, 28, 20, 56, '#8794a7', 6) + [36, 46, 56, 66, 76].map((y) => ln(111, y, 129, y, '#334258', 2)).join('') + re(164, 20, 58, 72, '#334258', 8) + ln(180, 30, 180, 82, '#8794a7', 3) + re(172, 44, 30, 9, '#ffffff', 3) + tx(210, 36, '0°', { a: 'middle', c: '#ffffff', s: 9 }) + tx(210, 52, '10°', { a: 'middle', c: '#ffffff', s: 9 }) + tx(210, 68, '20°', { a: 'middle', c: '#ffffff', s: 9 }) + tx(210, 84, 'voll', { a: 'middle', c: '#ffffff', s: 9 }) + tx(47, 110, 'Leistung', M) + tx(120, 110, 'Trimmung', M) + tx(193, 110, 'Klappen', M)],
      papiere: () => ['Unterlagen vor dem Alleinflug', re(0, 0, 240, 130, '#f3f6fb') + re(22, 16, 84, 100, '#ffffff', 6, '#8794a7') + tx(64, 34, 'Unterlagen', { a: 'middle', b: 1 }) + [46, 58, 70, 82, 94].map((y) => ln(34, y, 94, y, '#edf1f7', 3)).join('') + liste(['Medical', 'Ausweis', 'Freigabe', 'Flugbuch'], 128, 22, 24)],
      // ---------- Fluglagen
      gerade: () => ['Blick nach vorn im Horizontalflug', re(0, 0, 240, 130, '#f3f6fb') + blick(20, 8, 200, 98, 14, 0) + tx(120, 122, 'Horizont gut eine Handbreit über der Haube', { a: 'middle', s: 10.5 })],
      punkt: () => ['Auf einen Punkt am Horizont zufliegen', re(0, 0, 240, 130, BO) + fo(40, 92, 63, 0.75) + ln(62, 81, 196, 30, T, 2, '6 5') + re(198, 14, 10, 20, '#8A4B2A') + '<polygon points="195,14 203,2 211,14" fill="#5b6b80"/>' + tx(203, 48, 'Kirchturm', M) + tx(98, 104, 'Punkt weit vorn wählen')],
      pat: () => ['Reihenfolge Leistung, Fluglage, Trimmung', re(0, 0, 240, 130, '#f3f6fb') + folge(['Leistung', 'Fluglage', 'Trimmung'], 28) + tx(120, 96, 'Reihenfolge beim Ändern', { a: 'middle', c: G }) + tx(120, 111, 'von Fahrt, Steigen und Sinken', { a: 'middle', c: G })],
      apt: () => ['Abfangen in der Zielhöhe', himmel(240, 130, 118) + ln(90, 40, 236, 40, A, 1.5, '5 4') + tx(232, 32, 'Zielhöhe', { a: 'end', c: '#78350f' }) + pa('M10,112 L84,58 Q108,40 142,40 H176', T) + fs(196, 45, 2, 0.6) + ln(84, 58, 84, 78, A, 1.2) + tx(88, 78, '50 ft vorher beginnen') + tx(232, 100, 'Fluglage, Leistung, Trimmung', { a: 'end', c: G, s: 10 })],
      steig: () => ['Steigflug', himmel(240, 130, 116) + pf(20, 108, 208, 34, T, 2, '6 5') + fs(116, 66, 21, 0.95) + tx(12, 22, 'Vollgas', { b: 1 }) + tx(12, 37, 'ca. 74 KIAS')],
      sink: () => ['Sinkflug mit Leistung', himmel(240, 130, 116) + pf(20, 30, 214, 86, T, 2, '6 5') + fs(112, 52, -10, 0.95) + tx(232, 22, 'ca. 90 KIAS', E) + tx(232, 37, 'ca. 500 ft/min', E)],
      gleit: () => ['Gleitflug ohne Leistung', himmel(240, 130, 112) + pf(20, 22, 218, 92, T, 2, '6 5') + fs(112, 48, -4, 0.95) + tx(232, 24, 'Leistung raus', { a: 'end', b: 1 }) + tx(232, 39, 'ca. 68 KIAS', E)],
      kurve: () => ['Kurve mit 30 Grad Querlage von hinten gesehen', himmel(240, 130, 80) + fh(146, 80, 30, 0.95) + pa('M214,80 A68,68 0 0 1 204.9,114', A, 2) + tx(238, 106, '30°', { b: 1, c: '#78350f', a: 'end' }) + tx(12, 22, 'Kugel in der Mitte') + re(12, 28, 62, 14, '#ffffff', 7, G) + ci(43, 35, 5, '#0b1626') + ln(36, 28, 36, 42, G, 1) + ln(50, 28, 50, 42, G, 1)],
      ausleiten: () => ['Ausleiten vor dem Zielkurs', re(0, 0, 240, 130, BO) + pa('M36,118 C36,58 74,34 130,34 H206', T) + sp(214, 34, 0, T) + fo(48, 74, 24, 0.55) + fo(166, 34, 90, 0.55) + ci(94, 40, 5, A) + tx(100, 62, '15° vor dem Zielkurs') + tx(100, 77, 'gerade rollen')],
      steigk: () => ['Kurven im Steigflug und Sinkflug', himmel(240, 130, 66) + ln(120, 8, 120, 120, '#c3ccd9', 1) + fh(60, 60, 15, 0.72) + fh(180, 64, 30, 0.72) + tx(60, 108, 'Steigflug: 15°', { a: 'middle', b: 1 }) + tx(180, 108, 'Sinkflug: 30°', { a: 'middle', b: 1 })],
      kompass: () => ['Magnetkompass in der Kurve', re(0, 0, 240, 130, '#f3f6fb') + kreis(68, 64, 46) + tx(68, 34, 'N', { a: 'middle', b: 1, c: R, s: 14 }) + tx(68, 105, 'S', { a: 'middle', b: 1, s: 14 }) + tx(33, 69, 'W', { a: 'middle', b: 1, s: 12 }) + tx(103, 69, 'O', { a: 'middle', b: 1, s: 12 }) + '<polygon points="68,40 74,64 62,64" fill="' + R + '"/><polygon points="68,88 74,64 62,64" fill="#8794a7"/>' + tx(128, 34, 'Nord: früher', { b: 1 }) + tx(128, 48, 'ausleiten') + tx(128, 82, 'Süd: später', { b: 1 }) + tx(128, 96, 'ausleiten')],
      langsam: () => ['Langsamflug mit hoher Nase', himmel(240, 130, 112) + pf(20, 66, 222, 66, T, 2, '6 5') + fs(116, 62, 13, 1.05) + tx(12, 22, 'Nase hoch', { b: 1 }) + tx(12, 37, 'ca. 55–60 KIAS') + tx(232, 100, 'Höhe bleibt gleich', E)],
      langsamk: () => ['Langsamflug mit vollen Klappen', himmel(240, 130, 112) + pf(20, 66, 222, 66, T, 2, '6 5') + fs(116, 62, 6, 1.05, 30) + tx(12, 22, 'Klappen voll', { b: 1, c: '#78350f' }) + tx(12, 37, 'ca. 50 KIAS') + tx(232, 100, 'mehr Leistung nötig', E)],
      flach: () => ['Flache Kurve im Langsamflug', himmel(240, 130, 84) + fh(136, 82, 15, 1) + tx(12, 22, 'höchstens 15°', { b: 1 }) + tx(12, 37, 'etwas mehr Leistung')],
      schneller: () => ['Zurück in den Reiseflug', himmel(240, 130, 112) + pf(12, 60, 230, 60, T, 2, '6 5') + fs(56, 56, 11, 0.62, 30) + fs(122, 56, 5, 0.62, 12) + fs(190, 56, 1, 0.62) + tx(56, 92, '50', M) + tx(122, 92, '70', M) + tx(190, 92, '100 KIAS', M) + tx(12, 22, 'Klappen stufenweise ein')],
      stall: () => ['Überziehen: Strömung reißt ab', re(0, 0, 240, 130, HI) + '<g transform="rotate(18 110 70)"><path d="M40,70 Q58,50 100,54 Q160,60 186,72 Q120,78 60,78 Q42,78 40,70 Z" fill="' + T + '"/></g>' + pa('M6,64 C22,60 30,50 42,42', '#5b78b8', 2) + pa('M46,38 C74,20 84,46 102,36 C120,26 126,56 144,48 C162,40 168,74 196,64', '#5b78b8', 2) + pa('M6,84 C50,84 120,108 214,114', '#5b78b8', 2) + tx(232, 20, 'Strömung reißt oben ab', E)],
      stallk: () => ['Überziehen mit Klappen, eine Fläche kippt', himmel(240, 130, 64) + fh(112, 52, -24, 0.95) + pf(58, 68, 52, 104, R, 2.5) + tx(232, 108, 'Klappen voll:', { a: 'end', b: 1 }) + tx(232, 122, 'eine Fläche kann kippen', E)],
      kurvstall: () => ['Zu enges Eindrehen in den Endanflug', re(0, 0, 240, 130, BO) + bahn(150, 16, 20, 1) + re(138, 8, 34, 66, G, 2) + ln(155, 16, 155, 66, '#ffffff', 2, '8 6') + ln(155, 74, 155, 126, T, 1.5, '5 5') + pa('M24,112 C60,112 120,118 155,82', GR, 2.2) + pa('M24,100 C90,98 186,122 186,84 C184,72 176,70 166,74', R, 2.2, 'none', '6 4') + haken(66, 122) + kreuz(196, 92) + tx(12, 24, 'nicht enger ziehen,') + tx(12, 38, 'lieber durchstarten')],
      trudel: () => ['Trudeln vermeiden', re(0, 0, 240, 130, HI) + pa('M70,14 C110,18 108,34 72,36 C36,38 38,54 72,56 C106,58 102,74 72,76 C44,78 46,92 72,94', R, 2.5) + sp(80, 94, 0, R) + kreuz(26, 24) + tx(126, 30, 'Überziehen', { b: 1 }) + tx(126, 45, '+ Gieren', { b: 1 }) + tx(126, 60, '= Trudeln', { b: 1, c: '#991b1b' }) + tx(126, 88, 'Kugel in der Mitte,') + tx(126, 102, 'Zug nachlassen')],
      steil: () => ['Steilkurve mit 45 Grad Querlage', himmel(240, 130, 78) + fh(144, 74, 45, 0.9) + pa('M208,78 A64,64 0 0 1 189,123', A, 2) + tx(212, 108, '45°', { b: 1, c: '#78350f' }) + tx(12, 22, 'ca. 1,4 g', { b: 1 }) + tx(12, 37, 'deutlich ziehen')],
      nhoch: () => ['Nase hoch, Fahrt nimmt ab', himmel(240, 130, 108) + fs(104, 66, 34, 1) + pa('M168,30 C196,38 206,58 202,80', A, 2.5) + sp(201, 88, 98, A) + tx(12, 22, 'Fahrt fällt', { b: 1, c: '#991b1b' }) + tx(232, 122, 'Vollgas, Nase auf den Horizont', E)],
      ntief: () => ['Nase tief, Fahrt nimmt zu', himmel(240, 130, 108) + fs(104, 54, -34, 1) + pa('M168,92 C194,82 206,66 204,46', A, 2.5) + sp(203, 38, -94, A) + tx(232, 22, 'Fahrt steigt', { a: 'end', b: 1, c: '#991b1b' }) + tx(12, 122, 'Leistung raus, gerade rollen, abfangen')],
      // ---------- Start und Landung
      start: () => ['Start und Abheben', himmel(240, 130, 92) + re(0, 92, 240, 8, G) + pa('M20,80 H104 Q136,80 214,30', T, 2, 'none', '6 5') + fs(44, 78, 0, 0.62) + fs(168, 50, 20, 0.62) + ci(104, 92, 4, A) + tx(104, 114, 'Nase heben bei ca. 55 KIAS', M)],
      runde: () => ['Die fünf Abschnitte der Platzrunde', re(0, 0, 240, 130, BO) + pa(runde(30, 26, 180, 74), T) + bahn(84, 94, 66, 12) + sp(116, 26, 180, T) + sp(178, 100, 0, T) + sp(30, 66, 90, T) + sp(210, 60, -90, T) + sp(62, 100, 0, T) + [[190, 116, '1'], [222, 66, '2'], [120, 18, '3'], [18, 66, '4'], [52, 116, '5']].map((p) => tx(p[0], p[1], p[2], { a: 'middle', b: 1, s: 13, c: '#075985' })).join('') + tx(120, 62, '1 Abflug · 2 Querabflug', { a: 'middle', s: 10 }) + tx(120, 74, '3 Gegen- · 4 Quer- · 5 Endanflug', { a: 'middle', s: 10 })],
      final: () => ['Stabiler Endanflug', himmel(240, 130, 104) + re(150, 104, 90, 7, G) + ln(14, 24, 186, 104, T, 2, '6 5') + fs(66, 44, -3, 0.72, 30) + ci(186, 104, 4.5, A) + ln(128, 77, 128, 104, A, 1.2, '3 3') + tx(134, 80, '300 ft: stabil?', { c: '#78350f' }) + tx(232, 24, 'ca. 65 KIAS', { a: 'end', b: 1 }) + tx(186, 124, 'Aufsetzpunkt', M)],
      ausschweben: () => ['Abfangen und Ausschweben', himmel(240, 130, 96) + re(0, 96, 240, 8, G) + pa('M6,30 L74,72 Q100,84 150,85 T226,88', T, 2, 'none', '6 5') + fs(58, 56, -4, 0.6, 30) + fs(124, 78, 4, 0.6, 30) + fs(196, 81, 9, 0.6, 30) + tx(232, 24, 'Leistung raus,', E) + tx(232, 38, 'Blick ans Bahnende', E) + tx(232, 122, 'Hauptfahrwerk zuerst', E)],
      tg: () => ['Aufsetzen und wieder starten', himmel(240, 130, 96) + re(20, 96, 200, 8, G) + pa('M4,48 L62,88 H140 L232,34', T, 2) + sp(234, 33, -31, T) + ci(62, 96, 4, A) + ci(140, 96, 4, A) + tx(48, 122, 'aufsetzen', M) + tx(166, 122, 'Klappen, dann Vollgas', M) + fs(100, 80, 1, 0.6)],
      ohnek: () => ['Anflug ohne Klappen ist flacher', himmel(240, 130, 100) + re(150, 100, 90, 7, G) + pa('M10,20 L186,100', '#8794a7', 2, 'none', '5 5') + pa('M10,54 L196,97 L230,99', T, 2.4) + fs(74, 66, 3, 0.66) + tx(58, 28, 'Klappen voll', { c: G }) + tx(12, 118, 'ohne Klappen: flacher, ca. 70–75 KIAS', { c: '#075985', b: 1, s: 10.5 })],
      durch: () => ['Durchstarten aus dem Endanflug', himmel(240, 130, 104) + re(150, 104, 90, 7, G) + pa('M8,34 L92,78 Q112,86 136,72 L228,24', T, 2.4) + sp(232, 22, -28, T) + fs(166, 52, 15, 0.7, 20) + ci(98, 81, 5, A) + tx(12, 120, '„Durchstarten“', { b: 1, c: '#78350f' }) + tx(12, 22, 'Vollgas · Klappen 20°')],
      durch2: () => ['Durchstarten dicht über der Bahn', himmel(240, 130, 96) + re(0, 96, 240, 8, G) + pa('M6,40 L62,80 Q86,88 128,84 Q160,80 232,30', T, 2.4) + sp(235, 28, -34, T) + fs(98, 79, 5, 0.62, 20) + tx(12, 122, 'erst Fahrt aufholen, dann steigen') + tx(232, 18, 'ca. 60 KIAS', { a: 'end', b: 1 })],
      wquer: () => ['Start bei Seitenwind, Querruder in den Wind', re(0, 0, 240, 130, BO) + re(86, 0, 68, 130, G) + ln(120, 4, 120, 126, '#ffffff', 2, '12 9') + fo(120, 84, 0, 0.9) + pf(120, 48, 120, 14, T) + wind(40, 60, 0) + tx(162, 60, 'Querruder', { b: 1 }) + tx(162, 74, 'in den Wind')],
      wland: () => ['Landung bei Seitenwind', re(0, 0, 240, 130, BO) + re(72, 0, 52, 62, G) + ln(98, 4, 98, 58, '#ffffff', 2, '9 7') + ln(98, 62, 98, 128, T, 1.5, '4 4') + fo(98, 100, -16, 0.6) + fo(98, 38, 0, 0.6) + wind(28, 78, 0) + tx(134, 104, '1 Vorhaltewinkel') + tx(134, 42, '2 gerade richten')],
      kstart: () => ['Kurzstart über ein Hindernis', himmel(240, 130, 96) + re(14, 96, 116, 8, G) + pa('M22,86 H82 L214,18', T, 2, 'none', '6 5') + fs(142, 52, 24, 0.66, 10) + baum(176, 96) + baum(188, 96) + tx(12, 22, 'Klappen 10°', { b: 1 }) + tx(12, 37, 'ca. 56 KIAS') + tx(150, 122, 'Hindernis 50 ft')],
      kland: () => ['Kurzlandung hinter einem Hindernis', himmel(240, 130, 96) + re(122, 96, 110, 8, G) + baum(76, 96) + baum(88, 96) + pa('M10,16 L142,92 H186', T, 2, 'none', '6 5') + fs(62, 42, -7, 0.62, 30) + ci(142, 96, 4.5, A) + ln(134, 116, 178, 116, R, 2.5) + sp(134, 116, 180, R) + tx(186, 120, 'bremsen') + tx(232, 22, 'ca. 61 KIAS', { a: 'end', b: 1 })],
      // ---------- Notfälle
      abbruch: () => ['Startabbruch', re(0, 0, 240, 130, BO) + bahn(10, 48, 220, 34) + fo(74, 65, 90, 0.6) + ln(120, 38, 120, 92, R, 2.5) + tx(120, 32, 'Entscheidungspunkt', { a: 'middle', c: '#991b1b', b: 1 }) + tx(120, 110, 'Leistung raus · bremsen · Mittellinie', M)],
      efato: () => ['Motorausfall nach dem Start: geradeaus landen', re(0, 0, 240, 130, BO) + re(104, 98, 32, 32, G) + '<path d="M120,84 L78,8 L162,8 Z" fill="#a7e8cd"/>' + fo(120, 74, 0, 0.6) + pf(120, 52, 120, 14, GR, 2.5) + pa('M134,76 C186,70 186,118 142,118', R, 2.2, 'none', '6 4') + kreuz(178, 98) + haken(62, 22) + tx(12, 60, '30° links') + tx(12, 74, 'oder rechts')],
      motorpr: () => ['Motorausfall in der Platzrunde', re(0, 0, 240, 130, BO) + pa(runde(26, 22, 188, 80), '#c3ccd9', 2, 'none', '5 5') + bahn(84, 95, 72, 14) + fo(118, 22, -90, 0.55) + pa('M96,24 C52,30 48,92 84,102', T, 2.6) + sp(92, 102, 8, T) + ci(118, 22, 3, R) + tx(128, 50, 'ca. 68 KIAS', { b: 1 }) + tx(128, 65, 'direkt zur Bahn')],
      ansage: () => ['Abflugbriefing laut ansagen', re(0, 0, 240, 130, '#f3f6fb') + funk(12, 12, 216, ['Ausfall auf der Bahn: Abbruch.', 'Nach dem Abheben: Nase runter,', 'geradeaus landen, höchstens 30°.', 'Keine Umkehrkurve.'])],
      motoraus: () => ['Ablauf nach Motorausfall', himmel(240, 130, 104) + pf(16, 20, 226, 94, T, 2, '6 5') + fs(86, 36, -4, 0.8) + ci(125, 31, 5, R) + re(182, 98, 46, 10, '#a7e8cd', 2, GR) + tx(232, 26, 'ca. 68 KIAS, trimmen', { a: 'end', b: 1 }) + tx(12, 122, 'Fliegen · Feld · Planen · Funken')],
      feld: () => ['Landeeinteilung zum Feld', re(0, 0, 240, 130, BO) + re(118, 78, 106, 26, '#a7e8cd', 2, GR) + tx(171, 95, 'Feld', { a: 'middle', b: 1, c: '#065f46' }) + pa('M210,20 H70 Q34,20 34,56 Q34,91 70,91 H140', T) + sp(146, 91, 0, T) + ci(150, 20, 5, A) + tx(150, 42, 'querab: Schlüsselpunkt', { a: 'middle', c: '#78350f' }) + wind(206, 118, 180, 0)],
      feldwahl: () => ['Ein geeignetes Feld auswählen', re(0, 0, 240, 130, BO) + re(14, 18, 92, 44, '#a7e8cd', 2, GR) + haken(96, 28) + tx(22, 46, 'lang, eben, frei') + re(130, 18, 44, 44, '#E9DDBE', 2, '#B9A878') + kreuz(164, 28) + tx(152, 52, 'kurz', M) + re(14, 78, 92, 38, '#DDE8D2', 2, '#9DB389') + ln(20, 112, 100, 82, '#334258', 1.5) + ln(20, 104, 20, 116, '#334258', 2) + ln(100, 76, 100, 90, '#334258', 2) + kreuz(32, 88) + tx(114, 100, 'Stromleitung: nein')],
      ueberflug: () => ['Feld im Überflug prüfen', himmel(240, 130, 100) + re(64, 96, 132, 9, '#a7e8cd', 1, GR) + pf(10, 34, 230, 34, T, 2, '6 5') + pf(10, 66, 230, 66, T, 2, '6 5') + fs(60, 30, 2, 0.62, 10) + fs(160, 62, 2, 0.62, 10) + tx(232, 24, '1. ca. 500 ft: Hindernisse', { a: 'end', s: 10.5 }) + tx(12, 84, '2. tiefer: Oberfläche', { s: 10.5 }) + tx(130, 123, 'Länge mit der Uhr messen', M)],
      feldland: () => ['Kurze Landung auf dem Feld', himmel(240, 130, 96) + re(84, 94, 146, 9, '#a7e8cd', 1, GR) + baum(56, 96) + pa('M8,20 L122,90 H176', T, 2, 'none', '6 5') + fs(56, 44, -6, 0.62, 30) + ci(122, 95, 4.5, A) + tx(232, 24, 'Klappen voll', { a: 'end', b: 1 }) + tx(232, 39, 'ca. 61–65 KIAS', E) + tx(158, 122, 'Übung: vorher durchstarten', M)],
      // ---------- Alleinflug, Funk, Verkehr
      meldung: () => ['Funkspruch in der Platzrunde', re(0, 0, 240, 130, '#f3f6fb') + funk(12, 14, 216, ['„Musterhafen INFO, D-EXMA,', 'linker Gegenanflug Bahn 09,', 'zur Landung.“']) + tx(120, 112, 'wer · wo · was', { a: 'middle', c: G, b: 1 })],
      verkehr: () => ['Abstand zum vorausfliegenden Flugzeug', re(0, 0, 240, 130, BO) + pa(runde(26, 24, 188, 78), T, 2) + bahn(84, 95, 72, 14) + fo(150, 24, -90, 0.5) + fo(56, 102, 90, 0.5, A) + ln(84, 40, 140, 40, A, 1.5) + tx(112, 56, 'erst eindrehen, wenn', { a: 'middle', s: 10.5 }) + tx(112, 69, 'er querab an dir vorbei ist', { a: 'middle', s: 10.5 })],
      leicht: () => ['Allein steigt das Flugzeug besser', himmel(240, 130, 100) + re(0, 100, 240, 7, G) + pa('M20,96 H100 L228,48', '#8794a7', 2, 'none', '5 5') + pa('M20,92 H76 L214,16', T, 2.5) + sp(218, 14, -29, T) + fs(134, 56, 22, 0.62) + tx(12, 24, 'allein: leichter', { b: 1, c: '#075985' }) + tx(232, 80, 'zu zweit', { a: 'end', c: G })],
      zweit: () => ['Platzrunden mit Fluglehrer', himmel(240, 130, 104) + re(0, 104, 240, 7, G) + fs(120, 62, 0, 1.7) + ci(121, 48, 5, A) + ci(131, 49, 5, '#0b1626') + tx(120, 24, 'erst zu zweit', { a: 'middle', b: 1 })],
      steigtaus: () => ['Der Fluglehrer steigt aus', himmel(240, 130, 100) + re(0, 100, 240, 7, G) + fs(150, 78, 0, 1.3) + ci(44, 66, 7, A) + ln(44, 73, 44, 90, A, 4) + ln(44, 90, 38, 100, A, 3) + ln(44, 90, 50, 100, A, 3) + ln(44, 78, 56, 68, A, 3) + tx(12, 24, 'weit weg vom Propeller,') + tx(12, 38, 'nur hinter der Fläche gehen')],
      noten: () => ['Jede Landung selbst bewerten', re(0, 0, 240, 130, '#f3f6fb') + ['Anflug stabil', 'Aufsetzpunkt', 'Mittellinie'].map((l, i) => tx(16, 34 + i * 32, l) + [0, 1, 2, 3].map((j) => ci(132 + j * 26, 30 + i * 32, 8, j < [4, 2, 3][i] ? T : '#edf1f7')).join('')).join('')],
      raum: () => ['Übungsraum auf der Karte', re(0, 0, 240, 130, BO) + pa('M96,0 C110,40 84,80 104,130', '#5b78b8', 6) + ln(0, 100, 240, 68, '#C9A64B', 3) + '<path d="M128,14 L226,20 L214,60 L136,54 Z" fill="#e0f2fe" stroke="' + T + '" stroke-width="2" stroke-dasharray="6 4"/>' + tx(178, 41, 'Übungsraum', { a: 'middle', b: 1, c: '#075985' }) + bahn(18, 58, 40, 9) + pf(62, 58, 126, 38, T) + tx(38, 84, 'Platz', M)],
      heim: () => ['Rückflug zum Platz', re(0, 0, 240, 130, BO) + pa('M96,0 C110,40 84,80 104,130', '#5b78b8', 6) + ln(0, 104, 240, 72, '#C9A64B', 3) + bahn(18, 52, 40, 9) + pf(196, 32, 66, 54, T) + fo(196, 32, -99, 0.6) + tx(142, 108, 'Umkehrzeit', { b: 1 }) + tx(142, 122, 'vorher festlegen')],
      verirrt: () => ['Was tun, wenn du dich verflogen hast', re(0, 0, 240, 130, BO) + pa('M12,110 C50,92 70,112 92,86 C112,62 84,46 110,34', T, 2.4, 'none', '6 5') + fo(112, 26, 12, 0.5) + tx(134, 38, '?', { b: 1, s: 26, c: A }) + liste(['Steigen', 'Uhrzeit, Position', 'FIS rufen'], 124, 58, 22)],
      // ---------- Instrumente
      scan: () => ['Blickführung über die Instrumente', re(0, 0, 240, 130, '#edf1f7') + [[52, 34], [188, 34], [52, 98], [188, 98]].map((p) => kreis(p[0], p[1], 24)).join('') + horiz(120, 34, 26, 0, 0) + kreis(120, 98, 26) + tx(52, 38, 'Fahrt', { a: 'middle', s: 10 }) + tx(188, 38, 'Höhe', { a: 'middle', s: 10 }) + tx(120, 102, 'Kurs', { a: 'middle', s: 10 }) + tx(52, 102, 'Wende', { a: 'middle', s: 10 }) + tx(188, 102, 'Steigen', { a: 'middle', s: 10 }) + pf(106, 34, 78, 34, A, 2.5) + pf(134, 34, 162, 34, A, 2.5) + pf(120, 48, 120, 70, A, 2.5)],
      instr: () => ['Steigen und Sinken nach dem künstlichen Horizont', re(0, 0, 240, 130, '#edf1f7') + horiz(44, 52, 32, 10, 0) + horiz(120, 52, 32, 0, 0) + horiz(196, 52, 32, -8, 0) + tx(44, 104, 'steigen', { a: 'middle', b: 1 }) + tx(120, 104, 'geradeaus', { a: 'middle', b: 1 }) + tx(196, 104, 'sinken', { a: 'middle', b: 1 }) + tx(120, 121, 'kleine Änderungen, dann warten', { a: 'middle', c: G, s: 10.5 })],
      umkehr: () => ['Umkehrkurve um 180 Grad', re(0, 0, 240, 130, HI) + wolke(196, 40, 1.5) + wolke(200, 84, 1.3) + pa('M14,42 H92 C146,42 146,96 92,96 H26', T, 2.8) + sp(18, 96, 180, T) + fo(58, 42, 90, 0.55) + tx(14, 72, '3° pro Sekunde', { b: 1 }) + tx(14, 122, '180° = 1 Minute')],
      // ---------- Navigation
      strecke: () => ['Abflug auf Strecke', re(0, 0, 240, 130, BO) + ln(26, 104, 214, 26, A, 2, '7 5') + ci(26, 104, 6, T) + fo(88, 78, 67, 0.6) + tx(40, 118, 'Abflugpunkt: Uhrzeit notieren') + ci(210, 80, 17, '#ffffff', G) + ln(210, 80, 210, 69, G, 2) + ln(210, 80, 218, 84, G, 2) + tx(14, 26, 'Kurs, Höhe, Leistung', { b: 1 })],
      karte: () => ['Von der Uhr zur Karte zum Boden', re(0, 0, 240, 130, '#f3f6fb') + folge(['1 Uhr', '2 Karte', '3 Boden'], 20) + ln(16, 100, 224, 84, '#C9A64B', 4) + pa('M186,74 C172,90 196,104 182,130', '#5b78b8', 6) + re(208, 98, 16, 10, '#C98F6B') + tx(16, 122, 'Was müsste ich jetzt sehen?', { c: G })],
      korrektur: () => ['Kurskorrektur nach der 1:60-Regel', re(0, 0, 240, 130, BO) + ln(16, 88, 224, 88, A, 2, '7 5') + pa('M16,88 L112,52', T, 2.5) + pf(112, 52, 216, 86, T, 2.5) + ci(16, 88, 5, T) + ci(224, 88, 5, A) + ln(112, 54, 112, 86, R, 1.5, '3 3') + tx(118, 78, 'Ablage', { c: '#991b1b' }) + fo(112, 52, 108, 0.5) + tx(120, 116, '1 NM nach 60 NM = 1°', { a: 'middle', b: 1 })],
      einflug: () => ['In die fremde Platzrunde einfliegen', re(0, 0, 240, 130, BO) + pa(runde(60, 50, 150, 56), T, 2) + bahn(108, 99, 58, 14) + pf(228, 12, 172, 44, A, 2.5) + fo(206, 24.5, -120, 0.5, A) + sp(120, 50, 180, T) + tx(12, 20, 'schräg in den') + tx(12, 34, 'Gegenanflug') + tx(136, 80, 'Höhe laut Karte', M)],
      vorplatz: () => ['Am fremden Platz abstellen', re(0, 0, 240, 130, '#edf1f7') + re(16, 16, 74, 42, '#C98F6B', 3) + tx(53, 41, 'Turm · C', { a: 'middle', c: '#ffffff', b: 1 }) + pa('M240,108 H150 Q124,108 124,84', '#F0C030', 2.5) + fo(124, 72, 0, 0.75) + tx(12, 88, 'anmelden, Gebühr,') + tx(12, 102, 'Wetter, tanken')],
      freigabe: () => ['Freigabe holen und zurücklesen', re(0, 0, 240, 130, '#f3f6fb') + funk(4, 8, 158, ['„… 2 Minuten nördlich', 'November, 1500 Fuß,', 'Bravo, zur Landung.“']) + re(176, 62, 14, 46, '#C98F6B') + re(168, 48, 30, 16, T, 3) + tx(183, 122, 'Turm', M) + tx(12, 108, 'Freigabe wörtlich', { b: 1 }) + tx(12, 122, 'zurücklesen', { b: 1 })],
      ctr: () => ['Über Pflichtmeldepunkte durch die Kontrollzone', re(0, 0, 240, 130, BO) + '<circle cx="130" cy="68" r="56" fill="#E7EEF8" stroke="#5b78b8" stroke-width="2" stroke-dasharray="7 5"/>' + bahn(106, 64, 54, 10) + pa('M22,16 L82,38 L112,56', T, 2.5) + sp(118, 60, 32, T) + ['82,30 90,44 74,44', '112,48 120,62 104,62'].map((p) => '<polygon points="' + p + '" fill="' + A + '"/>').join('') + tx(96, 34, 'N1', { b: 1 }) + tx(100, 82, 'N2', { b: 1, a: 'end' }) + tx(234, 124, 'Kontrollzone', { a: 'end', c: '#2b4478' })],
      funkaus: () => ['Funkausfall: Transponder 7600', re(0, 0, 240, 130, '#f3f6fb') + re(30, 22, 180, 48, '#0b1626', 8) + tx(120, 56, '7 6 0 0', { a: 'middle', b: 1, c: '#7CE0B0', s: 28 }) + tx(120, 92, 'Stecker, Frequenz, Lautstärke prüfen', M) + tx(120, 110, 'Lichtsignale vom Turm beachten', M)],
      tief: () => ['Tief unter den Wolken auf Hindernisse achten', re(0, 0, 240, 130, HI) + wolke(50, 18, 1.2) + wolke(128, 14, 1.4) + wolke(206, 18, 1.2) + pa('M0,112 C50,92 80,118 120,104 C160,90 200,100 240,84 V130 H0 Z', HB, 1.5, BO) + fs(82, 62, 0, 0.75, 10) + ln(186, 94, 186, 48, G, 3) + ln(178, 58, 194, 58, G, 2) + ln(180, 68, 192, 68, G, 2) + ln(82, 78, 82, 104, A, 1.5, '3 3') + tx(90, 96, 'mind. 500 ft', { c: '#78350f' })],
      talkurve: () => ['Umkehren, solange noch Platz ist', re(0, 0, 240, 130, BO) + pa('M0,18 C60,26 140,6 240,30 V0 H0 Z', '#9DB389', 0, '#B7C9A5') + pa('M0,116 C70,104 160,122 240,100 V130 H0 Z', '#9DB389', 0, '#B7C9A5') + wolke(210, 66, 1.3) + pa('M10,88 H92 C142,88 142,42 92,42 H22', T, 2.8) + sp(14, 42, 180, T) + fo(56, 88, 90, 0.5) + tx(70, 69, 'ganze Breite', M)],
      ausweich: () => ['Ausweichplatz anfliegen', re(0, 0, 240, 130, BO) + ln(14, 104, 146, 52, T, 2.5) + ln(146, 52, 226, 20, '#8794a7', 2, '6 5') + wolke(208, 26, 1) + pf(146, 52, 194, 98, A, 2.8) + bahn(178, 104, 46, 9) + ci(146, 52, 5, A) + tx(12, 24, 'Kurs, Strecke, Zeit,') + tx(12, 38, 'Kraftstoff schätzen')],
      vor: () => ['Zwei Standlinien ergeben die Position', re(0, 0, 240, 130, BO) + ln(34, 106, 214, 24, T, 2) + ln(206, 112, 118, 12, A, 2) + [[34, 106, T], [206, 112, A]].map((p) => '<polygon points="' + (p[0] - 9) + ',' + p[1] + ' ' + (p[0] - 4.5) + ',' + (p[1] - 8) + ' ' + (p[0] + 4.5) + ',' + (p[1] - 8) + ' ' + (p[0] + 9) + ',' + p[1] + ' ' + (p[0] + 4.5) + ',' + (p[1] + 8) + ' ' + (p[0] - 4.5) + ',' + (p[1] + 8) + '" fill="#ffffff" stroke="' + p[2] + '" stroke-width="2.5"/>').join('') + ci(153, 51.8, 6, R) + tx(146, 82, 'Position', { a: 'end', b: 1, c: '#991b1b' }) + tx(46, 122, 'VOR 1') + tx(190, 124, 'VOR 2', E)],
      radial: () => ['VOR-Anzeige mit Nadel und TO', re(0, 0, 240, 130, '#edf1f7') + ci(74, 64, 50, '#0b1626', '#334258', 3) + [-30, -15, 15, 30].map((d) => ci(74 + d, 64, 2, '#ffffff')).join('') + ln(90, 32, 90, 96, '#ffffff', 3) + '<polygon points="98,46 104,36 110,46" fill="#7CE0B0"/>' + tx(104, 58, 'TO', { a: 'middle', c: '#7CE0B0', b: 1 }) + tx(74, 28, '270', { a: 'middle', c: '#f5d38a', b: 1, s: 10 }) + tx(140, 40, 'Nadel rechts:', { b: 1 }) + tx(140, 55, 'Kurs liegt rechts') + tx(140, 80, 'mit 30°') + tx(140, 94, 'anschneiden')],
      ndb: () => ['Peilung mit dem NDB', re(0, 0, 240, 130, '#edf1f7') + ci(66, 64, 48, '#0b1626', '#334258', 3) + tx(66, 30, '0', { a: 'middle', c: '#ffffff', s: 10 }) + tx(104, 68, '9', { a: 'middle', c: '#ffffff', s: 10 }) + tx(66, 108, '18', { a: 'middle', c: '#ffffff', s: 10 }) + tx(28, 68, '27', { a: 'middle', c: '#ffffff', s: 10 }) + pf(50, 90, 86, 34, '#F0C030', 3) + tx(126, 40, 'Steuerkurs') + tx(126, 56, '+ Seitenpeilung') + ln(126, 64, 224, 64, G, 1.5) + tx(126, 82, '= Kurs zur Station', { b: 1 })],
      ampel: () => ['Weiter, ausweichen oder umkehren', re(0, 0, 240, 130, '#f3f6fb') + re(20, 10, 40, 110, '#334258', 12) + ci(40, 32, 12, '#D5493C') + ci(40, 65, 12, '#b45309') + ci(40, 98, 12, '#2FA36F') + tx(76, 36, 'umkehren: Wetter unter Grenze', { s: 10.5 }) + tx(76, 69, 'ausweichen: unsicher, knapp', { s: 10.5 }) + tx(76, 102, 'weiter: alles im Plan', { s: 10.5 })],
      plan: () => ['Flugdurchführungsplan', re(0, 0, 240, 130, '#f3f6fb') + re(16, 14, 208, 102, '#ffffff', 6, '#8794a7') + re(16, 14, 208, 20, '#e0f2fe', 6) + ['Punkt', 'Kurs', 'Zeit', 'Liter'].map((l, i) => tx(28 + i * 52, 28, l, { b: 1, c: '#075985' })).join('') + [['WP 1', '056°', '0:16', '8'], ['WP 2', '108°', '0:17', '9'], ['Ziel', '256°', '0:27', '14']].map((r, j) => r.map((l, i) => tx(28 + i * 52, 54 + j * 22, l)).join('') + (j < 2 ? ln(24, 62 + j * 22, 216, 62 + j * 22, '#edf1f7', 1) : '')).join('')],
      stopp: () => ['Landung mit vollem Stillstand', re(0, 0, 240, 130, BO) + bahn(14, 42, 212, 30) + fo(150, 57, 90, 0.55) + ln(40, 57, 122, 57, T, 2.5) + ci(196, 57, 12, R) + tx(196, 60, 'STOPP', { a: 'middle', c: '#ffffff', b: 1, s: 6.5 }) + tx(120, 98, 'Landung bis zum Stillstand,', M) + tx(120, 112, 'kein Touch-and-go', M)],
      pause: () => ['Pause und Kraftstoff', re(0, 0, 240, 130, '#f3f6fb') + re(28, 30, 44, 74, T, 5) + re(35, 38, 30, 20, '#ffffff', 2) + pa('M72,52 H84 V88 Q84,96 92,96 Q98,96 98,88 V48 L88,38', G, 3) + liste(['Kraftstoff messen', 'Trinken, essen', 'Wetter neu holen'], 118, 32, 26)],
      band: () => ['Toleranzband für die Höhe', re(0, 0, 240, 130, HI) + re(0, 34, 240, 52, '#D8EBDD') + ln(0, 60, 240, 60, GR, 1.5, '6 5') + pa('M8,62 C40,44 64,80 100,62 C130,46 160,76 206,58', T, 2.6) + fs(208, 52, 3, 0.55) + tx(8, 28, '+150 ft', { c: '#065f46', b: 1 }) + tx(8, 102, '−150 ft', { c: '#065f46', b: 1 }) + tx(232, 122, 'Prüfungstoleranz im Reiseflug', E)],
      notliste: () => ['Notverfahren', re(0, 0, 240, 130, '#fef2f2') + ci(40, 46, 22, R) + tx(40, 56, '!', { a: 'middle', b: 1, c: '#ffffff', s: 30 }) + tx(40, 92, '7700', { a: 'middle', b: 1, c: '#991b1b' }) + tx(40, 106, '121,5 MHz', { a: 'middle', c: '#991b1b' }) + liste(['Motorausfall', 'Notlandung', 'Sicherheitslandung', 'Startabbruch'], 92, 18, 25)],
      vierland: () => ['Verschiedene Landungen', himmel(240, 130, 96) + re(110, 96, 130, 8, G) + pa('M6,12 L160,96', T, 2) + pa('M6,46 L176,96', A, 2) + pa('M56,6 L146,96', R, 2) + tx(232, 22, 'Leerlauf: steil', { c: '#991b1b', a: 'end' }) + tx(232, 37, 'normal: Klappen voll', { c: '#075985', a: 'end' }) + tx(232, 52, 'ohne Klappen: flach', { c: '#78350f', a: 'end' }) + tx(174, 122, 'auf den Punkt genau', M)],
      ergebnis: () => ['Bewertung der Prüfungsteile', re(0, 0, 240, 130, '#f3f6fb') + [1, 2, 3, 4, 5].map((n, i) => re(14 + i * 44, 24, 36, 40, i === 3 ? '#fef3c7' : '#e0f2fe', 7, i === 3 ? A : T) + tx(32 + i * 44, 42, 'Teil ' + n, { a: 'middle', s: 10, b: 1 }) + (i === 3 ? tx(32 + i * 44, 57, 'offen', { a: 'middle', s: 9.5, c: '#78350f' }) : pa('M' + (27 + i * 44) + ',54 l3,3.5 l6,-7', T, 2))).join('') + tx(120, 90, 'ein Teil offen: nur diesen wiederholen', M) + tx(120, 108, 'mehr als einer: ganze Prüfung', M)],
      entscheid: () => ['Rechtzeitig entscheiden', re(0, 0, 240, 130, HI) + wolke(196, 30, 1.4) + fs(56, 52, 0, 0.75) + pf(92, 50, 140, 50, A, 2.5) + tx(12, 20, 'Wetter, Licht, Kraftstoff?', { b: 1 }) + re(110, 84, 110, 16, '#a7e8cd', 2, GR) + tx(165, 96, 'Feld', { a: 'middle', s: 10.5, b: 1, c: '#065f46' }) + tx(12, 120, 'früh entscheiden, solange du Auswahl hast', { s: 10.5 })]
    };
    const V = this.skizzen({ T: T, A: A, R: R, G: G, K: K, GR: GR, HI: HI, BO: BO, HB: HB, ln: ln, pa: pa, re: re, ci: ci, tx: tx, M: M, E: E, sp: sp, pf: pf, fs: fs, fo: fo, fh: fh, himmel: himmel, bahn: bahn, wind: wind, blick: blick, folge: folge, liste: liste, funk: funk, haken: haken, kreuz: kreuz, runde: runde, kreis: kreis, horiz: horiz, haus: haus, baum: baum, wolke: wolke, ablauf: ablauf });
    const gross = k.charAt(0) === 'S', q = gross ? V[k] : B[k];
    if (!q) return null;
    const r = q(), w = gross ? 560 : 240, h = gross ? 230 : 130;
    return (this._z[k] = { alt: r[0], src: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w * 2 + '" height="' + h * 2 + '" font-family="Inter, system-ui, -apple-system, \'Segoe UI\', sans-serif">' + r[1] + '</svg>') });
  }

  skizzen(o) {
    // Große Skizzen je Flugstunde, 560 × 230. Bekommt die Grundformen aus zeichnung().
    const T = o.T, A = o.A, R = o.R, G = o.G, K = o.K, GR = o.GR, HI = o.HI, BO = o.BO, HB = o.HB, ln = o.ln, pa = o.pa, re = o.re, ci = o.ci, tx = o.tx, M = o.M, E = o.E, sp = o.sp, pf = o.pf, fs = o.fs, fo = o.fo, fh = o.fh, himmel = o.himmel, bahn = o.bahn, wind = o.wind, blick = o.blick, wolke = o.wolke, baum = o.baum, runde = o.runde, haken = o.haken, kreuz = o.kreuz, horiz = o.horiz, kreis = o.kreis, ablauf = o.ablauf;
    const nr = (x, y, n, c) => ci(x, y, 10, c || A) + tx(x, y + 4, String(n), { a: 'middle', c: '#ffffff', b: 1 });
    const bd = (x, y, s, q) => tx(x, y, s, Object.assign({ b: 1, c: '#0b1626', s: 12 }, q || {}));
    const grund = re(0, 0, 560, 230, BO);
    return {
      S1: () => ['Die drei Ruder und ihre Wirkung', re(0, 0, 560, 230, '#f3f6fb') + [0, 1, 2].map((i) => re(6 + i * 185, 6, 178, 218, i === 2 ? BO : HI, 10)).join('') + fs(92, 100, 10, 1.25) + pf(152, 84, 146, 52, A, 2.5) + bd(95, 170, 'Höhenruder', M) + tx(95, 188, 'ziehen: Nase hoch', M) + tx(95, 204, 'Nicken', { a: 'middle', c: G }) + fh(280, 100, 18, 1.15) + pa('M336,72 A62,62 0 0 1 345,112', A, 2.5) + sp(343, 121, 104, A) + bd(280, 170, 'Querruder', M) + tx(280, 188, 'Steuer rechts: rechte Fläche runter', { a: 'middle', s: 10.5 }) + tx(280, 204, 'Rollen', { a: 'middle', c: G }) + fo(465, 100, 14, 1.35) + pa('M452,50 A54,54 0 0 1 494,54', A, 2.5) + sp(502, 60, 38, A) + bd(465, 170, 'Seitenruder', M) + tx(465, 188, 'rechtes Pedal: Nase nach rechts', { a: 'middle', s: 10.5 }) + tx(465, 204, 'Gieren', { a: 'middle', c: G })],
      S2: () => ['Horizont in der Frontscheibe bei drei Geschwindigkeiten', re(0, 0, 560, 230, '#f3f6fb') + blick(14, 40, 168, 110, 26, 0) + blick(196, 40, 168, 110, 15, 0) + blick(378, 40, 168, 110, 0, 0) + bd(98, 26, 'schnell · ca. 110 KIAS', M) + bd(280, 26, 'Reiseflug · ca. 2300 RPM', M) + bd(462, 26, 'langsam · ca. 80 KIAS', M) + tx(98, 174, 'Nase tiefer', M) + tx(280, 174, 'Horizont eine Handbreit', M) + tx(280, 189, 'über der Haube', M) + tx(462, 174, 'Nase höher', M) + tx(280, 216, 'Höhe bleibt in allen drei Fällen gleich: Leistung – Fluglage – Trimmung', { a: 'middle', c: G })],
      S3: () => ['Steigflug, Abfangen, Reiseflug und Sinkflug im Profil', himmel(560, 230, 206) + ln(20, 60, 540, 60, '#8794a7', 1.2, '5 5') + ln(20, 160, 540, 160, '#8794a7', 1.2, '5 5') + tx(26, 54, 'Zielhöhe 3000 ft', { c: G }) + tx(280, 154, 'Zielhöhe 2000 ft', { a: 'middle', c: G }) + pa('M24,192 L176,78 Q202,60 236,60 H334 Q352,60 366,72 L454,146 Q472,160 494,160 H540', T, 3) + ci(186, 71, 5, A) + ci(444, 138, 5, A) + fs(136, 106, 34, 0.7) + fs(286, 54, 2, 0.7) + fs(402, 96, -10, 0.7) + bd(24, 88, 'Steigflug') + tx(24, 103, '74 KIAS') + tx(196, 90, '50 ft vorher abfangen', { c: '#78350f' }) + bd(286, 32, 'Reiseflug', M) + bd(440, 88, 'Sinkflug') + tx(440, 103, '90 KIAS, 500 ft/min') + tx(436, 182, '50 ft vorher Leistung setzen', { c: '#78350f', a: 'middle' })],
      S4: () => ['Kurve von Kurs Ost auf Kurs West, von oben und von hinten', grund + pa('M40,176 H190 C300,176 300,56 190,56 H92', T, 3) + sp(82, 56, 180, T) + fo(130, 176, 90, 0.7) + fo(272, 118, 0, 0.7) + ci(226, 60, 5, A) + tx(40, 206, 'Kurs 090°') + tx(40, 40, 'Kurs 270°') + tx(150, 86, '15° vorher ausleiten', { c: '#78350f' }) + tx(150, 158, 'Luftraum links frei?') + re(330, 14, 216, 202, HI, 10) + ln(330, 116, 546, 116, HB, 1.5) + fh(438, 104, -30, 1.35) + bd(438, 38, '30° Querlage', M) + tx(438, 176, 'Kugel in der Mitte, leicht ziehen', M) + tx(438, 192, 'Lastvielfaches ca. 1,15 g', M)],
      S5: () => ['Leistungsbedarf über der Fahrt', re(0, 0, 560, 230, '#f3f6fb') + re(66, 20, 150, 168, '#fef3c7') + ln(66, 188, 530, 188, K, 2) + ln(66, 188, 66, 20, K, 2) + pa('M84,46 C120,120 160,146 216,148 C320,148 420,110 516,36', T, 3) + ln(84, 20, 84, 188, R, 2, '5 4') + ci(120, 104, 6, A) + ci(414, 105, 6, T) + ci(216, 148, 5, GR) + tx(84, 204, '48', M) + tx(414, 204, 'ca. 105', M) + tx(528, 204, 'KIAS', E) + tx(12, 34, 'Leistung', { b: 1 }) + tx(98, 38, 'Überziehen', { c: '#991b1b', b: 1 }) + tx(132, 100, 'Langsamflug', { b: 1, c: '#78350f' }) + tx(132, 114, 'viel Leistung', { c: '#78350f' }) + tx(424, 124, 'Reiseflug', { b: 1, c: '#075985' }) + tx(224, 168, 'geringster Leistungsbedarf', { c: '#065f46' }) + tx(236, 40, 'Im gelben Bereich gilt:', { b: 1 }) + tx(236, 55, 'langsamer fliegen braucht mehr Leistung') + tx(66, 224, 'Fahrt mit der Nase, Höhe mit der Leistung', { b: 1 }) + tx(530, 224, 'Skizze, nicht maßstäblich', { a: 'end', c: G })],
      S6: () => ['Überziehen und Ausleiten im Profil', himmel(560, 230, 212) + pa('M14,104 H150 C188,104 210,96 230,98 C250,101 262,126 278,140 C300,158 330,160 356,150 C410,132 460,110 546,76', T, 2.6, 'none', '7 5') + fs(56, 100, 2, 0.72) + fs(196, 96, 24, 0.72) + fs(272, 128, -22, 0.72) + fs(436, 116, 14, 0.72) + nr(56, 138, 1) + nr(196, 138, 2) + nr(258, 166, 3, R) + nr(436, 152, 4) + tx(14, 162, 'Leistung raus,') + tx(14, 176, 'Höhe halten') + tx(140, 40, 'Warnton, Schütteln,', { b: 1, c: '#991b1b' }) + tx(140, 54, 'weiche Ruder', { b: 1, c: '#991b1b' }) + tx(212, 192, 'Zug nachlassen,', { b: 1 }) + tx(212, 206, 'dann Vollgas', { b: 1 }) + tx(392, 180, 'sanft abfangen, steigen') + ln(330, 104, 330, 146, A, 1.5, '4 3') + sp(330, 152, 90, A, 0.8) + sp(330, 98, -90, A, 0.8) + tx(338, 108, 'Höhenverlust', { c: '#78350f' })],
      S7: () => ['Ablauf der Wiederholungsstunde', ablauf([['Abflug|74 KIAS', 0, ''], ['Geradeaus|±150 ft, ±10°', 0.62, 'Reiseflug'], ['Kurven|30° links, rechts', 0.62, 'je 180°'], ['Langsamflug|ca. 50–60 KIAS', 0.92, 'Sicherheitshöhe'], ['Überziehen|sofort ausleiten', 0.92, 'Sicherheitshöhe'], ['Rückflug|500 ft/min', 0.3, 'Platzrunde']])],
      S9: () => ['Stabiler Endanflug mit Abfangen von der Seite', himmel(560, 230, 178) + re(300, 178, 254, 9, G) + pa('M14,30 L372,166 Q400,174 440,174 H480', T, 3) + fs(118, 62, -3, 0.78, 30) + fs(424, 164, 6, 0.62, 30) + ln(196, 99, 196, 178, A, 1.5, '4 3') + ci(196, 99, 5, A) + ci(404, 178, 5, R) + ln(196, 99, 244, 62, A, 1.3) + bd(250, 44, 'Prüfung in 300 ft über Grund') + tx(250, 60, 'Mittellinie · Klappen voll · ca. 65 KIAS') + tx(250, 75, 'Checkliste fertig · sonst durchstarten') + tx(16, 122, 'Aufsetzpunkt bleibt') + tx(16, 136, 'in der Scheibe stehen') + tx(376, 206, 'Abfangen in 10–15 ft: Leistung raus') + tx(376, 221, 'Blick ans Bahnende', { c: G })],
      S10: () => ['Anflug mit und ohne Klappen und Durchstarten', himmel(560, 230, 172) + re(250, 172, 304, 9, G) + pa('M14,20 L330,168', '#8794a7', 2.2, 'none', '7 5') + pa('M14,74 L340,162 Q372,170 420,170', T, 3) + pa('M230,132 C262,146 290,138 326,118 L520,30', A, 2.6) + sp(528, 26, -25, A) + fs(110, 94, 3, 0.68) + fs(414, 72, 16, 0.68, 20) + bd(96, 30, 'Klappen voll: steiler', { c: G }) + bd(14, 138, 'ohne Klappen: flacher, schneller', { c: '#075985' }) + tx(14, 154, 'ca. 70–75 KIAS, schwebt länger aus') + ci(236, 134, 5, A) + tx(330, 38, 'Durchstarten', { b: 1, c: '#78350f', a: 'end' }) + tx(330, 53, 'Vollgas, Klappen 20°, 60 KIAS', E) + tx(400, 204, 'rund ein Drittel mehr Landestrecke ohne Klappen', { a: 'middle', c: G })],
      S11: () => ['Landung bei Seitenwind von oben', grund + re(330, 88, 224, 50, G) + ln(342, 113, 546, 113, '#ffffff', 2.5, '14 10') + ln(14, 113, 330, 113, T, 1.6, '6 5') + fo(96, 113, 72, 0.85) + fo(300, 113, 84, 0.85) + fo(446, 113, 90, 0.85) + nr(96, 168, 1) + nr(300, 168, 2) + nr(446, 168, 3) + bd(96, 194, 'Vorhaltewinkel', M) + tx(96, 209, 'Nase in den Wind', M) + bd(284, 194, 'Gerade richten', M) + tx(284, 209, 'Seitenruder, Fläche hängt', M) + bd(462, 194, 'Ausrollen', M) + tx(462, 209, 'Querruder in den Wind', M) + '<g transform="translate(200 44) rotate(90) scale(1.5)">' + ln(-16, 0, 8, 0, '#5b78b8', 2.5) + sp(16, 0, 0, '#5b78b8') + '</g>' + tx(214, 38, 'Wind von links', { c: '#2b4478', b: 1 }) + tx(214, 53, 'zuerst setzt das linke Rad auf', { c: '#2b4478' })],
      S12: () => ['Motorausfall: Was gilt in welcher Höhe', himmel(560, 230, 186) + re(14, 186, 176, 9, G) + pa('M24,178 H132 Q156,178 188,158 L430,42', T, 3) + sp(438, 38, -26, T) + fs(72, 174, 0, 0.62) + fs(268, 118, 24, 0.62) + fs(398, 56, 24, 0.62) + nr(72, 146, 1, R) + nr(246, 152, 2, R) + nr(372, 90, 3, R) + bd(14, 116, 'Auf der Bahn') + tx(14, 131, 'Startabbruch') + bd(262, 160, 'Kurz nach dem Abheben') + tx(262, 175, 'ca. 70 KIAS, geradeaus landen, höchstens 30°') + bd(392, 100, 'In der Platzrunde') + tx(392, 115, 'ca. 68 KIAS, direkt zur Bahn') + tx(392, 130, 'oder zu einem Feld') + tx(14, 24, 'Vor jedem Start laut ansagen', { b: 1, c: '#991b1b' }) + tx(14, 39, 'Umkehren zur Bahn dicht über dem Boden: nie', { c: '#991b1b' }) + tx(24, 214, 'Entscheidungspunkt auf der Bahn vorher festlegen', { c: G })],
      S14: () => ['Funkmeldungen in der Platzrunde', grund + pa(runde(70, 36, 420, 150), T, 3) + bahn(196, 177, 160, 18) + sp(280, 36, 180, T) + sp(70, 116, 90, T) + sp(490, 106, -90, T) + sp(150, 186, 0, T) + [[400, 186, 1], [330, 36, 2], [70, 74, 3], [116, 186, 4]].map((p) => nr(p[0], p[1], p[2])).join('') + bd(330, 64, '2 · „Linker Gegenanflug Bahn 09“', M) + bd(90, 100, '3 · „Queranflug“') + bd(86, 164, '4 · „Endanflug Bahn 09“') + bd(420, 164, '1 · „Abflugbereit“', E) + tx(300, 132, 'Platz ohne Turm: Absicht melden und selbst schauen', { a: 'middle', c: G }) + tx(280, 222, 'Beispiel für eine Linksplatzrunde. Es gilt die Karte des Platzes.', { a: 'middle', c: G })],
      S16: () => ['Einordnen hinter anderem Verkehr', grund + pa(runde(70, 36, 420, 150), T, 3) + bahn(196, 177, 160, 18) + fo(268, 36, -90, 0.8) + fo(138, 186, 90, 0.75, A) + ln(268, 58, 268, 112, A, 1.5, '4 3') + ln(138, 164, 138, 112, A, 1.5, '4 3') + ln(138, 112, 268, 112, A, 1.5) + sp(138, 112, 180, A, 0.8) + sp(268, 112, 0, A, 0.8) + tx(286, 60, 'du: Gegenanflug', { b: 1, c: '#075985' }) + tx(286, 75, 'Verkehr im Blick, Abstand halten') + tx(170, 164, 'Verkehr vor dir im Endanflug', { b: 1, c: '#78350f' }) + tx(286, 106, 'Eindrehen erst, wenn er querab', {}) + tx(286, 120, 'an dir vorbei ist') + tx(280, 222, 'Zu dicht: Gegenanflug etwas verlängern oder durchstarten. Nie S-Kurven dicht über dem Boden.', { a: 'middle', c: G })],
      S19: () => ['Feld prüfen und Landeeinteilung bei der Sicherheitslandung', grund + re(190, 146, 270, 34, '#a7e8cd', 3, GR) + bd(330, 168, 'Landefeld', { a: 'middle', c: '#065f46' }) + pf(90, 122, 500, 122, A, 2.5, '7 5') + nr(120, 122, 1) + tx(216, 114, 'Überflug ca. 500 ft neben dem Feld', { c: '#78350f' }) + pa('M500,122 Q528,122 528,94 V64 Q528,36 500,36 H92 Q62,36 62,66 V134 Q62,163 92,163 H196', T, 3) + sp(204, 163, 0, T) + sp(280, 36, 180, T) + sp(62, 104, 90, T) + nr(400, 36, 2, T) + nr(118, 163, 3, T) + tx(400, 62, 'niedrige Platzrunde, Klappen 10–20°', M) + tx(110, 196, 'Endanflug: Klappen voll, ca. 61–65 KIAS') + baum(474, 156) + baum(488, 160) + wind(520, 206, 180) + tx(110, 212, 'Hindernisse, Länge, Oberfläche, Neigung geprüft?', { c: G })],
      S20: () => ['Karte mit Platz, Übungsraum und Rückweg', grund + pa('M212,0 C236,56 188,120 226,230', '#5b78b8', 11) + ln(0, 190, 560, 138, '#C9A64B', 5) + ln(0, 40, 560, 88, '#8794a7', 2) + ln(0, 40, 560, 88, '#8794a7', 6, '1 12') + '<path d="M304,30 L520,22 L534,120 L316,126 Z" fill="#e0f2fe" fill-opacity="0.9" stroke="' + T + '" stroke-width="2.5" stroke-dasharray="8 5"/>' + bd(424, 62, 'Übungsraum', { a: 'middle', c: '#075985' }) + tx(424, 78, 'Sicherheitshöhe der Flugschule', M) + bahn(40, 116, 80, 14) + tx(80, 148, 'Platz', { a: 'middle', b: 1 }) + pf(126, 114, 300, 74, T, 2.5) + pa('M330,132 C280,176 180,160 128,128', A, 2.5, 'none', '7 5') + sp(122, 125, 211, A) + fo(424, 102, 60, 0.55) + tx(142, 88, 'Hinweg') + tx(290, 194, 'Rückweg entlang der Autobahn', { c: '#78350f' }) + tx(236, 218, 'Fluss, Autobahn und Bahnlinie helfen beim Zurückfinden', { c: G })],
      S22: () => ['Instrumente lesen und Umkehrkurve', re(0, 0, 560, 230, '#f3f6fb') + re(10, 10, 280, 210, '#edf1f7', 10) + [[62, 66], [238, 66], [62, 164], [238, 164]].map((p) => kreis(p[0], p[1], 36)).join('') + horiz(150, 66, 40, 0, 0) + kreis(150, 164, 38) + tx(62, 70, 'Fahrt', M) + tx(238, 70, 'Höhe', M) + tx(150, 168, 'Kurs', M) + tx(62, 168, 'Wendezeiger', { a: 'middle', s: 9.5 }) + tx(238, 168, 'Steigen', M) + pf(130, 66, 100, 66, A, 3) + pf(170, 66, 200, 66, A, 3) + pf(150, 86, 150, 124, A, 3) + pf(130, 82, 92, 132, A, 2) + pf(170, 82, 208, 132, A, 2) + re(304, 10, 246, 210, HI, 10) + wolke(500, 66, 1.6) + wolke(508, 130, 1.4) + pa('M322,60 H410 C480,60 480,140 410,140 H336', T, 3.2) + sp(326, 140, 180, T) + fo(360, 60, 90, 0.6) + bd(322, 94, 'Standardkurve') + tx(322, 109, '3° pro Sekunde') + tx(318, 176, 'Bei 100 kt ca. 15° Querlage') + tx(318, 192, '180° dauern 1 Minute') + tx(318, 208, 'Gegenkurs vorher ausrechnen', { c: G })],
      S23: () => ['Ablauf der Alleinflugstunde', ablauf([['Vorbereitung|Freigabe, Wetter', 0, 'am Boden'], ['2 Platzrunden|Aufsetzpunkt', 0.42, 'Platz'], ['Übungsraum|Kurven', 0.9, 'Sicherheitshöhe'], ['Langsamflug|ca. 60 KIAS', 0.9, 'Sicherheitshöhe'], ['Rückflug|Umkehrzeit', 0.42, 'melden'], ['Landung|selbst bewerten', 0, 'Debriefing']])],
      S25: () => ['Einflug in die Platzrunde eines fremden Platzes', grund + pa(runde(168, 56, 300, 116), T, 3) + bahn(262, 163, 108, 18) + sp(300, 56, 180, T) + sp(168, 120, 90, T) + pf(546, 12, 404, 50, A, 3) + fo(510, 22, -105, 0.65, A) + nr(452, 38, 1) + nr(230, 56, 2) + nr(206, 172, 3) + tx(14, 30, '1 · Schräg in den Gegenanflug einfliegen,', { b: 1 }) + tx(14, 45, 'in Platzrundenhöhe laut Karte') + tx(190, 84, '2 · Landecheckliste, Windsack prüfen', { b: 1 }) + tx(14, 200, '3 · Endanflug: Bahnnummer stimmt?', { b: 1 }) + tx(318, 126, 'Turm · Tankstelle', M) + re(290, 134, 56, 14, '#C98F6B', 2) + tx(546, 206, 'Lärmschutz: Orte umfliegen', { a: 'end', c: G }) + re(486, 150, 12, 9, '#C98F6B') + re(502, 154, 12, 9, '#C98F6B') + re(494, 166, 12, 9, '#C98F6B') + tx(14, 218, 'Funk rund 5 Minuten vorher', { c: G })],
      S26: () => ['Einflug in eine Kontrollzone über Pflichtmeldepunkte', grund + '<ellipse cx="330" cy="116" rx="200" ry="100" fill="#E7EEF8" stroke="#5b78b8" stroke-width="2.5" stroke-dasharray="9 6"/>' + bahn(262, 110, 150, 16) + re(330, 78, 10, 22, '#C98F6B') + re(323, 70, 24, 11, T, 2) + tx(354, 80, 'Turm', { b: 1 }) + [[134, 58, 'N1'], [232, 82, 'N2'], [516, 176, 'S1'], [436, 148, 'S2']].map((p) => '<polygon points="' + p[0] + ',' + (p[1] - 9) + ' ' + (p[0] + 9) + ',' + (p[1] + 7) + ' ' + (p[0] - 9) + ',' + (p[1] + 7) + '" fill="' + A + '"/>' + tx(p[0], p[1] + 21, p[2], { a: 'middle', b: 1 })).join('') + pa('M20,34 L134,58 L232,82 L268,104', T, 3) + sp(276, 109, 32, T) + fo(76, 46, 102, 0.65) + ci(64, 100, 16, 'none', A, 2) + sp(80, 102, 90, A, 0.8) + tx(20, 136, 'ohne Freigabe:', { b: 1, c: '#78350f' }) + tx(20, 150, 'davor warten') + bd(258, 36, 'Kontrollzone (Luftraum D)', { c: '#2b4478' }) + tx(330, 190, 'Freigabe, Höhe und Meldepunkte genau einhalten', M) + tx(20, 188, '1 · ATIS abhören', { c: G }) + tx(20, 203, '2 · Turm rufen', { c: G }) + tx(20, 218, '3 · zurücklesen', { c: G })],
      S27: () => ['Bei schlechtem Wetter rechtzeitig umkehren', himmel(560, 230, 226) + [[60, 22, 1.2], [160, 28, 1.5], [270, 40, 1.8], [390, 58, 2.1], [500, 78, 2.4]].map((p) => wolke(p[0], p[1], p[2])).join('') + pa('M0,200 C90,190 150,206 240,186 C330,166 400,150 560,112 V230 H0 Z', HB, 1.5, '#CFDDC2') + pa('M20,108 H236 C286,108 286,146 236,146 H44', T, 3) + sp(34, 146, 180, T) + fs(120, 104, 0, 0.62, 10) + ci(236, 108, 6, A) + bd(252, 100, 'Entscheidungspunkt', { c: '#78350f' }) + pa('M288,112 L430,116', R, 2.2, 'none', '6 5') + kreuz(446, 116) + tx(76, 166, 'zurück, solange die Sicht reicht') + ln(60, 152, 60, 194, A, 1.3, '3 3') + tx(68, 186, 'mind. 500 ft über Grund', { c: '#78350f' }) + tx(552, 222, 'Gelände steigt, Wolken sinken', { a: 'end', b: 1, c: '#991b1b' })],
      S28: () => ['Position aus zwei VOR-Standlinien', grund + pa('M0,150 C120,130 180,190 330,170 C440,154 500,190 560,176', '#5b78b8', 8) + [[96, 182, T, 'VOR 1'], [470, 190, A, 'VOR 2']].map((p) => ci(p[0], p[1], 30, 'none', p[2], 1.2) + [0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const q = a * Math.PI / 180; return ln(p[0] + 25 * Math.sin(q), p[1] - 25 * Math.cos(q), p[0] + 30 * Math.sin(q), p[1] - 30 * Math.cos(q), p[2], 1.5); }).join('') + ci(p[0], p[1], 5, p[2]) + tx(p[0] + 36, p[1] + 20, p[3], { b: 1 })).join('') + ln(96, 182, 372, 32, T, 2.6) + ln(470, 190, 262, 24, A, 2.6) + ci(312.6, 64.3, 8, R) + fo(312.6, 64.3, 61, 0.55) + bd(330, 74, 'Deine Position', { c: '#991b1b' }) + tx(140, 128, 'Radial 061', { b: 1, c: '#075985' }) + tx(418, 128, 'Radial 309', { b: 1, c: '#78350f' }) + tx(14, 24, '1 · Frequenz, Kennung hören') + tx(14, 40, '2 · Nadel in die Mitte, „FROM“') + tx(14, 56, '3 · Radial einzeichnen') + tx(14, 72, '4 · zweite Station kreuzen') + tx(548, 24, 'GPS nur als Gegenprobe', { a: 'end', c: G })],
      S29: () => ['Ausweichen zu einem anderen Platz', grund + ln(44, 186, 250, 96, T, 3) + ln(250, 96, 500, 34, '#8794a7', 2.4, '8 6') + wolke(440, 46, 1.9) + ci(44, 186, 6, T) + ci(250, 96, 7, A) + pf(250, 96, 412, 176, A, 3) + bahn(396, 184, 84, 14) + fo(170, 131, 66, 0.65) + bd(240, 78, 'Entscheidung 10:32', { a: 'end', c: '#78350f' }) + tx(356, 124, '16 NM · Kurs ca. 115°', { b: 1 }) + tx(356, 139, 'bei 100 kt rund 10 Minuten') + tx(438, 214, 'Ausweichplatz', { a: 'middle', b: 1 }) + tx(14, 24, '1 · Uhrzeit und Position auf der Karte markieren') + tx(14, 40, '2 · Kurs und Strecke schätzen') + tx(14, 56, '3 · Zeit und Kraftstoff prüfen') + tx(44, 212, 'Startplatz', { c: G })],
      S30: () => ['Entscheiden: weiter, ausweichen oder umkehren', re(0, 0, 560, 230, '#f3f6fb') + re(196, 10, 168, 38, T, 10) + tx(280, 27, 'An jedem Wendepunkt', { a: 'middle', c: '#ffffff', b: 1 }) + tx(280, 41, 'Wetter · Zeit · Kraftstoff · ich', { a: 'middle', c: '#ffffff' }) + pf(230, 48, 104, 82, G, 2) + pf(280, 48, 280, 82, G, 2) + pf(330, 48, 456, 82, G, 2) + [[14, '#ecfdf5', GR, 'Weiter', ['Sicht und Wolken über deiner', 'Grenze, Zeit im Plan,', 'Kraftstoff mit Reserve']], [196, '#fef3c7', A, 'Ausweichen', ['Ziel unsicher, Zeit knapp', 'oder Bahn gesperrt:', 'nächsten Platz anfliegen']], [378, '#fef2f2', R, 'Umkehren', ['Wetter wird schlechter', 'oder Position unklar:', 'zurück ins Bekannte']]].map((b) => re(b[0], 84, 168, 100, b[1], 10, b[2]) + bd(b[0] + 84, 106, b[3], { a: 'middle', c: b[2], s: 14 }) + b[4].map((l, i) => tx(b[0] + 84, 128 + i * 16, l, M)).join('')).join('') + tx(280, 210, 'Umkehren ist nie ein Fehler. Im Zweifel FIS oder deinen Fluglehrer rufen.', { a: 'middle', c: G })],
      S31: () => ['Dreieck über mindestens 270 km mit zwei Landungen', grund + pa('M330,0 C320,60 380,120 350,230', '#5b78b8', 9) + '<polygon points="84,178 280,42 492,150" fill="none" stroke="' + T + '" stroke-width="3" stroke-linejoin="round"/>' + sp(190, 104.5, -35, T, 1.2) + sp(394, 100, 27, T, 1.2) + sp(278, 164.8, 176, T, 1.2) + ci(84, 178, 8, T) + ci(280, 42, 8, A) + ci(492, 150, 8, A) + bd(84, 206, 'Startplatz', M) + bd(296, 34, 'Platz 1 · Landung bis zum Stillstand') + bd(546, 180, 'Platz 2 · Landung', E) + tx(546, 195, 'bis zum Stillstand', E) + tx(166, 96, '92 km · 50 NM', { b: 1, a: 'end' }) + tx(410, 88, '98 km · 53 NM', { b: 1 }) + tx(238, 188, '95 km · 51 NM', { b: 1 }) + tx(14, 24, 'zusammen 285 km', { b: 1, c: '#075985' }) + tx(14, 40, 'gefordert: 270 km (150 NM)')],
      S32: () => ['Eigenes Programm für den Alleinflug', ablauf([['3 Platzrunden|Punktlandung', 0.38, '30 Min.'], ['Übungsraum|Steilkurven', 0.92, '25 Min.'], ['Langsamflug|2 Kurven', 0.92, ''], ['Kurze Strecke|1 Wendepunkt', 0.66, '35 Min.'], ['Einflug|Platzrunde', 0.38, ''], ['Landung|Stillstand', 0, '1:45 h']])],
      S33: () => ['Toleranzen in der praktischen Prüfung', re(0, 0, 560, 230, HI) + re(0, 60, 560, 88, '#D8EBDD') + ln(0, 104, 560, 104, GR, 2, '8 6') + pa('M10,108 C70,72 120,136 190,104 C260,74 320,130 390,100 C440,82 480,112 520,102', T, 3) + fs(526, 96, 1, 0.65) + tx(10, 54, 'Höhe +150 ft', { b: 1, c: '#065f46' }) + tx(10, 164, 'Höhe −150 ft', { b: 1, c: '#065f46' }) + tx(300, 82, 'im grünen Band bleiben', { a: 'middle', c: '#065f46' }) + [[14, 'Kurs', '±10°'], [196, 'Fahrt im Start und Anflug', '+15 / −5 kt'], [378, 'Fahrt sonst', '±15 kt']].map((b) => re(b[0], 176, 168, 42, '#ffffff', 8, '#a5d8f5') + tx(b[0] + 84, 193, b[1], M) + bd(b[0] + 84, 210, b[2], { a: 'middle', s: 13, c: '#075985' })).join('') + tx(550, 28, 'Der Prüfer berücksichtigt Böen.', { a: 'end', c: G })],
      S34: () => ['Ablauf der Probeprüfung in fünf Teilen', ablauf([['Vorbereitung|Teil 1', 0, 'Unterlagen, Check'], ['Abflug|Teil 1', 0.34, 'Verfahren'], ['Strecke|Teil 3', 0.72, 'Navigation'], ['Flugmanöver|Teil 2', 0.94, 'Steilkurven'], ['Notverfahren|Teil 5', 0.56, 'Notlandung'], ['Landungen|Teil 4', 0, 'Durchstarten']])]
    };
  }

  renderVals() {
    const S = this.state;
    this.ich = S.role === 'schueler' ? S.ich : '';
    const PH = ['Phase 1 · Grundlagen', 'Phase 2 · Platzrunde', 'Phase 3 · Fortgeschritten', 'Phase 4 · Navigation', 'Phase 5 · Prüfung'];
    // Probe-Ausbildungsplan PPL(A): [Nr, Phase, Titel, Minuten mit Fluglehrer, Minuten allein]
    const PL = [
      [1, 0, 'Übung 1–5: Flugzeug kennenlernen, erster Flug, Ruderwirkung, Rollen', 60, 0],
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
      [13, 1, 'Übung 13: Wiederholung Platzrunde', 60, 0],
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
      [31, 3, 'Langer Überlandflug allein (mind. 270 km)', 0, 180],
      [32, 4, 'Alleinflug Wiederholung', 0, 105],
      [33, 4, 'Wiederholung aller Übungen', 90, 0],
      [34, 4, 'Probeprüfung', 90, 0]
    ];
    // Beschreibung je Flugstunde (Vorlage): Ziel, Ablauf, Manöver als [Name, Zeichnung, Schritte], Skizze und Beispielwerte.
    // Werte passend zur C172S; Muster mit Vergaser haben zusätzlich die Vergaservorwärmung.
    const D = {
      1: {
        ziel: 'Flugzeug, Cockpit und Ablauf eines Flugs kennenlernen, am Boden sicher rollen und selbst spüren, wie jedes Ruder wirkt.',
        ablauf: [['Briefing · 20 Min.', 'Ablauf des Flugs, Verhalten im Notfall und die Übergabe der Steuer: „Du hast die Steuer“ – „Ich habe die Steuer“.'], ['Vorflugkontrolle zusammen', 'Einmal rund ums Flugzeug nach Checkliste.'], ['Anlassen und Rollen', 'Bremsen prüfen, dann rollst du selbst.'], ['Start und Flug in den Übungsraum', 'Der Fluglehrer startet, du beobachtest und hältst dann die Höhe.'], ['Ruder ausprobieren', 'Jedes Ruder einzeln, danach Leistung, Trimmung und Klappen.'], ['Rückflug und Debriefing · 15 Min.', 'Was war neu, was üben wir beim nächsten Mal.']],
        man: [
          ['Vorflugkontrolle', 'rund', ['Bordbuch prüfen: Ist die Wartung gültig, sind Mängel offen?', 'Im Cockpit: Zündung aus und Schlüssel abgezogen, Hauptschalter ein, Kraftstoffanzeige ablesen, Klappen ausfahren, Hauptschalter aus.', 'Immer in derselben Richtung um das Flugzeug: Ruder frei beweglich, Scharniere und Sicherungen fest, Reifen und Bremsen in Ordnung.', 'Kraftstoff in den Tanks messen und an jeder Ablassstelle auf Wasser prüfen.', 'Ölstand, Propeller, Lufteinlässe und Staurohr kontrollieren. Vom Propeller immer Abstand halten.']],
          ['Rollen am Boden', 'rollen', ['Vor dem Anlassen umsehen und laut „Propeller frei“ rufen.', 'Gleich nach dem Losrollen beide Bremsen kurz prüfen.', 'Mit den Füßen lenken, etwa im Schritttempo. Das Tempo regelst du mit der Leistung, nicht mit schleifender Bremse.', 'Auf der gelben Linie bleiben und auf die Flächenspitzen achten.', 'Bei Wind von vorn das Querruder in den Wind halten, bei Wind von hinten vom Wind weg und das Höhenruder leicht drücken.']],
          ['Wirkung der Ruder', 'ruder', ['Höhenruder: Ziehen hebt die Nase, Drücken senkt sie. Die Fahrt ändert sich mit.', 'Querruder: rollt das Flugzeug. Die Nase wandert dabei zuerst kurz in die andere Richtung.', 'Seitenruder: dreht die Nase nach links und rechts. Mit Quer- und Seitenruder zusammen bleibt die Kugel in der Mitte.', 'Langsam geflogen fühlen sich die Ruder weich an, schnell geflogen fest.']],
          ['Leistung, Trimmung und Klappen', 'hebel', ['Mehr Leistung: Die Nase will nach oben und nach links. Mit dem rechten Seitenruder gegenhalten.', 'Erst die Fluglage halten, dann den Druck am Steuer wegtrimmen. Nie mit der Trimmung steuern.', 'Klappen nur im erlaubten Fahrtbereich ausfahren.', 'Beim Ausfahren will die Nase nach oben: nachdrücken und neu trimmen.']]
        ],
        sk: 'S1',
        vals: [['Rollen', 'Schritttempo'], ['Motorcheck vor dem Start', 'ca. 1800 RPM'], ['Klappen 10°', 'bis 110 KIAS'], ['Klappen 20° und voll', 'bis 85 KIAS']]
      },
      2: {
        ziel: 'Höhe, Kurs und Fahrt mit Fluglage, Leistung und Trimmung sauber halten. Zielwert: Höhe ±150 ft, Kurs ±10°.',
        ablauf: [['Briefing · 15 Min.', 'Fluglage nach dem Horizont, Reihenfolge Leistung – Fluglage – Trimmung.'], ['Vorflugkontrolle und Rollen', 'Du machst beides selbst, der Fluglehrer schaut zu.'], ['Steigflug in den Übungsraum', 'Du übernimmst nach dem Start.'], ['Geradeausflug einrichten', 'Drei Mal neu aus verschiedenen Fluglagen.'], ['Fahrt ändern, Höhe halten', 'Von ca. 110 auf 80 KIAS und zurück.'], ['Rückflug und Debriefing · 15 Min.', 'Bewertung je Übung.']],
        man: [
          ['Horizontalflug einrichten', 'gerade', ['In der Zielhöhe die Nase auf die Reiseflug-Lage senken und dort halten.', 'Fahrt aufbauen lassen, dann die Leistung auf ca. 2300 RPM setzen.', 'Merken, wie weit der Horizont über der Motorhaube steht: gut eine Handbreit.', 'Druck am Steuer wegtrimmen. Lässt du kurz los, bleibt die Nase stehen.']],
          ['Kurs halten', 'punkt', ['Einen Punkt weit vorn am Horizont suchen und genau darauf zufliegen.', 'Flächen waagerecht, Kugel in der Mitte.', 'Kleine Abweichungen mit flacher Querlage korrigieren, nicht mit dem Seitenruder schieben.', 'Kurskreisel mit dem Kompass abgleichen, danach etwa alle 15 Minuten.']],
          ['Fahrt ändern, Höhe halten', 'pat', ['Langsamer: Leistung zurück, die Nase nach und nach etwas heben, damit die Höhe bleibt, neu trimmen.', 'Schneller: Leistung rein, die Nase nach und nach senken, neu trimmen.', 'Merksatz: Leistung – Fluglage – Trimmung.', 'Meist nach draußen schauen, Höhe und Fahrt nur kurz prüfen.']]
        ],
        sk: 'S2',
        vals: [['Reiseflug', 'ca. 2300 RPM, ca. 100–110 kt'], ['Langsamer Horizontalflug', 'ca. 80 KIAS'], ['Zielwert Höhe', '±150 ft'], ['Zielwert Kurs', '±10°']]
      },
      3: {
        ziel: 'Gleichmäßig steigen und sinken und genau in der Zielhöhe in den Horizontalflug übergehen.',
        ablauf: [['Briefing · 15 Min.', 'Welche Fahrt für welchen Zweck, Reihenfolge beim Einleiten und Abfangen.'], ['Start und Steigflug', 'Du fliegst den Steigflug ab dem Start.'], ['Abfangen in drei Zielhöhen', 'Jeweils auf ±100 ft genau.'], ['Sinkflug mit Leistung', 'Mit fester Fahrt und fester Sinkrate.'], ['Gleitflug', 'Leistung raus, beste Gleitgeschwindigkeit halten.'], ['Rückflug und Debriefing · 15 Min.', 'Bewertung je Übung.']],
        man: [
          ['Steigflug einleiten', 'steig', ['Luftraum vorn und oben prüfen.', 'Vollgas, gleichzeitig mit dem rechten Seitenruder die Kugel in der Mitte halten.', 'Nase in Steigfluglage, die Fahrt auf ca. 74 KIAS (Vy) einpendeln lassen und trimmen.', 'Alle 500 ft die Nase kurz senken oder leicht kurven, um nach vorn zu sehen. Öldruck und Öltemperatur prüfen.']],
          ['Abfangen in der Zielhöhe', 'apt', ['Rechtzeitig beginnen: etwa 10 % der Steigrate vorher, bei 500 ft/min also 50 ft.', 'Nase auf die Reiseflug-Lage senken und die Fahrt aufbauen lassen.', 'Erst dann die Leistung auf ca. 2300 RPM zurücknehmen und trimmen.', 'Merksatz: Fluglage – Leistung – Trimmung.']],
          ['Sinkflug mit Leistung', 'sink', ['Luftraum vorn und unten prüfen.', 'Leistung verringern und die Nase leicht senken, sodass die Fahrt bei ca. 90 KIAS bleibt.', 'Sinkrate mit der Leistung regeln, Fahrt mit der Nase: Ziel ca. 500 ft/min.', '50 ft vor der Zielhöhe Leistung setzen, Nase in Reiseflug-Lage, trimmen.']],
          ['Gleitflug', 'gleit', ['Vergaservorwärmung ein (falls vorhanden), Leistung ganz raus.', 'Höhe halten, bis die Fahrt auf ca. 68 KIAS gesunken ist, dann die Nase senken und trimmen.', 'Etwa alle 1000 ft kurz Leistung geben, damit der Motor warm bleibt.', 'Den Blickwinkel zum Boden merken: So weit kommst du bei einem Motorausfall.']]
        ],
        sk: 'S3',
        vals: [['Bestes Steigen (Vy)', 'ca. 74 KIAS'], ['Steilstes Steigen (Vx)', 'ca. 62 KIAS'], ['Reisesteigflug', 'ca. 75–85 KIAS'], ['Sinkflug', 'ca. 90 KIAS, 500 ft/min'], ['Gleitflug', 'ca. 68 KIAS']]
      },
      4: {
        ziel: 'Kurven mit 15–30° Querlage koordiniert fliegen, dabei Höhe und Fahrt halten und genau auf dem gewünschten Kurs ausleiten.',
        ablauf: [['Briefing · 15 Min.', 'Kräfte in der Kurve, Kugel, Vorhalt beim Ausleiten.'], ['Flug in den Übungsraum', 'Steigflug und Abfangen wie in der letzten Stunde.'], ['Kurven links und rechts', 'Erst 15°, dann 30° Querlage, je 180°.'], ['Kurven auf angesagte Kurse', 'Ausleiten auf ±10° genau.'], ['Kurven im Steigflug und Sinkflug', 'Mit fester Fahrt.'], ['Rückflug und Debriefing · 15 Min.', 'Bewertung je Übung.']],
        man: [
          ['Kurve im Horizontalflug', 'kurve', ['Luftraum in Kurvenrichtung prüfen und ansagen: „Links frei“.', 'Mit dem Querruder einrollen und gleichzeitig mit dem Seitenruder in dieselbe Richtung mitgehen.', 'Bei 30° das Querruder neutral stellen und leicht ziehen, damit die Höhe bleibt.', 'Die Nase wandert gleichmäßig am Horizont entlang. Kugel, Höhe und Querlage nur kurz prüfen.']],
          ['Ausleiten auf Kurs', 'ausleiten', ['Vorhalt: die halbe Querlage. Bei 30° also 15° vor dem Zielkurs beginnen.', 'Mit Quer- und Seitenruder gerade rollen und den Zug am Höhenruder nachlassen.', 'Kurs am Kurskreisel prüfen, den Rest mit flacher Querlage korrigieren.']],
          ['Kurven im Steigflug und Sinkflug', 'steigk', ['Im Steigflug höchstens 15° Querlage, sonst bricht die Steigrate ein.', 'Die Nase etwas tiefer halten, damit die Fahrt bei ca. 74 KIAS bleibt.', 'Im Sinkflug bis 30°: Fahrt mit der Nase, Sinkrate mit der Leistung.', 'Im Steigflug will die Querlage von selbst größer werden, im Sinkflug kleiner. Mit dem Querruder ausgleichen.']],
          ['Kurve nach Magnetkompass', 'kompass', ['Der Kompass zeigt in der Kurve falsch an. Auf Nordkurs früher ausleiten, auf Südkurs später.', 'Auf Ost und West stimmt er in der Kurve, zeigt dort aber beim Schneller- und Langsamerwerden falsch.', 'Ablesen und mit dem Kurskreisel abgleichen nur im ruhigen Geradeausflug.']]
        ],
        sk: 'S4',
        vals: [['Mittlere Kurve', '30° Querlage'], ['Kurve im Steigflug', 'höchstens 15° Querlage'], ['Ausleiten bei 30°', '15° vor dem Zielkurs'], ['Lastvielfaches bei 30°', 'ca. 1,15 g'], ['Überziehgeschwindigkeit bei 30°', 'ca. 7 % höher']]
      },
      5: {
        ziel: 'Das Flugzeug sicher knapp über der Überziehgeschwindigkeit fliegen, Höhe und Kurs halten und jederzeit in den Reiseflug zurückkehren.',
        ablauf: [['Briefing · 15 Min.', 'Warum langsamer fliegen mehr Leistung braucht, Anzeichen des Überziehens.'], ['Steigflug auf Sicherheitshöhe', 'Die Höhe legt die Flugschule fest.'], ['Sicherheitscheck', 'Höhe, Konfiguration, nichts liegt lose, Motorwerte, nicht über Ortschaften, Luftraum frei.'], ['Langsamflug ohne und mit Klappen', 'Je zwei Minuten geradeaus.'], ['Flache Kurven im Langsamflug', 'Links und rechts, je 90°.'], ['Rückflug und Debriefing · 15 Min.', 'Bewertung je Übung.']],
        man: [
          ['Langsamflug ohne Klappen', 'langsam', ['Sicherheitscheck, Luftraum frei.', 'Leistung auf ca. 1500 RPM zurücknehmen und die Höhe durch Ziehen halten, bis die Fahrt auf ca. 60 KIAS gesunken ist.', 'Leistung wieder so weit erhöhen, dass die Höhe bleibt, und trimmen.', 'Jetzt gilt: Fahrt mit der Nase, Höhe mit der Leistung.', 'Die Ruder sind weich: größere Ausschläge nötig, Kugel mit dem rechten Seitenruder in der Mitte halten.']],
          ['Langsamflug mit Klappen', 'langsamk', ['Unter 110 KIAS Klappen 10°, unter 85 KIAS stufenweise bis voll.', 'Bei jeder Stufe nachdrücken, damit das Flugzeug nicht steigt.', 'Fahrt auf ca. 50 KIAS einrichten. Dafür brauchst du deutlich mehr Leistung als ohne Klappen.', 'Beim ersten Warnton die Nase etwas senken.']],
          ['Kurven im Langsamflug', 'flach', ['Höchstens 15° Querlage.', 'Vor dem Einleiten etwas Leistung nachschieben, weil die Überziehgeschwindigkeit in der Kurve steigt.', 'Weich ein- und ausleiten, Kugel in der Mitte.']],
          ['Zurück in den Reiseflug', 'schneller', ['Vollgas, mit dem Seitenruder gegenhalten.', 'Höhe halten: die Nase nach und nach senken, während die Fahrt steigt.', 'Klappen stufenweise einfahren, jede Stufe erst bei steigender Fahrt.', 'Bei ca. 100 KIAS die Leistung auf ca. 2300 RPM setzen und trimmen.']]
        ],
        sk: 'S5',
        vals: [['Überziehgeschwindigkeit ohne Klappen', 'ca. 48 KIAS'], ['Überziehgeschwindigkeit, Klappen voll', 'ca. 40 KIAS'], ['Langsamflug ohne Klappen', 'ca. 55–60 KIAS'], ['Langsamflug, Klappen voll', 'ca. 50 KIAS'], ['Querlage', 'höchstens 15°']]
      },
      6: {
        ziel: 'Die Anzeichen des Überziehens früh erkennen, sofort und mit wenig Höhenverlust ausleiten und verstehen, wie du Trudeln vermeidest.',
        ablauf: [['Briefing · 20 Min.', 'Anstellwinkel, Anzeichen, Reihenfolge beim Ausleiten.'], ['Steigflug auf Sicherheitshöhe', 'Hoch genug, um in sicherer Höhe wieder im Horizontalflug zu sein. Die Höhe legt die Flugschule fest.'], ['Sicherheitscheck vor jeder Übung', 'Dazu eine Kurve, um den Luftraum unter dir zu prüfen.'], ['Überziehen ohne Klappen', 'Erst bis zum Warnton, dann bis zum Abreißen.'], ['Überziehen mit Klappen und in der Kurve', 'So, wie es im Anflug passieren könnte.'], ['Rückflug und Debriefing · 15 Min.', 'Bewertung je Übung.']],
        man: [
          ['Überziehen im Geradeausflug', 'stall', ['Sicherheitscheck, Bezugspunkt vorn merken.', 'Leistung ganz raus und die Höhe durch Ziehen halten. Die Fahrt nimmt ab.', 'Anzeichen: Nase hoch, weiche Ruder, Warnton, Schütteln.', 'Ausleiten: Zug am Höhenruder nachlassen, bis die Warnung aufhört. Das ist der wichtigste Schritt.', 'Vollgas und die Richtung mit dem Seitenruder halten.', 'Fliegt das Flugzeug wieder: Flächen gerade, sanft in den Steigflug, Höhenverlust merken.']],
          ['Überziehen mit Klappen', 'stallk', ['Wie im Endanflug einrichten: Klappen voll, ca. 65 KIAS, etwas Leistung.', 'Die Nase langsam heben. Die Warnung kommt später, und eine Fläche kann plötzlich kippen.', 'Zug nachlassen, Vollgas, mit dem Seitenruder die Richtung halten.', 'Klappen auf 20°, weiter einfahren erst bei sicherer Steigrate, wie beim Durchstarten.']],
          ['Überziehen in der Kurve', 'kurvstall', ['In der Kurve reißt die Strömung schon bei höherer Fahrt ab.', 'Typische Falle: zu weit über die Mittellinie geflogen und beim Eindrehen in den Endanflug fester gezogen.', 'Ausleiten: erst Zug nachlassen, dann die Flächen gerade rollen, dann Leistung.', 'Im echten Anflug nie enger ziehen, sondern durchstarten.']],
          ['Trudeln vermeiden', 'trudel', ['Trudeln entsteht nur aus Überziehen und Gieren zusammen. Ohne Überziehen kein Trudeln.', 'Kippt eine Fläche ab: sofort Zug nachlassen und das Drehen mit dem Seitenruder stoppen. Nicht mit dem Querruder gegenhalten.', 'Dreht das Flugzeug weiter: Leistung raus, Querruder neutral, volles Seitenruder gegen die Drehung, dann Höhenruder zügig nach vorn, bis die Drehung aufhört.', 'Danach Seitenruder neutral und sanft abfangen.', 'Im Schulflug übst du nur das Vermeiden. Absichtliches Trudeln gehört nicht dazu.']]
        ],
        sk: 'S6',
        vals: [['Überziehgeschwindigkeit ohne Klappen', 'ca. 48 KIAS'], ['Überziehgeschwindigkeit, Klappen voll', 'ca. 40 KIAS'], ['In der Kurve mit 30°', 'ca. 7 % höher'], ['In der Kurve mit 45°', 'ca. 19 % höher'], ['Durchstarten, Klappen 20°', 'ca. 60 KIAS']]
      },
      7: {
        ziel: 'Die Grundmanöver selbstständig und flüssig hintereinander fliegen, ohne dass der Fluglehrer eingreifen muss.',
        ablauf: [['Briefing · 15 Min.', 'Du erklärst jedes Manöver kurz selbst.'], ['Vorflugkontrolle, Rollen, Funk', 'Ohne Hilfe nach Checkliste.'], ['Steigen, Abfangen, Geradeaus', 'Mit Fahrtänderungen auf Ansage.'], ['Kurven auf angesagte Kurse', 'Auch im Steig- und Sinkflug.'], ['Langsamflug und Überziehen', 'Mit Sicherheitscheck vor jeder Übung.'], ['Rückflug und Debriefing · 20 Min.', 'Entscheidung: bereit für die Platzrunde?']],
        man: [
          ['Steigen, Abfangen, Geradeaus', 'apt', ['Mit ca. 74 KIAS auf die angesagte Höhe steigen, 50 ft vorher abfangen.', 'Reiseflug mit ca. 2300 RPM einrichten und trimmen.', 'Zwei Minuten lang Höhe (±150 ft) und Kurs (±10°) halten.', 'Auf Ansage auf 80 KIAS verlangsamen und zurück, die Höhe bleibt.']],
          ['Kurven auf angesagte Kurse', 'ausleiten', ['Vor jeder Kurve den Luftraum prüfen und ansagen.', 'Je eine Kurve mit 30° nach links und rechts über 180°.', 'Eine Steigflugkurve mit 15° und eine Sinkflugkurve mit 30°.', 'Jeweils 15° vor dem Kurs ausleiten, bei 15° Querlage entsprechend 7–8° vorher.']],
          ['Langsamflug und Überziehen', 'langsamk', ['Sicherheitscheck laut mitsprechen.', 'Langsamflug mit vollen Klappen bei ca. 50 KIAS, dabei eine flache Kurve.', 'Überziehen bis zum Warnton, dann Zug nachlassen und Vollgas.', 'Klappen auf 20°, in den Steigflug übergehen, so wenig Höhe wie möglich verlieren.']],
          ['Rückflug zum Platz', 'heim', ['Selbst sagen, wo der Platz liegt und welche Merkmale dorthin führen.', 'Sinkflug rechtzeitig beginnen: Für 1500 ft brauchst du bei 500 ft/min 3 Minuten, bei 100 kt also rund 5 NM.', 'Funkspruch vorbereiten und mit dem Fluglehrer absprechen.']]
        ],
        sk: 'S7',
        vals: [['Steigflug (Vy)', 'ca. 74 KIAS'], ['Reiseflug', 'ca. 2300 RPM'], ['Langsamflug, Klappen voll', 'ca. 50 KIAS'], ['Sinkflug', 'ca. 90 KIAS, 500 ft/min'], ['Zielwerte', 'Höhe ±150 ft, Kurs ±10°']]
      },
      8: {
        ziel: 'Den Aufbau der Platzrunde kennen, den Start selbst fliegen und die ersten Landungen mit Hilfe des Fluglehrers machen.',
        ablauf: [['Briefing · 20 Min.', 'Platzrunde auf der Karte, Höhen, Checklisten und Funk je Abschnitt.'], ['Eine Platzrunde zum Zuschauen', 'Der Fluglehrer fliegt und spricht jeden Schritt laut mit.'], ['Start und Steigflug', 'Ab jetzt fliegst du.'], ['3–4 Platzrunden', 'Anflug und Landung gemeinsam, der Fluglehrer hilft beim Abfangen.'], ['Ein Durchstarten', 'Damit du weißt: Man kann jeden Anflug abbrechen.'], ['Debriefing · 15 Min.', 'Welcher Abschnitt braucht am meisten Übung?']],
        man: [
          ['Start und Steigflug', 'start', ['Vor dem Aufrollen: Startcheckliste fertig, Endanflug frei, Wind geprüft.', 'Auf der Mittellinie ausrichten, Kurskreisel mit der Bahnrichtung vergleichen.', 'Zügig Vollgas, Motorwerte und Fahrtanzeige prüfen, mit dem Seitenruder auf der Mittellinie bleiben.', 'Bei ca. 55 KIAS die Nase heben und abheben lassen.', 'Mit ca. 74 KIAS steigen und kurz zurückschauen: Bist du in Verlängerung der Bahn?']],
          ['Die fünf Abschnitte', 'runde', ['Abflug: geradeaus bis ca. 500 ft über Grund.', 'Querabflug: um 90° eindrehen und weiter steigen.', 'Gegenanflug: parallel zur Bahn in Platzrundenhöhe. Querab Aufsetzpunkt Landecheckliste, ca. 1700 RPM, Klappen 10°.', 'Queranflug: Klappen 20°, ca. 70 KIAS, Endanflug auf Verkehr prüfen.', 'Endanflug: auf die Mittellinie eindrehen, Klappen voll, ca. 65 KIAS.']],
          ['Endanflug und Landung', 'final', ['Aufsetzpunkt in der Scheibe beobachten: Wandert er nach oben, bist du zu tief; wandert er nach unten, zu hoch.', 'Zu tief: Leistung nachschieben, nicht einfach ziehen.', 'Fahrt mit der Nase halten, Sinkrate mit der Leistung.', 'In ca. 10–15 ft die Leistung ganz raus, Blick ans Bahnende, langsam ziehen.', 'Nach dem Aufsetzen das Bugrad sanft absenken, auf der Mittellinie ausrollen, dann bremsen.']]
        ],
        sk: 'pr',
        vals: [['Rotieren', 'ca. 55 KIAS'], ['Steigflug (Vy)', 'ca. 74 KIAS'], ['Queranflug, Klappen 20°', 'ca. 70 KIAS'], ['Endanflug, Klappen voll', 'ca. 65 KIAS'], ['Platzrundenhöhe', 'laut Karte des Platzes']]
      },
      9: {
        ziel: 'Jede Platzrunde gleich fliegen: gleiche Höhe, gleicher Abstand, stabiler Endanflug und Aufsetzen am geplanten Punkt.',
        ablauf: [['Briefing · 15 Min.', 'Was „stabiler Anflug“ heißt und wann du durchstartest.'], ['Vorflugkontrolle und Rollen', 'Wie gewohnt nach Checkliste.'], ['5–6 Platzrunden', 'Mit Aufsetzen und sofortigem Neustart, wenn die Bahn lang genug ist.'], ['Schwerpunkt Endanflug', 'Du sagst in 300 ft laut: „stabil“ oder „durchstarten“.'], ['Schwerpunkt Ausschweben', 'Blick nach vorn, Geduld beim Ziehen.'], ['Debriefing · 15 Min.', 'Jede Landung kurz durchgehen.']],
        man: [
          ['Gleichmäßige Platzrunde', 'runde', ['Für jeden Abschnitt eine feste Marke am Boden wählen.', 'Im Gegenanflug steht die Bahn immer an derselben Stelle an der Flächenstrebe.', 'Leistung und Klappen immer an derselben Stelle setzen.', 'Bei Wind im Gegenanflug mit Vorhaltewinkel parallel zur Bahn bleiben.']],
          ['Stabiler Endanflug', 'final', ['In 300 ft über Grund muss alles passen: Mittellinie, Klappen voll, ca. 65 KIAS, gleichmäßige Sinkrate, Checkliste fertig.', 'Passt eines nicht, startest du durch. Ohne Diskussion.', 'Danach nur noch kleine Korrekturen mit Nase und Leistung.']],
          ['Abfangen und Ausschweben', 'ausschweben', ['In ca. 10–15 ft die Leistung ganz raus, den Blick vom Aufsetzpunkt zum Bahnende nehmen.', 'Dicht über der Bahn halten und gleichmäßig weiter ziehen, je langsamer das Flugzeug wird.', 'Steigt es wieder: nicht drücken. Lage halten, etwas Leistung, neu ausschweben oder durchstarten.', 'Springt es nach dem Aufsetzen: durchstarten.']],
          ['Aufsetzen und wieder starten', 'tg', ['Nur, wenn danach noch genug Bahn übrig ist.', 'Auf der Mittellinie rollen, Klappen einfahren, Trimmung auf Start, Vergaservorwärmung aus (falls vorhanden).', 'Dann Vollgas und wie gewohnt bei ca. 55 KIAS abheben.']]
        ],
        sk: 'S9',
        vals: [['Endanflug, Klappen voll', 'ca. 65 KIAS'], ['Entscheidung', 'in 300 ft über Grund'], ['Abfangen', 'in ca. 10–15 ft'], ['Rotieren', 'ca. 55 KIAS'], ['Steigflug (Vy)', 'ca. 74 KIAS']]
      },
      10: {
        ziel: 'Ohne Klappen sicher landen und aus jeder Höhe ohne Zögern durchstarten.',
        ablauf: [['Briefing · 15 Min.', 'Was sich ohne Klappen ändert, Reihenfolge beim Durchstarten.'], ['2 normale Platzrunden', 'Zum Einfliegen.'], ['2–3 Platzrunden ohne Klappen', 'So, als wären die Klappen ausgefallen.'], ['Durchstarten im Endanflug', 'Auf Ansage des Fluglehrers in verschiedenen Höhen.'], ['Durchstarten dicht über der Bahn', 'Aus dem Ausschweben heraus.'], ['Debriefing · 15 Min.', 'Bewertung je Übung.']],
        man: [
          ['Landung ohne Klappen', 'ohnek', ['Prüfen, ob die Bahn lang genug ist: ohne Klappen rund ein Drittel mehr Landestrecke einplanen.', 'Gegenanflug etwas verlängern, der Queranflug liegt weiter draußen.', 'Endanflug flacher und mit ca. 70–75 KIAS. Die Nase steht höher, der Aufsetzpunkt ist schlechter zu sehen.', 'Leistung früher rausnehmen, das Flugzeug schwebt länger aus. Nicht drücken.', 'Beim Aufsetzen nicht stark ziehen, sonst kann das Heck den Boden berühren.']],
          ['Durchstarten im Endanflug', 'durch', ['Entscheiden und laut ansagen: „Durchstarten“.', 'Vollgas, Vergaservorwärmung aus (falls vorhanden), mit dem rechten Seitenruder gegenhalten.', 'Nase in Steigfluglage und kräftig nachdrücken: Mit vollen Klappen will sie zu hoch.', 'Klappen sofort auf 20°, mit ca. 60 KIAS steigen.', 'Bei sicherer Steigrate stufenweise einfahren, dann ca. 74 KIAS. Erst danach funken.']],
          ['Durchstarten dicht über der Bahn', 'durch2', ['Vollgas und die Nase nur auf den Horizont, noch nicht steigen.', 'Dicht über der Bahn Fahrt aufholen, Klappen auf 20°.', 'Ab ca. 60 KIAS in den Steigflug übergehen.', 'Setzt das Flugzeug kurz auf, ist das kein Problem: Richtung halten und weiter beschleunigen.']]
        ],
        sk: 'S10',
        vals: [['Endanflug ohne Klappen', 'ca. 70–75 KIAS'], ['Landestrecke ohne Klappen', 'rund ein Drittel länger'], ['Durchstarten, Klappen 20°', 'ca. 60 KIAS'], ['Steigflug (Vy)', 'ca. 74 KIAS']]
      },
      11: {
        ziel: 'Bei Seitenwind auf der Mittellinie bleiben und auf kurzer Bahn mit wenig Strecke starten und landen.',
        ablauf: [['Briefing · 20 Min.', 'Seitenwindanteil ausrechnen, Start- und Landestrecke aus dem Flughandbuch.'], ['2–3 Platzrunden mit Seitenwind', 'Schwerpunkt Vorhaltewinkel und Geraderichten.'], ['2 Kurzstarts', 'Mit gedachtem Hindernis am Bahnende.'], ['2 Kurzlandungen', 'Auf einen vorher festgelegten Punkt.'], ['Debriefing · 15 Min.', 'Dein persönliches Seitenwindlimit besprechen.']],
        man: [
          ['Start mit Seitenwind', 'wquer', ['Vor dem Losrollen das Querruder voll in den Wind.', 'Beim Schnellerwerden den Ausschlag langsam verringern, mit dem Seitenruder auf der Mittellinie bleiben.', 'Etwas später und bestimmt abheben, damit das Flugzeug nicht noch einmal aufsetzt.', 'Danach in den Wind eindrehen, Kugel in der Mitte, und die verlängerte Mittellinie halten.']],
          ['Landung mit Seitenwind', 'wland', ['Im Endanflug mit Vorhaltewinkel fliegen: Die Nase zeigt in den Wind, das Flugzeug bleibt auf der Mittellinie.', 'Kurz vor dem Aufsetzen die Nase mit dem Seitenruder auf die Bahnrichtung drehen, die Fläche auf der Windseite etwas hängen lassen.', 'Zuerst setzt das Rad auf der Windseite auf.', 'Beim Ausrollen das Querruder immer weiter in den Wind nehmen.', 'Driftest du zur Seite: durchstarten.']],
          ['Kurzstart', 'kstart', ['Klappen 10°, ganz am Anfang der Bahn aufstellen.', 'Bremsen halten, Vollgas, Motorwerte prüfen, Bremsen lösen.', 'Nase bei ca. 51 KIAS heben und mit ca. 56 KIAS über das Hindernis steigen.', 'Über dem Hindernis die Nase senken, über 60 KIAS die Klappen einfahren, weiter mit ca. 74 KIAS.']],
          ['Kurzlandung', 'kland', ['Klappen voll, Endanflug mit ca. 61 KIAS genau halten.', 'Den Gleitweg mit der Leistung steuern, den Aufsetzpunkt fest im Blick.', 'Über dem Hindernis die Leistung herausnehmen, kurz abfangen und bestimmt aufsetzen.', 'Bugrad runter, kräftig bremsen, Klappen einfahren, Höhenruder gezogen halten.']]
        ],
        sk: 'S11',
        vals: [['Kurzstart über Hindernis', 'ca. 56 KIAS, Klappen 10°'], ['Kurzlandung', 'ca. 61 KIAS, Klappen voll'], ['Nachgewiesener Seitenwind', '15 kt'], ['Wind 30° von der Seite', 'halber Wind zählt als Seitenwind'], ['Wind 60° von der Seite', 'fast der ganze Wind (ca. 90 %)']]
      },
      12: {
        ziel: 'Startabbruch und Motorausfall nach dem Start sicher beherrschen: sofort die Nase runter, dann nach festem Ablauf handeln.',
        ablauf: [['Briefing · 20 Min.', 'Abflugbriefing, Entscheidungspunkt, Landeflächen in Abflugrichtung auf der Karte.'], ['Abflugbriefing laut sprechen', 'Vor jedem Start dieser Stunde.'], ['2 Startabbrüche', 'Auf Ansage, mit genug Bahn vor dir.'], ['3 simulierte Motorausfälle', 'Nach dem Start, im Querabflug und im Gegenanflug. Der Fluglehrer nimmt nur die Leistung weg.'], ['Durchstarten in Sicherheitshöhe', 'Die Höhe legt die Flugschule fest.'], ['Debriefing · 15 Min.', 'Bewertung je Übung.']],
        man: [
          ['Abflugbriefing', 'ansage', ['Vor jedem Start laut sagen, was du bei einem Ausfall tust.', 'Entscheidungspunkt festlegen: Bis dahin muss das Flugzeug fliegen.', 'Faustregel: Hast du bei der halben Bahn nicht etwa 70 % der Abhebegeschwindigkeit, brichst du ab.', 'Landeflächen geradeaus sowie links und rechts nennen.']],
          ['Startabbruch', 'abbruch', ['Gründe: Motorwerte falsch, keine Fahrtanzeige, Hindernis, ungewöhnliches Geräusch, Tür offen.', 'Leistung ganz raus, kräftig und gleichmäßig bremsen.', 'Klappen einfahren, mit den Füßen auf der Mittellinie bleiben.', 'Bahn räumen, dann funken: „Startabbruch“.']],
          ['Motorausfall nach dem Start', 'efato', ['Sofort die Nase runter: ca. 70 KIAS, mit Klappen ca. 65 KIAS.', 'Landefläche vor dir wählen, höchstens 30° nach links oder rechts.', 'Keine Umkehrkurve zur Bahn. Fehlt die Höhe, endet sie im Überziehen.', 'Wenn Zeit bleibt: Gemisch und Kraftstoffhahn zu, Zündung aus, Klappen nach Bedarf, Hauptschalter aus, Türen entriegeln.']],
          ['Motorausfall in der Platzrunde', 'motorpr', ['Ca. 68 KIAS einnehmen und trimmen.', 'Im Gegenanflug sofort Richtung Bahn eindrehen, die Kurve so legen, dass du sie sicher erreichst.', 'Klappen erst, wenn die Bahn sicher erreicht wird.', 'Funk: „MAYDAY“, Kennzeichen, „Motorausfall, lande Bahn …“.']]
        ],
        sk: 'S12',
        vals: [['Nach dem Start, ohne Klappen', 'ca. 70 KIAS'], ['Nach dem Start, mit Klappen', 'ca. 65 KIAS'], ['Beste Gleitgeschwindigkeit', 'ca. 68 KIAS'], ['70 % der Abhebegeschwindigkeit', 'ca. 39 KIAS'], ['Notfrequenz', '121,5 MHz']]
      },
      14: {
        ziel: 'Zeigen, dass du Platzrunden, Durchstarten, Notfälle und Funk ohne Hilfe sicher beherrschst.',
        ablauf: [['Unterlagen prüfen · 15 Min.', 'Medical, Ausweis und Funk. Ohne gültiges Medical kein Alleinflug.'], ['Vorflugkontrolle und Rollen', 'Du machst alles allein, der Fluglehrer schweigt.'], ['3 Platzrunden ohne Hilfe', 'Alle drei stabil und mit Aufsetzen am geplanten Punkt.'], ['Durchstarten und simulierter Motorausfall', 'Ohne Vorwarnung.'], ['Eine Landung ohne Klappen', 'Ablauf selbst ansagen.'], ['Debriefing · 20 Min.', 'Der Fluglehrer entscheidet, ob du bereit bist, und besprecht deine Limits für Wind und Sicht.']],
        man: [
          ['Unterlagen für den Alleinflug', 'papiere', ['Gültiges Medical und Ausweis dabei haben.', 'Alleinflugfreigabe: Der Fluglehrer trägt sie in ClearDeck ein, mit Ablaufdatum und Umfang.', 'Limits lesen: Wind, Sicht, Wolken, erlaubter Bereich.', 'Mindestalter für den Alleinflug: 16 Jahre.']],
          ['Drei Platzrunden ohne Hilfe', 'runde', ['Jeden Schritt leise mitsprechen, Checklisten vollständig.', 'Höhe, Abstand und Fahrt wie geübt.', 'In 300 ft laut entscheiden: „stabil“ oder „durchstarten“.', 'Kleine Fehler selbst erkennen und verbessern. Darauf achtet der Fluglehrer am meisten.']],
          ['Notfälle ohne Vorwarnung', 'efato', ['Nimmt der Fluglehrer die Leistung weg: sofort Nase runter und Gleitgeschwindigkeit.', 'Laut sagen, wohin du landest und warum.', 'Ablauf bis zum Durchstarten ruhig weiterfliegen.', 'Beim Startabbruch: Leistung raus, bremsen, Mittellinie.']],
          ['Funk und Verkehr', 'meldung', ['Alle Meldungen in der Platzrunde selbst machen.', 'Verkehr suchen, ansagen und Abstand halten.', 'Verstehst du etwas nicht: nachfragen, „Wiederholen Sie“.', 'Erst fliegen, dann navigieren, dann funken.']]
        ],
        sk: 'pr',
        vals: [['Queranflug, Klappen 20°', 'ca. 70 KIAS'], ['Endanflug, Klappen voll', 'ca. 65 KIAS'], ['Endanflug ohne Klappen', 'ca. 70–75 KIAS'], ['Motorausfall nach dem Start', 'ca. 70 KIAS'], ['Durchstarten, Klappen 20°', 'ca. 60 KIAS']]
      },
      15: {
        ziel: 'Nach einigen sicheren Platzrunden mit Fluglehrer die erste Platzrunde ganz allein fliegen.',
        ablauf: [['Wetter und Verkehr prüfen', 'Ruhiger Wind, gute Sicht, wenig Betrieb. Passt es heute nicht, kommt der Tag später.'], ['2–3 Platzrunden mit Fluglehrer', 'Zum Einfliegen, ohne Hilfe.'], ['Kurzes Briefing', 'Was anders ist, was du bei Problemen tust, wie ihr Kontakt haltet.'], ['Der Fluglehrer steigt aus', 'Er beobachtet dich vom Boden und hört den Funk mit.'], ['Deine Platzrunde allein', 'Ein Start, eine Platzrunde, eine Landung.'], ['Debriefing · 15 Min.', 'Und der Eintrag ins Flugbuch: dein erster Flug als verantwortlicher Pilot.']],
        man: [
          ['Platzrunden mit Fluglehrer', 'zweit', ['Fliege sie so, als wärst du schon allein.', 'Zwei gleichmäßige, stabile Anflüge hintereinander sind ein gutes Zeichen.', 'Fühlst du dich heute nicht wohl, sag es. Das ist eine gute Entscheidung, kein Rückschritt.']],
          ['Wechsel am Boden', 'steigtaus', ['Weit abseits der Bahn halten, Parkbremse setzen.', 'Der Fluglehrer steigt aus und geht nur hinter der Fläche weg, nie in Richtung Propeller.', 'Freien Gurt schließen, Tür prüfen, nichts liegt lose.', 'Checkliste vor dem Start noch einmal ganz von vorn.']],
          ['Deine Platzrunde allein', 'leicht', ['Allein ist das Flugzeug leichter: Es hebt früher ab, steigt besser und schwebt länger aus.', 'Du bist früher in Platzrundenhöhe. Rechtzeitig abfangen.', 'Fliege genau die Zahlen, die du kennst. Nichts Neues ausprobieren.', 'Passt der Anflug nicht: durchstarten. Du hast Zeit und Kraftstoff.', 'Ist die Bahn blockiert: oben bleiben, weitere Platzrunde fliegen, auf den Funk hören.']]
        ],
        sk: 'S14',
        vals: [['Rotieren', 'ca. 55 KIAS'], ['Steigflug (Vy)', 'ca. 74 KIAS'], ['Endanflug, Klappen voll', 'ca. 65 KIAS'], ['Durchstarten, Klappen 20°', 'ca. 60 KIAS']]
      },
      16: {
        ziel: 'Platzrunden allein festigen, dich sicher in den Verkehr einordnen und jede Landung selbst bewerten.',
        ablauf: [['Briefing · 15 Min.', 'Der Fluglehrer gibt den Flug frei und nennt Limits und Aufgabe.'], ['Vorbereitung allein', 'Wetter, NOTAM, Vorflugkontrolle, Kraftstoff.'], ['5–6 Platzrunden allein', 'Nach jeder dritten Landung kurz anhalten und durchatmen.'], ['Eine Landung ohne Klappen', 'Nur, wenn der Fluglehrer sie freigegeben hat.'], ['Abstellen und Eintragen', 'Flug in ClearDeck eintragen, Mängel melden.'], ['Debriefing · 15 Min.', 'Deine eigene Bewertung zuerst, dann die des Fluglehrers.']],
        man: [
          ['Vor dem Flug allein entscheiden', 'papiere', ['Freigabe gültig? Medical dabei?', 'Wind und Seitenwind mit deinen Limits vergleichen.', 'Kraftstoff messen und die Flugzeit ausrechnen.', 'Passt eine Sache nicht, fliegst du nicht. Der Fluglehrer steht hinter dieser Entscheidung.']],
          ['Im Verkehr einordnen', 'verkehr', ['Vor dem Einflug hören, wer unterwegs ist, und jedes Flugzeug suchen.', 'Eindrehen erst, wenn der Vorausfliegende im Endanflug querab an dir vorbei ist.', 'Wird es zu eng: Gegenanflug etwas verlängern oder durchstarten.', 'Schnellere Flugzeuge vorlassen, nicht hetzen.']],
          ['Jede Landung bewerten', 'noten', ['War der Anflug in 300 ft stabil?', 'Wie weit lag der Aufsetzpunkt vom geplanten Punkt entfernt?', 'Warst du auf der Mittellinie und ohne Drift?', 'Eine Sache wählen, die du bei der nächsten Landung besser machst.']]
        ],
        sk: 'S16',
        vals: [['Queranflug, Klappen 20°', 'ca. 70 KIAS'], ['Endanflug, Klappen voll', 'ca. 65 KIAS'], ['Entscheidung', 'in 300 ft über Grund'], ['Durchstarten, Klappen 20°', 'ca. 60 KIAS']]
      },
      19: {
        ziel: 'Mit laufendem Motor rechtzeitig entscheiden, ein Feld aus der Luft prüfen und dort eine kurze Landung einteilen.',
        ablauf: [['Briefing · 20 Min.', 'Gründe für eine Sicherheitslandung, Feldwahl, Mindesthöhe für die Übung.'], ['Flug in den Übungsraum', 'In eine Gegend mit geeigneten Feldern.'], ['Entscheiden und Feld wählen', 'Du nennst laut, warum du dieses Feld nimmst.'], ['Überflug und Prüfung', 'Hindernisse, Länge, Oberfläche, Neigung.'], ['Landeeinteilung mit Durchstarten', 'Es wird nicht gelandet. Durchgestartet wird in der Höhe, die die Flugschule festlegt.'], ['Rückflug und Debriefing · 15 Min.', 'Bewertung je Übung.']],
        man: [
          ['Rechtzeitig entscheiden', 'entscheid', ['Gründe: Wetter wird schlechter, es wird dunkel, Kraftstoff knapp, verflogen, jemand an Bord ist krank.', 'Früh entscheiden, solange Sicht, Licht und Kraftstoff reichen.', 'Langsam und stabil fliegen: Klappen 10–20°, ca. 70 KIAS.', 'Funkspruch mit Position und Absicht: „PAN PAN“, bei unmittelbarer Gefahr „MAYDAY“.']],
          ['Feld auswählen', 'feldwahl', ['Lang genug, gegen den Wind, möglichst eben und fest.', 'Keine Stromleitungen, Zäune, Gräben oder Tiere.', 'Bergauf landen ist besser als bergab.', 'In der Nähe von Straße oder Haus, damit Hilfe kommt.']],
          ['Feld im Überflug prüfen', 'ueberflug', ['Erster Überflug in ca. 500 ft neben dem Feld, gegen den Wind: Hindernisse und Länge.', 'Länge mit der Uhr messen: Bei 60 kt sind 10 Sekunden etwa 300 m.', 'Zweiter Überflug tiefer, in der Höhe, die der Fluglehrer vorgibt: Oberfläche und Gräben.', 'Merkpunkte für Queranflug und Endanflug festlegen.']],
          ['Landeeinteilung und Landung', 'feldland', ['Niedrige Platzrunde um das Feld fliegen, Landecheckliste, Gurte fest.', 'Endanflug mit vollen Klappen und ca. 61–65 KIAS, wie bei einer Kurzlandung.', 'Im Ernstfall vor dem Aufsetzen die Türen entriegeln und nach dem Aufsetzen Gemisch, Zündung und Hauptschalter aus.', 'In der Übung rechtzeitig durchstarten.']]
        ],
        sk: 'S19',
        vals: [['Suchen und prüfen', 'Klappen 10–20°, ca. 70 KIAS'], ['Endanflug, Klappen voll', 'ca. 61–65 KIAS'], ['Länge messen bei 60 kt', '10 Sekunden ≈ 300 m'], ['Notfrequenz', '121,5 MHz']]
      },
      20: {
        ziel: 'Allein in den Übungsraum fliegen, die freigegebenen Grundmanöver üben und sicher und pünktlich zurückfinden.',
        ablauf: [['Briefing · 15 Min.', 'Welche Übungen, welche Mindesthöhe, bis wann zurück.'], ['Vorbereitung allein', 'Wetter, NOTAM, Kraftstoff, Karte griffbereit.'], ['Abflug in den Übungsraum', 'Merkmale am Boden abhaken.'], ['Kurven und Langsamflug', 'Nur, was der Fluglehrer freigegeben hat.'], ['Rückflug zur festen Zeit', 'Umkehrzeit vorher aufschreiben.'], ['Debriefing · 15 Min.', 'Was lief gut, was übst du beim nächsten Mal?']],
        man: [
          ['Hinflug und Orientierung', 'raum', ['Vor dem Start drei Merkmale auf der Karte wählen: Fluss, Straße, Ort.', 'Startzeit und Umkehrzeit aufschreiben.', 'Unterwegs immer wissen: In welcher Richtung liegt der Platz?', 'Grenzen des Übungsraums und Lufträume im Blick behalten.']],
          ['Manöver allein', 'kurve', ['Vor jeder Übung Sicherheitscheck und eine Kurve, um den Luftraum zu prüfen.', 'Kurven mit 30° links und rechts, Höhe auf ±150 ft.', 'Langsamflug nur bis ca. 60 KIAS, beim Warnton sofort die Nase senken.', 'Überziehen allein nur, wenn der Fluglehrer es ausdrücklich freigegeben hat.']],
          ['Zurück zum Platz', 'heim', ['Zur Umkehrzeit umkehren, auch wenn es gerade gut läuft.', 'Über ein sicheres Merkmal zurückfliegen, Sinkflug rechtzeitig beginnen.', 'Wetter und Verkehr am Platz abhören, rund 5 Minuten vorher melden.']],
          ['Verflogen: Was jetzt?', 'verirrt', ['Ruhig weiterfliegen, Uhrzeit und letzte sichere Position notieren.', 'Wenn die Wolken es erlauben, steigen: bessere Sicht, besserer Funk.', 'Großes Merkmal suchen und mit der Karte vergleichen.', 'Fluginformationsdienst (FIS) rufen und sagen, dass du deine Position nicht kennst. Sonst 121,5 MHz.']]
        ],
        sk: 'S20',
        vals: [['Kurven', '30° Querlage'], ['Langsamflug allein', 'ca. 60 KIAS'], ['Mindesthöhe für Übungen', 'legt die Flugschule fest'], ['Notfrequenz', '121,5 MHz']]
      },
      21: {
        ziel: 'Notlandung und Sicherheitslandung sicher wiederholen und jeweils ohne Zögern das richtige Verfahren wählen.',
        ablauf: [['Briefing · 15 Min.', 'Du erklärst beide Verfahren aus dem Kopf.'], ['Flug in den Übungsraum', 'Unterwegs laufend geeignete Felder nennen.'], ['3 simulierte Motorausfälle', 'Aus verschiedenen Höhen und ohne Vorwarnung.'], ['1–2 Sicherheitslandungen', 'Mit Überflug und Landeeinteilung.'], ['Durchstarten in Sicherheitshöhe', 'Die Höhe legt die Flugschule fest.'], ['Rückflug und Debriefing · 15 Min.', 'Bewertung je Übung.']],
        man: [
          ['Motor steht: Notlandung', 'motoraus', ['Fliegen: ca. 68 KIAS einnehmen und trimmen.', 'Feld in den ersten Sekunden wählen, dann dabei bleiben.', 'Schlüsselpunkt querab planen, von dort wie eine Platzrunde.', 'Ursache nach Checkliste suchen, „MAYDAY“ und Transponder 7700.', 'Notlandecheckliste, Gurte fest, Türen entriegeln.']],
          ['Landeeinteilung zum Feld', 'feld', ['Vom Schlüsselpunkt querab in Queranflug und Endanflug.', 'Zu hoch: Klappen, Slip oder ausholen. Zu tief: direkt aufs Feld zufliegen, Klappen noch nicht ausfahren.', 'Erstes Drittel des Felds anpeilen, dann mit Klappen den Aufsetzpunkt vorholen.']],
          ['Motor läuft: Sicherheitslandung', 'ueberflug', ['Früh entscheiden und mit ca. 70 KIAS, Klappen 10–20° fliegen.', 'Feld im Überflug prüfen: Hindernisse, Länge, Oberfläche, Neigung.', 'Niedrige Platzrunde, Endanflug mit ca. 61–65 KIAS.', 'In der Übung rechtzeitig durchstarten.']]
        ],
        sk: 'nl',
        vals: [['Beste Gleitgeschwindigkeit', 'ca. 68 KIAS'], ['Gleitstrecke', 'ca. 1,5 NM je 1000 ft Höhe, ohne Wind'], ['Sicherheitslandung, Endanflug', 'ca. 61–65 KIAS'], ['Transponder im Notfall', '7700']]
      },
      22: {
        ziel: 'Das Flugzeug nur nach Instrumenten geradeaus, in Kurven und im Steig- und Sinkflug fliegen und mit einer 180°-Kurve aus schlechter Sicht umkehren.',
        ablauf: [['Briefing · 20 Min.', 'Blickführung, Täuschungen des Gleichgewichts, Verfahren beim Einflug in Wolken.'], ['Start und Steigflug', 'Noch nach Sicht.'], ['Sichtschutz auf', 'Der Fluglehrer schaut nach draußen, du nur auf die Instrumente.'], ['Geradeaus, Steigen, Sinken, Kurven', 'Kleine Änderungen, dann abwarten.'], ['3 Umkehrkurven um 180°', 'Auf Gegenkurs ±10°, Höhe ±150 ft.'], ['Rückflug nach Sicht und Debriefing · 15 Min.', 'Bewertung je Übung.']],
        man: [
          ['Instrumente lesen', 'scan', ['Der künstliche Horizont steht in der Mitte. Dorthin geht der Blick immer wieder zurück.', 'Reihenfolge: Horizont – Kurs – Horizont – Höhe – Horizont – Fahrt.', 'Nicht an einem Instrument hängen bleiben.', 'Den Instrumenten glauben, nicht dem Gefühl. Ohne Sicht täuscht dich dein Gleichgewicht.']],
          ['Geradeaus, Steigen, Sinken', 'instr', ['Fluglage am künstlichen Horizont in kleinen Schritten ändern und dann warten.', 'Steigen: Vollgas, ca. 74–80 KIAS. Sinken: ca. 500 ft/min bei ca. 90 KIAS.', 'Zielhöhe 50 ft vorher abfangen, neu trimmen.', 'Steuer locker halten. Gut getrimmt fliegt das Flugzeug fast allein.']],
          ['Umkehrkurve um 180°', 'umkehr', ['Aktuellen Kurs merken und den Gegenkurs ausrechnen: plus oder minus 180°.', 'Standardkurve mit 3° pro Sekunde: bei 100 kt etwa 15° Querlage. 180° dauern eine Minute.', 'Höhe halten, die Nase bleibt fast unverändert.', 'Rund 8° vor dem Gegenkurs ausleiten und geradeaus fliegen, bis du wieder Sicht hast.', 'Dann erst funken und Hilfe holen.']]
        ],
        sk: 'S22',
        vals: [['Standardkurve', '3° pro Sekunde'], ['Querlage bei 100 kt', 'ca. 15°'], ['180° Umkehrkurve', '1 Minute'], ['Steigflug', 'ca. 74–80 KIAS'], ['Wichtig', 'Diese Übung ist für den Notfall. In Wolken darfst du damit nicht einfliegen.']]
      },
      23: {
        ziel: 'Platzrunden und Übungsraum allein festigen und den ganzen Flug selbst planen, vom Wetter bis zum Eintrag.',
        ablauf: [['Eigener Plan · 15 Min.', 'Du legst Ablauf und Zeiten fest, der Fluglehrer gibt sie frei.'], ['Vorflugkontrolle und Start', 'Allein nach Checkliste.'], ['2 Platzrunden', 'Schwerpunkt Aufsetzpunkt.'], ['Übungsraum', 'Kurven und Langsamflug.'], ['Rückflug und Landung', 'Einflug in die Platzrunde selbst einteilen.'], ['Debriefing · 15 Min.', 'Deine eigene Bewertung zuerst.']],
        man: [
          ['Den Flug selbst planen', 'plan', ['Reihenfolge und Zeit je Übung aufschreiben, mit Reserve am Ende.', 'Wetter jetzt und in zwei Stunden prüfen.', 'Kraftstoff: Flugzeit mal Verbrauch plus Reserve der Flugschule.', 'Rückkehrzeit im Büro oder beim Fluglehrer nennen.']],
          ['Platzrunden auf den Punkt', 'final', ['Aufsetzpunkt vor dem Anflug festlegen und laut sagen.', 'In 300 ft prüfen, ob alles stabil ist.', 'Abweichung merken und bei der nächsten Landung ausgleichen.']],
          ['Übungen im Übungsraum', 'langsam', ['Sicherheitscheck, Luftraum mit einer Kurve prüfen.', 'Zwei Kurven mit 30°, eine Minute Langsamflug mit ca. 60 KIAS.', 'Steilkurven nur, wenn der Fluglehrer sie freigegeben hat.', 'Zur Umkehrzeit zurückfliegen.']]
        ],
        sk: 'S23',
        vals: [['Endanflug, Klappen voll', 'ca. 65 KIAS'], ['Langsamflug allein', 'ca. 60 KIAS'], ['Verbrauch', 'ca. 30 l/h'], ['Kraftstoffreserve', 'nach den Vorgaben der Flugschule']]
      },
      25: {
        ziel: 'Einen fremden Platz vorbereiten, sicher einfliegen, dort landen und wieder zurückfliegen.',
        ablauf: [['Zu Hause vorbereiten', 'Strecke planen, Platzkarte lesen, Start- und Landestrecke berechnen, Öffnungszeit prüfen.'], ['Briefing · 20 Min.', 'Der Fluglehrer prüft Plan, Lufträume und Ausweichplatz.'], ['Flug zum fremden Platz', 'Navigation nach Karte und Uhr wie in der letzten Stunde.'], ['Einflug und Landung', 'Platzrunde und Höhe laut Karte.'], ['Pause am Platz', 'Anmelden, Landegebühr, Wetter neu holen, Kraftstoff messen.'], ['Rückflug und Debriefing · 20 Min.', 'Plan und tatsächlicher Flug im Vergleich.']],
        man: [
          ['Den Platz vorbereiten', 'plan', ['Platzkarte lesen: Bahnen, Platzrunde, Höhe, Frequenz, Lärmschutzgebiete.', 'Länge der Bahn mit deiner Landestrecke vergleichen, Zuschläge für Gras, Nässe und Wind.', 'Öffnungszeiten und NOTAM prüfen, wenn nötig vorher anrufen.', 'Bild vom Platz im Kopf haben: Aus welcher Richtung kommst du, wie fliegst du ein?']],
          ['Einflug und Landung', 'einflug', ['Rund 5 Minuten vorher rufen: Kennzeichen, Muster, Position, Höhe, „zur Landung“.', 'Auf Platzrundenhöhe sinken, bevor du die Platzrunde erreichst.', 'Schräg in den Gegenanflug einfliegen, Verkehr suchen, Windsack prüfen.', 'Im Endanflug prüfen: Stimmt die Bahnnummer?', 'Andere Bahnbreite täuscht: Eine schmale Bahn wirkt, als wärst du zu hoch.']],
          ['Am Boden und Rückflug', 'vorplatz', ['Zum Abstellplatz rollen, bei „C“ anmelden und die Landegebühr zahlen.', 'Wetter für den Rückflug neu holen, Kraftstoff messen, kurze Vorflugkontrolle.', 'Abflugverfahren des fremden Platzes lesen, auch die Lärmschutzregeln.', 'Uhrzeit beim Abflug notieren und den Plan neu beginnen.']]
        ],
        sk: 'S25',
        vals: [['Reiseflug', 'ca. 2300 RPM, ca. 100–110 kt'], ['Erster Funkspruch', 'ca. 5 Minuten vorher'], ['Verbrauch', 'ca. 30 l/h'], ['Endanflug, Klappen voll', 'ca. 65 KIAS']]
      },
      26: {
        ziel: 'Eine Freigabe für die Kontrollzone einholen, sie wörtlich zurücklesen und über die Pflichtmeldepunkte sicher ein- und ausfliegen.',
        ablauf: [['Zu Hause vorbereiten', 'Sichtflugkarte des Flughafens, Meldepunkte, Höhen und Frequenzen.'], ['Funk üben · 20 Min.', 'Alle Sprüche einmal im Trockenen durchsprechen.'], ['Flug bis vor die Kontrollzone', 'ATIS abhören und Höhe einrichten.'], ['Einflug und Landung oder Durchflug', 'Du funkst, der Fluglehrer hört mit.'], ['Ausflug und Rückflug', 'Abmelden und Transponder wieder auf 7000.'], ['Debriefing · 20 Min.', 'Funksprüche gemeinsam durchgehen.']],
        man: [
          ['Freigabe einholen', 'freigabe', ['ATIS abhören und den Buchstaben merken.', 'Rechtzeitig rufen, etwa 5 Minuten vor der Grenze: Kennzeichen, Muster, Position, Höhe, ATIS-Buchstabe, Absicht.', 'Freigabe wörtlich zurücklesen: Weg, Höhe, Bahn, QNH, Transpondercode.', 'Ohne Freigabe nicht einfliegen. Vor der Grenze einen Kreis fliegen und warten.']],
          ['Fliegen in der Kontrollzone', 'ctr', ['Den Weg über die Meldepunkte genau einhalten, nicht abkürzen.', 'Freigegebene Höhe halten und jeden Meldepunkt melden.', 'Kannst du etwas nicht befolgen, sag es sofort: „Nicht möglich“ und den Grund.', 'Hinter großen Flugzeugen Abstand halten: über ihrem Gleitweg bleiben und hinter ihrem Aufsetzpunkt aufsetzen.']],
          ['Funk fällt aus', 'funkaus', ['Zuerst Lautstärke, Frequenz und Stecker der Kopfhörer prüfen.', 'Transponder auf 7600.', 'Hast du noch keine Freigabe: draußen bleiben und einen anderen Platz anfliegen.', 'Mit Freigabe: wie freigegeben weiterfliegen, veröffentlichtes Verfahren und Lichtsignale des Turms beachten. Grünes Dauerlicht heißt: Landung frei.']]
        ],
        sk: 'S26',
        vals: [['Erster Ruf', 'ca. 5 Minuten vor der Grenze'], ['Transponder VFR', '7000 oder zugewiesener Code'], ['Transponder bei Funkausfall', '7600'], ['Anflug', 'nach Freigabe, Endanflug ca. 65 KIAS']]
      },
      27: {
        ziel: 'Bei schlechter Sicht in geringer Höhe sicher navigieren und vor allem rechtzeitig umkehren oder ausweichen.',
        ablauf: [['Briefing · 20 Min.', 'Deine Wettergrenzen, Mindesthöhen, Hindernisse auf der Strecke, Ausweichplätze.'], ['Abflug mit Fluglehrer', 'Die Übung findet bei sicherem Wetter statt, die schlechte Sicht wird angenommen.'], ['Strecke in geringer Höhe', 'Nicht unter der Höhe, die die Flugschule festlegt.'], ['2 Umkehrkurven', 'Einmal frei, einmal wie in einem Tal.'], ['Ausweichplatz anfliegen', 'Kurs und Zeit im Kopf schätzen.'], ['Debriefing · 20 Min.', 'Wann hättest du umgedreht?']],
        man: [
          ['Navigation in geringer Höhe', 'tief', ['Langsamer fliegen: Klappen 10°, ca. 80 KIAS. Das gibt mehr Zeit und engere Kurven.', 'Höchste Hindernisse vorher auf der Karte markieren: Masten, Windräder, Türme.', 'Leitlinien nutzen, zum Beispiel Straßen und Flüsse, und rechts davon fliegen.', 'Mindesthöhe: 500 ft über Grund und über Hindernissen im Umkreis von 150 m, über Städten und Menschenmengen 1000 ft über dem höchsten Hindernis im Umkreis von 600 m.', 'Licht an, Scheibenheizung an, Höhenmesser auf aktuellem QNH.']],
          ['Rechtzeitig umkehren', 'talkurve', ['Vorher einen Punkt festlegen, an dem du dich entscheidest.', 'Umkehren, solange hinter dir noch gutes Wetter ist.', 'Im Tal an einer Seite fliegen, dann hast du für die Kurve die ganze Breite.', 'Kurve mit ca. 30° Querlage, Klappen 10°, Höhe halten. Nicht enger ziehen.', 'Nie in eine Wolke einfliegen. Passiert es doch: Umkehrkurve nach Instrumenten.']],
          ['Ausweichplatz anfliegen', 'ausweich', ['Nächsten geeigneten Platz auf der Karte wählen.', 'Kurs mit Hilfe einer bekannten Linie schätzen, Strecke mit Daumenbreite.', 'Bei 100 kt sind 10 NM 6 Minuten. Kraftstoff prüfen.', 'FIS rufen: Wetter, Position und neues Ziel nennen.']]
        ],
        sk: 'S27',
        vals: [['Fahrt bei schlechter Sicht', 'ca. 80 KIAS, Klappen 10°'], ['Umkehrkurve', 'ca. 30° Querlage'], ['Gesetzliche Mindesthöhe', '500 ft, über Städten 1000 ft'], ['Zeit für 10 NM bei 100 kt', '6 Minuten'], ['Deine Wettergrenzen', 'legt die Flugschule fest']]
      },
      29: {
        ziel: 'Zeigen, dass du einen Überlandflug allein planen, fliegen und bei Problemen sicher umplanen kannst.',
        ablauf: [['Eigene Planung', 'Vollständig ohne Hilfe: Strecke, Wetter, NOTAM, Kraftstoff, Masse und Schwerpunkt.'], ['Briefing · 20 Min.', 'Du trägst deinen Plan vor und begründest ihn.'], ['Strecke mit zwei Landungen', 'Der Fluglehrer schaut nur zu.'], ['Ausweichen unterwegs', 'Auf Ansage: „Dein Ziel ist geschlossen.“'], ['Position ohne GPS bestimmen', 'Nach einer Kurve, bei der du nicht nach draußen geschaut hast.'], ['Debriefing · 20 Min.', 'Entscheidung über die Freigabe für Überlandflüge.']],
        man: [
          ['Plan selbst erstellen', 'plan', ['Kurse mit Wind rechnen, Zeiten je Abschnitt eintragen.', 'Kraftstoff für Strecke, Ausweichplatz und Reserve.', 'Für jeden Abschnitt zwei Merkmale und einen Ausweichplatz.', 'Lufträume mit Höhen und Frequenzen markieren.']],
          ['Ausweichen unterwegs', 'ausweich', ['Uhrzeit und Position auf der Karte markieren.', 'Neuen Kurs schätzen und sofort eindrehen, danach genauer rechnen.', 'Strecke, Zeit und Kraftstoff prüfen: Bei 100 kt sind 10 NM 6 Minuten.', 'FIS informieren und die Daten des neuen Platzes heraussuchen.']],
          ['Position wiederfinden', 'verirrt', ['Letzten sicheren Punkt und die Flugzeit seitdem nehmen.', 'Daraus einen Kreis schätzen, in dem du sein musst.', 'Vom Boden zur Karte: großes Merkmal suchen, dann ein zweites zur Bestätigung.', 'Findest du nichts: steigen, FIS rufen, zuletzt sicheres Merkmal anfliegen.']],
          ['Zeit und Kurs korrigieren', 'korrektur', ['An jedem Punkt Soll- und Istzeit vergleichen und die neue Ankunftszeit funken, wenn nötig.', 'Ablage mit der 1:60-Regel in Grad umrechnen.', 'Korrigieren und prüfen, ob der nächste Punkt passt.']]
        ],
        sk: 'S29',
        vals: [['Reiseflug', 'ca. 2300 RPM, ca. 100–110 kt'], ['Verbrauch', 'ca. 30 l/h'], ['Zeit für 10 NM bei 100 kt', '6 Minuten'], ['Faustformel Ablage', '1:60-Regel'], ['Zielwert Ankunftszeit', '±3 Minuten']]
      },
      30: {
        ziel: 'Den ersten Überlandflug allein nach eigenem Plan fliegen und unterwegs ruhig entscheiden: weiter, ausweichen oder umkehren.',
        ablauf: [['Eigene Planung', 'Eine Strecke, die du mit dem Fluglehrer schon geflogen bist.'], ['Freigabe · 20 Min.', 'Der Fluglehrer prüft Plan und Wetter und gibt genau diese Strecke frei.'], ['Abflug und erster Abschnitt', 'Uhrzeit notieren, Kurs aufnehmen.'], ['Wendepunkte', 'Zeit, Kraftstoff, Wetter und dich selbst prüfen.'], ['Rückflug und Landung', 'Beim Fluglehrer oder im Büro zurückmelden.'], ['Debriefing · 15 Min.', 'Plan und tatsächlicher Flug im Vergleich.']],
        man: [
          ['Vor dem Abflug', 'papiere', ['Dabei haben: Medical, Ausweis, Freigabe für Überland, Karte, Flugdurchführungsplan.', 'Wetter für Strecke, Ziel und Ausweichplatz, auch für die Zeit deiner Rückkehr.', 'Kraftstoff messen und mit dem Plan vergleichen.', 'Rückkehrzeit nennen und deine Telefonnummer hinterlassen.']],
          ['Unterwegs', 'karte', ['Erst Uhr, dann Karte, dann Boden: Was müsste ich jetzt sehen?', 'Kurskreisel alle 15 Minuten abgleichen.', 'Bei FIS anmelden. Dann hört jemand zu, wenn du Hilfe brauchst.', 'Alle 15 Minuten Kraftstoff, Öldruck und Öltemperatur prüfen.']],
          ['Entscheiden', 'ampel', ['An jedem Wendepunkt fragen: Wetter, Zeit, Kraftstoff, wie geht es mir?', 'Alles im Plan: weiter.', 'Etwas ist unsicher oder knapp: ausweichen und am Boden neu planen.', 'Wetter unter deiner Grenze: umkehren. Rufe danach deinen Fluglehrer an.']]
        ],
        sk: 'S30',
        vals: [['Reiseflug', 'ca. 2300 RPM, ca. 100–110 kt'], ['Verbrauch', 'ca. 30 l/h'], ['Kurskreisel abgleichen', 'alle 15 Minuten'], ['Kraftstoffreserve', 'nach den Vorgaben der Flugschule'], ['Notfrequenz', '121,5 MHz']]
      },
      31: {
        ziel: 'Mindestens 270 km (150 NM) allein fliegen und dabei auf zwei anderen Plätzen bis zum Stillstand landen.',
        ablauf: [['Eigene Planung', 'Strecke mit mindestens 270 km, zwei Plätze, Kraftstoff und Pausen.'], ['Freigabe · 20 Min.', 'Der Fluglehrer prüft Strecke, Wetter und beide Plätze.'], ['Abschnitt 1 und Landung', 'Voller Stillstand, anmelden, Pause.'], ['Abschnitt 2 und Landung', 'Kraftstoff messen, Wetter neu holen.'], ['Abschnitt 3 nach Hause', 'Müdigkeit ernst nehmen, Reserve einhalten.'], ['Debriefing · 20 Min.', 'Nachweis prüfen und den Flug im Ausbildungsplan abhaken.']],
        man: [
          ['Strecke richtig planen', 'plan', ['Die geflogene Strecke muss mindestens 270 km lang sein. Plane etwas mehr ein, damit eine kleine Abkürzung nicht alles entwertet.', 'Bei 100 kt sind 150 NM rund 1:30 h reine Flugzeit, dazu kommen An- und Abflüge.', 'Beide Plätze müssen andere sein als dein Startplatz.', 'Tageslicht prüfen: mit reichlich Abstand vor Sonnenuntergang zurück sein.']],
          ['Landen bis zum Stillstand', 'stopp', ['Auf jedem der beiden Plätze voll anhalten. Aufsetzen und Durchstarten zählt nicht.', 'Nachweis mitnehmen, zum Beispiel Beleg der Landegebühr oder Stempel.', 'Ankunfts- und Abflugzeit notieren.', 'Vor dem Weiterflug eine kurze Vorflugkontrolle.']],
          ['Pause, Kraftstoff, Kopf', 'pause', ['Kraftstoff an jedem Platz messen, nicht nur ausrechnen.', 'Trinken, etwas essen, ein paar Minuten gehen.', 'Wetter für den nächsten Abschnitt neu holen.', 'Bist du müde oder unter Zeitdruck: bleiben, anrufen, neu planen.']]
        ],
        sk: 'S31',
        vals: [['Mindeststrecke', '270 km (150 NM)'], ['Landungen', '2 andere Plätze, bis zum Stillstand'], ['Reine Flugzeit bei 100 kt', 'ca. 1:30 h'], ['Verbrauch', 'ca. 30 l/h'], ['Kraftstoffreserve', 'nach den Vorgaben der Flugschule']]
      },
      32: {
        ziel: 'Alles Gelernte allein noch einmal festigen und gezielt an deinen zwei schwächsten Punkten arbeiten.',
        ablauf: [['Eigenes Programm · 15 Min.', 'Aus den letzten Debriefings zwei Schwerpunkte wählen, der Fluglehrer gibt den Plan frei.'], ['3 Platzrunden', 'Mit Punktlandung.'], ['Übungsraum', 'Steilkurven und Langsamflug, soweit freigegeben.'], ['Kurze Strecke', 'Ein Wendepunkt nach Karte und Uhr.'], ['Einflug und Landung', 'Bis zum Stillstand.'], ['Debriefing · 15 Min.', 'Bist du bereit für die Prüfungsvorbereitung?']],
        man: [
          ['Schwerpunkte wählen', 'noten', ['Die letzten drei Debriefings lesen: Was steht mehrmals da?', 'Zwei Übungen auswählen und je ein messbares Ziel aufschreiben.', 'Zeitplan mit Reserve, höchstens 1:45 h Blockzeit.']],
          ['Punktlandungen', 'kland', ['Aufsetzpunkt festlegen, Ziel: höchstens ca. 100 m dahinter aufsetzen.', 'Fahrt im Endanflug genau halten. 5 kt zu viel verlängern das Ausschweben deutlich.', 'Nach jeder Landung die Abweichung notieren.']],
          ['Steilkurven und Langsamflug', 'steil', ['Sicherheitscheck, Fahrt ca. 95 KIAS.', '45° Querlage, Höhe ±150 ft, je ein Kreis links und rechts.', 'Danach Langsamflug mit ca. 60 KIAS und zwei flachen Kurven.', 'Überziehen allein nur mit ausdrücklicher Freigabe.']],
          ['Kurze Navigation', 'strecke', ['Ein Ziel in 15–20 NM Entfernung, Kurs mit Wind gerechnet.', 'Ankunftszeit vorher schätzen, Ziel ±3 Minuten.', 'Rückflug über einen anderen Weg.']]
        ],
        sk: 'S32',
        vals: [['Endanflug, Klappen voll', 'ca. 65 KIAS'], ['Steilkurve', '45°, ca. 95 KIAS'], ['Langsamflug allein', 'ca. 60 KIAS'], ['Zielwert Ankunftszeit', '±3 Minuten']]
      },
      33: {
        ziel: 'Alle Übungen der Prüfung innerhalb der Toleranzen fliegen und die letzten Lücken finden.',
        ablauf: [['Briefing · 20 Min.', 'Prüfungsprotokoll durchgehen, Toleranzen und Reihenfolge.'], ['Abflug und kurze Navigation', 'Mit einem angesagten Ausweichplatz.'], ['Flugmanöver', 'Steilkurven, Langsamflug, Überziehen, Fluglage nach Instrumenten.'], ['Notverfahren', 'Motorausfall, Notlandung, Sicherheitslandung.'], ['Landungen', 'Normal, ohne Klappen, kurz, ohne Motorleistung, Durchstarten.'], ['Debriefing · 20 Min.', 'Liste: sicher, noch üben.']],
        man: [
          ['Manöver mit Toleranzen', 'band', ['Höhe ±150 ft, Kurs ±10°.', 'Fahrt im Start und Anflug +15/−5 kt, sonst ±15 kt.', 'Weichst du ab, sofort und ruhig korrigieren. Das zählt mehr als eine perfekte Linie.', 'Vor jedem Manöver Sicherheitscheck und Luftraum prüfen.']],
          ['Notverfahren', 'notliste', ['Motorausfall: ca. 68 KIAS, Feld, Plan, Checkliste, Funk.', 'Nach dem Start: ca. 70 KIAS, geradeaus.', 'Sicherheitslandung: Überflug, Prüfung, Landeeinteilung.', 'Jeden Schritt laut sagen, damit der Prüfer deine Gedanken kennt.']],
          ['Landungen im Überblick', 'vierland', ['Normal: ca. 65 KIAS, Klappen voll.', 'Ohne Klappen: ca. 70–75 KIAS, flacher Anflug.', 'Kurz: ca. 61 KIAS, genauer Aufsetzpunkt.', 'Ohne Motorleistung: ab Gegenanflug mit ca. 68 KIAS gleiten, Klappen erst, wenn die Bahn sicher erreicht wird.', 'Aus geringer Höhe durchstarten: Vollgas, Klappen 20°, ca. 60 KIAS.']]
        ],
        sk: 'S33',
        vals: [['Höhe', '±150 ft'], ['Kurs', '±10°'], ['Fahrt im Start und Anflug', '+15/−5 kt'], ['Fahrt sonst', '±15 kt'], ['Steilkurve', '45° Querlage']]
      },
      34: {
        ziel: 'Den Ablauf der praktischen Prüfung einmal vollständig und unter echten Bedingungen durchspielen.',
        ablauf: [['Vorbereitung wie in der Prüfung', 'Der Prüfer nennt die Strecke, du planst allein: Wetter, NOTAM, Masse und Schwerpunkt, Strecken.'], ['Mündliche Fragen · 20 Min.', 'Flugzeug, Papiere, Wetter, Lufträume.'], ['Abflug und Strecke', 'Mit Umplanung zu einem Ausweichplatz.'], ['Flugmanöver und Notverfahren', 'Im Übungsraum, auf Ansage.'], ['Anflüge und Landungen', 'Verschiedene Arten und Durchstarten.'], ['Debriefing · 30 Min.', 'Bewertung nach Prüfungsprotokoll, danach die Anmeldung zur Prüfung.']],
        man: [
          ['Unterlagen und Vorbereitung', 'papiere', ['Medical, Ausweis, Flugbuch, Ausbildungsnachweis und bestandene Theorieprüfung liegen bereit.', 'Papiere des Flugzeugs und Mängel im Bordbuch prüfen.', 'Plan so vorbereiten, dass du ihn in fünf Minuten erklären kannst.', 'Ausgeschlafen kommen und Zeitdruck vermeiden.']],
          ['Abflug und Strecke', 'strecke', ['Checklisten vollständig, Funk klar, Abflugbriefing laut.', 'Kurs, Höhe und Zeiten halten, Plan laufend nachführen.', 'Beim Ausweichen: erst eindrehen, dann rechnen.', 'Der Prüfer ist dein Fluggast. Du bist verantwortlicher Pilot und entscheidest.']],
          ['Manöver und Notverfahren', 'steil', ['Steilkurven mit 45°, Langsamflug, Überziehen mit und ohne Klappen.', 'Notlandung ohne Motor und Sicherheitslandung.', 'Ist ein Manöver misslungen: sagen, korrigieren, weiterfliegen.']],
          ['So wird bewertet', 'ergebnis', ['Die Prüfung hat für einmotorige Flugzeuge fünf Teile.', 'Schaffst du einen Teil nicht, wiederholst du nur diesen.', 'Schaffst du mehr als einen Teil nicht, wiederholst du die ganze Prüfung.', 'Der Prüfer berücksichtigt Böen und Turbulenz bei den Toleranzen.']]
        ],
        sk: 'S34',
        vals: [['Höhe', '±150 ft'], ['Kurs', '±10°'], ['Fahrt im Start und Anflug', '+15/−5 kt'], ['Fahrt sonst', '±15 kt'], ['Flugzeit', 'ca. 1:30 h']]
      },
      13: {
        ziel: 'Platzrunden selbstständig und sauber fliegen, auch ohne Klappen und mit Durchstarten, sodass dein Fluglehrer nicht mehr eingreifen muss.',
        ablauf: [['Briefing · 15 Min.', 'Wind und Bahnrichtung, Platzrundenhöhe, die drei Übungen dieser Stunde.'], ['Vorflugkontrolle und Rollen', 'Wie gewohnt nach Checkliste.'], ['2 normale Platzrunden', 'Zum Einfliegen, Schwerpunkt auf dem Ausschweben.'], ['2 Platzrunden ohne Klappen', 'Flacher und etwas schneller anfliegen.'], ['1–2 × Durchstarten', 'Aus geringer Höhe, auf Ansage des Fluglehrers.'], ['Debriefing · 15 Min.', 'Bewertung je Übung und Ziel für die nächste Stunde.']],
        man: [
          ['Normale Platzrunde', 'runde', ['Start: Vollgas, bei ca. 55 KIAS rotieren, Steigflug mit ca. 74 KIAS (Vy).', 'In ca. 500 ft über Grund in den Querabflug kurven und weiter auf Platzrundenhöhe steigen.', 'Gegenanflug: Höhe halten, Abstand zur Bahn prüfen. Querab Aufsetzpunkt: Landecheckliste, Leistung auf ca. 1700 RPM, Klappen 10°.', 'Queranflug: eindrehen, wenn der Aufsetzpunkt schräg hinter dir liegt. Klappen 20°, ca. 70 KIAS.', 'Endanflug: Klappen voll, ca. 65 KIAS, Aufsetzpunkt fest im Blick. Ist der Anflug in 300 ft über Grund nicht stabil, startest du durch.', 'Abfangen in ca. 10–15 ft: Leistung ganz raus, Blick ans Bahnende, erst dann langsam und gleichmäßig ziehen. Aufsetzen auf dem Hauptfahrwerk.']],
          ['Landung ohne Klappen', 'ohnek', ['Gegenanflug wie gewohnt, nur ohne Klappen; den Queranflug etwas weiter draußen beginnen.', 'Endanflug flacher und mit ca. 70–75 KIAS.', 'Das Flugzeug schwebt länger aus: Geduld, nicht drücken.', 'Beim Aufsetzen steht die Nase höher, deshalb nicht zu stark ziehen.']],
          ['Durchstarten aus geringer Höhe', 'durch2', ['Entscheiden und laut ansagen: „Durchstarten“.', 'Vollgas, Vergaservorwärmung aus (falls vorhanden).', 'Nase in Steigfluglage, Klappen sofort auf 20°.', 'Mit ca. 60 KIAS steigen; bei sicherer Steigrate die Klappen stufenweise einfahren.', 'Seitlich versetzt zur Bahn weiter steigen und den Funkspruch absetzen.']]
        ],
        sk: 'pr',
        vals: [['Rotieren', 'ca. 55 KIAS'], ['Steigflug (Vy)', 'ca. 74 KIAS'], ['Queranflug, Klappen 20°', 'ca. 70 KIAS'], ['Endanflug, Klappen voll', 'ca. 65 KIAS'], ['Endanflug ohne Klappen', 'ca. 70–75 KIAS'], ['Durchstarten, Klappen 20°', 'ca. 60 KIAS']]
      },
      17: {
        ziel: 'Steilkurven mit 45° Querlage über 360° fliegen und dabei Höhe (±100 ft) und Fahrt (±10 kt) halten. Ungewöhnliche Fluglagen ruhig und sicher beenden.',
        ablauf: [['Briefing · 15 Min.', 'Kräfte in der Steilkurve, Ablauf der Ausleitverfahren.'], ['Steigflug in den Übungsraum', 'Auf die Sicherheitshöhe, die die Flugschule festlegt.'], ['Sicherheitscheck vor jedem Manöver', 'Höhe ausreichend, Flugzeug konfiguriert, nichts liegt lose, Motorwerte gut, nicht über Ortschaften, Luftraum frei.'], ['Steilkurven links und rechts', 'Je zwei volle Kreise.'], ['Ungewöhnliche Fluglagen', 'Der Fluglehrer bringt das Flugzeug in eine Lage, du leitest aus.'], ['Rückflug und Debriefing', 'Bewertung je Übung.']],
        man: [
          ['Steilkurve 45°', 'steil', ['Vorher: Sicherheitscheck, Fahrt ca. 95 KIAS, Bezugspunkt am Horizont merken.', 'Einrollen auf 45° Querlage, gleichzeitig die Leistung um ca. 100–200 RPM erhöhen und mit dem Seitenruder koordinieren.', 'Halten: Nase leicht über dem Horizont, Höhe mit dem Höhenruder halten (deutlich ziehen), Querlage mit dem Querruder halten. Blick nach draußen, Instrumente nur kurz prüfen.', 'Du spürst etwa 1,4 g. Die Überziehgeschwindigkeit liegt jetzt rund 19 % höher.', 'Ausleiten ca. 20° vor dem Bezugspunkt: ausrollen, Zug am Höhenruder nachlassen, Leistung zurück.', 'Gleich danach in die Gegenrichtung.']],
          ['Nase hoch, Fahrt nimmt ab', 'nhoch', ['Vollgas.', 'Nase nach vorn bis auf den Horizont.', 'Querlage mit dem Querruder ausgleichen, koordiniert mit dem Seitenruder.', 'Zurück in den Horizontalflug und die Leistung anpassen.']],
          ['Nase tief, Fahrt nimmt zu (Spiralsturz)', 'ntief', ['Leistung ganz raus.', 'Zuerst die Flächen gerade rollen, erst dann ziehen.', 'Sanft abfangen, das Flugzeug nicht über seine Grenzen belasten.', 'In den Horizontalflug und die Leistung wieder setzen.']]
        ],
        sk: 'st',
        vals: [['Einleitfahrt', 'ca. 95 KIAS'], ['Manövergeschwindigkeit (VA)', 'ca. 105 KIAS bei Höchstmasse, bei weniger Masse niedriger'], ['Querlage', '45°'], ['Lastvielfaches', 'ca. 1,4 g'], ['Überziehgeschwindigkeit', 'ca. 19 % höher als im Geradeausflug']]
      },
      18: {
        ziel: 'Nach einem simulierten Motorausfall ruhig nach festem Ablauf handeln, ein Landefeld wählen und es sicher erreichen.',
        ablauf: [['Briefing · 20 Min.', 'Ablauf nach Motorausfall, Feldwahl, Landeeinteilung, Sicherheitshöhe zum Durchstarten.'], ['Flug in den Übungsraum', 'In eine Gegend mit guten Feldern.'], ['3–4 simulierte Motorausfälle', 'Der Fluglehrer nimmt die Leistung weg, du handelst.'], ['Durchstarten in Sicherheitshöhe', 'Spätestens in der Höhe, die die Flugschule festlegt. Der Motor wird nie abgestellt.'], ['Rückflug und Debriefing', 'Bewertung je Übung.']],
        man: [
          ['Ablauf nach Motorausfall', 'motoraus', ['Fliegen: sofort auf beste Gleitgeschwindigkeit (ca. 68 KIAS) und trimmen.', 'Feld wählen: in Gleitreichweite, möglichst gegen den Wind, lang genug, ebene Oberfläche, keine Hindernisse im Anflug.', 'Planen, wie du das Feld anfliegst, mit dem Schlüsselpunkt querab.', 'Ursache suchen, wenn Zeit bleibt: nach Checkliste (Kraftstoff, Gemisch, Zündung, Vergaservorwärmung falls vorhanden).', 'Notruf: „MAYDAY“ auf der aktuellen Frequenz oder auf 121,5 MHz, Transponder 7700.', 'Vor der Landung: Notlandecheckliste, Türen entriegeln, Gurte fest.']],
          ['Landeeinteilung zum Feld', 'feld', ['Neben das Feld zum Schlüsselpunkt fliegen: querab der Landestelle, etwa in Platzrundenhöhe.', 'Von dort wie eine Platzrunde: Queranflug, Endanflug.', 'Lieber etwas zu hoch als zu niedrig: Höhe lässt sich mit Klappen oder Slip abbauen, fehlende Höhe bekommst du nicht zurück.', 'Klappen erst setzen, wenn das Feld sicher erreicht wird.']]
        ],
        sk: 'nl',
        vals: [['Beste Gleitgeschwindigkeit', 'ca. 68 KIAS'], ['Gleitstrecke', 'ca. 1,5 NM je 1000 ft Höhe, ohne Wind'], ['Notfrequenz', '121,5 MHz'], ['Transponder im Notfall', '7700']]
      },
      24: {
        ziel: 'Einen selbst vorbereiteten Überlandflug nach Karte und Uhr fliegen, Kurs und Zeiten halten und Abweichungen früh korrigieren.',
        ablauf: [['Zu Hause vorbereiten', 'Strecke auf der Karte, Flugdurchführungsplan mit Kursen, Zeiten und Kraftstoff, Wetter, NOTAM, Masse und Schwerpunkt.'], ['Briefing · 20 Min.', 'Der Fluglehrer prüft deine Vorbereitung, Lufträume und Ausweichplätze.'], ['Abflug über den Abflugpunkt', 'Uhrzeit notieren, Kurs aufnehmen.'], ['Strecke mit zwei Wendepunkten', 'An jedem Punkt Zeit und Kraftstoff prüfen.'], ['Rückflug und Platzrunde', 'Anflug wie gewohnt.'], ['Debriefing · 20 Min.', 'Plan und tatsächlicher Flug im Vergleich.']],
        man: [
          ['Abflug auf Strecke', 'strecke', ['Über dem Abflugpunkt die Uhrzeit notieren.', 'Steuerkurs aus dem Plan aufnehmen, Reiseflughöhe erreichen, Leistung setzen.', 'Kurskreisel mit dem Kompass abgleichen.']],
          ['Kurs halten nach Karte und Uhr', 'karte', ['Steuerkurs fliegen, den Kurskreisel alle 15 Minuten abgleichen.', 'Reihenfolge: erst auf die Uhr, dann auf die Karte, dann zum Boden: Was müsste ich jetzt sehen?', 'Große, sichere Merkmale nutzen: Autobahnen, Flüsse, Seen, Bahnlinien.']],
          ['Kontrollpunkt und Korrektur', 'korrektur', ['Am Kontrollpunkt die Zeit gegen den Plan prüfen und die neue Ankunftszeit schätzen.', 'Ablage schätzen: 1 NM Ablage nach 60 NM entspricht etwa 1° (1:60-Regel).', 'Kurs so korrigieren, dass du den nächsten Punkt wieder triffst.', 'Kraftstoff prüfen; bei Zweifel früh umkehren oder einen Ausweichplatz anfliegen.']]
        ],
        sk: 'nav',
        vals: [['Reiseflug', 'ca. 2300 RPM, ca. 100–110 kt'], ['Verbrauch', 'ca. 30 l/h'], ['Kraftstoffreserve', 'nach den Vorgaben der Flugschule'], ['Faustformel Ablage', '1:60-Regel']]
      },
      28: {
        ziel: 'Mit VOR und NDB die eigene Standlinie bestimmen, einen Kurs zur Station anschneiden und halten. Das GPS dient nur als Gegenprobe.',
        ablauf: [['Briefing · 20 Min.', 'Stationen, Frequenzen und Kennungen heraussuchen, Standlinien auf der Karte einzeichnen.'], ['Abflug und Steigflug', 'Erste Station einstellen und die Kennung abhören.'], ['Zwei Standlinien mit VOR', 'Die zweite ohne Hilfe des Fluglehrers.'], ['Eine Standlinie mit NDB', 'Peilung ablesen und in den Kurs zur Station umrechnen.'], ['Anflug auf EDXH und Rückflug', 'Position mit dem GPS gegenprüfen.'], ['Debriefing · 20 Min.', 'Geflogene Spur mit der Karte vergleichen.']],
        man: [
          ['Standlinie mit VOR bestimmen', 'vor', ['Frequenz einstellen und die Morsekennung abhören. Ohne Kennung die Anzeige nicht benutzen.', 'Kursring drehen, bis die Nadel in der Mitte steht und „FROM“ anzeigt.', 'Der eingestellte Wert ist das Radial, auf dem du dich befindest. Auf der Karte einzeichnen.', 'Mit einer zweiten Station kreuzen: Der Schnittpunkt ist deine Position.']],
          ['Radial anschneiden und halten', 'radial', ['Gewünschten Kurs zur Station einstellen, die Anzeige muss „TO“ zeigen.', 'Die Nadel zeigt die Seite, auf der die Kurslinie liegt. Mit 30° anschneiden.', 'Kommt die Nadel in Bewegung, rechtzeitig auf den Kurs eindrehen.', 'Wandert die Nadel aus, liegt es am Wind: Vorhaltewinkel in kleinen Schritten anpassen.', 'Über der Station springt die Anzeige von „TO“ auf „FROM“: Kurs halten und weiterfliegen.']],
          ['Standlinie mit NDB', 'ndb', ['Frequenz einstellen, Kennung abhören und während der Peilung mithören.', 'Steuerkurs plus Seitenpeilung ergibt den Kurs zur Station (über 360° minus 360).', 'Den Kurskreisel vorher mit dem Kompass abgleichen, sonst ist die Peilung falsch.', 'Nicht einfach der Nadel hinterherfliegen: Mit Wind entsteht ein Bogen statt einer geraden Linie.']]
        ],
        sk: 'S28',
        vals: [['Anschneidewinkel', '30°'], ['Voller Nadelausschlag VOR', 'ca. 10° Ablage'], ['1° Ablage nach 60 NM', 'ca. 1 NM'], ['Kurskreisel abgleichen', 'alle 15 Minuten']]
      }
    };
    // Schüler: Stand im Ausbildungsplan, nächster Termin, letzte Bemerkung des Fluglehrers
    const ST = {
      SNO: { name: 'Sara Nolte', upTo: 12, rep: { 13: '1. Versuch am 10.11., 2. Versuch heute 09:30' }, when: 'heute 14:00', zul: ['teil', 'Jonas Kröger, 12.11.'], note: ['JONAS KRÖGER · 12.11.', 'Gute Platzrunden, Funk sicher. Beim Ausschweben noch zu früh gezogen. Nächstes Mal: Landung ohne Klappen und Durchstarten aus geringer Höhe.'] },
      LHO: { name: 'Lena Hoff', upTo: 10, rep: { 11: '1. Versuch am 11.11.' }, when: 'Fr, 13.11. · 09:00', zul: ['gut', 'Anna Berg, 11.11.'], note: ['ANNA BERG · 11.11.', 'Seitenwindlandung noch unsicher, Vorhaltewinkel zu spät gesetzt.'] },
      TBR: { name: 'Tim Brandt', upTo: 17, rep: { 18: '1. Versuch am 07.11.' }, when: 'Sa, 14.11. · 08:00', zul: ['gut', 'Ole Peters, 07.11.'], note: ['OLE PETERS · 07.11.', 'Notlandefeld zu spät gewählt, Checkliste gut.'] },
      PWE: { name: 'Paul Weber', upTo: 27, ok: [29, 30], rep: { 28: '1. Versuch am 07.11., 2. Versuch heute 08:30, Debriefing noch offen' }, when: 'Sa, 14.11. · 08:00', zul: ['teil', 'Ole Peters, 11.11.'], note: ['OLE PETERS · 11.11.', 'Standlinien im Simulator jetzt deutlich sicherer. Im Flugzeug bestätigen: zwei Standlinien ohne Hilfe.'] }
    };
    const hm = (m) => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
    const stuOf = (code) => {
      const st = ST[code], rep = st.rep || {};
      const isOk = (n) => !rep[n] && (n <= st.upTo || (st.ok || []).indexOf(n) >= 0);
      const repN = Object.keys(rep).map(Number).sort((a, b) => a - b);
      const first = PL.filter((l) => !isOk(l[0]) && !rep[l[0]])[0];
      const next = repN.length ? repN[0] : (first ? first[0] : null);
      const kind = (n) => (isOk(n) ? 'ok' : (rep[n] ? 'rep' : (n === next ? 'next' : 'open')));
      return { st: st, rep: rep, next: next, kind: kind, nOk: PL.filter((l) => isOk(l[0])).length, nRep: repN.length };
    };
    const stuCode = S.role === 'schueler' ? S.ich : S.stu;
    const X = stuOf(stuCode);
    this.wahl = stuCode;
    const sel = S.sel || X.next;
    const L0 = PL[sel - 1];
    const timeOf = (l) => (l[3] && l[4] ? hm(l[3]) + ' h + ' + hm(l[4]) + ' h allein' : (l[4] ? hm(l[4]) + ' h allein' : hm(l[3]) + ' h'));
    // Passt der Plan nicht neben die Flugstunde, klappt er nach der Auswahl zu bzw. die Flugstunde rollt ins Bild
    const zeigen = () => { if (istEng()) this._detail?.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
    const pick = (n) => () => this.setState(Object.assign({ sel: n, toast: '' }, S.role !== 'schueler' && istEng() ? { plan: false } : {}), zeigen);

    // Fortschrittsleiste
    const SEG = { ok: 'background:var(--color-ok);', rep: 'background:var(--color-warn);', next: 'background:var(--color-white);box-shadow:inset 0 0 0 2px var(--color-sky-600);', open: 'background:var(--color-well);' };
    const segs = PL.map((l, j) => { const k = X.kind(l[0]); return { title: 'Flugstunde ' + l[0] + ': ' + l[2], pick: pick(l[0]), style: 'flex:1 1 0;min-width:4px;height:14px;border:0;padding:0;border-radius:3px;cursor:pointer;' + (j > 0 && PL[j][1] !== PL[j - 1][1] ? 'margin-left:6px;' : '') + SEG[k] + (l[0] === sel ? 'outline:2px solid var(--color-night);outline-offset:1px;' : '') }; });

    // Liste nach Phasen
    const NUM = { ok: 'background:var(--color-ok-soft);color:var(--color-ok-ink);border:1px solid var(--color-ok-line);', rep: 'background:var(--color-warn-soft);color:var(--color-warn-ink);border:1px solid var(--color-warn-line);', next: 'background:var(--color-white);color:var(--color-sky-ink);border:2px solid var(--color-sky-600);', open: 'background:var(--color-white);color:var(--color-mute);border:1px solid var(--color-line-2);' };
    const phases = PH.map((title, i) => {
      const rows = PL.filter((l) => l[1] === i);
      const open = S.ph[i] !== undefined ? S.ph[i] : L0[1] === i;
      const k = rows.filter((l) => X.kind(l[0]) === 'ok').length;
      return {
        title: title, count: k + ' / ' + rows.length, open: open, exp: open ? 'true' : 'false', chev: open ? '▾' : '▸',
        toggle: () => this.setState({ ph: Object.assign({}, S.ph, { [i]: !open }) }),
        btn: 'display:flex;justify-content:space-between;align-items:center;width:100%;min-height:40px;padding:0 10px;border:0;border-radius:12px;background:transparent;font-size:12px;font-weight:600;color:var(--color-mute);cursor:pointer;',
        rows: rows.map((l) => {
          const kk = X.kind(l[0]); const isNext = l[0] === X.next; const on = l[0] === sel;
          const mark = isNext ? 'als Nächstes' : (kk === 'rep' ? 'wiederholen' : '');
          return {
            nr: String(l[0]), t: l[2], time: timeOf(l), cur: on ? 'true' : 'false', pick: pick(l[0]),
            num: 'flex:0 0 28px;height:28px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:600;box-sizing:border-box;' + NUM[isNext ? (kk === 'rep' ? 'rep' : 'next') : kk] + (isNext && kk === 'rep' ? 'box-shadow:0 0 0 2px var(--color-sky-600);' : ''),
            row: 'display:flex;align-items:center;gap:10px;width:100%;min-height:48px;padding:6px 10px;border:0;border-radius:12px;cursor:pointer;font-family:inherit;' + (on ? 'background:var(--color-sky-faint);' : 'background:transparent;'),
            hasMark: !!mark, mark: mark,
            markStyle: 'flex:0 0 auto;font-size:10px;font-weight:600;padding:2px 7px;border-radius:999px;white-space:nowrap;' + (isNext ? 'background:var(--color-night);color:var(--color-white);' : (kk === 'rep' ? 'background:var(--color-warn-soft);color:var(--color-warn-ink);' : 'background:var(--color-info-soft);color:var(--color-info-ink);'))
          };
        })
      };
    });

    // Detail
    const kSel = X.kind(sel);
    const PILL = { ok: ['bestanden', 'background:var(--color-ok-soft);color:var(--color-ok-ink);'], rep: ['wiederholen', 'background:var(--color-warn-soft);color:var(--color-warn-ink);'], next: ['als Nächstes', 'background:var(--color-sky-soft);color:var(--color-sky-ink);'], open: ['offen', 'background:var(--color-well);color:var(--color-ink-2);'] };
    const full = D[sel], gross = full.sk.charAt(0) === 'S' ? this.zeichnung(full.sk) : null;
    const isNextSel = sel === X.next;
    const ticked = !!S.ready[stuCode];
    const isStu = S.role === 'schueler';
    const first = X.st.name.split(' ')[0];
    const d = {
      tag: 'FLUGSTUNDE ' + sel + ' VON 34 · ' + PH[L0[1]].toUpperCase(), title: L0[2],
      state: PILL[kSel][0] + (isNextSel && kSel === 'rep' ? ' · als Nächstes' : ''), pill: 'font-size:11px;font-weight:600;padding:2px 9px;border-radius:999px;white-space:nowrap;' + PILL[kSel][1],
      time: (L0[3] && L0[4] ? hm(L0[3]) + ' h mit Fluglehrer + ' + hm(L0[4]) + ' h allein' : (L0[4] ? hm(L0[4]) + ' h allein' : hm(L0[3]) + ' h mit Fluglehrer')) + ' · Blockzeit',
      ziel: full.ziel,
      hasNote: isNextSel && !!X.st.note, noteHead: 'BEMERKUNG AUS DER LETZTEN STUNDE · ' + (X.st.note ? X.st.note[0] : ''), note: X.st.note ? '„' + X.st.note[1] + '“' : '',
      ablauf: full.ablauf.map((a, i) => ({ n: String(i + 1), k: a[0], v: a[1] })),
      man: full.man.map((m, i) => {
        const key = sel + '-' + i; const open = S.open[key] !== undefined ? S.open[key] : i === 0;
        const z = this.zeichnung(m[1]) || { src: '', alt: '' };
        return { name: m[0], count: m[2].length + ' Schritte', pic: z.src, alt: z.alt, open: open, zu: !open, exp: open ? 'true' : 'false', chev: open ? '▾' : '▸',
          toggle: () => this.setState({ open: Object.assign({}, S.open, { [key]: !open }) }),
          head: 'display:flex;align-items:center;gap:10px;width:100%;min-height:52px;padding:10px 14px;border:0;background:' + (open ? 'var(--color-white)' : 'var(--color-paper)') + ';cursor:pointer;font-family:inherit;',
          steps: m[2].map((t, j) => ({ n: String(j + 1), t: t })) };
      }),
      skPr: full.sk === 'pr', skSt: full.sk === 'st', skNl: full.sk === 'nl', skNav: full.sk === 'nav',
      skBild: gross !== null, skSrc: gross ? gross.src : '', skAlt: gross ? 'Skizze: ' + gross.alt : '',
      vals: full.vals.map((v) => ({ k: v[0], v: v[1] })),
      hasReady: isNextSel && isStu, canTick: isStu, ticked: ticked ? 'true' : 'false',
      readyTitle: ticked ? 'Vorbereitet' : 'Alles gelesen?',
      readySub: ticked ? 'Anna sieht vor der Stunde, dass du vorbereitet bist. Du kannst das Häkchen jederzeit wieder entfernen.' : 'Setze das Häkchen, wenn du Ziel, Ablauf und Manöver durchgegangen bist. Anna sieht es vor der Stunde.',
      readyBox: 'display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:14px 16px;border-radius:12px;' + (ticked ? 'background:var(--color-ok-soft);border:1px solid var(--color-ok-line);color:var(--color-ok-ink);' : 'background:var(--color-paper);border:1px solid var(--color-line);color:var(--color-ink-2);'),
      tickLabel: ticked ? '✓ Ich bin vorbereitet' : 'Ich bin vorbereitet',
      tickStyle: 'min-height:42px;padding:0 18px;border-radius:12px;font-size:14px;font-weight:600;cursor:pointer;' + (ticked ? 'background:var(--color-ok-ink);color:var(--color-white);border:1px solid var(--color-ok-ink);' : 'background:var(--color-white);color:var(--color-ink);border:1px solid var(--color-line-2);'),
      tick: () => this.setState({ ready: Object.assign({}, S.ready, { [stuCode]: !ticked }) })
    };

    // Fluglehrer und Büro: vorbereitet?, letztes Mal, Fragen (eigene Datei „Fragen“), Gesamteindruck. Der Schüler sieht weder Fragen noch Eindruck.
    const EIN = { gut: ['Gut', 'gut vorbereitet', 'var(--color-ok-soft)', 'var(--color-ok-ink)', 'var(--color-ok)'], teil: ['Teilweise', 'teilweise vorbereitet', 'var(--color-warn-soft)', 'var(--color-warn-ink)', 'var(--color-warn)'], nicht: ['Nicht', 'nicht vorbereitet', 'var(--color-warn-soft)', 'var(--color-warn-ink)', 'var(--color-warn)'] };
    const ein = S.ein[stuCode] || '', istFi = S.role === 'fi';
    const fk = {
      ziel: 'Ziel für ' + first + ': ' + full.ziel, nr: sel, ich: istFi ? 'ABG' : 'BLA', first: first, dran: !isStu && isNextSel, kann: istFi,
      vor: ticked ? first + ' hat sich vorbereitet' : first + ' hat sich noch nicht vorbereitet',
      vorSub: ticked ? 'Häkchen gesetzt am 12.11. um 11:05.' : 'Plane im Briefing etwas mehr Zeit ein.',
      vorBox: 'flex:1 1 240px;min-width:0;box-sizing:border-box;display:flex;flex-direction:column;gap:2px;padding:10px 14px;border-radius:12px;' + (ticked ? 'background:var(--color-ok-soft);border:1px solid var(--color-ok-line);color:var(--color-ok-ink);' : 'background:var(--color-paper);border:1px solid var(--color-line);color:var(--color-ink-2);'),
      zuletzt: 'Letztes Mal ' + EIN[X.st.zul[0]][1], zuletztSub: 'Eindruck von ' + X.st.zul[1],
      einTitel: 'Wie gut war ' + first + ' vorbereitet?',
      stufen: ['gut', 'teil', 'nicht'].map((k) => { const on = ein === k; return { t: EIN[k][0], on: on ? 'true' : 'false', pick: () => this.setState({ ein: Object.assign({}, S.ein, { [stuCode]: on ? '' : k }) }),
        s: 'flex:1 1 110px;min-height:46px;padding:0 14px;border-radius:12px;font-size:14px;cursor:pointer;' + (on ? 'background:' + EIN[k][2] + ';color:' + EIN[k][3] + ';border:1.5px solid ' + EIN[k][4] + ';font-weight:600;' : 'background:var(--color-white);color:var(--color-ink);border:1px solid var(--color-line-2);font-weight:500;') }; }),
      einSub: istFi ? (ein ? 'Gespeichert. Der nächste Fluglehrer sieht den Eindruck vor der folgenden Flugstunde, ' + first + ' sieht ihn nicht. Nochmal antippen nimmt ihn zurück.' : 'Ein Tipp nach den Fragen genügt, freiwillig. ' + first + ' sieht den Eindruck nicht.') : (ein ? 'Anna Berg: ' + EIN[ein][1] + '.' : 'Noch kein Eindruck. Den gibt der Fluglehrer im Briefing.'),
      andere: !isStu && !isNextSel, andereText: 'Als Nächstes fliegt ' + first + ' Flugstunde ' + X.next + '. Den Eindruck gibt man dort ab.', zurueckText: 'Zu Flugstunde ' + X.next, zurueck: () => this.setState({ sel: null, ph: {} }),
      stoffTitel: 'Das liest ' + first + ' zur Vorbereitung', stoffExp: S.stoff ? 'true' : 'false', stoffChev: S.stoff ? '▾' : '▸', stoffTog: () => this.setState({ stoff: !S.stoff })
    };

    // Kopf für Schüler
    const nRow = PL[X.next - 1];
    const nRep = X.kind(X.next) === 'rep';
    const hero = {
      tag: 'Als Nächstes · Flugstunde ' + X.next + (nRep ? ' · Wiederholung' : ''),
      tagStyle: 'font-size:11px;font-weight:600;padding:3px 9px;border-radius:999px;color:var(--color-white);background:' + (nRep ? 'var(--color-warn-ink)' : 'var(--color-sky-600)') + ';',
      when: X.st.when + ' · mit Anna Berg · ' + hm(nRow[3] + nRow[4]) + ' h', title: nRow[2],
      sub: X.st.note[0].charAt(0) + X.st.note[0].split(' ')[0].slice(1).toLowerCase() + ': „' + X.st.note[1] + '“',
      readyTxt: ticked ? '✓ vorbereitet' : 'noch nicht vorbereitet',
      readyPill: 'font-size:11px;font-weight:600;padding:2px 9px;border-radius:999px;' + (ticked ? 'background:var(--color-ok-ink);color:var(--color-white);' : 'background:var(--color-white);color:var(--color-warn-ink);border:1px solid var(--color-warn-line);'),
      box: 'display:flex;flex-direction:column;gap:8px;padding:16px 18px;border-radius:16px;' + (nRep ? 'background:var(--color-warn-faint);border:1px solid var(--color-warn-line);color:var(--color-warn-ink);' : 'background:var(--color-sky-faint);border:1px solid var(--color-sky-line);color:var(--color-sky-ink);'),
      go: () => this.setState({ sel: X.next, ph: {} }, zeigen)
    };
    // Karten für Fluglehrer
    const stuCards = ['SNO', 'PWE', 'LHO', 'TBR'].map((c) => {
      const y = stuOf(c); const r = !!S.ready[c]; const on = c === stuCode;
      return { code: c, name: y.st.name, lesson: 'Flugstunde ' + y.next + (y.kind(y.next) === 'rep' ? ' · Wiederholung' : '') + ' · ' + PL[y.next - 1][2].replace(/^Übung [^:]+: /, ''), when: y.st.when, on: on ? 'true' : 'false',
        ready: r ? '✓ vorbereitet' : 'noch nicht vorbereitet', hatEin: !!S.ein[c], ein: S.ein[c] ? 'Eindruck: ' + EIN[S.ein[c]][0].toLowerCase() : '',
        einS: 'font-size:11px;font-weight:600;padding:2px 9px;border-radius:999px;' + (S.ein[c] ? 'background:' + EIN[S.ein[c]][2] + ';color:' + EIN[S.ein[c]][3] + ';' : ''),
        pill: 'align-self:flex-start;font-size:11px;font-weight:600;padding:2px 9px;border-radius:999px;' + (r ? 'background:var(--color-ok-soft);color:var(--color-ok-ink);' : 'background:var(--color-well);color:var(--color-mute);'),
        box: 'display:flex;flex-direction:column;align-items:flex-start;gap:5px;padding:12px 14px;border-radius:16px;cursor:pointer;text-align:left;font-family:inherit;background:var(--color-white);' + (on ? 'border:1.5px solid var(--color-sky-600);box-shadow:0 1px 3px rgba(22,25,29,0.08);' : 'border:1px solid var(--color-line);'),
        pick: () => this.setState({ stu: c, sel: null, ph: {} }) };
    });

    const dark = (on) => 'height:28px;padding:0 12px;border-radius:6px;font-size:12px;cursor:pointer;border:0;' + (on ? 'background:var(--color-white);color:var(--color-ink);font-weight:600;' : 'background:var(--color-night);color:var(--color-paper);');
    const roles = [['buero', 'Birte (Büro)'], ['fi', 'Anna (Fluglehrerin)'], ['schueler', 'Sara (Schülerin)', 'SNO'], ['schueler', 'Paul (Schüler)', 'PWE']].map((r) => ({ label: r[1], style: dark(S.role === r[0] && (!r[2] || S.ich === r[2])), pick: () => this.setState({ role: r[0], ich: r[2] || S.ich, stu: r[2] || S.stu, sel: null, ph: {} }) }));
    const me = isStu ? { code: S.ich, name: X.st.name, role: S.ich === 'PWE' ? 'Flugschüler' : 'Flugschülerin' } : (S.role === 'buero' ? { code: 'BLA', name: 'Birte Lange', role: 'Flugschulleitung' } : { code: 'ABG', name: 'Anna Berg', role: 'Fluglehrerin' });
    return {
      roles: roles, me: me, navStd: this.navStd('Praxis', me.role),
      isStu: isStu, isFi: !isStu,
      intro: isStu ? 'Lies vor jeder Flugstunde Ziel, Ablauf und Manöver. So nutzt du die Zeit im Flugzeug am besten.' : (istFi ? 'Wer kommt als Nächstes, wer ist vorbereitet, und welche Fragen passen zur Stunde?' : 'Wer ist vorbereitet, und welche Fragen stellt der Fluglehrer?'),
      fuss: 'Die Inhalte kommen als Vorlage von ClearDeck nach EASA-Lehrplan (AMC1 FCL.210). Jede Flugschule passt Texte, Werte und Skizzen unter Einstellungen › Ausbildung und Flüge an.' + (isStu ? '' : ' Dort lassen sich auch alle Fragen ändern.') + ' Nach jedem Debriefing zeigt ClearDeck die Bemerkung des Fluglehrers bei der nächsten Flugstunde.',
      fk: fk, zeigPlan: isStu || S.plan, zeigStoff: isStu || S.stoff, planTog: () => this.setState({ plan: !S.plan }), planExp: S.plan ? 'true' : 'false', planText: S.plan ? 'Zuklappen' : 'Andere Flugstunde ansehen',
      hero: hero, stuCards: stuCards, nextTitle: 'Nächste Schulungen',
      progTitle: isStu ? 'Dein Ausbildungsplan' : 'Ausbildungsplan von ' + X.st.name,
      progSum: X.nOk + ' von 34 Flugstunden bestanden' + (X.nRep ? ' · ' + X.nRep + ' zu wiederholen' : '') + (isStu || S.plan ? ' · Feld antippen öffnet die Flugstunde' : ''),
      segs: segs, phases: phases, d: d
    };
  }

  render() {
    const v = this.renderVals();
    return (
<>
<div className="min-w-0 flex flex-col gap-4 seite-voll"><div><div className="text-[13px] text-mute">Praxis · Do, 12.11.2026</div>
<h1 className="mx-0 mt-0.5 mb-0 text-[26px] sm:text-[30px] font-medium leading-tight tracking-tight">Vorbereitung auf die Flugstunde</h1>
<div className="text-[13px] text-ink-2 mt-1">{v.intro}</div></div>
{v.isStu ? <><section style={css(v.hero?.box)}><div className="flex items-center gap-2 flex-wrap"><span style={css(v.hero?.tagStyle)}>{v.hero?.tag}</span>
<span className="text-[12px]">{v.hero?.when}</span>
<span style={css(v.hero?.readyPill)}>{v.hero?.readyTxt}</span></div>
<span className="text-[17px] font-semibold leading-[1.35]">{v.hero?.title}</span>
{" "}
<span className="text-[13px] leading-[1.45]">{v.hero?.sub}</span>
{" "}
<button className="self-start h-9.5 py-0 px-4 border-0 rounded-xl bg-night text-white text-[13px] font-medium cursor-pointer" onClick={v.hero?.go}>Jetzt vorbereiten</button></section></> : null}
{v.isFi ? <><section className="flex flex-col gap-2"><span className="text-[14px] font-semibold">{v.nextTitle}</span>
<div className="grid [grid-template-columns:repeat(auto-fit,_minmax(200px,_1fr))] gap-2.5">{liste(v.stuCards).map((c: any, i0: number) => (<button key={i0} style={css(c?.box)} onClick={c?.pick} aria-pressed={c?.on}><span className="flex items-center gap-2 w-full"><span className="flex-[0_0_30px] h-7.5 rounded-full bg-well text-ink-2 inline-flex items-center justify-center text-[11px] font-semibold">{c?.code}</span>
<span className="text-[14px] font-semibold text-ink">{c?.name}</span></span>
{" "}
<span className="text-[13px] text-ink">{c?.lesson}</span>
{" "}
<span className="text-[12px] text-mute">{c?.when}</span>
{" "}
<span className="flex flex-wrap gap-1.5"><span style={css(c?.pill)}>{c?.ready}</span>{c?.hatEin ? <span style={css(c?.einS)}>{c?.ein}</span> : null}</span></button>))}</div></section></> : null}
<section className="bg-white border border-line rounded-2xl py-3.5 px-4 flex flex-col gap-2.5 karte">{v.isStu ? <div className="flex items-baseline gap-2 flex-wrap"><span className="text-[14px] font-semibold">{v.progTitle}</span>
<span className="text-[12px] text-mute">{v.progSum}</span></div>
: <button className="flex items-center gap-x-2.5 gap-y-1 flex-wrap w-full min-h-8 p-0 border-0 bg-transparent text-ink text-left cursor-pointer" type="button" onClick={v.planTog} aria-expanded={v.planExp}><span className="text-[14px] font-semibold">{v.progTitle}</span>
<span className="text-[12px] text-mute">{v.progSum}</span>
<span className="ml-auto inline-flex items-center gap-1.5 text-[13px] font-medium text-link">{v.planText}<Pfeil zu={!v.zeigPlan} /></span></button>}
{v.zeigPlan ? <><div className="flex gap-0.5 items-center" role="img" aria-label={v.progSum}>{liste(v.segs).map((g: any, i0: number) => (<button key={i0} style={css(g?.style)} onClick={g?.pick} title={g?.title} aria-label={g?.title} />))}</div>
<div className="flex flex-wrap gap-3.5 text-[12px] text-mute"><span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-[3px] bg-ok" />
bestanden</span>
<span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-[3px] bg-warn" />
wiederholen</span>
<span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-[3px] bg-white [box-shadow:inset_0_0_0_2px_var(--color-sky-600)]" />
als Nächstes</span>
<span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-[3px] bg-well" />
offen</span></div></> : null}</section>
<div className="flex flex-wrap gap-4 items-start zeile-voll">{v.zeigPlan ? <section className="flex-[1_1_300px] min-w-0 bg-white border border-line rounded-2xl p-2 flex flex-col gap-0.5 karte liste-links">{liste(v.phases).map((ph: any, i0: number) => (<div key={i0} className="flex flex-col gap-0.5"><button style={css(ph?.btn)} onClick={ph?.toggle} aria-expanded={ph?.exp}><span>{ph?.title}</span>
{" "}
<span className="inline-flex items-center gap-2 font-medium"><span>{ph?.count}</span>
<span aria-hidden="true">{ph?.chev}</span></span></button>
{ph?.open ? <>{liste(ph?.rows).map((l: any, i1: number) => (<button key={i1} style={css(l?.row)} onClick={l?.pick} aria-current={l?.cur}><span style={css(l?.num)}>{l?.nr}</span>
{" "}
<span className="flex-1 min-w-0 flex flex-col gap-0.25 text-left"><span className="text-[13px] font-medium text-ink whitespace-nowrap overflow-hidden text-ellipsis">{l?.t}</span>
<span className="text-[11px] text-mute">{l?.time}</span></span>
{" "}
{l?.hasMark ? <>{" "}
<span style={css(l?.markStyle)}>{l?.mark}</span>
{" "}</> : null}</button>))}</> : null}</div>))}</section> : null}
<section ref={(el) => { this._detail = el; }} className="scroll-mt-20 flex-[8_1_520px] min-w-0 bg-white border border-line rounded-2xl p-5 flex flex-col gap-4.5 karte"><div className="flex flex-col gap-1.5"><div className="flex items-center gap-2 flex-wrap"><span className="text-[11px] font-semibold tracking-[0.04em] text-grey">{v.d?.tag}</span>
<span style={css(v.d?.pill)}>{v.d?.state}</span>
<span className="ml-auto text-[12px] text-mute">{v.d?.time}</span></div>
<h2 className="m-0 text-[20px] font-semibold leading-[1.3]">{v.d?.title}</h2>
{v.isFi ? <span className="text-[14px] leading-[1.5] text-ink-2">{v.fk?.ziel}</span> : null}</div>
{v.isStu ? <div className="flex flex-col gap-1 py-3 px-3.5 rounded-xl bg-sky-faint border border-sky-line text-sky-ink"><span className="text-[11px] font-bold tracking-[0.04em]">ZIEL DER STUNDE</span>
<span className="text-[15px] font-medium leading-[1.45]">{v.d?.ziel}</span></div> : null}
{v.fk?.dran ? <div className="flex flex-wrap gap-2.5"><div style={css(v.fk?.vorBox)}><span className="text-[14px] font-semibold">{v.fk?.vor}</span><span className="text-[12px] leading-[1.45]">{v.fk?.vorSub}</span></div>
<div className="flex-[1_1_240px] min-w-0 flex flex-col gap-0.5 py-2.5 px-3.5 rounded-xl bg-paper border border-line text-ink-2"><span className="text-[14px] font-semibold">{v.fk?.zuletzt}</span><span className="text-[12px] leading-[1.45]">{v.fk?.zuletztSub}</span></div></div> : null}
{v.d?.hasNote ? <><div className="flex flex-col gap-1 py-3 px-3.5 rounded-xl bg-warn-faint border border-warn-line text-warn-ink"><span className="text-[11px] font-bold tracking-[0.04em]">{v.d?.noteHead}</span>
<span className="text-[14px] leading-[1.45] italic">{v.d?.note}</span>
<Verweis className="text-link hover:text-sky-ink self-start text-[13px] font-medium" href="/app/debriefings">Alle Debriefings lesen ›</Verweis></div></> : null}
{v.isFi ? <><Fragen key={v.fk?.first + v.fk?.nr} stunde={v.fk?.nr} ich={v.fk?.ich} vorname={v.fk?.first} />
{v.fk?.dran ? <div className="flex flex-col gap-2.5 py-3.5 px-4 rounded-xl border border-line bg-paper"><span id="eindruck" className="text-[15px] font-semibold">{v.fk?.einTitel}</span>
{v.fk?.kann ? <div role="group" aria-labelledby="eindruck" className="flex flex-wrap gap-2">{liste(v.fk?.stufen).map((e: any, i0: number) => (<button key={i0} type="button" style={css(e?.s)} onClick={e?.pick} aria-pressed={e?.on}>{e?.t}</button>))}</div> : null}
<span role="status" className="text-[12px] leading-[1.5] text-mute">{v.fk?.einSub}</span></div> : null}
{v.fk?.andere ? <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 py-3 px-4 rounded-xl bg-paper border border-line text-[13px] leading-[1.45] text-ink-2"><span className="flex-[1_1_240px]">{v.fk?.andereText}</span><button className="min-h-9 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-[13px] font-medium text-sky-ink cursor-pointer" type="button" onClick={v.fk?.zurueck}>{v.fk?.zurueckText}</button></div> : null}
<button className="flex items-center gap-3 w-full min-h-13 py-2 px-4 border border-line rounded-xl bg-white text-ink text-left cursor-pointer" type="button" onClick={v.fk?.stoffTog} aria-expanded={v.fk?.stoffExp}><span className="flex-1 flex flex-col gap-0.5"><span className="text-[14px] font-semibold">{v.fk?.stoffTitel}</span><span className="text-[12px] text-mute">Ablauf, Manöver Schritt für Schritt, Skizze und Beispielwerte</span></span><Pfeil zu={!v.zeigStoff} /></button></> : null}
{v.zeigStoff ? <><div className="flex flex-col gap-2"><span className="text-[15px] font-semibold">Ablauf der Stunde</span>
<div className="flex flex-col">{liste(v.d?.ablauf).map((a: any, i0: number) => (<div key={i0} className="flex gap-3 items-start py-2 px-0 border-t border-t-line"><span className="flex-[0_0_24px] h-6 rounded-full bg-well text-ink-2 inline-flex items-center justify-center text-[12px] font-semibold">{a?.n}</span>
<span className="flex flex-col gap-0.5 min-w-0"><span className="text-[14px] font-medium">{a?.k}</span>
<span className="text-[13px] text-mute leading-[1.45]">{a?.v}</span></span></div>))}</div></div>
<div className="flex flex-col gap-2"><span className="text-[15px] font-semibold">Manöver Schritt für Schritt</span>
{liste(v.d?.man).map((m: any, i0: number) => (<div key={i0} className="border border-line rounded-xl overflow-hidden"><button style={css(m?.head)} onClick={m?.toggle} aria-expanded={m?.exp}><span className="flex-1 flex flex-col gap-0.5 text-left"><span className="text-[14px] font-semibold text-ink">{m?.name}</span>
<span className="text-[12px] text-mute">{m?.count}</span></span>
{" "}
{m?.zu ? <><img className="flex-[0_0_auto] w-23 h-12.5 rounded-[6px] border border-line block" src={m?.pic} alt="" /></> : null}
{" "}
<Pfeil zu={m?.chev === "▸"} /></button>
{" "}
{m?.open ? <><div className="flex flex-wrap gap-y-3 gap-x-4.5 items-start px-3.5 pt-0 pb-3.5"><img className="flex-[1_1_220px] min-w-0 max-w-85 w-full h-auto rounded-xl border border-line block" src={m?.pic} alt={m?.alt} />
<div className="flex-[2_1_280px] min-w-0 flex flex-col">{liste(m?.steps).map((s: any, i1: number) => (<div key={i1} className="flex gap-2.5 items-start py-1.75 px-0 border-t border-t-line"><span className="flex-[0_0_22px] h-5.5 rounded-[6px] bg-sky-soft text-sky-ink inline-flex items-center justify-center text-[12px] font-semibold">{s?.n}</span>
<span className="text-[14px] leading-[1.5] text-ink">{s?.t}</span></div>))}</div></div></> : null}</div>))}</div>
<div className="flex flex-col gap-2"><span className="text-[15px] font-semibold">Skizze</span>
<div className="border border-line rounded-xl bg-paper p-2.5">{v.d?.skBild ? <><img className="w-full h-auto rounded-[6px] block" src={v.d?.skSrc} alt={v.d?.skAlt} /></> : null}
{" "}
{v.d?.skPr ? <>{" "}
<svg className="block" viewBox="0 0 560 250" width="100%" role="img" aria-label="Skizze der Platzrunde mit Klappen und Geschwindigkeiten je Abschnitt"><rect x="170" y="190" width="220" height="16" rx="2" fill="var(--color-mute)" />
<line x1="180" y1="198" x2="380" y2="198" stroke="var(--color-white)" strokeWidth="2" strokeDasharray="10 8" />
<path d="M390 198 H470 Q500 198 500 170 V70 Q500 40 470 40 H90 Q60 40 60 70 V170 Q60 198 90 198 H170" fill="none" stroke="var(--color-sky-600)" strokeWidth="2.5" />
<polygon points="286,34 274,40 286,46" fill="var(--color-sky-600)" />
<polygon points="124,192 136,198 124,204" fill="var(--color-sky-600)" />
<polygon points="494,126 500,114 506,126" fill="var(--color-sky-600)" />
<polygon points="54,114 60,126 66,114" fill="var(--color-sky-600)" />
<circle cx="200" cy="40" r="5" fill="var(--color-warn)" />
<circle cx="200" cy="198" r="4" fill="var(--color-warn)" />
<text x="280" y="24" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--color-night)">Gegenanflug · Platzrundenhöhe halten</text>
<text x="200" y="62" textAnchor="middle" fontSize="11" fill="var(--color-warn-ink)">querab Aufsetzpunkt: Checkliste, ca. 1700 RPM, Klappen 10°</text>
<text x="74" y="116" fontSize="11" fill="var(--color-ink-2)">Queranflug</text>
<text x="74" y="131" fontSize="11" fill="var(--color-ink-2)">Klappen 20°, ca. 70 KIAS</text>
<text x="488" y="116" textAnchor="end" fontSize="11" fill="var(--color-ink-2)">Querabflug</text>
<text x="488" y="131" textAnchor="end" fontSize="11" fill="var(--color-ink-2)">ab ca. 500 ft über Grund</text>
<text x="280" y="180" textAnchor="middle" fontSize="11" fill="var(--color-ink-2)">Aufsetzpunkt</text>
<text x="70" y="232" fontSize="11" fill="var(--color-ink-2)">Endanflug: Klappen voll, ca. 65 KIAS, stabil ab 300 ft</text>
<text x="470" y="232" textAnchor="middle" fontSize="11" fill="var(--color-ink-2)">Abflug · ca. 74 KIAS</text></svg>
{" "}</> : null}
{" "}
{v.d?.skSt ? <>{" "}
<svg className="block" viewBox="0 0 560 220" width="100%" role="img" aria-label="Skizze der Steilkurve mit 45 Grad Querlage"><line x1="20" y1="130" x2="540" y2="130" stroke="var(--color-grey)" strokeWidth="1.5" />
<text x="536" y="148" textAnchor="end" fontSize="11" fill="var(--color-mute)">Horizont</text>
<g transform="rotate(-45 300 130)"><line x1="220" y1="130" x2="380" y2="130" stroke="var(--color-sky-600)" strokeWidth="5" strokeLinecap="round" />
<line x1="300" y1="130" x2="300" y2="104" stroke="var(--color-sky-600)" strokeWidth="4" strokeLinecap="round" />
<circle cx="300" cy="130" r="10" fill="var(--color-white)" stroke="var(--color-sky-600)" strokeWidth="3" /></g>
<path d="M390 130 A90 90 0 0 0 363.6 66.4" fill="none" stroke="var(--color-warn)" strokeWidth="2" />
<text x="398" y="98" fontSize="13" fontWeight="600" fill="var(--color-warn-ink)">45°</text>
<text x="24" y="30" fontSize="12" fontWeight="600" fill="var(--color-night)">In der Steilkurve</text>
<text x="24" y="50" fontSize="11" fill="var(--color-ink-2)">Querlage 45° · Leistung +100–200 RPM</text>
<text x="24" y="66" fontSize="11" fill="var(--color-ink-2)">Lastvielfaches ca. 1,4 g</text>
<text x="24" y="82" fontSize="11" fill="var(--color-ink-2)">Überziehgeschwindigkeit ca. 19 % höher</text>
<text x="24" y="98" fontSize="11" fill="var(--color-ink-2)">Nase leicht über dem Horizont halten</text>
<text x="536" y="200" textAnchor="end" fontSize="11" fill="var(--color-ink-2)">Ausleiten ca. 20° vor dem Bezugspunkt</text></svg>
{" "}</> : null}
{" "}
{v.d?.skNl ? <>{" "}
<svg className="block" viewBox="0 0 560 240" width="100%" role="img" aria-label="Skizze der Landeeinteilung zum Notlandefeld"><rect x="330" y="150" width="180" height="34" rx="3" fill="var(--color-ok-soft)" stroke="var(--color-ok)" strokeWidth="1.5" />
<text x="420" y="171" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--color-ok-ink)">Landefeld</text>
<path d="M150 50 C300 30 520 50 520 110 H250 Q220 110 220 140 V140 Q220 167 250 167 H400" fill="none" stroke="var(--color-sky-600)" strokeWidth="2.5" />
<polygon points="296,104 284,110 296,116" fill="var(--color-sky-600)" />
<polygon points="304,161 316,167 304,173" fill="var(--color-sky-600)" />
<circle cx="150" cy="50" r="6" fill="var(--color-bad)" />
<text x="140" y="32" fontSize="11" fill="var(--color-bad-ink)">Motorausfall: ca. 68 KIAS, trimmen, Feld wählen</text>
<circle cx="380" cy="110" r="5" fill="var(--color-warn)" />
<text x="380" y="98" textAnchor="middle" fontSize="11" fill="var(--color-warn-ink)">Schlüsselpunkt querab</text>
<text x="210" y="138" textAnchor="end" fontSize="11" fill="var(--color-ink-2)">Queranflug</text>
<text x="222" y="202" fontSize="11" fill="var(--color-ink-2)">Klappen erst, wenn das Feld sicher erreicht wird</text>
<line x1="500" y1="222" x2="440" y2="222" stroke="var(--color-mute)" strokeWidth="2" />
<polygon points="446,216 434,222 446,228" fill="var(--color-mute)" />
<text x="506" y="226" fontSize="11" fill="var(--color-mute)">Wind</text></svg>
{" "}</> : null}
{" "}
{v.d?.skNav ? <>{" "}
<svg className="block" viewBox="0 0 560 230" width="100%" role="img" aria-label="Skizze eines Dreiecks-Navigationsflugs mit Wendepunkten und Kurskorrektur"><polyline points="80,180 260,50 470,120 80,180" fill="none" stroke="var(--color-sky-600)" strokeWidth="2.5" />
<line x1="80" y1="180" x2="292" y2="64" stroke="var(--color-warn)" strokeWidth="2" strokeDasharray="6 5" />
<circle cx="80" cy="180" r="6" fill="var(--color-sky-600)" />
<circle cx="260" cy="50" r="6" fill="var(--color-sky-600)" />
<circle cx="470" cy="120" r="6" fill="var(--color-sky-600)" />
<text x="80" y="204" textAnchor="middle" fontSize="11" fill="var(--color-ink-2)">EDXX · Abflug 10:05</text>
<text x="260" y="34" textAnchor="middle" fontSize="11" fill="var(--color-ink-2)">Wendepunkt 1 · Kirchturm · 10:21</text>
<text x="470" y="146" textAnchor="middle" fontSize="11" fill="var(--color-ink-2)">Wendepunkt 2 · Autobahnkreuz · 10:38</text>
<text x="196" y="120" fontSize="11" fill="var(--color-warn-ink)">Ablage erkannt:</text>
<text x="196" y="135" fontSize="11" fill="var(--color-warn-ink)">nach 1:60-Regel korrigieren</text>
<text x="300" y="196" fontSize="11" fill="var(--color-ink-2)">Rückflug · Landung ca. 11:05</text></svg>
{" "}</> : null}</div></div>
<div className="flex flex-col gap-1 py-3 px-3.5 rounded-xl bg-info-soft border border-dashed border-info-line"><span className="text-[11px] font-bold tracking-[0.04em] text-info-ink">BEISPIELWERTE CESSNA C172S</span>
{liste(v.d?.vals).map((v: any, i0: number) => (<div key={i0} className="flex justify-between gap-3 text-[13px] py-1.25 px-0 border-t border-t-info-soft"><span className="text-ink-2">{v?.k}</span>
<span className="font-semibold text-right">{v?.v}</span></div>))}
<span className="text-[12px] text-info-ink leading-[1.45] mt-1">Nur Beispielwerte. Maßgeblich sind das Flughandbuch des geflogenen Flugzeugs und das Ausbildungshandbuch der Flugschule.</span></div></> : null}
{v.d?.hasReady ? <><div style={css(v.d?.readyBox)}><span className="flex-[1_1_260px] flex flex-col gap-0.5"><span className="text-[14px] font-semibold">{v.d?.readyTitle}</span>
<span className="text-[12px] leading-[1.45]">{v.d?.readySub}</span></span>
{" "}
{v.d?.canTick ? <>{" "}
<button style={css(v.d?.tickStyle)} onClick={v.d?.tick} aria-pressed={v.d?.ticked}>{v.d?.tickLabel}</button>
{" "}</> : null}</div></> : null}</section></div>
<span className="text-[12px] text-mute leading-[1.5]">{v.fuss}</span></div>
</>
    );
  }
}
