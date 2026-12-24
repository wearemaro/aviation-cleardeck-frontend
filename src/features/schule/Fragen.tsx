// @ts-nocheck – Prototyp-Logik aus den Entwürfen, bewusst ohne strenge Typen
"use client";

import { css, istEng, liste } from "./Seite";
import { Verweis } from "./Verweis";
import { Gemeinsam } from "./gemeinsam";
import { Pfeil } from "./Felder";

const FELD = "w-full border border-line-2 rounded-xl py-2 px-2.5 text-[14px] leading-[1.45] text-ink bg-white resize-y";
const HELL = "h-10 py-0 px-3.5 border border-line-2 rounded-xl bg-white text-[13px] text-ink cursor-pointer";
const NEU = "self-start min-h-10 py-0 px-3.5 border border-dashed border-sky-600 rounded-xl bg-transparent text-sky-ink text-[13px] font-medium cursor-pointer";

/** Formular zum Ändern oder Anlegen einer Frage. */
function Formular({ ed, titel, speichern = "Speichern", platzhalter }: any) {
  return (
    <div className="my-3 border-[1.5px] border-sky-600 rounded-2xl p-3.5 flex flex-col gap-3 bg-sky-faint">
      {titel ? <span className="text-[14px] font-semibold">{titel}</span> : null}
      <label className="flex flex-col gap-1 text-[12px] text-mute"><span>Frage</span><textarea className={FELD} rows={2} value={ed.q} onChange={ed.onQ} placeholder={platzhalter} /></label>
      <label className="flex flex-col gap-1 text-[12px] text-mute"><span>So sollte die Antwort klingen (freiwillig)</span><textarea className={FELD} rows={3} value={ed.a} onChange={ed.onA} /></label>
      {ed.hatErr ? <div role="alert" className="text-[13px] text-bad-ink bg-bad-soft rounded-xl py-2 px-2.5 leading-[1.45]">{ed.err}</div> : null}
      <div className="flex flex-wrap gap-2">
        <button type="button" className="h-10 py-0 px-4 border-0 rounded-xl bg-night text-white text-[13px] font-medium cursor-pointer" onClick={ed.save}>{speichern}</button>
        <button type="button" className={HELL} onClick={ed.cancel}>Abbrechen</button>
        {ed.kannZurueck ? <button type="button" className={HELL} onClick={ed.zurueck}>Vorlage wiederherstellen</button> : null}
        {ed.kannWeg ? <button type="button" style={css(ed.wegS)} onClick={ed.weg}>{ed.wegText}</button> : null}
      </div>
    </div>
  );
}

/**
 * Die eine Quelle für die Fragen je Flugstunde. Ohne „stunde“ ist es die Seite in den Einstellungen, mit „stunde“
 * (dazu „ich“ = Kürzel, „vorname“ = Schüler) nur der Block für Fluglehrer und Büro im Reiter „Praxis“.
 * Schüler dürfen diese Fragen nie bekommen: Mit echtem Backend auch nicht unsichtbar mitschicken.
 */
export default class Fragen extends Gemeinsam {
  // Eingebettet merkt sich die Praxis-Seite Rolle und Auswahl
  componentDidMount() { if (!this.props.stunde) super.componentDidMount(); }

  constructor(props) {
    super(props);
    const w = this.props.stunde ? '' : this.wahlVon('', Object.keys(this.vorlage()).map((n) => 'L' + n));
    this.state = { nr: w ? Number(w.slice(1)) : 13, ph: {}, auf: {}, ed: null, toast: '', st: this.laden() };
  }

