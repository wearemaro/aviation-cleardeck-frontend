// @ts-nocheck – nutzt die Prototyp-Logik des Kalenders
"use client";

import { BookOpen, CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Home, Plus, User } from "lucide-react";
import Link from "next/link";
import { cx } from "@/components/ui";
import Main from "./Main";
import { Schwebe } from "./Felder";
import { css } from "./Seite";

const T0 = 7;
const SPANNE = 13; // 07–20 Uhr
const pct = (t) => Math.max(0, Math.min(100, ((t - T0) / SPANNE) * 100));

/** Kalender am Handy nach dem Entwurf: Wochenstreifen, eigene Buchung, je Flugzeug eine Karte mit Tagesbalken. */
export default class KalenderMobil extends Main {
  /** Kurztext rechts auf der Karte: wann ist das Flugzeug (oder der Fluglehrer) frei? */
  frei(m, zeile, buchungen) {
    const heute = m.DAY === m.TODAY;
    if (m.DAY < m.TODAY) return { text: "vergangen", art: "neutral" };
    if (zeile[0] === "MWI") return { text: "auf Anfrage", art: "neutral" };
    const start = heute ? m.CLOCK : Math.max(T0, m.DAWN);
    const ende = zeile[0] === "SIM" || zeile[0] === "RAUM" || m.mode === "fi" ? T0 + SPANNE : m.DUSK;
    const sperre = buchungen.find((b) => b[6] === "sperre" && b[5] > start && b[4] <= start);
    if (sperre) return { text: zeile[0] === "EXMD" ? "Angaben fehlen" : sperre[5] >= 22 && m.DAY < "2026-11-14" ? "gesperrt bis Sa" : `gesperrt bis ${m.fmt(Math.min(sperre[5], 22))}`, art: "zu" };
    const zu = [...buchungen.map((b) => [b[4], b[5]]), ...(m.mode === "fi" ? (m.OFF[zeile[0]] ?? []) : [])].filter((x) => x[1] > start).sort((a, b) => a[0] - b[0]);
    if (!zu.length) return { text: heute ? "heute frei" : "ganz frei", art: "frei" };
    if (zu[0][0] - start >= 1) return { text: `frei bis ${m.fmt(zu[0][0])}`, art: "frei" };
    let bis = zu[0][1];
    for (const x of [...zu.slice(1), null]) {
      const a = bis + 0.25;
      const e = x ? x[0] - 0.25 : ende;
      if (e - a >= 1) return { text: x ? `frei ${m.fmt(a)}–${m.fmt(e)}` : `frei ab ${m.fmt(a)}`, art: "frei" };
      if (x) bis = Math.max(bis, x[1]);
    }
    return { text: "belegt", art: "neutral" };
  }

