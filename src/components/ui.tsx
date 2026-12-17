"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check as CheckIcon, ChevronDown, X } from "lucide-react";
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

export function Card({ children, className, title, action, flush, bodyClassName }: { children: React.ReactNode; className?: string; title?: React.ReactNode; action?: React.ReactNode; flush?: boolean; bodyClassName?: string }) {
  return (
    <section className={cx("flex min-w-0 flex-col rounded-2xl border border-line/80 bg-white shadow-[0_1px_2px_rgba(11,22,38,0.04),0_12px_32px_-20px_rgba(11,37,69,0.18)]", className)}>
      {title && (
        <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-line/80 px-5">
          <h2 className="flex items-center gap-2 text-[13px] font-semibold tracking-tight text-ink">{title}</h2>
          {action}
        </header>
      )}
      <div className={cx("flex-1", !!title && !flush && "p-5", bodyClassName)}>{children}</div>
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

export function Field({ label, children, hint, as = "label" }: { label: string; children: React.ReactNode; hint?: string; as?: "label" | "div" }) {
  const Tag = as;
  return (
    <Tag className="block">
      <span className="mb-1.5 block text-[11.5px] font-medium text-mute">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-mute">{hint}</span>}
    </Tag>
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

export function Stat({ label, value, sub, tone, icon, href }: { label: string; value: React.ReactNode; sub?: string; tone?: "red" | "amber"; icon?: React.ReactNode; href?: string }) {
  const body = (
    <>
      <div className="bg-horizon absolute inset-x-0 top-0 h-[2px] opacity-0 transition group-hover:opacity-100" />
      <div className="flex items-start justify-between gap-3">
        <div className="font-data text-[10.5px] uppercase tracking-[0.12em] text-mute">{label}</div>
        {icon && (
          <span className={cx("grid h-8 w-8 shrink-0 place-items-center rounded-xl", tone === "red" ? "bg-red-50 text-red-600" : tone === "amber" ? "bg-amber-50 text-amber-600" : "bg-sky/10 text-sky-600")}>{icon}</span>
        )}
      </div>
      <div className={cx("mt-auto pt-3 font-display text-[30px] font-medium leading-none tracking-tight", tone === "red" ? "text-red-600" : tone === "amber" ? "text-amber-600" : "text-ink")}>{value}</div>
      <div className="mt-2 h-4 text-xs text-mute">{sub}</div>
    </>
  );
  const cls = "group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line/80 bg-white p-5 shadow-[0_1px_2px_rgba(11,22,38,0.04)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-24px_rgba(11,37,69,0.35)]";
  return href ? <Link href={href} className={cls}>{body}</Link> : <div className={cls}>{body}</div>;
}

// ---------- Avatar ----------
export function Avatar({ code, size = "md", dark }: { code?: string; size?: "sm" | "md" | "lg"; dark?: boolean }) {
  const s = { sm: "h-7 w-7 text-[9.5px]", md: "h-8 w-8 text-[10px]", lg: "h-10 w-10 text-[11px]" }[size];
  return (
    <span className="inline-block shrink-0 rounded-full bg-horizon p-[1.5px]">
      <span className={cx("grid place-items-center rounded-full font-data font-semibold", s, dark ? "bg-night text-white" : "bg-white text-ink")}>{code ?? "–"}</span>
    </span>
  );
}

// ---------- IconButton ----------
export function IconButton({ children, label, tone = "default", className, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string; tone?: "default" | "green" | "red" }) {
  const t = {
    default: "text-mute hover:bg-slate-100 hover:text-ink",
    green: "text-emerald-600 hover:bg-emerald-50",
    red: "text-red-500 hover:bg-red-50",
  }[tone];
  return (
    <button {...p} title={label} aria-label={label} className={cx("grid h-8 w-8 place-items-center rounded-lg transition active:scale-95", t, className)}>
      {children}
    </button>
  );
}

// ---------- Segmented ----------
export type SegOption<T> = { value: T; label: React.ReactNode; dot?: string; icon?: React.ReactNode };

export function Segmented<T extends string | number>({ value, onChange, options, full, size = "md", className }: { value: T; onChange: (v: T) => void; options: SegOption<T>[]; full?: boolean; size?: "sm" | "md"; className?: string }) {
  return (
    <div role="radiogroup" className={cx("rounded-xl border border-line bg-white p-1 text-sm", full ? "flex w-full" : "inline-flex", className)}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cx(
              "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg font-medium transition",
              size === "sm" ? "px-2.5 py-1 text-xs" : "px-3 py-1.5",
              full && "flex-1",
              active ? "bg-night text-white shadow-sm" : "text-mute hover:bg-paper hover:text-ink"
            )}
          >
            {o.dot && <span className={cx("h-2 w-2 rounded-full", o.dot)} />}
            {o.icon}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

// ---------- Chips (Mehrfach-Optionen, umbrechend) ----------
export function Chips<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: T[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          onClick={() => onChange(o)}
          className={cx("rounded-full border px-3.5 py-1.5 text-sm transition", o === value ? "border-night bg-night text-white" : "border-line bg-white text-ink hover:border-sky/60")}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

// ---------- Select (eigenes Dropdown) ----------
export type SelectOption<T> = { value: T; label: React.ReactNode; hint?: React.ReactNode; icon?: React.ReactNode; disabled?: boolean; group?: string; text?: string };

export function Select<T extends string | number>({
  value, onChange, options, placeholder = "Bitte wählen", disabled, dark, className, trigger, triggerClassName, align = "left", menuMinWidth,
}: {
  value: T;
  onChange: (v: T) => void;
  options: SelectOption<T>[];
  placeholder?: string;
  disabled?: boolean;
  dark?: boolean;
  className?: string;
  trigger?: (selected: SelectOption<T> | undefined, open: boolean) => React.ReactNode;
  triggerClassName?: string;
  align?: "left" | "right";
  menuMinWidth?: number;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [pos, setPos] = useState<React.CSSProperties>({});
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.value === value);

  const place = useCallback(() => {
    const r = btn.current?.getBoundingClientRect();
    if (!r) return;
    const below = window.innerHeight - r.bottom;
    const up = below < 300 && r.top > below;
    const minWidth = Math.max(r.width, menuMinWidth ?? 0);
    const horiz: React.CSSProperties = align === "right" ? { right: window.innerWidth - r.right } : { left: Math.min(r.left, window.innerWidth - minWidth - 8) };
    setPos({ ...horiz, minWidth, maxHeight: Math.min(320, (up ? r.top : below) - 16), ...(up ? { bottom: window.innerHeight - r.top + 6 } : { top: r.bottom + 6 }) });
  }, [align, menuMinWidth]);

  useLayoutEffect(() => { if (open) place(); }, [open, place]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!btn.current?.contains(t) && !panel.current?.contains(t)) setOpen(false);
    };
    const onMove = () => place();
    document.addEventListener("mousedown", onDown);
    window.addEventListener("resize", onMove);
    window.addEventListener("scroll", onMove, true);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("resize", onMove);
      window.removeEventListener("scroll", onMove, true);
    };
  }, [open, place]);

  useEffect(() => {
    if (open) panel.current?.querySelector<HTMLElement>(`[data-idx="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const openMenu = () => { setActive(Math.max(0, options.findIndex((o) => o.value === value))); setOpen(true); };
  const pick = (o: SelectOption<T>) => { if (o.disabled) return; onChange(o.value); setOpen(false); btn.current?.focus(); };
  const step = (d: number) => {
    if (!options.length) return;
    let i = active;
    for (let n = 0; n < options.length; n++) {
      i = (i + d + options.length) % options.length;
      if (!options[i].disabled) break;
    }
    setActive(i);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) { e.preventDefault(); openMenu(); }
      return;
    }
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setOpen(false); }
    else if (e.key === "ArrowDown") { e.preventDefault(); step(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); step(-1); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (options[active]) pick(options[active]); }
    else if (e.key === "Tab") setOpen(false);
  };

  const defaultTrigger = (
    <>
      {selected?.icon}
      <span className="min-w-0 flex-1 truncate text-left">{selected ? (selected.text ?? selected.label) : <span className={dark ? "text-white/40" : "text-mute"}>{placeholder}</span>}</span>
      <ChevronDown size={16} className={cx("shrink-0 transition-transform", open && "rotate-180", dark ? "text-white/50" : "text-mute")} />
    </>
  );

  return (
    <>
      <button
        ref={btn}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={onKey}
        className={cx(
          trigger
            ? triggerClassName
            : cx("flex h-[42px] w-full items-center gap-2.5 rounded-xl border px-3 text-sm outline-none transition disabled:cursor-not-allowed disabled:opacity-60",
                dark ? "border-white/10 bg-white/[0.05] text-white hover:bg-white/[0.08]" : "border-line bg-white text-ink hover:border-sky/50",
                open && (dark ? "border-white/25" : "border-sky ring-4 ring-sky/15"), triggerClassName),
          className
        )}
      >
        {trigger ? trigger(selected, open) : defaultTrigger}
      </button>
      {open && typeof document !== "undefined" && createPortal(
        <div
          ref={panel}
          role="listbox"
          style={pos}
          onMouseDown={(e) => e.stopPropagation()}
          className={cx(
            "fixed z-[60] animate-pop overflow-y-auto rounded-2xl border p-1.5 shadow-[0_24px_60px_-20px_rgba(7,11,26,0.45)]",
            dark ? "border-white/10 bg-[#0d1428]/95 text-white backdrop-blur-xl" : "border-line bg-white text-ink"
          )}
        >
          {options.map((o, i) => {
            const isSel = o.value === value;
            const showGroup = o.group && o.group !== options[i - 1]?.group;
            return (
              <div key={String(o.value)}>
                {showGroup && <div className={cx("px-2.5 pb-1 pt-2.5 font-data text-[10px] uppercase tracking-[0.14em]", dark ? "text-white/40" : "text-mute")}>{o.group}</div>}
                <div
                  data-idx={i}
                  role="option"
                  aria-selected={isSel}
                  aria-disabled={o.disabled}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => pick(o)}
                  className={cx(
                    "flex cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm",
                    o.disabled && "cursor-not-allowed opacity-50",
                    i === active && !o.disabled && (dark ? "bg-white/[0.08]" : "bg-paper")
                  )}
                >
                  {o.icon}
                  <div className="min-w-0 flex-1">
                    <div className={cx("truncate", isSel && "font-medium")}>{o.label}</div>
                    {o.hint && <div className={cx("truncate text-xs", dark ? "text-white/45" : "text-mute")}>{o.hint}</div>}
                  </div>
                  <CheckIcon size={15} className={cx("shrink-0", isSel ? (dark ? "text-sky" : "text-sky-600") : "invisible")} />
                </div>
              </div>
            );
          })}
        </div>,
        document.body
      )}
    </>
  );
}
