// @ts-nocheck – nutzt die Prototyp-Logik der Handyansicht
"use client";

import { Check, Minus, Plus } from "lucide-react";
import Link from "next/link";
import { Button, cx } from "@/components/ui";
import FlugHandy from "./FlugHandy";
import { css } from "./Seite";

const karte = "karte flex flex-col gap-4 rounded-2xl border border-line bg-white p-5";
const eingabe = "h-11 w-full min-w-0 rounded-xl border border-line-2 bg-white px-3 text-sm font-medium text-ink outline-none transition hover:border-sky-600/60 focus:border-sky-600 focus:ring-4 focus:ring-sky/15 read-only:bg-paper read-only:text-mute";
const text = "w-full rounded-xl border border-line-2 bg-white px-3 py-2.5 text-sm leading-relaxed outline-none transition focus:border-sky-600 focus:ring-4 focus:ring-sky/15";

function Feld({ label, children }) {
  return <label className="flex min-w-0 flex-col gap-1.5 text-xs font-medium text-mute">{label}{children}</label>;
}

function Hinweis({ art, children }) {
  const rot = art === "WARNUNG";
  return (
    <div className={cx("flex items-start gap-2.5 rounded-xl px-3 py-2.5 text-sm", rot ? "bg-bad-soft text-bad-ink" : "bg-warn-soft text-warn-ink")}>
      <span className={cx("mt-0.5 shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white", rot ? "bg-bad" : "bg-warn")}>{art}</span>
      <span>{children}</span>
    </div>
  );
}

function Zeile({ k, children }) {
  return <div className="flex items-baseline justify-between gap-4 border-b border-line py-2 text-sm last:border-0"><span className="text-mute">{k}</span><span className="text-right font-medium">{children}</span></div>;
}