  render() {
    const v = this.renderVals();
    const m = v.mob;
    const S = this.state;
    const tag = (dk) => this.setState({ day: dk, view: "tag", sel: null, qb: null, toast: "", auf: null, monat: null });
    const eigene = m.B.filter((b) => m.isMine(b) && b[9] !== "storniert" && b[6] !== "sperre").sort((a, b) => a[4] - b[4]);
    const zeilen = (m.mode === "fi" ? m.FIS : m.RES).filter((r) => r[0] !== "h" && (m.staff || !["EXMD", "SIM", "RAUM"].includes(r[0])));
    const monat = this.dpBuild({
      value: m.DAY, today: m.TODAY, min: "2026-01-01", view: S.monat || m.DAY.slice(0, 7), open: !!S.monat, noDots: true,
      onToggle: () => this.setState({ monat: S.monat ? null : m.DAY.slice(0, 7) }), onPick: tag, onView: (ym) => this.setState({ monat: ym }), dayFree: () => true, legend: "Tag antippen, um ihn zu öffnen.",
    });
    const zeit = (b) => `${b[4] < 0 ? "bis" : `${m.fmt(b[4])}–`}${b[5] >= 24 ? "über Nacht" : m.fmt(b[5])}`;
    const FARBE = { frei: "bg-sky-soft text-sky-ink", zu: "bg-bad-soft text-bad-ink", neutral: "bg-well text-ink-2" };
    const heute = m.DAY === m.TODAY;
    const knopf = "grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-line-2 bg-white text-ink-2";
    const tabs = [["Heute", "/app", Home], ["Kalender", "/app/kalender", CalendarDays], ["Buchen", "/app/buchung", Plus], m.office ? ["Bordbuch", "/app/bordbuch", BookOpen] : ["Flugbuch", "/app/meine-daten", BookOpen], ["Ich", "/app/meine-daten", User]];

    return (
      <div className="handy flex-col overflow-hidden bg-paper">
        <div className="border-b border-line bg-white px-4 pb-3 pt-3.5">
          <div className="flex items-center gap-2">
            <div className="relative min-w-0 flex-1">
              <h1 className="text-[19px] font-medium tracking-tight">Kalender</h1>
              <button type="button" onClick={monat.toggle} aria-expanded={!!S.monat} className="mt-0.5 flex items-center gap-1 text-[13px] text-mute">
                {m.dTx(m.DAY)}{m.dYr(m.DAY)} <ChevronDown size={14} className={cx("transition-transform", S.monat && "rotate-180")} />
              </button>
              {S.monat && (
                <Schwebe zu={monat.toggle}>
                  <div className="flex items-center gap-2">
                    <button type="button" style={css(monat.prevStyle)} onClick={monat.prev} aria-label="Voriger Monat">‹</button>
                    <span className="flex-1 text-center text-sm font-semibold">{monat.title}</span>
                    <button type="button" style={css(monat.prevStyle)} onClick={monat.next} aria-label="Nächster Monat">›</button>
                  </div>
                  <div className="grid grid-cols-7 gap-0.5">
                    {monat.weekdays.map((w) => <span key={w.w} className="py-0.5 text-center text-[11px] text-mute">{w.w}</span>)}
                    {monat.cells.map((d, i) => (d.isDay ? <button key={i} type="button" style={css(d.style)} onClick={d.pick} aria-label={d.aria}>{d.label}</button> : <span key={i} />))}
                  </div>
                </Schwebe>
              )}
            </div>
            {!heute && <button type="button" onClick={() => tag(m.TODAY)} className="h-9 rounded-xl border border-line-2 bg-white px-3 text-[13px] font-medium">Heute</button>}
            <button type="button" className={knopf} onClick={() => tag(m.addD(m.DAY, -7))} aria-label="Vorige Woche"><ChevronLeft size={17} /></button>
            <button type="button" className={knopf} onClick={() => tag(m.addD(m.DAY, 7))} aria-label="Nächste Woche"><ChevronRight size={17} /></button>
          </div>
          <div className="mt-3 flex gap-1.5">
            {m.WK.map((dk, i) => (
              <button key={dk} type="button" onClick={() => tag(dk)} aria-pressed={dk === m.DAY} className={cx("flex h-[52px] flex-1 flex-col items-center justify-center gap-px rounded-xl transition", dk === m.DAY ? "bg-night text-white" : "bg-well text-ink-2", dk === m.TODAY && dk !== m.DAY && "ring-1 ring-inset ring-sky-600")}>
                <span className="text-[11px]">{["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"][i]}</span>
                <span className="text-base font-semibold">{parseInt(dk.slice(8), 10)}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-3.5">
          {v.hasToast && <div className="rounded-xl bg-ok-soft px-3 py-2.5 text-[13px] text-ok-ink" role="status">{v.toast}</div>}

          {eigene.map((b) => (
            <button key={b[0]} type="button" onClick={() => this.setState({ sel: b[0], qb: null })} className="flex shrink-0 flex-col gap-2 rounded-2xl border border-sky-line bg-white p-3.5 text-left">
              <span className="flex items-center justify-between gap-2">
                <span className="text-xs text-mute">Deine Buchung {heute ? "heute" : `am ${m.dTx(m.DAY)}`}</span>
                <span className={cx("whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium", b[9] === "angefragt" ? "border border-dashed border-sky-600 text-sky-ink" : b[10] === "warning" ? "bg-bad-soft text-bad-ink" : "bg-sky-soft text-sky-ink")}>{b[9]}</span>
              </span>
              <span className="text-[17px] font-semibold">{b[1] === "SIM" ? "SIM 1" : b[1] === "RAUM" ? "Schulungsraum" : b[1] ? `D-${b[1]}` : "Am Boden"} · {zeit(b)}</span>
              <span className="text-[13px] text-ink-2">{b[0] === "b9" ? "Musterhafen – Nordinsel – Musterhafen" : b[8]}</span>
              {b[10] && b[11] && (
                <span className={cx("flex items-start gap-2 rounded-xl px-2.5 py-2 text-[13px] leading-snug", b[10] === "warning" ? "bg-bad-soft text-bad-ink" : "bg-warn-soft text-warn-ink")}>
                  <span className={cx("shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white", b[10] === "warning" ? "bg-bad" : "bg-warn")}>{b[10] === "warning" ? "WARNUNG" : "VORSICHT"}</span>
                  {b[11]}
                </span>
              )}
            </button>
          ))}

          <div className="flex shrink-0 items-center justify-between px-0.5 pt-1">
            {m.staff ? (
              <div className="flex gap-0.5 rounded-xl bg-well p-0.75" role="group" aria-label="Zeilen">
                <button type="button" style={css(v.resBtn)} onClick={v.showRes}>Flugzeuge</button>
                <button type="button" style={css(v.fiBtn)} onClick={v.showFi}>Fluglehrer</button>
              </div>
            ) : <span className="text-[13px] font-semibold">Flugzeuge</span>}
            <span className="text-xs text-mute">07–20 Uhr</span>
          </div>

          {zeilen.map((r) => {
            const liste = m.B.filter((b) => b[9] !== "storniert" && (m.mode === "fi" ? b[3].includes(r[0]) : b[1] === r[0])).sort((a, b) => a[4] - b[4]);
            const f = this.frei(m, r, liste);
            const auf = S.auf === r[0];
            const slots = v.rows.find((x) => x.label === r[1])?.slots ?? [];
            const stunden = slots.filter((s) => s.t.endsWith(":00") && s.t >= "07:00" && s.t < "20:00");
            return (
              <div key={r[0]} className="shrink-0 rounded-2xl border border-line bg-white">
                <button type="button" onClick={() => this.setState({ auf: auf ? null : r[0] })} aria-expanded={auf} className="flex w-full flex-col gap-2 px-3.5 py-3 text-left">
                  <span className="flex w-full items-center justify-between gap-2">
                    <span className="min-w-0">
                      <span className="block text-[15px] font-semibold">{r[1]}</span>
                      <span className="block truncate text-xs text-mute">{m.mode === "fi" ? r[2] : r[2].split(" · ")[0]}</span>
                    </span>
                    <span className={cx("whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium", FARBE[f.art])}>{f.text}</span>
                  </span>
                  <span className="relative block h-3.5 w-full rounded-[5px]" style={{ background: `linear-gradient(90deg,var(--color-line-2) 0 ${pct(m.DAWN)}%,var(--color-well) ${pct(m.DAWN)}% ${pct(m.DUSK)}%,var(--color-line-2) ${pct(m.DUSK)}% 100%)` }}>
                    {(m.mode === "fi" ? (m.OFF[r[0]] ?? []) : []).map((o) => <span key={o[0]} className="absolute inset-y-0 bg-grey-2/40" style={{ left: `${pct(o[0])}%`, width: `${pct(o[1]) - pct(o[0])}%` }} />)}
                    {liste.map((b) => {
                      const sperre = b[6] === "sperre";
                      const meine = m.isMine(b);
                      return (
                        <span
                          key={b[0]}
                          className={cx("absolute inset-y-0 rounded", meine && !sperre && (b[9] === "angefragt" ? "border-[1.5px] border-dashed border-sky-600 bg-white" : "bg-sky-600"))}
                          style={{ left: `${pct(b[4])}%`, width: `${pct(b[5]) - pct(b[4])}%`, ...(sperre ? { background: "repeating-linear-gradient(135deg,var(--color-grey-2) 0 4px,var(--color-well) 4px 8px)" } : meine ? {} : { background: m.staff ? m.KIND[b[6]]?.[2] : "var(--color-grey-2)" }) }}
                        />
                      );
                    })}
                    {heute && <span className="absolute -inset-y-[3px] w-0.5 bg-bad" style={{ left: `${pct(m.CLOCK)}%` }} />}
                  </span>
                </button>
                {auf && (
                  <div className="flex flex-col gap-1 border-t border-line px-2 pb-3 pt-2">
                    {liste.map((b) => (
                      <button key={b[0]} type="button" onClick={() => this.setState({ sel: b[0], qb: null })} className="flex min-h-11 items-center gap-3 rounded-xl px-1.5 text-left active:bg-well">
                        <span className="w-[86px] shrink-0 text-[13px] font-medium">{zeit(b)}</span>
                        <span className="min-w-0 flex-1 truncate text-[13px] text-ink-2">{m.visible(b) ? b[8] : "Belegt"}</span>
                        <ChevronRight size={15} className="shrink-0 text-grey" />
                      </button>
                    ))}
                    {!liste.length && <p className="px-1.5 py-2 text-[13px] text-mute">Keine Buchungen an diesem Tag.</p>}
                    {stunden.length > 0 && (
                      <>
                        <span className="px-1.5 pt-1.5 text-xs text-mute">Freie Zeit antippen und buchen</span>
                        <div className="grid grid-cols-4 gap-1.5 px-1.5">
                          {stunden.map((s) => <button key={s.t} type="button" onClick={s.pick} className="h-10 rounded-xl border border-line-2 bg-white text-[13px] active:bg-sky-soft">{s.t}</button>)}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <nav aria-label="Tab-Leiste" className="flex items-start justify-around border-t border-line bg-white px-1.5 pb-[max(10px,env(safe-area-inset-bottom))] pt-2">
          {tabs.map(([name, href, I]) => {
            const an = name === "Kalender";
            const mitte = name === "Buchen";
            return (
              <Link key={name} href={href} aria-current={an ? "page" : undefined} className={cx("flex min-h-12 flex-1 flex-col items-center gap-0.5 text-[11px]", an ? "font-semibold text-link" : mitte ? "text-link" : "text-mute")}>
                <span className={cx("grid h-[30px] place-items-center", mitte && "w-11 rounded-full bg-night text-white")}><I size={21} strokeWidth={1.8} /></span>
                {name}
              </Link>
            );
          })}
        </nav>
        {this.fenster(v)}
      </div>
    );
  }
}
