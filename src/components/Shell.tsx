"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BookOpen, CalendarDays, ClipboardList, FileText, GraduationCap, History, LayoutDashboard, LogOut, Menu, Plane, Settings, TriangleAlert, Users, X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { can, roleLabel } from "@/lib/logic";
import { demoUsers, organizations, type Role } from "@/lib/mock";
import { cx } from "./ui";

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

export function Shell({ children }: { children: React.ReactNode }) {
  const { role, login, logout, orgId, setOrg, me, toast } = useStore();
  const path = usePathname();
  const [open, setOpen] = useState(false);

  if (!role) return <Login onLogin={login} />;

  const items = nav.filter((n) => n.show(role));
  const org = organizations.find((o) => o.id === orgId)!;

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 px-5 py-5">
        <div className="grid h-9 w-9 place-items-center rounded-lg bg-white/10"><Plane size={18} className="-rotate-45 text-sky-300" /></div>
        <div>
          <div className="text-[15px] font-semibold text-white">FlightOps</div>
          <div className="text-[11px] text-sky-200/70">Klickbarer Dummy</div>
        </div>
      </div>
      <div className="px-3">
        <select value={orgId} onChange={(e) => setOrg(e.target.value)} disabled={role !== "ADMIN"} className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none disabled:opacity-80">
          {organizations.map((o) => <option key={o.id} value={o.id} className="text-ink">{o.name}</option>)}
        </select>
        <div className="mt-1 px-1 text-[11px] text-sky-200/60">Heimatflugplatz {org.airfield}</div>
      </div>
      <nav className="mt-4 flex-1 space-y-0.5 px-3">
        {items.map((n) => {
          const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
          const I = n.icon;
          return (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className={cx("flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition", active ? "bg-white/12 text-white" : "text-sky-100/75 hover:bg-white/6 hover:text-white")}>
              <I size={17} /> {n.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-white/10 p-3">
        <div className="rounded-lg bg-white/5 p-3">
          <div className="text-[11px] uppercase tracking-wider text-sky-200/60">Demo: Rolle wechseln</div>
          <select value={role} onChange={(e) => login(e.target.value as Role)} className="mt-1.5 w-full rounded-md border border-white/10 bg-navy-900 px-2 py-1.5 text-sm text-white outline-none">
            {(Object.keys(demoUsers) as Role[]).map((r) => <option key={r} value={r}>{demoUsers[r].label}</option>)}
          </select>
        </div>
        <button onClick={logout} className="mt-2 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-sky-100/75 hover:bg-white/6 hover:text-white"><LogOut size={16} /> Abmelden</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-paper">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-navy-900 lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-slate-900/50" />
          <aside className="absolute inset-y-0 left-0 w-64 bg-navy-900" onClick={(e) => e.stopPropagation()}>{sidebar}</aside>
        </div>
      )}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-line bg-white/85 px-4 backdrop-blur sm:px-8">
          <button className="rounded-md p-1.5 lg:hidden" onClick={() => setOpen(true)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
          <div className="hidden text-sm text-mute lg:block">{org.name}</div>
          <div className="flex items-center gap-3">
            <span className="hidden rounded-md bg-sky-50 px-2 py-0.5 text-xs font-medium text-sky-800 sm:inline">{roleLabel[role]}</span>
            <div className="text-right">
              <div className="text-sm font-medium text-ink">{me ? `${me.firstName} ${me.lastName}` : "Büro"}</div>
              <div className="text-[11px] text-mute">{demoUsers[role].email}</div>
            </div>
            <div className="grid h-9 w-9 place-items-center rounded-full bg-navy text-xs font-semibold text-white">{me?.code ?? "ADM"}</div>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8">{children}</main>
      </div>
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-ink px-4 py-2.5 text-sm text-white shadow-lg">{toast}</div>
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
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-navy-900 lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(56,189,248,0.25),transparent_55%)]" />
        <svg className="absolute inset-x-0 bottom-0 w-full opacity-30" viewBox="0 0 600 200" preserveAspectRatio="none"><path d="M0 160 Q150 120 300 150 T600 130 V200 H0Z" fill="#0ea5e9" /></svg>
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <div className="flex items-center gap-2.5"><Plane className="-rotate-45 text-sky-300" /> <span className="text-lg font-semibold">FlightOps</span></div>
          <div>
            <h1 className="max-w-md text-4xl font-semibold leading-tight">Flugschule verwalten – von der Buchung bis zum Flugbuch.</h1>
            <p className="mt-4 max-w-md text-sky-100/75">Flugzeuge, Schüler, Charterpiloten, Fluglehrer, Reservierungen, Ausbildung und Dokumente an einem Ort.</p>
          </div>
          <div className="text-xs text-sky-200/60">Klickbarer Dummy · Beispieldaten · nichts wird gespeichert</div>
        </div>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <h2 className="text-2xl font-semibold text-ink">Anmelden</h2>
          <p className="mt-1 text-sm text-mute">Im Dummy reicht ein Klick auf eine Rolle.</p>
          <div className="mt-6 space-y-3">
            <input value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-lg border border-line px-3 py-2.5 text-sm outline-none focus:border-sky-500" placeholder="E-Mail" />
            <input type="password" defaultValue="demo-passwort" className="w-full rounded-lg border border-line px-3 py-2.5 text-sm outline-none focus:border-sky-500" placeholder="Passwort" />
            <button onClick={submit} className="w-full rounded-lg bg-navy py-2.5 text-sm font-medium text-white hover:bg-navy-600">Anmelden</button>
          </div>
          <div className="mt-8">
            <div className="text-xs font-medium uppercase tracking-wider text-mute">Schnell-Login als …</div>
            <div className="mt-3 grid gap-2">
              {roles.map((r) => (
                <button key={r} onClick={() => onLogin(r)} className="flex items-center justify-between rounded-lg border border-line px-4 py-3 text-left hover:border-sky-300 hover:bg-sky-50/50">
                  <div>
                    <div className="text-sm font-medium text-ink">{roleLabel[r]}</div>
                    <div className="text-xs text-mute">{demoUsers[r].label.split("·")[1]?.trim() ?? "Büro"} · {demoUsers[r].email}</div>
                  </div>
                  <span className="text-sky-600">→</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