  laden() {
    // Änderungen der Flugschule: edit = geänderte Vorlagen, off = ausgeblendet, own = ergänzte Fragen. Im Entwurf gemerkt, bis der Browser-Tab geschlossen wird.
    try { const s = JSON.parse(sessionStorage.getItem('fo-fragen') || 'null'); if (s && s.edit && s.off && Array.isArray(s.own)) return s; } catch (e) {}
    return { edit: {}, off: {}, own: [{ id: 'k1', nr: 13, von: 'JKR', q: 'Woran merkst du, dass du beim Ausschweben zu früh ziehst?', a: 'Das Flugzeug steigt wieder oder schwebt zu hoch über der Bahn. Nicht drücken: Lage halten, etwas Leistung, neu ausschweben oder durchstarten.' }] };
  }
  sichern(st, more) {
    try { sessionStorage.setItem('fo-fragen', JSON.stringify(st)); } catch (e) {}
    this.setState(Object.assign({ st: st, ed: null }, more));
  }
  fragenZu(n) {
    const st = this.state.st;
    const vor = (this.vorlage()[n] || []).map((x, i) => { const id = n + '-' + i, e = st.edit[id]; return { id: id, art: 'vorlage', q: e ? e[0] : x[0], a: e ? e[1] : x[1], neu: !!e, off: !!st.off[id] }; });
    return vor.concat(st.own.filter((o) => o.nr === n).map((o) => ({ id: o.id, art: 'eigen', q: o.q, a: o.a, von: o.von, off: !!st.off[o.id] })));
  }
  stunden() {
    const PH = ['Phase 1 · Grundlagen', 'Phase 2 · Platzrunde', 'Phase 3 · Fortgeschritten', 'Phase 4 · Navigation', 'Phase 5 · Prüfung'];
    return { PH: PH, PL: [
      [1, 0, 'Übung 1–5: Flugzeug kennenlernen, erster Flug, Ruderwirkung, Rollen'],
      [2, 0, 'Übung 6: Geradeausflug'],
      [3, 0, 'Übung 7 + 8: Steigflug, Sinkflug'],
      [4, 0, 'Übung 9: Kurvenflug'],
      [5, 0, 'Übung 10a: Langsamflug'],
      [6, 0, 'Übung 10b + 11: Überziehen, Trudeln vermeiden'],
      [7, 0, 'Wiederholung Übung 6–11'],
      [8, 1, 'Übung 12 + 13: Einführung Platzrunde'],
      [9, 1, 'Übung 13: normale Platzrunden'],
      [10, 1, 'Übung 13: ohne Klappen, Durchstarten'],
      [11, 1, 'Übung 13: Seitenwind, Kurzstart und Kurzlandung'],
      [12, 1, 'Übung 12/13: Notfälle (Startabbruch, Motorausfall nach dem Start)'],
      [13, 1, 'Übung 13: Wiederholung Platzrunde'],
      [14, 1, 'Check vor dem ersten Alleinflug'],
      [15, 1, 'Übung 14: Erster Alleinflug'],
      [16, 2, 'Alleinflug Platzrunden'],
      [17, 2, 'Übung 15: Steilkurven, ungewöhnliche Fluglagen'],
      [18, 2, 'Übung 16: Notlandung ohne Motor'],
      [19, 2, 'Übung 17: Sicherheitslandung'],
      [20, 2, 'Alleinflug Übungsraum'],
      [21, 2, 'Wiederholung Übung 16 + 17'],
      [22, 2, 'Übung 19: Grundlagen Instrumentenflug'],
      [23, 2, 'Alleinflug Platzrunden und Übungsraum'],
      [24, 3, 'Übung 18a: Navigation 1'],
      [25, 3, 'Übung 18a: Navigation 2, Landung auf fremdem Platz'],
      [26, 3, 'Übung 18a: Navigation 3, Kontrollzone'],
      [27, 3, 'Übung 18b: geringe Höhe, schlechte Sicht'],
      [28, 3, 'Übung 18c: Funknavigation'],
      [29, 3, 'Check vor dem Überland-Alleinflug'],
      [30, 3, 'Überlandflug allein'],
      [31, 3, 'Langer Überlandflug allein (mind. 270 km)'],
      [32, 4, 'Alleinflug Wiederholung'],
      [33, 4, 'Wiederholung aller Übungen'],
      [34, 4, 'Probeprüfung']
    ] };
  }
  vorlage() {
    // [Frage, so sollte die Antwort klingen]; die wichtigsten zuerst. Passend zum Stoff in „Praxis“.
    return {
      1: [
        ['Wie übergeben wir uns gegenseitig die Steuer?', 'Einer sagt „Du hast die Steuer“, der andere bestätigt „Ich habe die Steuer“. Erst danach lässt der Erste los.'],
        ['Worauf achtest du am Propeller, auch wenn der Motor steht?', 'Immer Abstand halten und ihn so behandeln, als könnte er jederzeit anspringen.'],
        ['Du ziehst am Höhenruder. Was macht die Nase, was macht die Fahrt?', 'Die Nase geht nach oben, die Fahrt nimmt ab.'],
        ['Warum prüfst du den Kraftstoff auf Wasser, und wie?', 'Wasser kann den Motor stehen lassen. An jeder Ablassstelle eine Probe nehmen, Wasser setzt sich unten ab.'],
        ['Womit regelst du beim Rollen die Richtung und womit das Tempo?', 'Richtung mit den Füßen, Tempo mit der Leistung und nicht mit schleifender Bremse. Etwa Schritttempo.']
      ],
      2: [
        ['Woran erkennst du ohne Instrumente, dass du geradeaus und auf gleicher Höhe fliegst?', 'Der Horizont steht gut eine Handbreit über der Motorhaube, und beide Flächenspitzen sind gleich weit vom Horizont entfernt.'],
        ['Du nimmst Leistung heraus und willst die Höhe halten. Was machst du mit der Nase?', 'Nach und nach etwas heben, weil mit der Fahrt auch der Auftrieb abnimmt. Danach neu trimmen.'],
        ['In welcher Reihenfolge änderst du im Horizontalflug die Fahrt?', 'Leistung, Fluglage, Trimmung.'],
        ['Warum trimmst du erst, wenn die Fluglage stimmt?', 'Die Trimmung nimmt nur den Druck vom Steuer. Wer mit ihr steuert, läuft der Fluglage hinterher.'],
        ['Warum gleichst du den Kurskreisel ab, und wann?', 'Er wandert mit der Zeit aus. Etwa alle 15 Minuten, im ruhigen Geradeausflug.']
      ],
      3: [
        ['Was ist der Unterschied zwischen Vx und Vy, und wann brauchst du welche?', 'Vx (ca. 62 KIAS) bringt die meiste Höhe auf kurzer Strecke, etwa vor einem Hindernis. Vy (ca. 74 KIAS) bringt die meiste Höhe pro Minute und ist der normale Steigflug.'],
        ['Du steigst mit 500 ft/min. Wann beginnst du mit dem Abfangen?', 'Etwa 50 ft vor der Zielhöhe, also bei 10 % der Steigrate.'],
        ['Womit regelst du im Sinkflug die Fahrt und womit die Sinkrate?', 'Die Fahrt mit der Nase, die Sinkrate mit der Leistung.'],
        ['Warum brauchst du im Steigflug das rechte Seitenruder?', 'Mit viel Leistung und wenig Fahrt zieht das Flugzeug nach links. Das Seitenruder hält die Kugel in der Mitte.'],
        ['Warum gibst du in einem langen Gleitflug zwischendurch kurz Leistung?', 'Damit der Motor warm bleibt und du weißt, dass er noch Gas annimmt. Etwa alle 1000 ft.']
      ],
      4: [
        ['Was tust du vor jeder Kurve?', 'Den Luftraum in Kurvenrichtung prüfen und ansagen, zum Beispiel „Links frei“.'],
        ['Warum musst du in der Kurve ziehen?', 'Ein Teil des Auftriebs zieht dich in die Kurve und fehlt für die Höhe. Deshalb brauchst du insgesamt mehr Auftrieb.'],
        ['In der Linkskurve liegt die Kugel rechts. Was heißt das, und was tust du?', 'Das Flugzeug schiebt nach außen. Auf die Kugel treten: weniger linkes, mehr rechtes Seitenruder.'],
        ['Du fliegst mit 30° Querlage auf Kurs 180 zu. Wann leitest du aus?', '15° vorher, also bei der halben Querlage.'],
        ['Warum fliegst du im Steigflug höchstens 15° Querlage?', 'Mehr Querlage kostet Steigleistung. Außerdem fliegst du langsam, und die Überziehgeschwindigkeit steigt mit der Querlage.']
      ],
      5: [
        ['Woran merkst du, dass du kurz vor dem Überziehen bist?', 'Nase hoch, weiche Ruder, Warnton, Schütteln.'],
        ['Was tust du beim ersten Warnton?', 'Sofort den Zug nachlassen und die Nase etwas senken. Wenn nötig, Leistung nachschieben.'],
        ['Womit steuerst du im Langsamflug die Fahrt und womit die Höhe?', 'Die Fahrt mit der Nase, die Höhe mit der Leistung.'],
        ['Warum brauchst du beim sehr langsamen Fliegen wieder mehr Leistung?', 'Der Anstellwinkel ist groß, dadurch nimmt der Widerstand wieder zu.'],
        ['Wie kommst du mit vollen Klappen zurück in den Reiseflug?', 'Vollgas, Höhe halten, Klappen stufenweise einfahren. Jede Stufe erst bei steigender Fahrt.']
      ],
      6: [
        ['Was ist beim Ausleiten der erste und wichtigste Schritt, und warum?', 'Den Zug am Höhenruder nachlassen. Der Anstellwinkel ist zu groß, Leistung allein löst das nicht.'],
        ['Eine Fläche kippt weg. Was tust du, und was auf keinen Fall?', 'Zug nachlassen und das Drehen mit dem Seitenruder stoppen. Nicht mit dem Querruder gegenhalten, das kann das Abkippen verstärken.'],
        ['Kann ein Flugzeug auch bei hoher Fahrt überziehen?', 'Ja. Entscheidend ist der Anstellwinkel, nicht die Fahrt. Zum Beispiel, wenn man in der Steilkurve oder beim Abfangen zu stark zieht.'],
        ['Was muss zusammenkommen, damit ein Flugzeug trudelt?', 'Überziehen und Gieren. Ohne Überziehen kein Trudeln.'],
        ['Wo in der Platzrunde ist die Gefahr am größten, und was tust du dort?', 'Beim Eindrehen in den Endanflug, wenn man über die Mittellinie hinausgeflogen ist und enger zieht. Nicht nachziehen, sondern durchstarten.']
      ],
      7: [
        ['Was gehört zum Sicherheitscheck vor Langsamflug und Überziehen?', 'Höhe ausreichend, Flugzeug konfiguriert, nichts liegt lose, Motorwerte gut, nicht über Ortschaften, Luftraum frei.'],
        ['Erkläre mir eine Kurve mit 30° vom Einleiten bis zum Ausleiten.', 'Luftraum prüfen, mit Quer- und Seitenruder einrollen, leicht ziehen, 15° vor dem Zielkurs gerade rollen und den Zug nachlassen.'],
        ['Wann kommt die Leistung zuerst und wann die Fluglage?', 'Beim Ändern der Fahrt und beim Einleiten von Steig- und Sinkflug zuerst die Leistung. Beim Abfangen aus dem Steigflug zuerst die Fluglage, damit sich die Fahrt aufbaut.'],
        ['Du musst 1500 ft sinken und fliegst 100 kt. Wann beginnst du?', 'Bei 500 ft/min dauert es 3 Minuten, also rund 5 NM vorher.'],
        ['Welche Übung sitzt bei dir noch nicht, und woran merkst du das?', 'Eine feste Antwort gibt es nicht. Gut ist eine konkrete Abweichung, zum Beispiel „In Linkskurven verliere ich Höhe“.']
      ],
      8: [
        ['Nenne mir die fünf Abschnitte der Platzrunde und was du in jedem tust.', 'Abflug: geradeaus bis ca. 500 ft. Querabflug: weiter steigen. Gegenanflug: Höhe halten, Checkliste, Klappen 10°. Queranflug: Klappen 20°, ca. 70 KIAS. Endanflug: Klappen voll, ca. 65 KIAS.'],
        ['Der Aufsetzpunkt wandert in der Scheibe nach oben. Was heißt das, und was tust du?', 'Du bist zu tief. Leistung nachschieben.'],
        ['Warum reicht es dann nicht, einfach die Nase zu heben?', 'Die Fahrt nimmt ab, der Widerstand steigt, und danach sinkst du eher schneller.'],
        ['Was prüfst du, bevor du auf die Bahn rollst?', 'Startcheckliste fertig, Endanflug frei, Wind geprüft, richtige Bahn, Funkmeldung oder Freigabe.'],
        ['Wann hebst du beim Start die Nase, und mit welcher Fahrt steigst du?', 'Bei ca. 55 KIAS die Nase heben, dann mit ca. 74 KIAS steigen (Vy).']
      ],
      9: [
        ['Was muss in 300 ft über Grund alles passen, und was tust du, wenn eines fehlt?', 'Mittellinie, Klappen voll, ca. 65 KIAS, gleichmäßige Sinkrate, Checkliste fertig. Fehlt eines, startest du durch.'],
        ['Das Flugzeug steigt beim Ausschweben wieder. Was tust du?', 'Nicht drücken. Lage halten, etwas Leistung, neu ausschweben oder durchstarten.'],
        ['Das Flugzeug springt nach dem Aufsetzen. Warum drückst du nicht nach?', 'Dann kann das Bugrad zuerst aufsetzen, und die Sprünge werden größer. Durchstarten.'],
        ['Wohin schaust du beim Abfangen, und warum?', 'Vom Aufsetzpunkt weg ans Bahnende. Nur so erkennst du Höhe und Lage über der Bahn.'],
        ['Was erledigst du nach dem Aufsetzen, bevor du wieder Vollgas gibst?', 'Mittellinie halten, Klappen einfahren, Trimmung auf Start, Vergaservorwärmung aus (falls vorhanden). Nur, wenn noch genug Bahn übrig ist.']
      ],
      10: [
        ['Nenne mir die Schritte beim Durchstarten in der richtigen Reihenfolge.', 'Vollgas, Nase in Steigfluglage, Klappen sofort auf 20°, mit ca. 60 KIAS steigen, bei sicherer Steigrate den Rest stufenweise einfahren. Funk zuletzt.'],
        ['Wann startest du durch?', 'Sobald etwas nicht passt: Anflug nicht stabil, Bahn belegt, Aufsetzpunkt zu weit hinten. Im Zweifel immer, eine Begründung braucht es nicht.'],
        ['Warum musst du beim Durchstarten kräftig nachdrücken?', 'Mit vollen Klappen und Vollgas will die Nase stark nach oben. Ohne Nachdrücken wird das Flugzeug schnell zu langsam.'],
        ['Warum fährst du die Klappen nicht auf einmal ganz ein?', 'Der Auftrieb bricht weg, und das Flugzeug sackt durch. Dicht über dem Boden ist das gefährlich.'],
        ['Was ist bei einer Landung ohne Klappen anders?', 'Anflug flacher und mit ca. 70–75 KIAS, Nase höher, längeres Ausschweben, rund ein Drittel mehr Landestrecke.']
      ],
      11: [
        ['Der Wind kommt 30° von der Seite mit 16 kt. Wie viel davon ist Seitenwind, und passt das zu deinem Limit?', 'Rund 8 kt, also die Hälfte. Verglichen wird mit dem eigenen Limit, nicht nur mit den 15 kt, die für die C172S nachgewiesen sind.'],
        ['Beschreibe die letzten Sekunden einer Landung mit Seitenwind.', 'Kurz vor dem Aufsetzen die Nase mit dem Seitenruder auf die Bahnrichtung drehen, die Fläche auf der Windseite etwas hängen lassen. Das Rad auf der Windseite setzt zuerst auf.'],
        ['Wann brichst du eine Landung mit Seitenwind ab?', 'Wenn du zur Seite driftest oder die Mittellinie nicht halten kannst. Durchstarten und, wenn nötig, eine andere Bahn oder einen anderen Platz nehmen.'],
        ['Wie hältst du das Querruder beim Start mit Seitenwind?', 'Zuerst voll in den Wind, mit zunehmender Fahrt weniger. Die Mittellinie hältst du mit dem Seitenruder.'],
        ['Was verlängert deine Startstrecke?', 'Hitze, Platzhöhe, Gewicht, Gras, Nässe, Rückenwind und eine ansteigende Bahn. Werte aus dem Flughandbuch nehmen und Zuschläge rechnen.']
      ],
      12: [
        ['Der Motor fällt in 300 ft nach dem Start aus. Was tust du zuerst, und wohin fliegst du?', 'Sofort die Nase runter, ca. 70 KIAS. Dann eine Landefläche vor dir, höchstens 30° nach links oder rechts.'],
        ['Warum drehst du nicht zur Bahn um?', 'Die Höhe reicht nicht. In der Kurve sinkst du schneller, und die Überziehgeschwindigkeit steigt. Das endet leicht im Überziehen.'],
        ['Sprich mir dein Abflugbriefing für heute vor.', 'Darin stecken: Entscheidungspunkt, Verhalten bei einem Ausfall vor und nach dem Abheben, die Fahrt und die Landeflächen in Abflugrichtung.'],
        ['Wann brichst du einen Start ab?', 'Motorwerte falsch, keine Fahrtanzeige, Hindernis, ungewöhnliches Geräusch, Tür offen. Oder wenn du bei der halben Bahn nicht etwa 70 % der Abhebegeschwindigkeit hast.'],
        ['Der Motor fällt im Gegenanflug aus. Was ist anders als nach dem Start?', 'Du hast Höhe und die Bahn neben dir: ca. 68 KIAS, sofort Richtung Bahn eindrehen, Klappen erst, wenn du sie sicher erreichst.']
      ],
      13: [
        ['Durchstarten aus geringer Höhe: Nenne mir die Schritte in der richtigen Reihenfolge.', '„Durchstarten“ ansagen, Vollgas, Nase in Steigfluglage, Klappen sofort auf 20°, mit ca. 60 KIAS steigen, dann stufenweise einfahren. Funk zuletzt.'],
        ['Du bist in 300 ft und 10 kt zu schnell. Was tust du?', 'Der Anflug ist nicht stabil, also durchstarten. Mit zu viel Fahrt schwebt das Flugzeug weit über den Aufsetzpunkt hinaus.'],
        ['Was ist beim Anflug ohne Klappen anders als sonst?', 'Den Queranflug weiter draußen beginnen, flacher und mit ca. 70–75 KIAS anfliegen. Die Nase steht höher, das Flugzeug schwebt länger aus.'],
        ['Wann nimmst du beim Abfangen die Leistung heraus, und wohin schaust du?', 'In ca. 10–15 ft ganz heraus, Blick ans Bahnende. Erst dann langsam und gleichmäßig ziehen.'],
        ['Welche Bahn und welchen Wind haben wir heute, und was heißt das für deine Platzrunde?', 'Je nach Tag. Gehört dazu: Bahn, Windrichtung, Windstärke und wo vorgehalten werden muss.']
      ],
      14: [
        ['Welche Unterlagen brauchst du für den Alleinflug?', 'Gültiges Medical, Ausweis und die Alleinflugfreigabe. Ohne gültiges Medical kein Alleinflug.'],
        ['Bis zu welchem Wind und bei welcher Sicht fliegst du allein?', 'Die Zahlen aus der eigenen Freigabe. Sitzen sie nicht auswendig, lest sie vor dem Flug zusammen.'],
        ['Motorausfall in 200 ft nach dem Start: Sag mir ohne Pause, was du tust.', 'Nase runter, ca. 70 KIAS, Landefläche vor dir, höchstens 30° zur Seite. Erst danach die übrigen Handgriffe.'],
        ['Im Endanflug steht plötzlich ein Flugzeug auf der Bahn. Was tust du?', 'Durchstarten, seitlich versetzt zur Bahn steigen, melden und eine neue Platzrunde fliegen.'],
        ['Du hast einen Funkspruch nicht verstanden. Was machst du?', 'Nachfragen: „Wiederholen Sie“. Dabei gilt: erst fliegen, dann navigieren, dann funken.']
      ],
      15: [
        ['Wie geht es dir heute, und fühlst du dich bereit?', 'Hier gibt es kein Richtig oder Falsch. Bei Zögern ist Verschieben eine gute Entscheidung.'],
        ['Was ist anders, wenn ich nicht mehr neben dir sitze?', 'Das Flugzeug ist leichter: Es hebt früher ab, steigt besser, ist eher in Platzrundenhöhe und schwebt länger aus.'],
        ['Dein Anflug passt nicht. Was tust du?', 'Durchstarten, so oft wie nötig. Zeit und Kraftstoff reichen.'],
        ['Die Bahn ist blockiert, während du in der Luft bist. Was nun?', 'Oben bleiben, weitere Platzrunden fliegen und auf den Funk hören.'],
        ['Das Funkgerät fällt in der Platzrunde aus. Was machst du?', 'Ruhig weiterfliegen, Lautstärke, Frequenz und Stecker prüfen, Transponder auf 7600. Verkehr suchen und landen, am kontrollierten Platz auf Lichtsignale achten.']
      ],
      16: [
        ['Passt das Wetter heute zu deinen Limits? Zeig es mir an den Zahlen.', 'Wind, Seitenwind, Sicht und Wolken mit der Freigabe vergleichen. Passt eine Sache nicht, wird nicht geflogen.'],
        ['Wie viel Kraftstoff hast du, und wie lange reicht er?', 'Gemessene Menge minus Reserve, geteilt durch ca. 30 l/h.'],
        ['Vor dir ist im Gegenanflug ein langsameres Flugzeug. Wie hältst du Abstand?', 'Langsamer werden oder den Gegenanflug verlängern. Eindrehen erst, wenn der andere im Endanflug querab vorbei ist. Wird es zu eng: durchstarten.'],
        ['Wann hörst du früher auf als geplant?', 'Bei Müdigkeit, wenn das Wetter schlechter wird oder wenn mehrere Anflüge hintereinander nicht passen.'],
        ['Nach der Landung fällt dir ein Mangel auf. Was tust du?', 'Nicht weiterfliegen, den Mangel in ClearDeck melden und den Fluglehrer oder das Büro anrufen.']
      ],
      17: [
        ['Nase tief, große Querlage, die Fahrt steigt schnell. Was tust du in welcher Reihenfolge?', 'Leistung ganz heraus, Flächen gerade rollen, dann sanft abfangen.'],
        ['Warum rollst du zuerst gerade, bevor du ziehst?', 'Ziehen in Querlage macht die Spirale enger und belastet das Flugzeug stärker.'],
        ['Wie verändert sich die Überziehgeschwindigkeit bei 45° Querlage, und warum?', 'Sie steigt um rund 19 %. Die Flächen müssen ca. 1,4 g tragen.'],
        ['Nase hoch, die Fahrt fällt. Was tust du?', 'Vollgas, Nase nach vorn auf den Horizont, Querlage ausgleichen und koordiniert bleiben.'],
        ['Was sagt dir die Manövergeschwindigkeit, und warum ist sie bei weniger Masse niedriger?', 'Darunter überzieht das Flugzeug, bevor es überlastet wird. Ein leichtes Flugzeug erreicht hohe Belastungen schon bei weniger Fahrt.']
      ],
      18: [
        ['Der Motor steht. Was tust du in den ersten zehn Sekunden?', 'Beste Gleitgeschwindigkeit einnehmen (ca. 68 KIAS), trimmen, Feld wählen.'],
        ['Wonach suchst du ein Feld aus?', 'In Gleitreichweite, möglichst gegen den Wind, lang genug, eben, keine Hindernisse und Leitungen im Anflug.'],
        ['Du bist 2000 ft über Grund. Wie weit kommst du etwa?', 'Rund 3 NM ohne Wind. Gegenwind und Kurven kosten viel davon, deshalb ein nahes Feld wählen.'],
        ['Wann setzt du die Klappen, und warum nicht früher?', 'Erst, wenn du das Feld sicher erreichst. Zu viel Höhe lässt sich abbauen, fehlende bekommst du nicht zurück.'],
        ['Was sagst du im Notruf, und auf welcher Frequenz?', '„MAYDAY“, Kennzeichen, Motorausfall, Position, Höhe, Absicht. Auf der aktuellen Frequenz oder 121,5 MHz, Transponder 7700.']
      ],
      19: [
        ['Was unterscheidet die Sicherheitslandung von der Notlandung?', 'Der Motor läuft noch. Du hast Zeit, ein Feld auszusuchen, zu prüfen und die Landung in Ruhe einzuteilen.'],
        ['Nenne mir drei Gründe für eine Sicherheitslandung. Wann entscheidest du?', 'Wetter wird schlechter, es wird dunkel, Kraftstoff knapp, verflogen, jemand an Bord ist krank. Früh entscheiden, solange Sicht, Licht und Kraftstoff reichen.'],
        ['Worauf achtest du beim ersten und worauf beim zweiten Überflug?', 'Erster Überflug in ca. 500 ft: Hindernisse und Länge. Zweiter Überflug tiefer: Oberfläche und Gräben.'],
        ['Wie misst du aus der Luft, ob das Feld lang genug ist?', 'Mit der Uhr: Bei 60 kt sind 10 Sekunden etwa 300 m.'],
        ['Welchen Funkspruch setzt du ab?', '„PAN PAN“ mit Position und Absicht. Bei unmittelbarer Gefahr „MAYDAY“.']
      ],
      20: [
        ['Welche Übungen darfst du heute allein fliegen und welche nicht?', 'Nur, was freigegeben ist. Überziehen allein nur mit ausdrücklicher Freigabe.'],
        ['Du weißt nicht mehr, wo du bist. Was tust du?', 'Ruhig weiterfliegen, Uhrzeit und letzte sichere Position notieren, wenn möglich steigen, großes Merkmal suchen, FIS rufen. Sonst 121,5 MHz.'],
        ['Wann drehst du um, und warum legst du das vorher fest?', 'Eine feste Uhrzeit. In der Luft fällt die Entscheidung schwerer, vor allem, wenn es gerade gut läuft.'],
        ['Zeig mir auf der Karte die Grenzen des Übungsraums und die Lufträume daneben.', 'Grenzen, Höhen und die Merkmale am Boden, an denen man sie erkennt.'],
        ['Im Langsamflug kommt der Warnton. Was tust du?', 'Sofort die Nase senken und Leistung nachschieben. Allein fliegst du ohnehin nicht langsamer als ca. 60 KIAS.']
      ],
      21: [
        ['Motor steht, Wetter schließt sich vor dir, Öldruck fällt: Was tust du jeweils?', 'Motor steht: Notlandung. Wetter: umkehren oder Sicherheitslandung, solange es geht. Öldruck fällt: sofort zum nächsten Platz, sonst Sicherheitslandung, bevor der Motor steht.'],
        ['Du bist beim Anflug aufs Feld zu hoch. Was kannst du tun?', 'Klappen, Slip oder weiter ausholen. Nicht die Nase runterdrücken und schneller werden.'],
        ['Du bist zu tief. Was jetzt?', 'Direkt aufs Feld zufliegen, Klappen nicht ausfahren, ca. 68 KIAS halten. Ziehen macht die Gleitstrecke nur kürzer.'],
        ['Warum bleibst du bei dem Feld, das du gewählt hast?', 'Ein Wechsel kostet Höhe und Zeit. Nur wechseln, wenn ein Hindernis auftaucht und die Höhe sicher reicht.'],
        ['Nenne mir aus dem Kopf die letzten Handgriffe vor der Notlandung.', 'Gemisch und Kraftstoffhahn zu, Zündung aus, Klappen nach Bedarf, Hauptschalter aus, Gurte fest, Türen entriegeln.']
      ],
      22: [
        ['Du gerätst versehentlich in eine Wolke. Was tust du?', 'Flächen gerade, nur auf die Instrumente schauen, Umkehrkurve um 180° mit ca. 15° Querlage, Höhe halten. Erst danach funken.'],
        ['Warum darfst du deinem Gefühl dabei nicht trauen?', 'Ohne Sicht täuscht dich dein Gleichgewicht. Eine gleichmäßige Kurve fühlt sich bald an wie Geradeausflug.'],
        ['Auf welches Instrument schaust du immer wieder zurück?', 'Auf den künstlichen Horizont. Dazwischen kurz Kurs, Höhe und Fahrt.'],
        ['Du fliegst Kurs 240. Wie ist dein Gegenkurs, und wann leitest du aus?', '060. Rund 8° vorher ausleiten: in der Rechtskurve bei 052, in der Linkskurve bei 068.'],
        ['Darfst du nach dieser Stunde in Wolken fliegen?', 'Nein. Die Übung ist nur dafür da, im Notfall wieder herauszukommen.']
      ],
      23: [
        ['Stell mir deinen Plan für heute vor.', 'Reihenfolge, Zeit je Übung, Umkehrzeit, Kraftstoff mit Reserve und Rückkehrzeit.'],
        ['Wie viel Kraftstoff brauchst du? Rechne es mir vor.', 'Flugzeit mal ca. 30 l/h plus die Reserve der Flugschule. Für eine Stunde also ca. 30 l plus Reserve.'],
        ['Wie ist das Wetter in zwei Stunden, und was heißt das für dich?', 'Die Vorhersage mit Wind, Sicht und Wolken, verglichen mit den eigenen Limits.'],
        ['Wann brichst du den Flug ab?', 'Wetter unter deinen Grenzen, Mangel am Flugzeug, Unwohlsein oder zu wenig Zeit und Kraftstoff.'],
        ['Was hast du dir aus dem letzten Debriefing vorgenommen?', 'Ein konkreter Punkt mit messbarem Ziel, zum Beispiel „Aufsetzen höchstens 100 m hinter dem Punkt“.']
      ],
      24: [
        ['Zeig mir auf der Karte, durch welche Lufträume du fliegst und was du dafür brauchst.', 'Je Luftraum: Höhen, Frequenz und ob Freigabe, Funk oder Transponder nötig sind.'],
        ['Wo sind deine Ausweichplätze, und bis wann musst du dich entscheiden?', 'Für jeden Abschnitt ein Platz. Entscheiden, solange der Kraftstoff bis dorthin samt Reserve reicht.'],
        ['Nach 30 NM bist du 2 NM links neben der Strecke, noch 30 NM bis zum Ziel. Was tust du?', '1:60-Regel: 2 NM auf 30 NM sind 4°. 4° nach rechts fliegt dich parallel, weitere 4° bringen dich zum Ziel, zusammen 8°.'],
        ['Wie kommst du von der Linie auf der Karte zum Steuerkurs?', 'Kurs aus der Karte, Vorhaltewinkel für den Wind, Missweisung, Kompassabweichung.'],
        ['In welcher Reihenfolge nutzt du Uhr, Karte und den Blick nach draußen?', 'Erst Uhr, dann Karte, dann Boden: „Was müsste ich jetzt sehen?“']
      ],
      25: [
        ['Beschreibe mir den fremden Platz, ohne auf die Karte zu schauen.', 'Bahnen, Seite und Höhe der Platzrunde, Frequenz, Lärmschutzgebiete und die Richtung für den Einflug.'],
        ['Reicht die Bahn? Zeig mir deine Rechnung.', 'Lande- und Startstrecke aus dem Flughandbuch mit Zuschlägen für Gras, Nässe und Wind, verglichen mit der verfügbaren Länge. Den Start für den Rückflug nicht vergessen.'],
        ['Wann funkst du den Platz zum ersten Mal an, und was sagst du?', 'Rund 5 Minuten vorher: Kennzeichen, Muster, Position, Höhe, „zur Landung“.'],
        ['Der Platz meldet sich nicht. Was tust du?', 'Frequenz und Lautstärke prüfen, Position und Absicht trotzdem melden. Ist ohne besetzten Funk keine Landung erlaubt: zum Ausweichplatz.'],
        ['Warum kann dich eine schmale Bahn täuschen?', 'Sie wirkt, als wärst du zu hoch. Dann fliegst du leicht zu tief an.']
      ],
      26: [
        ['Der Lotse hat nur dein Kennzeichen wiederholt. Darfst du in die Kontrollzone einfliegen?', 'Nein. Erst mit ausdrücklicher Freigabe. Bis dahin vor der Grenze kreisen und warten.'],
        ['Sprich mir deinen ersten Funkspruch vor.', 'Kennzeichen, Muster, Position, Höhe, ATIS-Buchstabe, Absicht. Etwa 5 Minuten vor der Grenze.'],
        ['Was liest du wörtlich zurück?', 'Weg, Höhe, Bahn, QNH, Transpondercode und jede Freigabe.'],
        ['Dein Funk fällt aus. Was tust du mit und was ohne Freigabe?', 'In beiden Fällen Transponder 7600. Ohne Freigabe draußen bleiben und einen anderen Platz anfliegen. Mit Freigabe wie freigegeben weiterfliegen und auf Lichtsignale achten.'],
        ['Vor dir landet ein großes Flugzeug. Worauf achtest du?', 'Auf Wirbelschleppen: Abstand halten, über seinem Gleitweg bleiben und hinter seinem Aufsetzpunkt aufsetzen.']
      ],
      27: [
        ['Bei welcher Sicht und welcher Wolkenhöhe drehst du um?', 'Eigene Grenzen in Zahlen. Sie dürfen nicht unter denen der Flugschule liegen.'],
        ['Im Tal sinken vor dir die Wolken. Was tust du?', 'Sofort umkehren: ca. 30° Querlage, Klappen 10°, Höhe halten, nicht enger ziehen. Platz dafür hast du, wenn du vorher an einer Talseite geflogen bist.'],
        ['Welche Mindesthöhen gelten?', '500 ft über Grund und über Hindernissen im Umkreis von 150 m. Über Städten und Menschenmengen 1000 ft über dem höchsten Hindernis im Umkreis von 600 m.'],
        ['Warum fliegst du bei schlechter Sicht langsamer?', 'Mehr Zeit zum Reagieren und engere Kurven. Ca. 80 KIAS mit Klappen 10°.'],
        ['Auf halber Strecke geht es nicht weiter. Welchen Platz nimmst du, und wie lange brauchst du?', 'Den Platz auf der Karte zeigen, Kurs und Zeit schätzen. Bei 100 kt sind 10 NM 6 Minuten.']
      ],
      28: [
        ['Woher weißt du, dass die richtige Station eingestellt ist?', 'Morsekennung abhören. Ohne Kennung die Anzeige nicht benutzen.'],
        ['Die Nadel steht in der Mitte, eingestellt ist 120, die Anzeige zeigt „FROM“. Wo bist du?', 'Auf Radial 120, also südöstlich der Station. In welche Richtung die Nase zeigt, spielt keine Rolle.'],
        ['Wie bestimmst du deine Position mit zwei Stationen?', 'Von jeder Station das Radial bestimmen und auf der Karte einzeichnen, der Schnittpunkt ist deine Position. Am genauesten, wenn sich die Linien fast rechtwinklig schneiden.'],
        ['Steuerkurs 080, Seitenpeilung 300: Welcher Kurs führt zum NDB?', '080 plus 300 ist 380, minus 360 ergibt 020.'],
        ['Die Nadel wandert aus, obwohl du den Kurs hältst. Woran liegt das, und was tust du?', 'Am Wind. Zur Nadel hin korrigieren und dann den Vorhaltewinkel in kleinen Schritten anpassen.']
      ],
      29: [
        ['Stell mir deinen Flug in drei Minuten vor.', 'Strecke, Wetter, NOTAM, Lufträume, Kraftstoff mit Reserve, Masse und Schwerpunkt, Ausweichplätze.'],
        ['Du bist genau hier, und dein Ziel ist geschlossen. Was tust du?', 'Position und Uhrzeit markieren, Ausweichplatz wählen, Kurs schätzen und eindrehen. Dann Strecke, Zeit und Kraftstoff rechnen und FIS informieren.'],
        ['Wann sagst du den Flug ab, auch wenn andere fliegen?', 'Eigene Grenzen in Zahlen: Sicht, Wolken, Seitenwind. Dazu Müdigkeit und Zeitdruck.'],
        ['Wie viel Kraftstoff ist nach der zweiten Landung noch im Tank?', 'Getankte Menge minus Flugzeit mal ca. 30 l/h. Das Ergebnis muss über der Reserve liegen.'],
        ['Wie findest du ohne GPS deine Position wieder?', 'Letzter sicherer Punkt plus Flugzeit ergibt einen Kreis. Darin ein großes Merkmal suchen und mit einem zweiten bestätigen. Sonst steigen und FIS rufen.']
      ],
      30: [
        ['Für welche Strecke gilt deine Freigabe, und was ist, wenn du abweichen musst?', 'Nur für genau diese Strecke. Ausweichen oder umkehren darfst du für die Sicherheit immer, danach am Boden den Fluglehrer anrufen.'],
        ['Voraus wird das Wetter schlechter, hinter dir ist es gut. Was tust du?', 'Umkehren, solange es hinter dir noch gut ist. Nicht „noch ein Stück schauen“.'],
        ['Was prüfst du an jedem Wendepunkt?', 'Zeit, Kraftstoff, Wetter und wie es dir geht.'],
        ['Wen rufst du, wenn du Hilfe brauchst?', 'FIS, am besten schon vorher anmelden. Im Notfall 121,5 MHz.'],
        ['Wann bist du zurück, und bei wem meldest du dich?', 'Feste Uhrzeit, fester Ansprechpartner, und die eigene Telefonnummer ist hinterlassen.']
      ],
      31: [
        ['Was muss dieser Flug erfüllen, damit er zählt?', 'Mindestens 270 km (150 NM) allein, dazu Landungen bis zum Stillstand auf zwei Plätzen, die nicht der Startplatz sind.'],
        ['Wie lang ist deine Strecke genau, und warum planst du mehr als 270 km?', 'Etwas Reserve, damit eine kleine Abkürzung nicht den ganzen Flug entwertet.'],
        ['Am zweiten Platz bist du müde und spät dran. Was tust du?', 'Bleiben, anrufen, neu planen. Zeitdruck ist kein Grund zu fliegen.'],
        ['Wo tankst du, und was machst du, wenn es dort keinen Kraftstoff gibt?', 'Vorher anrufen und so planen, dass es auch ohne Tanken mit Reserve bis zum nächsten Platz reicht.'],
        ['Wie weist du die beiden Landungen nach?', 'Beleg der Landegebühr oder Stempel, dazu Ankunfts- und Abflugzeit notieren.']
      ],
      32: [
        ['Welche zwei Schwerpunkte hast du dir ausgesucht, und warum?', 'Zwei Punkte aus den letzten Debriefings, je mit einem messbaren Ziel.'],
        ['Was fliegst du heute allein nicht?', 'Überziehen ohne ausdrückliche Freigabe und alles, was nicht im besprochenen Plan steht.'],
        ['Du bist im Endanflug 5 kt zu schnell. Was passiert?', 'Das Flugzeug schwebt deutlich länger aus, und du setzt weiter hinten auf.'],
        ['Wann ist eine Punktlandung gelungen?', 'Stabil angeflogen und höchstens ca. 100 m hinter dem geplanten Punkt aufgesetzt.'],
        ['Mit welcher Fahrt fliegst du die Steilkurve, und worauf achtest du beim Ausleiten?', 'Ca. 95 KIAS, 45° Querlage. Rund 20° vorher ausleiten, Zug nachlassen und Leistung zurück, sonst steigst du.']
      ],
      33: [
        ['Gehe einen Motorausfall in 2500 ft laut mit mir durch.', 'Ca. 68 KIAS und trimmen, Feld wählen, Schlüsselpunkt planen, Ursache nach Checkliste, „MAYDAY“ und 7700, Notlandecheckliste.'],
        ['Welche Toleranzen gelten in der Prüfung?', 'Höhe ±150 ft, Kurs ±10°, Fahrt im Start und Anflug +15/−5 kt, sonst ±15 kt.'],
        ['Du bist 200 ft zu hoch. Was will der Prüfer jetzt sehen?', 'Dass du es selbst merkst, es sagst und sofort ruhig korrigierst.'],
        ['Nenne mir die Fahrt im Endanflug: normal, ohne Klappen, kurz und ohne Motorleistung.', 'Ca. 65 KIAS, ca. 70–75 KIAS, ca. 61 KIAS und ca. 68 KIAS.'],
        ['Welche zwei Übungen würdest du vor der Prüfung am liebsten noch einmal fliegen?', 'Eine feste Antwort gibt es nicht. Nehmt genau diese Übungen in die Stunde.']
      ],
      34: [
        ['Welche Unterlagen legst du dem Prüfer vor?', 'Medical, Ausweis, Flugbuch, Ausbildungsnachweis und die bestandene Theorieprüfung.'],
        ['Ist das Flugzeug heute flugklar? Woran siehst du das?', 'Papiere gültig, Wartung nicht überfällig, offene Mängel im Bordbuch geprüft, Vorflugkontrolle ohne Befund.'],
        ['Rechne mir Masse und Schwerpunkt für uns zwei mit vollen Tanks vor.', 'Beides muss bei Start und Landung in den Grenzen des Flughandbuchs liegen.'],
        ['Der Prüfer schlägt etwas vor, das dir unsicher vorkommt. Was tust du?', 'Du bist verantwortlicher Pilot. Freundlich ablehnen und den Grund sagen.'],
        ['Was passiert, wenn du einen Teil der Prüfung nicht schaffst?', 'Du wiederholst nur diesen Teil. Bei mehr als einem Teil wiederholst du die ganze Prüfung.']
      ]
    };
  }
  renderVals() {
    const S = this.state, st = S.st, E = S.ed;
    const klein = !!this.props.stunde;
    const nr = klein ? Number(this.props.stunde) : S.nr;
    const ich = klein ? (this.props.ich || 'ABG') : 'BLA';
    const LEUTE = { ABG: 'Anna Berg', JKR: 'Jonas Kröger', OPE: 'Ole Peters', BLA: 'Birte Lange' };
    const kopie = () => ({ edit: Object.assign({}, st.edit), off: Object.assign({}, st.off), own: st.own.slice() });
    const alle = this.fragenZu(nr);

    // Bearbeiten und Anlegen, gemeinsam für beide Ansichten
    const edSet = (o) => this.setState({ ed: Object.assign({}, this.state.ed, { err: '' }, o) });
    const start = (f) => () => this.setState({ ed: { id: f ? f.id : '', nr: nr, art: f ? f.art : 'eigen', q: f ? f.q : '', a: f ? (f.a || '') : '', off: !!(f && f.off), neu: !!(f && f.neu), err: '' }, toast: '' });
    const save = () => {
      const q = E.q.trim(), a = E.a.trim();
      if (!q) { edSet({ err: 'Noch nicht gespeichert: Die Frage fehlt.' }); return; }
      const s = kopie();
      if (!E.id) s.own = s.own.concat([{ id: 'x' + Date.now(), nr: nr, von: ich, q: q, a: a }]);
      else if (E.art === 'eigen') s.own = s.own.map((o) => (o.id === E.id ? Object.assign({}, o, { q: q, a: a }) : o));
      else { const v = this.vorlage()[nr][Number(E.id.split('-')[1])]; if (v[0] === q && v[1] === a) delete s.edit[E.id]; else s.edit[E.id] = [q, a]; }
      this.sichern(s, { toast: klein ? 'Gespeichert. Alle Fluglehrer der Flugschule sehen die Frage.' : 'Gespeichert. Fluglehrer sehen die Frage ab sofort so im Reiter „Praxis“.' });
    };
    const weg = () => {
      const s = kopie();
      if (E.art === 'eigen') { s.own = s.own.filter((o) => o.id !== E.id); delete s.off[E.id]; this.sichern(s, { toast: 'Die Frage ist gelöscht.' }); return; }
      if (s.off[E.id]) delete s.off[E.id]; else s.off[E.id] = true;
      this.sichern(s, { toast: E.off ? 'Die Frage ist wieder sichtbar.' : 'Ausgeblendet. Fluglehrer sehen die Frage nicht mehr.' });
    };
    const rot = E && E.art === 'eigen';
    const ed = E ? {
      q: E.q, a: E.a, err: E.err, hatErr: !!E.err, save: save, cancel: () => this.setState({ ed: null }),
      onQ: (ev) => edSet({ q: ev && ev.target ? ev.target.value : '' }), onA: (ev) => edSet({ a: ev && ev.target ? ev.target.value : '' }),
      kannWeg: !!E.id, weg: weg, wegText: rot ? 'Löschen' : (E.off ? 'Wieder anzeigen' : 'Ausblenden'),
      wegS: 'height:40px;padding:0 14px;margin-left:auto;border-radius:12px;background:var(--color-white);font-size:13px;cursor:pointer;' + (rot ? 'border:1px solid var(--color-bad-line);color:var(--color-bad-ink);' : 'border:1px solid var(--color-line-2);color:var(--color-ink);'),
      kannZurueck: E.neu, zurueck: () => { const s = kopie(); delete s.edit[E.id]; this.sichern(s, { toast: 'Die Vorlage gilt wieder.' }); }
    } : { q: '', a: '', err: '', hatErr: false, kannWeg: false, kannZurueck: false, wegText: '', wegS: '' };
    const neuOffen = !!E && !E.id && E.nr === nr;
    const editId = E && E.nr === nr ? E.id : '';

    if (klein) {
      const da = alle.filter((f) => !f.off), offen = da.filter((f) => S.auf[f.id]).length, fi = ich !== 'BLA';
      const alleOffen = da.length > 0 && offen === da.length;
      return {
        klein: true, nr: String(nr), ed: ed, neuOffen: neuOffen, leer: !da.length,
        kopf: 'Fragen an ' + (this.props.vorname || 'den Schüler'),
        alleText: alleOffen ? 'Antworten ausblenden' : 'Alle Antworten zeigen',
        alleAuf: () => { const o = Object.assign({}, S.auf); da.forEach((f) => { o[f.id] = !alleOffen; }); this.setState({ auf: o }); },
        liste: da.map((f, i) => { const auf = !!S.auf[f.id], edit = !!editId && f.id === editId; return {
          id: f.id, n: String(i + 1), q: f.q, a: f.a || 'Keine Musterantwort hinterlegt.', auf: auf, exp: auf ? 'true' : 'false', chev: auf ? '▾' : '▸', edit: edit, zeigen: !edit,
          hatVon: f.art === 'eigen', vonText: f.von === ich ? 'von dir ergänzt' : 'ergänzt von ' + (LEUTE[f.von] || 'der Flugschule'),
          meine: fi && f.art === 'eigen' && f.von === ich, bearbeiten: start(f),
          toggle: () => this.setState({ auf: Object.assign({}, S.auf, { [f.id]: !auf }) })
        }; }),
        kannNeu: fi && !neuOffen, neu: start(null), kannEinst: !fi, wahlLink: 'L' + nr,
        hinweis: S.toast || (fi ? 'Eigene Fragen sehen alle Fluglehrer der Flugschule. ' : '') + (S.toast ? '' : 'Schüler sehen die Fragen nie.')
      };
    }

    const X = this.stunden(), L = X.PL[nr - 1];
    const MARKE = 'align-self:flex-start;margin-top:2px;font-size:11px;font-weight:600;padding:2px 9px;border-radius:999px;';
    return {
      klein: false, navStd: this.navStd('Einstellungen', 'Flugschulleitung'), me: { code: 'BLA', name: 'Birte Lange', role: 'Flugschulleitung' },
      nr: String(nr), ed: ed, neuOffen: neuOffen, kannNeu: !neuOffen, neu: start(null),
      gTag: 'Flugstunde ' + nr + ' von 34 · ' + X.PH[L[1]], gTitel: L[2],
      phasen: X.PH.map((t, i) => { const auf = S.ph[i] !== undefined ? S.ph[i] : L[1] === i; return {
        t: t, auf: auf, exp: auf ? 'true' : 'false', chev: auf ? '▾' : '▸', toggle: () => this.setState({ ph: Object.assign({}, S.ph, { [i]: !auf }) }),
        rows: X.PL.filter((l) => l[1] === i).map((l) => { const on = l[0] === nr, z = this.fragenZu(l[0]).filter((f) => !f.off).length; return {
          n: String(l[0]), t: l[2], zahl: z === 1 ? '1 Frage' : z + ' Fragen', cur: on ? 'true' : 'false', pick: () => this.setState({ nr: l[0], ed: null, toast: '' }, () => { if (istEng()) this._detail?.scrollIntoView({ block: 'start', behavior: 'smooth' }); }),
          row: 'display:flex;align-items:center;gap:10px;width:100%;min-height:48px;padding:6px 10px;border:0;border-radius:12px;cursor:pointer;' + (on ? 'background:var(--color-sky-faint);' : 'background:transparent;')
        }; })
      }; }),
      zeilen: alle.map((f, i) => { const edit = !!editId && f.id === editId, m = f.off ? 'ausgeblendet' : (f.art === 'eigen' ? 'ergänzt von ' + (LEUTE[f.von] || 'der Flugschule') : (f.neu ? 'Vorlage geändert' : '')); return {
        id: f.id, n: String(i + 1), q: f.q, a: f.a || 'Keine Musterantwort hinterlegt.', edit: edit, zeigen: !edit, bearbeiten: start(f), aria: 'Frage ' + (i + 1) + ' ändern',
        hatMarke: !!m, marke: m, markeS: MARKE + (f.off ? 'background:var(--color-well);color:var(--color-ink-2);' : 'background:var(--color-info-soft);color:var(--color-info-ink);'),
        box: 'display:flex;flex-wrap:wrap;align-items:flex-start;gap:8px 12px;padding:14px 0;' + (f.off ? 'color:var(--color-mute);' : '')
      }; }),
      hatToast: !!S.toast, toast: S.toast,
      geaendert: Object.keys(st.edit).length > 0 || Object.values(st.off).some(Boolean) || st.own.length !== 1 || st.own[0].id !== 'k1',
      reset: () => { try { sessionStorage.removeItem('fo-fragen'); } catch (e) {} this.setState({ st: this.laden(), ed: null, toast: 'Die Beispiele sind wiederhergestellt.' }); }
    };
  }

