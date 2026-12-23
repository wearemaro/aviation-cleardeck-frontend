"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BookOpen, CalendarDays, ChevronDown, ChevronsUpDown, ClipboardCheck, ClipboardPen, FileText, FolderOpen, Globe, GraduationCap, History, IdCard, LayoutGrid, LayoutList, LogOut, Menu, MonitorPlay, Plane, Presentation, Receipt, Search, Settings, Sun, Ticket, UserRound, X, type LucideIcon,
} from "lucide-react";
import { PERSONEN, personVon, type Person } from "@/features/schule/personen";
import { can } from "@/lib/logic";
import { organizations } from "@/lib/mock";
import { useStore } from "@/lib/store";
import { Avatar, Select, cx } from "./ui";
import { LogoFull, LogoMark } from "./Logo";
import { LoginSky } from "./LoginSky";

type Recht = "alle" | "team" | "buero" | "fi" | "schulung" | "praxis";
type Punkt = { label: string; icon: LucideIcon; recht: Recht; href?: string; auch?: string[]; kinder?: Punkt[] };

/** Menü mit Rechten; „auch“ nennt Unterseiten, bei denen der Punkt aktiv bleibt. */
const NAV: Punkt[] = [
  { label: "Heute", href: "/app", icon: Sun, recht: "alle" },
  { label: "Kalender", href: "/app/kalender", icon: CalendarDays, recht: "alle", auch: ["/app/buchung", "/app/charter"] },
  { label: "Flug eintragen", href: "/app/flug-eintragen", icon: ClipboardPen, recht: "fi" },
  { label: "Rundflüge", href: "/app/rundfluege", icon: Ticket, recht: "team" },
  { label: "Meine Daten", href: "/app/meine-daten", icon: UserRound, recht: "alle", auch: ["/app/meine-abrechnung"] },
  {
    label: "Flugzeuge", icon: Plane, recht: "alle", kinder: [
      { label: "Flotte", href: "/app/flugzeuge", icon: LayoutGrid, recht: "alle" },
      { label: "Bordbuch", href: "/app/bordbuch", icon: BookOpen, recht: "alle" },
    ],
  },
  {
    label: "Ausbildung", icon: GraduationCap, recht: "alle", kinder: [
      { label: "Schüler", href: "/app/schueler", icon: LayoutList, recht: "team" },
      { label: "Praxis", href: "/app/praxis", icon: BookOpen, recht: "praxis" },
      { label: "Debriefing", href: "/app/debriefings", icon: ClipboardCheck, recht: "praxis", auch: ["/app/debriefing"] },
      { label: "Theorie", href: "/app/theorie", icon: Presentation, recht: "schulung" },
    ],
  },
  {
    label: "Büro", icon: FolderOpen, recht: "buero", kinder: [
      { label: "Abrechnung", href: "/app/abrechnung", icon: Receipt, recht: "buero" },
      { label: "Dokumente", href: "/app/dokumente", icon: FileText, recht: "buero" },
      { label: "Mitarbeiter", href: "/app/mitarbeiter", icon: IdCard, recht: "buero" },
      { label: "Protokoll", href: "/app/protokoll", icon: History, recht: "buero" },
      { label: "Wanddisplay", href: "/wanddisplay", icon: MonitorPlay, recht: "buero" },
    ],
  },
  { label: "Einstellungen", href: "/app/einstellungen", icon: Settings, recht: "buero" },
];

function darf(r: Recht, p: Person) {
  if (r === "alle") return true;
  if (r === "buero") return p.rolle === "buero";
  if (r === "fi") return p.rolle === "fi";
  if (r === "team") return p.rolle === "buero" || p.rolle === "fi";
  return PRAXIS_ROLLEN.includes(p.rolle);
}
const PRAXIS_ROLLEN = ["buero", "fi", "schueler"];

const aktiv = (n: Punkt, path: string) =>
  n.href === "/app" ? path === "/app" : [n.href, ...(n.auch ?? [])].some((h) => !!h && (path === h || path.startsWith(h + "/")));

function OrgBadge({ name }: { name: string }) {
  const initials = name.replace("Flugschule ", "").slice(0, 2).toUpperCase();
  return <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-white/10 font-data text-[11px] font-semibold text-white">{initials}</span>;
}

