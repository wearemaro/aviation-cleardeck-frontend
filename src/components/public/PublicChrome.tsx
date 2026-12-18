"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Gift, LogIn, Search } from "lucide-react";
import { useStore } from "@/lib/store";
import { LogoMark } from "@/components/Logo";
import { cx } from "@/components/ui";

export function PublicHeader() {
  const path = usePathname();
  const dark = path === "/";
  return (
    <header className={cx("no-print z-30 w-full", dark ? "absolute inset-x-0 top-0 text-white" : "sticky top-0 border-b border-line/70 bg-paper/80 text-ink backdrop-blur-xl")}>
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <LogoMark gradient className="h-7 w-auto" />
          <span className="leading-tight">
            <span className="block font-display text-[14px] font-medium tracking-tight">ClearDeck</span>
            <span className={cx("block font-data text-[9.5px] uppercase tracking-[0.18em]", dark ? "text-white/45" : "text-mute")}>Rundflüge</span>
          </span>
        </Link>
        <nav className={cx("hidden items-center gap-1 text-sm md:flex", dark ? "text-white/70" : "text-mute")}>
          <Link href="/#angebote" className={cx("inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition", dark ? "hover:bg-white/10 hover:text-white" : "hover:bg-white hover:text-ink")}><Search size={14} /> Rundflüge finden</Link>
          <Link href="/gutschein-einloesen" className={cx("inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition", dark ? "hover:bg-white/10 hover:text-white" : "hover:bg-white hover:text-ink")}><Gift size={14} /> Gutschein einlösen</Link>
        </nav>
        <Link href="/app" className={cx("ml-auto inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium transition", dark ? "border border-white/15 bg-white/[0.06] text-white backdrop-blur hover:border-white/30 hover:bg-white/10" : "border border-line bg-white text-ink hover:border-sky/60")}>
          <LogIn size={15} /> <span className="hidden sm:inline">Für Flugschulen ·</span> Anmelden
        </Link>
      </div>
    </header>
  );
}

export function PublicFooter() {
  const { resetDemo } = useStore();
  return (
    <footer className="no-print mt-24 bg-night text-white/60">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5 text-white">
            <LogoMark gradient className="h-7 w-auto" />
            <span className="font-display text-[15px] font-medium">ClearDeck Rundflüge</span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed">Rundflüge bei Flugschulen in ganz Deutschland finden, buchen und verschenken. Bezahlt wird sicher über die Plattform – die Flugschule bestätigt jeden Termin persönlich.</p>
        </div>
        <div className="space-y-2 text-sm">
          <div className="font-data text-[10px] uppercase tracking-[0.16em] text-white/35">Für Gäste</div>
          <Link href="/#angebote" className="block hover:text-white">Alle Rundflüge</Link>
          <Link href="/gutschein-einloesen" className="block hover:text-white">Gutschein einlösen</Link>
          <Link href="/#so-gehts" className="block hover:text-white">So funktioniert&apos;s</Link>
        </div>
        <div className="space-y-2 text-sm">
          <div className="font-data text-[10px] uppercase tracking-[0.16em] text-white/35">Für Flugschulen</div>
          <Link href="/app" className="block hover:text-white">Anmelden</Link>
          <Link href="/#flugschulen" className="block hover:text-white">Rundflüge anbieten</Link>
          <button onClick={resetDemo} className="block text-left hover:text-white">Demo-Daten zurücksetzen</button>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center font-data text-[10px] uppercase tracking-[0.16em] text-white/30">Klickbarer Dummy · alle Flugschulen und Angebote sind Beispiele · keine echte Zahlung</div>
    </footer>
  );
}

export function PublicToast() {
  const { toast } = useStore();
  if (!toast) return null;
  return (
    <div className="no-print fixed bottom-6 left-1/2 z-[1200] flex -translate-x-1/2 animate-pop items-center gap-2.5 rounded-full border border-white/10 bg-night/90 px-4 py-2.5 text-sm text-white shadow-2xl backdrop-blur">
      <span className="h-2 w-2 rounded-full bg-accent shadow-[0_0_10px_2px_rgba(240,36,122,0.7)]" />{toast}
    </div>
  );
}
