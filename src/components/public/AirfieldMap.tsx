"use client";

import dynamic from "next/dynamic";
import type { MapPoint } from "./MapView";
import { cx } from "@/components/ui";

const MapView = dynamic(() => import("./MapView"), {
  ssr: false,
  loading: () => <div className="grid h-full w-full place-items-center bg-[#dfe9f3] text-sm text-mute">Karte wird geladen …</div>,
});

/** Karte mit Flugplätzen. `isolate` hält die Leaflet-Ebenen unter Kopfzeile und Dialogen. */
export function AirfieldMap(props: { points: MapPoint[]; selected?: string; hover?: string; onSelect?: (id: string) => void; className?: string }) {
  return (
    <div className={cx("isolate overflow-hidden rounded-2xl border border-line/80", props.className)}>
      <MapView {...props} className={undefined} />
    </div>
  );
}
export type { MapPoint };