function Menue({ person, path, openRf, onGo }: { person: Person; path: string; openRf: number; onGo: () => void }) {
  const [auf, setAuf] = useState<Record<string, boolean>>({});
  const zeile = "group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-[13.5px] transition-colors";
  const link = (n: Punkt, kind?: boolean) => {
    const a = aktiv(n, path);
    const I = n.icon;
    return (
      <Link key={n.label} href={n.href!} onClick={onGo} aria-current={a ? "page" : undefined} className={cx(zeile, kind && "pl-9", a ? "bg-white/[0.09] font-medium text-white" : "text-white/60 hover:bg-white/[0.04] hover:text-white")}>
        <I size={kind ? 15 : 17} strokeWidth={1.8} className={a ? "text-sky" : "text-white/40 group-hover:text-white/80"} />
        {n.label}
        {n.href === "/app/rundfluege" && openRf > 0 && <span className="ml-auto rounded-full bg-accent px-1.5 font-data text-[10px] font-semibold leading-[18px] text-white">{openRf}</span>}
      </Link>
    );
  };
  return (
    <nav aria-label="Hauptnavigation" className="mt-5 flex-1 space-y-0.5 overflow-y-auto px-3">
      {NAV.filter((n) => darf(n.recht, person)).map((n) => {
        const kinder = n.kinder?.filter((k) => darf(k.recht, person)) ?? [];
        if (!n.kinder) return link(n);
        // Mit nur einem Unterpunkt lohnt sich keine Gruppe
        if (kinder.length < 2) return kinder.map((k) => link(k));
        const innen = kinder.some((k) => aktiv(k, path));
        const offen = auf[n.label] ?? innen;
        const I = n.icon;
        return (
          <div key={n.label} className="space-y-0.5">
            <button onClick={() => setAuf({ ...auf, [n.label]: !offen })} aria-expanded={offen} className={cx(zeile, innen && !offen ? "bg-white/[0.09] font-medium text-white" : "text-white/60 hover:bg-white/[0.04] hover:text-white")}>
              <I size={17} strokeWidth={1.8} className={innen ? "text-sky" : "text-white/40 group-hover:text-white/80"} />
              {n.label}
              <ChevronDown size={15} className={cx("ml-auto text-white/40 transition-transform", !offen && "-rotate-90")} />
            </button>
            {offen && kinder.map((k) => link(k, true))}
          </div>
        );
      })}
    </nav>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const { role, personCode, login, logout, orgId, toast, notify, rundflugBookings } = useStore();
  const path = usePathname();
  const [open, setOpen] = useState(false);

  const person = personVon(personCode);
  if (!role || !person) return <Login onLogin={login} />;

  const openRf = can.manageRundflug(role) ? rundflugBookings.filter((b) => b.orgId === orgId && b.status === "ANGEFRAGT").length : 0;
  const org = organizations.find((o) => o.id === orgId)!;

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 pb-5 pt-6">
        <LogoMark gradient className="h-8 w-auto" />
        <div className="leading-tight">
          <div className="font-display text-[15px] font-medium tracking-tight text-white">ClearDeck</div>
          <div className="text-[11px] text-white/40">Aviation</div>
        </div>
      </div>
      <div className="px-3">
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-2.5">
          <OrgBadge name={org.name} />
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate text-[13px] font-medium text-white">{org.name}</span>
            <span className="block truncate text-[11px] text-white/45">{org.airfield}</span>
          </span>
        </div>
      </div>
      <Menue person={person} path={path} openRf={openRf} onGo={() => setOpen(false)} />
      <div className="p-3">
        <div className="mb-1.5 px-1 text-[11px] text-white/40">Demo: Person wechseln</div>
        <Select
          dark
          value={person.code}
          onChange={login}
          options={PERSONEN.map((p) => ({ value: p.code, label: p.name, hint: p.label, icon: <Avatar dark size="sm" code={p.code} /> }))}
          className="w-full"
          triggerClassName="group flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-2.5 text-left transition hover:border-white/20 hover:bg-white/[0.07]"
          trigger={() => (
            <>
              <Avatar dark size="sm" code={person.code} />
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block truncate text-[13px] font-medium text-white">{person.name}</span>
                <span className="block truncate text-[11px] text-white/45">{person.label}</span>
              </span>
              <ChevronsUpDown size={15} className="shrink-0 text-white/40 transition group-hover:text-white/70" />
            </>
          )}
        />
        <button onClick={logout} className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-white/50 transition hover:bg-white/[0.04] hover:text-white"><LogOut size={16} /> Abmelden</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-paper">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-night lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-night/60" />
          <aside className="absolute inset-y-0 left-0 w-64 animate-rise bg-night" onClick={(e) => e.stopPropagation()}>{sidebar}</aside>
        </div>
      )}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-line bg-paper px-4 sm:px-6">
          <button className="rounded-lg p-1.5 lg:hidden" onClick={() => setOpen(true)} aria-label="Menü">{open ? <X size={20} /> : <Menu size={20} />}</button>
          <button onClick={() => notify("Die Suche kommt mit dem echten Backend")} className="hidden h-9 w-full max-w-sm items-center gap-2 rounded-xl border border-line bg-white/70 px-3 text-sm text-mute transition hover:border-sky/60 md:flex">
            <Search size={15} /> Person, Kennzeichen oder Buchung suchen
            <kbd className="ml-auto rounded-md border border-line bg-paper px-1.5 font-data text-[10px] text-mute">⌘K</kbd>
          </button>
          <div className="ml-auto flex items-center gap-3">
            <Link href="/" className="hidden items-center gap-1.5 rounded-full border border-line bg-white/70 px-3 py-1 text-xs font-medium text-mute transition hover:border-sky/60 hover:text-ink md:inline-flex"><Globe size={13} /> Marktplatz ansehen</Link>
                        <div className="text-right">
              <div className="text-sm font-medium text-ink">{person.name}</div>
              <div className="text-[11px] text-mute">{person.label}</div>
            </div>
            <div className="grid h-9 w-9 place-items-center rounded-full bg-night font-data text-[11px] font-semibold text-white">{person.code}</div>
          </div>
        </header>
        <main key={path} className="flex min-h-[calc(100dvh-4rem)] flex-col px-4 py-5 sm:px-6">{children}</main>
      </div>
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 animate-pop items-center gap-2.5 rounded-full border border-white/10 bg-night px-4 py-2.5 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}

