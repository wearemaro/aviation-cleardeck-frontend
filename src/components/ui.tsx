"use client";

import { X } from "lucide-react";
import type { Light } from "@/lib/logic";
import type { Check } from "@/lib/logic";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

export function PageHeader({ title, sub, actions }: { title: string; sub?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[26px] font-medium leading-tight tracking-tight text-ink sm:text-[30px]">{title}</h1>
        {sub && <p className="mt-1 text-sm text-mute">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ children, className, title, action }: { children: React.ReactNode; className?: string; title?: string; action?: React.ReactNode }) {
  return (
    <section className={cx("min-w-0 rounded-2xl border border-line/80 bg-white shadow-[0_1px_2px_rgba(11,22,38,0.04),0_12px_32px_-20px_rgba(11,37,69,0.18)]", className)}>
      {title && (
        <header className="flex items-center justify-between border-b border-line/80 px-5 py-3.5">
          <h2 className="text-[13px] font-semibold tracking-tight text-ink">{title}</h2>
          {action}
        </header>
      )}
      <div className={title ? "p-5" : ""}>{children}</div>
    </section>
  );
}

export function Button({ children, variant = "primary", className, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "accent" | "ghost" | "danger" | "subtle" }) {
  const v = {
    primary: "bg-night text-white hover:bg-navy disabled:bg-slate-300",
    accent: "bg-cta glow-cta text-white font-semibold hover:brightness-110 disabled:bg-none disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none",
    ghost: "border border-line bg-white text-ink hover:border-sky/50 hover:bg-sky/5",
    danger: "bg-red-600 text-white hover:bg-red-700",
    subtle: "text-navy hover:bg-sky-50",
  }[variant];
  return (
    <button {...p} className={cx("inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition active:scale-[0.98] disabled:cursor-not-allowed disabled:active:scale-100", v, className)}>
      {children}
    </button>
  );
}

export function Badge({ children, tone = "slate" }: { children: React.ReactNode; tone?: "slate" | "green" | "amber" | "red" | "sky" | "violet" }) {
  const t = {
    slate: "bg-slate-100 text-slate-700",
    green: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    amber: "bg-amber-50 text-amber-800 ring-amber-600/20",
    red: "bg-red-50 text-red-700 ring-red-600/20",
    sky: "bg-sky/10 text-sky-700 ring-sky/30",
    violet: "bg-accent/10 text-accent-600 ring-accent/25",
  }[tone];
  return <span className={cx("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11.5px] font-medium ring-1 ring-inset ring-black/5", t)}>{children}</span>;
}

export function Dot({ light, label }: { light: Light; label?: string }) {
  const c = { gruen: "bg-emerald-500", gelb: "bg-amber-400", rot: "bg-red-500" }[light];
  return (
    <span className="inline-flex items-center gap-2">
      <span className={cx("h-2.5 w-2.5 rounded-full ring-4", c, light === "gruen" ? "ring-emerald-100" : light === "gelb" ? "ring-amber-100" : "ring-red-100")} />
      {label && <span className="text-sm">{label}</span>}
    </span>
  );
}

export function Modal({ open, onClose, title, children, footer, wide }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; footer?: React.ReactNode; wide?: boolean }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-night/50 p-4 pt-[8vh] backdrop-blur-sm" onMouseDown={onClose}>
      <div className={cx("w-full animate-pop overflow-hidden rounded-3xl bg-white shadow-[0_40px_100px_-30px_rgba(7,11,26,0.6)]", wide ? "max-w-3xl" : "max-w-lg")} onMouseDown={(e) => e.stopPropagation()}>
        <div className="bg-horizon h-1" />
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h3 className="font-display text-base font-medium text-ink">{title}</h3>
          <button onClick={onClose} className="rounded-md p-1 text-mute hover:bg-slate-100"><X size={18} /></button>
        </div>
        <div className="px-6 py-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-line bg-paper/70 px-6 py-3">{footer}</div>}
      </div>
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11.5px] font-medium text-mute">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-mute">{hint}</span>}
    </label>
  );
}

export const inputCls = "w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink outline-none transition focus:border-sky focus:ring-4 focus:ring-sky/15";

export function Checks({ checks }: { checks: Check[] }) {
  if (!checks.length) return null;
  return (
    <ul className="space-y-1.5">
      {checks.map((c, i) => (
        <li key={i} className={cx("rounded-xl px-3 py-2 text-sm", c.level === "fehler" && "bg-red-50 text-red-800", c.level === "warnung" && "bg-amber-50 text-amber-900", c.level === "info" && "bg-sky-50 text-sky-900")}>
          <span className="font-medium">{c.level === "fehler" ? "Nicht möglich: " : c.level === "warnung" ? "Warnung: " : "Hinweis: "}</span>
          {c.text}
        </li>
      ))}
    </ul>
  );
}

export function Table({ head, children }: { head: React.ReactNode[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-line text-left font-data text-[10.5px] uppercase tracking-[0.12em] text-mute">
            {head.map((h, i) => (
              <th key={i} className="whitespace-nowrap px-4 py-2.5 font-medium">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
    </div>
  );
}

export function Td({ children, className }: { children?: React.ReactNode; className?: string }) {
  return <td className={cx("whitespace-nowrap px-4 py-3 align-middle", className)}>{children}</td>;
}

export function Empty({ text }: { text: string }) {
  return <p className="px-4 py-8 text-center text-sm text-mute">{text}</p>;
}

export function Stat({ label, value, sub, tone }: { label: string; value: React.ReactNode; sub?: string; tone?: "red" | "amber" }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-line/80 bg-white p-5 shadow-[0_1px_2px_rgba(11,22,38,0.04)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-24px_rgba(11,37,69,0.35)]">
      <div className="bg-horizon absolute inset-x-0 top-0 h-[2px] opacity-0 transition group-hover:opacity-100" />
      <div className="font-data text-[10.5px] uppercase tracking-[0.12em] text-mute">{label}</div>
      <div className={cx("mt-2 font-display text-[30px] font-medium leading-none tracking-tight", tone === "red" ? "text-red-600" : tone === "amber" ? "text-amber-600" : "text-ink")}>{value}</div>
      {sub && <div className="mt-2 text-xs text-mute">{sub}</div>}
    </div>
  );
}
