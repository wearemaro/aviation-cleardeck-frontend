"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
import { useStore } from "@/lib/store";
import "./seiten.css";

const warten = () => <div className="h-40 animate-pulse rounded-2xl bg-well/60" />;
const lade = (f: () => Promise<{ default: React.ComponentType }>) => dynamic(f, { ssr: false, loading: warten });

// Die Seiten lesen beim Aufbau den Browser-Speicher, deshalb nur im Browser rendern.
const SEITEN = {
  Heute: lade(() => import("./Start")),
  Kalender: lade(() => import("./Main")),
  KalenderMobil: lade(() => import("./KalenderMobil")),
  Buchung: lade(() => import("./Buchung")),
  Charter: lade(() => import("./CharterHandy")),
  Rundfluege: lade(() => import("./Rundfluege")),
  MeineDaten: lade(() => import("./Profil")),
  MeineAbrechnung: lade(() => import("./MeineAbrechnung")),
  Flotte: lade(() => import("./Flugzeuge")),
  Bordbuch: lade(() => import("./Bordbuch")),
  FlugEintragen: lade(() => import("./FlugDesktop")),
  FlugEintragenMobil: lade(() => import("./FlugHandy")),
  Schueler: lade(() => import("./Schueler")),
  Praxis: lade(() => import("./Praxis")),
  Fragen: lade(() => import("./Fragen")),
  Debriefing: lade(() => import("./Debriefing")),
  Debriefings: lade(() => import("./Debriefings")),
  Theorie: lade(() => import("./Theorie")),
  Mitarbeiter: lade(() => import("./Mitarbeiter")),
  Dokumente: lade(() => import("./Dokumente")),
  Abrechnung: lade(() => import("./Abrechnung")),
  Protokoll: lade(() => import("./Protokoll")),
  Einstellungen: lade(() => import("./Einstellungen")),
  Rollen: lade(() => import("./Rollen")),
  Wanddisplay: lade(() => import("./Wanddisplay")),
  Rundflugbetrieb: lade(() => import("./Rundflugbetrieb")),
  KontoEinrichten: lade(() => import("./KontoEinrichten")),
};

export type SeitenName = keyof typeof SEITEN;

/** Zeigt eine Seite; beim Wechsel der angemeldeten Person wird sie frisch aufgebaut. */
export function Ansicht({ name }: { name: SeitenName }) {
  const { personCode } = useStore();
  const S = SEITEN[name];
  return <S key={personCode ?? ""} />;
}

/** Am Handy bekommt der Kalender für alle eine eigene Ansicht; Charterpiloten buchen dort auch schlanker. */
export function KalenderAnsicht({ art }: { art: "Kalender" | "Buchung" }) {
  const { personCode } = useStore();
  const schmal = useSchmal();
  if (schmal && art === "Kalender") return <Ansicht name="KalenderMobil" />;
  if (schmal && personCode === "FOH") return <Ansicht name="Charter" />;
  return <Ansicht name={art} />;
}

/** „Flug eintragen“: am Handy Schritt für Schritt, sonst als Formular mit Übersicht. */
export function FlugEintragenAnsicht() {
  return <Ansicht name={useSchmal() ? "FlugEintragenMobil" : "FlugEintragen"} />;
}

function useSchmal() {
  return useSyncExternalStore(abo, () => window.innerWidth < 760, () => false);
}

function abo(f: () => void) {
  window.addEventListener("resize", f);
  return () => window.removeEventListener("resize", f);
}