  render() {
    const v = this.renderVals();
    return v.klein ? this.block(v) : this.seite(v);
  }

  block(v) {
    return (
      <section aria-label={v.kopf} className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3.5 gap-y-0.5">
          <h3 className="m-0 text-[17px] font-semibold">{v.kopf}</h3>
          <button type="button" className="min-h-9 p-0 border-0 bg-transparent text-link text-[13px] font-medium cursor-pointer" onClick={v.alleAuf}>{v.alleText}</button>
        </div>
        <div className="text-[13px] text-mute leading-[1.45]">Die wichtigsten zuerst. Frage antippen zeigt, wie die Antwort klingen sollte.</div>
        <div className="flex flex-col">
          {liste(v.liste).map((f: any) => (
            <div key={f.id} className="border-t border-t-line">
              {f.edit ? <Formular ed={v.ed} /> : <>
                <button type="button" className="flex items-start gap-3 w-full min-h-12 py-3 px-0 border-0 bg-transparent text-ink text-left cursor-pointer" onClick={f.toggle} aria-expanded={f.exp}>
                  <span className="flex-[0_0_24px] h-6 rounded-full bg-sky-soft text-sky-ink inline-flex items-center justify-center text-[12px] font-semibold">{f.n}</span>
                  <span className="flex-1 min-w-0 flex flex-col gap-0.75">
                    <span className="text-[15px] font-medium leading-[1.5]">{f.q}</span>
                    {f.hatVon ? <span className="text-[12px] text-mute">{f.vonText}</span> : null}
                  </span>
                  <Pfeil zu={!f.auf} className="mt-1" />
                </button>
                {f.auf ? <div className="ml-9 mb-3.5 py-2.5 px-3.5 rounded-xl bg-paper flex flex-col items-start gap-1.5">
                  <span className="text-[14px] leading-[1.55] text-ink-2">{f.a}</span>
                  {f.meine ? <button type="button" className="min-h-8 p-0 border-0 bg-transparent text-link text-[13px] font-medium cursor-pointer" onClick={f.bearbeiten}>Meine Frage ändern</button> : null}
                </div> : null}
              </>}
            </div>
          ))}
          {v.leer ? <div className="border-t border-t-line py-3.5 text-[14px] text-mute">Für diese Flugstunde sind gerade alle Fragen ausgeblendet.</div> : null}
        </div>
        {v.neuOffen ? <Formular ed={v.ed} titel={"Eigene Frage zu Flugstunde " + v.nr} speichern="Für alle Fluglehrer speichern" platzhalter="z. B. Was machst du, wenn der Wind im Endanflug dreht?" /> : null}
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
          {v.kannNeu ? <button type="button" className={NEU} onClick={v.neu}>+ Eigene Frage</button> : null}
          {v.kannEinst ? <Verweis className="inline-flex items-center min-h-10 text-[13px] font-medium text-link hover:text-sky-ink" href="/app/einstellungen/fragen" data-wahl={v.wahlLink}>Fragen dieser Flugstunde ändern ›</Verweis> : null}
          <span role="status" className="flex-[1_1_220px] text-[12px] leading-[1.45] text-mute">{v.hinweis}</span>
        </div>
      </section>
    );
  }

