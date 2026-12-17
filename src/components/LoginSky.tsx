"use client";

import { useEffect, useState } from "react";

// Hintergrund-Animation für den Login: Flugrouten mit Flugzeugen und Kondensstreifen.
const ROUTE_A = "M -120 780 C 320 640, 720 160, 1560 230";
const ROUTE_B = "M 1560 690 C 1120 600, 640 760, -120 430";
const ROUTE_C = "M 220 -80 C 380 260, 980 420, 1560 960";

const PLANE = "M15 0 C15 -1.3 13 -2 11 -2 L4 -2 L-2 -12 L-6 -12 L-2.5 -2 L-10 -2 L-13 -6 L-16 -6 L-14 0 L-16 6 L-13 6 L-10 2 L-2.5 2 L-6 12 L-2 12 L4 2 L11 2 C13 2 15 1.3 15 0 Z";

const waypoints: { x: number; y: number; label: string; left?: boolean }[] = [
  { x: 262, y: 700, label: "EDHE" },
  { x: 1330, y: 226, label: "EDHK", left: true },
  { x: 640, y: 850, label: "WP 3" },
];

function Plane({ route, dur, begin, scale, opacity, trail }: { route: string; dur: number; begin: number; scale: number; opacity: number; trail: number }) {
  return (
    <g opacity={opacity}>
      <g>
        <animateMotion dur={`${dur}s`} begin={`${begin}s`} repeatCount="indefinite" rotate="auto" path={route} />
        <g transform={`scale(${scale})`}>
          <line x1="-14" y1="0" x2={-trail} y2="0" stroke="url(#ld-trail)" strokeWidth="2.2" strokeLinecap="round" />
          <path d={PLANE} fill="white" filter="url(#ld-glow)" />
        </g>
      </g>
    </g>
  );
}

export function LoginSky() {
  const [motion, setMotion] = useState(false);
  useEffect(() => {
    setMotion(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="ld-route" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="var(--color-sky)" />
          <stop offset="55%" stopColor="#8b7cf6" />
          <stop offset="100%" stopColor="var(--color-accent)" />
        </linearGradient>
        <linearGradient id="ld-trail" gradientUnits="userSpaceOnUse" x1="-14" y1="0" x2="-240" y2="0">
          <stop offset="0%" stopColor="white" stopOpacity="0.7" />
          <stop offset="35%" stopColor="#8b7cf6" stopOpacity="0.35" />
          <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0" />
        </linearGradient>
        <filter id="ld-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feFlood floodColor="#38bdf8" floodOpacity="0.9" />
          <feComposite in2="b" operator="in" />
          <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      {/* Routen */}
      {[ROUTE_A, ROUTE_B, ROUTE_C].map((d, i) => (
        <path key={i} d={d} fill="none" stroke="url(#ld-route)" strokeWidth="1.2" strokeDasharray="3 10" opacity={i === 0 ? 0.35 : 0.18} className={motion ? "animate-route" : undefined} />
      ))}

      {/* Wegpunkte */}
      {waypoints.map((w, i) => (
        <g key={w.label} transform={`translate(${w.x} ${w.y})`}>
          {motion && (
            <circle r="6" fill="none" stroke="var(--color-sky)" strokeWidth="1">
              <animate attributeName="r" values="4;22" dur="3s" begin={`${i * 0.9}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.7;0" dur="3s" begin={`${i * 0.9}s`} repeatCount="indefinite" />
            </circle>
          )}
          <circle r="3.5" fill="var(--color-night)" stroke="var(--color-sky)" strokeWidth="1.5" />
          <text x={w.left ? -12 : 12} y="4" textAnchor={w.left ? "end" : "start"} fill="white" fillOpacity="0.35" fontSize="11" letterSpacing="2" style={{ fontFamily: "var(--font-mono)" }}>{w.label}</text>
        </g>
      ))}

      {/* Flugzeuge */}
      {motion && (
        <>
          <Plane route={ROUTE_A} dur={24} begin={-6} scale={1.15} opacity={0.95} trail={260} />
          <Plane route={ROUTE_B} dur={36} begin={-20} scale={0.75} opacity={0.6} trail={200} />
          <Plane route={ROUTE_C} dur={44} begin={-10} scale={0.6} opacity={0.4} trail={180} />
        </>
      )}
    </svg>
  );
}
