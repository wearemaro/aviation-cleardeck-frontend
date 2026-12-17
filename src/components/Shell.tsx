"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BookOpen, CalendarDays, FileText, GraduationCap, History, LayoutDashboard, LogOut, Menu, Plane, Search, Settings, TriangleAlert, Users, X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { can, roleLabel } from "@/lib/logic";
import { demoUsers, organizations, type Role } from "@/lib/mock";
import { cx } from "./ui";
import { LogoFull, LogoMark } from "./Logo";

const nav = [
  { href: "/", label: "Übersicht", icon: LayoutDashboard, show: () => true },
  { href: "/reservierungen", label: "Reservierungen", icon: CalendarDays, show: () => true },
  { href: "/flugbuch", label: "Flugbuch", icon: BookOpen, show: () => true },
  { href: "/flugzeuge", label: "Flugzeuge", icon: Plane, show: () => true },
  { href: "/maengel", label: "Technische Mängel", icon: TriangleAlert, show: () => true },
  { href: "/ausbildung", label: "Ausbildung", icon: GraduationCap, show: (r: Role) => can.seeTraining(r) },
  { href: "/personen", label: "Personen", icon: Users, show: (r: Role) => can.seePeople(r) },
  { href: "/dokumente", label: "Dokumente", icon: FileText, show: () => true },
  { href: "/protokoll", label: "Änderungsprotokoll", icon: History, show: (r: Role) => can.seeAudit(r) },
  { href: "/einstellungen", label: "Einstellungen", icon: Settings, show: () => true },
];

function Aurora({ strong }: { strong?: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className={cx("absolute rounded-full bg-sky blur-[90px]", strong ? "-left-24 -top-24 h-[28rem] w-[28rem] opacity-30" : "-left-20 bottom-24 h-56 w-56 opacity-20")} />
      <div className={cx("absolute rounded-full bg-accent blur-[100px]", strong ? "-bottom-32 right-[-6rem] h-[30rem] w-[30rem] opacity-25" : "-bottom-16 left-24 h-48 w-48 opacity-20")} />
      {strong && <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#8b7cf6] opacity-15 blur-[110px]" />}
    </div>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const { role, login, logout, orgId, setOrg, me, toast, notify } = useStore();
  const path = usePathname();
  const [open, setOpen] = useState(false);

  if (!role) return <Login onLogin={login} />;

  const items = nav.filter((n) => n.show(role));
  const org = organizations.find((o) => o.id === orgId)!;

  const sidebar = (
    <div className="relative flex h-full flex-col overflow-hidden">
      <Aurora />
      <div className="relative flex items-center gap-3 px-5 pb-5 pt-6">
        <LogoMark gradient className="h-8 w-auto" />
        <div className="leading-tight">
          <div className="font-display text-[15px] font-medium tracking-tight text-white">ClearDeck</div>
          <div className="font-data text-[10px] uppercase tracking-[0.18em] text-white/40">Aviation</div>
        </div>
      </div>
      <div className="relative px-3">
        <label className="block rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2">
          <span className="block font-data text-[10px] uppercase tracking-[0.14em] text-white/40">Flugschule</span>
          <select value={orgId} onChange={(e) => setOrg(e.target.value)} disabled={role !== "ADMIN"} className="-ml-1 w-full bg-transparent text-sm font-medium text-white outline-none disabled:opacity-90">
            {organizations.map((o) => <option key={o.id} value={o.id} className="text-ink">{o.name}</option>)}
          </select>
          <span className="block font-data text-[10px] text-white/40">{org.airfield}</span>
        </label>
      </div>
      <nav className="relative mt-5 flex-1 space-y-0.5 px-3">
        {items.map((n) => {
          const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
          const I = n.icon;
          return (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => setOpen(false)}
              className={cx(
                "group relative flex items-center gap-3 rounded-xl px-3 py-2 text-[13.5px] transition-all duration-200",
                active ? "ring-horizon bg-white/[0.07] font-medium text-white shadow-[0_8px_24px_-12px_rgba(240,36,122,0.5)]" : "text-white/55 hover:bg-white/[0.04] hover:text-white"
              )}
            >
              <I size={17} strokeWidth={active ? 2.2 : 1.8} className={cx("transition-colors", active ? "text-sky" : "text-white/40 group-hover:text-white/80")} />
              {n.label}
              {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_10px_2px_rgba(240,36,122,0.7)]" />}
            </Link>
          );
        })}
      </nav>
      <div className="relative p-3">
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
          <div className="font-data text-[10px] uppercase tracking-[0.14em] text-white/40">Demo · Rolle wechseln</div>
          <select value={role} onChange={(e) => login(e.target.value as Role)} className="mt-1 w-full bg-transparent text-sm font-medium text-white outline-none">
            {(Object.keys(demoUsers) as Role[]).map((r) => <option key={r} value={r} className="text-ink">{demoUsers[r].label}</option>)}
          </select>
        </div>
        <button onClick={logout} className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-white/50 transition hover:bg-white/[0.04] hover:text-white"><LogOut size={16} /> Abmelden</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-paper">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-night lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-night/60 backdrop-blur-sm" />
          <aside className="absolute inset-y-0 left-0 w-64 animate-rise bg-night" onClick={(e) => e.stopPropagation()}>{sidebar}</aside>
        </div>
      )}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-line/70 bg-paper/75 px-4 backdrop-blur-xl sm:px-8">
          <button className="rounded-lg p-1.5 lg:hidden" onClick={() => setOpen(true)} aria-label="Menü">{open ? <X size={20} /> : <Menu size={20} />}</button>
          <button onClick={() => notify("Die Suche kommt mit dem echten Backend")} className="hidden h-9 w-full max-w-sm items-center gap-2 rounded-xl border border-line bg-white/70 px-3 text-sm text-mute transition hover:border-sky/60 md:flex">
            <Search size={15} /> Person, Kennzeichen oder Buchung suchen
            <kbd className="ml-auto rounded-md border border-line bg-paper px-1.5 font-data text-[10px] text-mute">⌘K</kbd>
          </button>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden rounded-full border border-sky/30 bg-sky/10 px-2.5 py-0.5 text-xs font-medium text-sky-600 sm:inline">{roleLabel[role]}</span>
            <div className="text-right">
              <div className="text-sm font-medium text-ink">{me ? `${me.firstName} ${me.lastName}` : "Büro"}</div>
              <div className="text-[11px] text-mute">{demoUsers[role].email}</div>
            </div>
            <div className="rounded-full bg-horizon p-[2px]">
              <div className="grid h-9 w-9 place-items-center rounded-full bg-night font-data text-[11px] font-semibold text-white">{me?.code ?? "ADM"}</div>
            </div>
          </div>
        </header>
        <main key={path} className="mx-auto max-w-7xl animate-rise px-4 py-8 sm:px-8">{children}</main>
      </div>
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 animate-pop items-center gap-2.5 rounded-full border border-white/10 bg-night/90 px-4 py-2.5 text-sm text-white shadow-2xl backdrop-blur">
          <span className="h-2 w-2 rounded-full bg-accent shadow-[0_0_10px_2px_rgba(240,36,122,0.7)]" />{toast}
        </div>
      )}
    </div>
  );
}