  seite(v) {
    return (
      <div className="min-w-0 flex flex-col gap-4.5 seite-voll">
        <div>
          <div className="text-[13px] text-mute"><Verweis className="text-mute hover:text-ink" href="/app/einstellungen" data-wahl="ausbildung">Einstellungen › Ausbildung und Flüge</Verweis> › Fragen</div>
          <h1 className="mx-0 mt-0.5 mb-0 text-[26px] sm:text-[30px] font-medium leading-tight tracking-tight">Fragen an den Schüler</h1>
          <div className="text-[14px] text-ink-2 mt-1.5 leading-[1.5]">Fluglehrer sehen sie im Reiter „Praxis“ bei der Flugstunde, die ansteht. Schüler sehen sie nie.</div>
        </div>
        <div className="flex flex-wrap gap-4 items-start zeile-voll">
          <section aria-label="Flugstunden" className="flex-[1_1_300px] min-w-0 bg-white border border-line rounded-2xl p-2 flex flex-col gap-0.5 karte liste-links">
            {liste(v.phasen).map((ph: any) => (
              <div key={ph.t} className="flex flex-col gap-0.5">
                <button type="button" className="flex justify-between items-center w-full min-h-10 py-0 px-2.5 border-0 rounded-xl bg-transparent text-[12px] font-semibold text-mute cursor-pointer" onClick={ph.toggle} aria-expanded={ph.exp}><span>{ph.t}</span><Pfeil zu={!ph.auf} /></button>
                {ph.auf ? liste(ph.rows).map((l: any) => (
                  <button key={l.n} type="button" style={css(l.row)} onClick={l.pick} aria-current={l.cur}>
                    <span className="flex-[0_0_28px] h-7 rounded-full border border-line-2 bg-white text-ink-2 inline-flex items-center justify-center text-[12px] font-semibold">{l.n}</span>
                    <span className="flex-1 min-w-0 text-[13px] font-medium leading-[1.35] text-ink text-left">{l.t}</span>
                    <span className="flex-none text-[12px] text-mute">{l.zahl}</span>
                  </button>
                )) : null}
              </div>
            ))}
          </section>
          <section ref={(el) => { this._detail = el; }} aria-label="Fragen dieser Flugstunde" className="scroll-mt-20 flex-[8_1_500px] min-w-0 bg-white border border-line rounded-2xl p-5 flex flex-col gap-3.5 karte">
            <div className="flex flex-col gap-1"><span className="text-[12px] font-medium text-mute">{v.gTag}</span><h2 className="m-0 text-[19px] font-semibold leading-[1.35]">{v.gTitel}</h2></div>
            <div className="flex flex-col">
              {liste(v.zeilen).map((f: any) => (
                <div key={f.id} className="border-t border-t-line">
                  {f.edit ? <Formular ed={v.ed} /> : <div style={css(f.box)}>
                    <span className="flex-[0_0_24px] h-6 rounded-full bg-well text-ink-2 inline-flex items-center justify-center text-[12px] font-semibold">{f.n}</span>
                    <div className="flex-[1_1_200px] min-w-0 flex flex-col gap-1">
                      <span className="text-[14px] font-medium leading-[1.5]">{f.q}</span>
                      <span className="text-[13px] leading-[1.5] text-mute">{f.a}</span>
                      {f.hatMarke ? <span style={css(f.markeS)}>{f.marke}</span> : null}
                    </div>
                    <button type="button" className="flex-none h-9 py-0 px-3 border border-line-2 rounded-xl bg-white text-[13px] text-ink cursor-pointer" onClick={f.bearbeiten} aria-label={f.aria}>Ändern</button>
                  </div>}
                </div>
              ))}
            </div>
            {v.neuOffen ? <Formular ed={v.ed} titel={"Neue Frage zu Flugstunde " + v.nr} /> : null}
            {v.kannNeu ? <button type="button" className={NEU} onClick={v.neu}>+ Frage ergänzen</button> : null}
            {v.hatToast ? <div role="status" className="text-[12px] leading-[1.45] text-ink-2 bg-well rounded-xl py-2 px-2.5">{v.toast}</div> : null}
          </section>
        </div>
        <div className="text-[12px] text-mute leading-[1.5]">Die Vorlage kommt von ClearDeck und richtet sich nach dem Stoff im Reiter „Praxis“. Vorlagen lassen sich ausblenden, aber nicht löschen. Zahlen sind Beispielwerte der Cessna C172S; maßgeblich sind das Flughandbuch und das Ausbildungshandbuch der Flugschule.</div>
        {v.geaendert ? <button type="button" className="self-start min-h-8 py-0 px-1 border-0 bg-transparent text-[12px] text-mute underline cursor-pointer" onClick={v.reset}>Beispiele wiederherstellen (nur im Dummy)</button> : null}
      </div>
    );
  }
}
