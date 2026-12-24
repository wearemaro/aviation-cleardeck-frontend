"use client";

import { Component, type CSSProperties } from "react";
import { marktplatzFluege } from "./marktplatz";
import { person } from "./personen";

/* Grundlage der Seiten im Flugschulbereich. Jede Seite liefert ihre Werte über renderVals(). */

const cache = new Map<string, CSSProperties>();
const SIDES = ["Top", "Right", "Bottom", "Left"];

/** Style-Zeichenkette → React-Style. Kurzformen werden aufgeteilt, damit sich wechselnde Werte nicht überschreiben. */
export function css(s?: string): CSSProperties {
  if (!s) return {};
  const hit = cache.get(s);
  if (hit) return hit;
  const o: Record<string, string> = {};
  for (const part of s.split(/;(?![^(]*\))/)) {
    const i = part.indexOf(":");
    if (i < 0) continue;
    const p = part.slice(0, i).trim();
    const v = part.slice(i + 1).trim();
    if (!p || !v) continue;
    if (p === "border") SIDES.forEach((d) => { o[`border${d}`] = v; });
    else if (p === "padding" || p === "margin") {
      const a = v.split(/\s+(?![^(]*\))/);
      const q = [a[0], a[1] ?? a[0], a[2] ?? a[0], a[3] ?? a[1] ?? a[0]];
      SIDES.forEach((d, k) => { o[p + d] = q[k]; });
    } else o[p.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())] = v;
  }
  cache.set(s, o as CSSProperties);
  return o as CSSProperties;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export const liste = (l: any): any[] => (Array.isArray(l) ? l : []);

const KEY = "fo-rolle";

/** Unter dieser Fensterbreite passen Liste und Detail nicht nebeneinander: Dann ist immer nur eins davon zu sehen. Gleicher Wert bei .liste-links in globals.css. */
const ZWEISPALTIG_AB = 1214;
export const istEng = () => typeof window !== "undefined" && window.innerWidth < ZWEISPALTIG_AB;

export abstract class Seite extends Component<any, any> {
  rolle?: string;
  ich?: string;
  wahl?: string;
  merken?: (ev: Event) => void;

  /** Beim Wechsel auf eine andere Seite die aktuelle Auswahl mitgeben (z. B. denselben Schüler oder dasselbe Flugzeug). */
  componentDidMount() {
    this.merken = (ev) => {
      const a = (ev.target as Element | null)?.closest?.("a[href]");
      if (!a) return;
      try {
        sessionStorage.setItem(KEY, [this.rolle || "buero", Date.now(), this.ich || "", a.getAttribute("data-wahl") || this.wahl || ""].join("|"));
      } catch {}
    };
    window.addEventListener("pointerdown", this.merken, true);
    window.addEventListener("click", this.merken, true);
  }

  componentWillUnmount() {
    if (!this.merken) return;
    window.removeEventListener("pointerdown", this.merken, true);
    window.removeEventListener("click", this.merken, true);
  }

  /** Klappt die Liste auf oder zu, beginnt die neue Ansicht oben. */
  componentDidUpdate(_p: any, vorher: any) {
    if (this.state?.eng && typeof this.state.list === "boolean" && vorher.list !== this.state.list) window.scrollTo(0, 0);
  }

  /** Wer angemeldet ist, bestimmt die Rollenauswahl in der Seitenleiste. */
  rolleVon(start: any, map: Record<string, any>) {
    const p = person();
    return (p && (map[p.code] || map[p.rolle])) || start;
  }

  wahlVon(start: any, codes: string[]) {
    try {
      const m = (sessionStorage.getItem(KEY) || "").split("|");
      if (Date.now() - Number(m[1]) < 10000 && codes.includes(m[3])) return m[3];
    } catch {}
    return start;
  }

  /** Bestätigte Buchungen aus dem öffentlichen Marktplatz, im Format von rundfl(). */
  marktplatz(): any[] {
    return marktplatzFluege();
  }

  /** Merkt nur, welche Rolle die Seite zeigt; das Menü selbst liegt in der Shell. */
  navStd(_active: string, roleText?: string): any[] {
    const r = roleText || "";
    this.rolle = /leitung|Büro|Hangarwart|Halter/i.test(r) ? "buero" : /Fluglehrer/i.test(r) ? "fi" : /Charter/i.test(r) ? "charter" : "schueler";
    return [];
  }
}
