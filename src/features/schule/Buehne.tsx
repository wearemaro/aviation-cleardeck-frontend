"use client";

import { useEffect, useState } from "react";

const B = 1920;
const H = 1136; // 1080 Anzeige + 56 Bedienleiste

/** Skaliert die Wandanzeige (1920 × 1080) auf das Fenster. */
export function Buehne({ children }: { children: React.ReactNode }) {
  const [f, setF] = useState(0);
  useEffect(() => {
    const m = () => setF(Math.min(window.innerWidth / B, window.innerHeight / H));
    m();
    window.addEventListener("resize", m);
    return () => window.removeEventListener("resize", m);
  }, []);
  return (
    <div className="grid h-dvh place-items-center overflow-hidden bg-night">
      <div style={{ width: B * f, height: H * f }}>
        <div style={{ width: B, height: H, transform: `scale(${f})`, transformOrigin: "0 0", lineHeight: 1.2 }}>{f > 0 && children}</div>
      </div>
    </div>
  );
}