function Login({ onLogin }: { onLogin: (r: Role) => void }) {
  const [email, setEmail] = useState("admin@flugschule.test");
  const roles = Object.keys(demoUsers) as Role[];
  const submit = () => {
    const r = roles.find((x) => demoUsers[x].email === email.trim().toLowerCase());
    onLogin(r ?? "ADMIN");
  };
  const field = "w-full rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-3 text-sm text-white placeholder:text-white/30 outline-none transition focus:border-sky/60 focus:bg-white/[0.09]";
  return (
    <div className="relative min-h-screen overflow-hidden bg-night text-white">
      <Aurora strong />
      <div className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:linear-gradient(rgba(255,255,255,1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,1)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
      <div className="relative mx-auto grid min-h-screen max-w-6xl items-center gap-12 px-6 py-12 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="animate-rise">
          <LogoFull gradient className="h-16 w-auto sm:h-20" />
          <h1 className="mt-12 max-w-xl text-4xl font-medium leading-[1.1] tracking-tight sm:text-5xl">
            Flugschule verwalten – <span className="text-horizon">von der Buchung bis zum Flugbuch.</span>
          </h1>
          <p className="mt-5 max-w-md text-white/55">Flugzeuge, Schüler, Charterpiloten, Fluglehrer, Reservierungen, Ausbildung und Dokumente an einem Ort.</p>
          <div className="mt-10 flex flex-wrap gap-2 font-data text-[11px] uppercase tracking-[0.14em] text-white/40">
            <span className="rounded-full border border-white/10 px-3 py-1">Server in Frankfurt</span>
            <span className="rounded-full border border-white/10 px-3 py-1">Mehrere Flugschulen</span>
            <span className="rounded-full border border-white/10 px-3 py-1">Änderungsprotokoll</span>
          </div>
        </div>
        <div className="ring-horizon animate-pop rounded-3xl bg-white/[0.05] p-7 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)] backdrop-blur-2xl sm:p-8">
          <h2 className="font-display text-xl font-medium">Anmelden</h2>
          <p className="mt-1 text-sm text-white/50">Im Dummy reicht ein Klick auf eine Rolle.</p>
          <div className="mt-6 space-y-3">
            <input value={email} onChange={(e) => setEmail(e.target.value)} className={field} placeholder="E-Mail" />
            <input type="password" defaultValue="demo-passwort" className={field} placeholder="Passwort" />
            <button onClick={submit} className="bg-cta glow-cta w-full rounded-xl py-3 text-sm font-semibold text-white transition hover:brightness-110 active:scale-[0.99]">Anmelden</button>
          </div>
          <div className="mt-8 font-data text-[10px] uppercase tracking-[0.16em] text-white/40">Schnell-Login als</div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {roles.map((r) => (
              <button key={r} onClick={() => onLogin(r)} className="group rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-3 text-left transition hover:border-sky/50 hover:bg-white/[0.07]">
                <div className="flex items-center justify-between text-sm font-medium">{roleLabel[r]}<span className="text-white/30 transition group-hover:translate-x-0.5 group-hover:text-accent">→</span></div>
                <div className="mt-0.5 truncate text-[11px] text-white/45">{demoUsers[r].label.split("·")[1]?.trim() ?? "Büro"}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-4 text-center font-data text-[10px] uppercase tracking-[0.16em] text-white/30">Klickbarer Dummy · Beispieldaten · nichts wird gespeichert</div>
    </div>
  );
}