/** „Flug eintragen“ am Desktop: gleicher Ablauf wie am Handy, aber mit Formular links und Übersicht rechts. */
export default class FlugDesktop extends FlugHandy {
  render() {
    const v = this.renderVals();
    const eintrag = v.isFlug || v.isAus;
    const schritt = v.isFlug ? 0 : v.isAus ? 1 : 2;

    return (
      <div className="seite-voll flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-[13px] text-mute">{v.subTitle}</div>
            <h1 className="mt-1 text-[26px] font-medium tracking-tight">{v.isHeute ? "Flug eintragen" : v.title}</h1>
          </div>
          {v.showSteps && (
            <ol className="flex items-center gap-2 text-[13px]">
              {["Flug", "Ausbildung", "Fertig"].map((s, i) => (
                <li key={s} aria-current={i === schritt ? "step" : undefined} className={cx("flex items-center gap-2", i === schritt ? "font-semibold text-ink" : "text-mute")}>
                  {i > 0 && <span className="h-px w-8 bg-line-2" />}
                  <span className={cx("grid h-6 w-6 place-items-center rounded-full text-xs font-semibold", i < schritt ? "bg-sky-soft text-sky-ink" : i === schritt ? "bg-night text-white" : "bg-well text-mute")}>{i < schritt ? <Check size={13} /> : i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className="zeile-voll flex flex-col gap-4 lg:flex-row">
          <div className="flex min-w-0 flex-col gap-4 lg:flex-[2_1_0]">
            {v.isHeute && this.buchung(v)}
            {v.isFlug && this.flug(v)}
            {v.isAus && this.ausbildung(v)}
            {v.isMangel && this.mangel(v)}
            {v.isFertig && (
              <section className={karte}>
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-ok-soft text-ok"><Check size={22} /></span>
                  <h2 className="text-lg font-semibold">{v.doneTitle}</h2>
                </div>
                <ul className="flex flex-col gap-2.5 text-sm text-ink-2">
                  {v.doneLines.map((l) => <li key={l.t} className="flex gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-600" />{l.t}</li>)}
                </ul>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Link href="/app"><Button>Zur Startseite</Button></Link>
                  <Link href="/app/bordbuch"><Button variant="ghost">Zum Bordbuch</Button></Link>
                </div>
              </section>
            )}
          </div>

          <div className="flex min-w-0 flex-col gap-4 lg:flex-[1_1_0]">
            {v.isHeute ? this.flugzeuge(v) : (
              <section className={karte}>
                <h2 className="text-[15px] font-semibold">{eintrag || v.isFertig ? "Übersicht" : "Buchung"}</h2>
                <div>
                  <Zeile k="Buchung">Schulung SNO · 14:00–15:30</Zeile>
                  <Zeile k="Schüler">Sara Nolte</Zeile>
                  <Zeile k="Flugzeug">{v.mangelRes}</Zeile>
                  <Zeile k="Ausbildung">Flugstunde 13 · 3. Versuch</Zeile>
                  {(eintrag || v.isFertig) && (
                    <>
                      <Zeile k="Blockzeit">{v.blockShow}</Zeile>
                      <Zeile k="Flugzeit">{v.flugShow}</Zeile>
                      <Zeile k="Landungen">{v.landings}</Zeile>
                      <Zeile k="Briefing">{v.briefShow}</Zeile>
                      <Zeile k="Gesamt (Block + Briefing)">{v.totalShow}</Zeile>
                      <Zeile k="Zählerstand">2.310,8 → {v.hobbs || "–"}</Zeile>
                    </>
                  )}
                </div>
                {!v.isFertig && (
                  <div className="flex flex-col gap-2">
                    {v.hasToast && <p role="alert" className="rounded-xl bg-bad-soft px-3 py-2.5 text-sm text-bad-ink">{v.toast}</p>}
                    <Button className="w-full justify-center" onClick={v.cta}>{v.ctaLabel}</Button>
                    <Button variant="ghost" className="w-full justify-center" onClick={v.back}>Zurück</Button>
                  </div>
                )}
              </section>
            )}
          </div>
        </div>
      </div>
    );
  }

  buchung(v) {
    return (
      <section className={karte}>
        <div className="flex items-center justify-between gap-3">
          <span className="text-[13px] text-mute">Meine Buchung heute · 14:00–15:30</span>
          <span className="rounded-full bg-sky-soft px-2.5 py-1 text-xs font-medium text-sky-ink">bestätigt</span>
        </div>
        <div>
          <h2 className="text-xl font-semibold">Schulung SNO · Sara Nolte</h2>
          <p className="mt-1 text-sm text-ink-2">{v.resLine}</p>
          <p className="mt-1 text-sm text-mute">Flugstunde 13 · 3. Versuch · ohne Klappen, Durchstarten</p>
        </div>
        {this.state.mangelSent && <p role="status" className="rounded-xl bg-ok-soft px-3 py-2.5 text-sm text-ok-ink">Mangel gemeldet. Danke!</p>}
        {v.resBlocked && <Hinweis art="WARNUNG">D-EXMB ist gesperrt: Bremse links schleift (gemeldet 10:41 von JKR).{v.notRequested && " Wähle ein anderes Flugzeug, danach kannst du den Flug eintragen."}</Hinweis>}
        {v.requested && (
          <div className="flex flex-col items-start gap-2 rounded-xl bg-info-soft px-3 py-2.5 text-sm text-sky-ink">
            Anfrage an die Leitung gesendet: Tausch auf D-EXMC. Du bekommst eine Nachricht, sobald umgebucht ist.
            <Button variant="ghost" onClick={v.leitungDone}>Im Dummy: Leitung hat umgebucht</Button>
          </div>
        )}
        {v.swapped && <Hinweis art="VORSICHT">D-EXMC: 50-Stunden-Kontrolle in der Toleranz, noch 4,2 h.</Hinweis>}
        <div className="flex flex-wrap items-center gap-2">
          <Button disabled={!v.swapped} onClick={v.goFlug}>Flug eintragen</Button>
          <Button variant="ghost" onClick={v.goMangel}>Mangel melden</Button>
          {v.swapped && <span className="text-xs text-mute">Im Dummy: Der Flug ist geflogen, es ist 15:20.</span>}
        </div>
      </section>
    );
  }

  flugzeuge(v) {
    return (
      <section className={karte}>
        <div>
          <h2 className="text-[15px] font-semibold">Flugzeug tauschen</h2>
          <p className="mt-1 text-[13px] text-mute">Freie Flugzeuge für 14:00–15:30. Prüfungen wie beim Buchen: buchbar, frei, Puffer, Wartung.</p>
        </div>
        <div className="flex flex-col gap-2">
          {v.swapOpts.map((o) => {
            const gewaehlt = v.swapped && o.ok;
            return (
              <button key={o.label} type="button" disabled={!o.ok || v.swapped || v.requested} onClick={o.pick} className={cx("flex flex-col gap-1 rounded-xl border px-3.5 py-3 text-left transition", gewaehlt ? "border-sky-600 bg-sky-soft" : o.ok ? "border-sky-600 bg-white enabled:hover:bg-sky-soft" : "border-line bg-paper")}>
                <span className="flex w-full items-center justify-between gap-2">
                  <span className={cx("text-[15px] font-semibold", !o.ok && "text-mute")}>{o.label}</span>
                  <span className="flex gap-1.5">
                    {gewaehlt && <span className="rounded bg-night px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white">GEWÄHLT</span>}
                    <span style={css(o.tagStyle)}>{o.tag}</span>
                  </span>
                </span>
                <span className="text-[13px] text-mute">{o.text}</span>
              </button>
            );
          })}
        </div>
        <p className="text-xs leading-relaxed text-mute">{v.swapNote}</p>
      </section>
    );
  }

  flug(v) {
    return (
      <>
        <section className={karte}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[15px] font-semibold">Abschnitt 1 · D-EXMC</h2>
            <span className="text-[13px] text-mute">Schulung · Doppelsteuer</span>
          </div>
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <div className="xl:col-span-2"><Feld label="Von"><input className={eingabe} value="Musterhafen" readOnly /></Feld></div>
            <div className="xl:col-span-2"><Feld label="Nach"><input className={eingabe} value="Musterhafen" readOnly /></Feld></div>
            <Feld label="Block ab (UTC)"><input type="time" className={eingabe} value={v.z.ab} onChange={v.onAb} /></Feld>
            <Feld label="Start (UTC)"><input type="time" className={eingabe} value={v.z.start} onChange={v.onStart} /></Feld>
            <Feld label="Landung (UTC)"><input type="time" className={eingabe} value={v.z.landung} onChange={v.onLandung} /></Feld>
            <Feld label="Block an (UTC)"><input type="time" className={eingabe} value={v.z.an} onChange={v.onAn} /></Feld>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-sm">
              Landungen
              <button type="button" onClick={v.landMinus} aria-label="Eine Landung weniger" className="grid h-10 w-10 place-items-center rounded-xl border border-line-2 bg-white transition hover:bg-well"><Minus size={16} /></button>
              <span className="min-w-6 text-center text-lg font-semibold">{v.landings}</span>
              <button type="button" onClick={v.landPlus} aria-label="Eine Landung mehr" className="grid h-10 w-10 place-items-center rounded-xl border border-line-2 bg-white transition hover:bg-well"><Plus size={16} /></button>
            </div>
            <span className="flex gap-5 rounded-xl bg-paper px-3.5 py-2.5 text-sm text-ink-2"><span>Blockzeit <b className="font-semibold">{v.blockShow}</b></span><span>Flugzeit <b className="font-semibold">{v.flugShow}</b></span></span>
          </div>
          {v.extraSections.map((x) => <div key={x.text} className="rounded-xl border border-dashed border-grey-2 px-3.5 py-3 text-sm text-ink-2">{x.text}</div>)}
          <button type="button" onClick={v.addSection} className="h-10 rounded-xl border border-dashed border-grey-2 text-sm text-ink-2 transition hover:bg-paper">+ Abschnitt hinzufügen (Zwischenlandung)</button>
        </section>

        <div className="grid gap-4 xl:grid-cols-2">
          <section className={karte}>
            <h2 className="text-[15px] font-semibold">Briefingzeit</h2>
            <Feld label="Vor und nach dem Flug zusammen (h:mm)"><input className={cx(eingabe, v.briefShow === "–" && "border-warn bg-warn-faint")} value={v.brief} onChange={v.onBrief} placeholder="z. B. 0:45" inputMode="numeric" /></Feld>
            <p className="text-xs leading-relaxed text-mute">Immer selbst eintragen. Zählt zur bezahlten Zeit dazu.</p>
          </section>
          <section className={karte}>
            <h2 className="text-[15px] font-semibold">Zählerstand D-EXMC (Hobbs)</h2>
            <div className="grid grid-cols-2 gap-3">
              <Feld label="Vorher"><input className={eingabe} value="2.310,8" readOnly /></Feld>
              <Feld label="Nachher"><input className={eingabe} value={v.hobbs} onChange={v.onHobbs} inputMode="decimal" /></Feld>
            </div>
            <div style={css(v.hobbsBox)}><span style={css(v.hobbsTagStyle)}>{v.hobbsTag}</span><span className="text-[13px] leading-snug">{v.hobbsText}</span></div>
          </section>
        </div>

        <section className={karte}>
          <h2 className="text-[15px] font-semibold">Weitere Kosten (Vorschlag)</h2>
          <div className="flex flex-wrap gap-2">{["Landegebühr", "Getankt", "Öl"].map((k) => <Button key={k} variant="ghost">+ {k}</Button>)}</div>
        </section>
      </>
    );
  }

  ausbildung(v) {
    return (
      <section className={karte}>
        <div>
          <h2 className="text-[15px] font-semibold">Übungen bewerten</h2>
          <p className="mt-1 text-[13px] text-mute">Sara Nolte · Ausbildungsprogramm PPL(A) · Flugstunde 13 · 3. Versuch</p>
        </div>
        {v.exercises.map((e) => (
          <div key={e.name} className="flex flex-col gap-2.5 border-t border-line pt-4">
            <div className="flex flex-wrap justify-between gap-x-3 gap-y-1"><span className="text-sm font-semibold">{e.name}</span><span className="text-xs text-mute">{e.last}</span></div>
            <div className="grid grid-cols-4 gap-2">{e.opts.map((o) => <button key={o.label} type="button" style={css(o.style)} onClick={o.pick}>{o.label}</button>)}</div>
          </div>
        ))}
        <div className="border-t border-line pt-4">
          <Feld label="Kommentar für Sara"><textarea rows={4} className={cx(text, "font-normal text-ink")} defaultValue="Ausschweben jetzt ruhig, Aufsetzpunkt meist innerhalb der Markierung. Beim Durchstarten Klappen stufenweise einfahren." /></Feld>
        </div>
      </section>
    );
  }

  mangel(v) {
    return (
      <section className={karte}>
        <h2 className="text-[15px] font-semibold">{v.mangelRes}</h2>
        <Feld label="Was ist aufgefallen?"><textarea rows={4} className={cx(text, "font-normal text-ink")} placeholder="Zum Beispiel: Bremse links schleift beim Rollen" /></Feld>
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-mute">Darf das Flugzeug so weiter fliegen?</span>
          <div className="grid gap-3 xl:grid-cols-2">
            <button type="button" style={css(v.sperrendStyle)} onClick={v.setSperrend}><span className="font-semibold">Nein, sperren</span><span className="text-xs text-mute">Sperrender Mangel. Neue Buchungen und Flugantritt sind gesperrt, die Leitung wird sofort benachrichtigt.</span></button>
            <button type="button" style={css(v.offenStyle)} onClick={v.setOffen}><span className="font-semibold">Ja, nicht sperrend</span><span className="text-xs text-mute">Wird beim nächsten Werkstattbesuch erledigt.</span></button>
          </div>
        </div>
        <button type="button" className="h-11 rounded-xl border border-dashed border-grey-2 text-sm text-ink-2 transition hover:bg-paper">+ Foto hinzufügen</button>
      </section>
    );
  }
}