function Login({ onLogin }: { onLogin: (code: string) => void }) {
  const [email, setEmail] = useState(PERSONEN[0].email);
  const submit = () => onLogin(PERSONEN.find((x) => x.email === email.trim().toLowerCase())?.code ?? PERSONEN[0].code);
  const field = "w-full rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-3 text-sm text-white placeholder:text-white/30 outline-none transition focus:border-sky/60 focus:bg-white/[0.09]";
  return (
    <div className="relative min-h-screen overflow-hidden bg-night text-white">
      <LoginSky />
      <div className="relative mx-auto grid min-h-screen max-w-6xl items-center gap-12 px-6 py-16 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <LogoFull gradient className="h-16 w-auto sm:h-20" />
          <h1 className="mt-12 max-w-xl text-4xl font-medium leading-[1.15] tracking-tight sm:text-[44px]">Flugschule verwalten, von der Buchung bis zum Flugbuch.</h1>
          <p className="mt-5 max-w-md text-white/60">Flugzeuge, Schüler, Charterpiloten, Fluglehrer, Buchungen, Ausbildung und Dokumente an einem Ort.</p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-[#0d1428] p-7 sm:p-8">
          <h2 className="font-display text-xl font-medium">Anmelden</h2>
          <div className="mt-5 space-y-3">
            <label className="block text-[13px] text-white/60">E-Mail<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={cx(field, "mt-1")} /></label>
            <label className="block text-[13px] text-white/60">Passwort<input type="password" defaultValue="beispielpasswort" className={cx(field, "mt-1")} /></label>
            <button onClick={submit} className="w-full rounded-xl bg-accent py-3 text-sm font-semibold text-white transition hover:bg-accent-600">Anmelden</button>
            <p className="text-xs leading-relaxed text-white/45">Nach 5 Fehlversuchen ist das Konto 15 Minuten gesperrt. Zugänge vergibt nur die Flugschulleitung.</p>
          </div>
          <div className="mt-6 text-[13px] text-white/60">Im Dummy reicht ein Klick auf eine Person:</div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {PERSONEN.map((p) => (
              <button key={p.code} onClick={() => onLogin(p.code)} className="rounded-xl border border-white/10 px-3.5 py-2.5 text-left transition hover:border-white/30 hover:bg-white/[0.05]">
                <div className="text-sm font-medium">{p.name}</div>
                <div className="truncate text-[11.5px] text-white/50">{p.label}</div>
              </button>
            ))}
            <Link href="/konto-einrichten" className="rounded-xl border border-dashed border-white/20 px-3.5 py-2.5 transition hover:border-white/40 hover:bg-white/[0.05]">
              <div className="text-sm font-medium">Neues Konto</div>
              <div className="text-[11.5px] text-white/50">Erste Anmeldung ansehen</div>
            </Link>
          </div>
        </div>
      </div>
      <Link href="/" className="absolute right-6 top-6 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-medium text-white/70 transition hover:border-white/30 hover:text-white"><Globe size={13} /> Zum Rundflug-Marktplatz</Link>
      <div className="absolute inset-x-0 bottom-4 text-center text-xs text-white/35">Klickbarer Dummy mit Beispieldaten</div>
    </div>
  );
}
