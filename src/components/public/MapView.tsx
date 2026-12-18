"use client";

import { useEffect } from "react";
import L from "leaflet";
import { MapContainer, Marker, TileLayer, Tooltip, useMap } from "react-leaflet";

export type MapPoint = { id: string; lat: number; lng: number; label: string; sub: string; badge?: string };

function pinIcon(p: MapPoint, state: "normal" | "hover" | "selected") {
  const bg = state === "selected" ? "#f0247a" : state === "hover" ? "#0b2545" : "#070b1a";
  const scale = state === "normal" ? 1 : 1.12;
  return L.divIcon({
    className: "cd-pin",
    iconSize: [0, 0],
    html: `<div style="transform:translate(-50%,-100%) scale(${scale});transform-origin:bottom center;transition:transform .15s;display:flex;flex-direction:column;align-items:center">
      <div style="background:${bg};color:white;border-radius:999px;padding:4px 10px;font:600 11.5px/1.2 var(--font-mono),monospace;white-space:nowrap;box-shadow:0 8px 20px -8px rgba(7,11,26,.6);border:1.5px solid rgba(255,255,255,.9)">${p.badge ?? p.label}</div>
      <div style="width:2px;height:8px;background:${bg}"></div>
      <div style="width:8px;height:8px;border-radius:999px;background:${bg};border:2px solid white;margin-top:-2px"></div>
    </div>`,
  });
}

function Fit({ points }: { points: MapPoint[] }) {
  const map = useMap();
  const key = points.map((p) => p.id).join(",");
  useEffect(() => {
    if (!points.length) return;
    if (points.length === 1) map.setView([points[0].lat, points[0].lng], 9);
    else map.fitBounds(L.latLngBounds(points.map((p) => [p.lat, p.lng])), { padding: [48, 48], maxZoom: 9 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map]);
  return null;
}

export default function MapView({ points, selected, hover, onSelect, className }: { points: MapPoint[]; selected?: string; hover?: string; onSelect?: (id: string) => void; className?: string }) {
  return (
    <MapContainer center={[51.2, 10.4]} zoom={6} scrollWheelZoom={false} className={className} style={{ height: "100%", width: "100%" }} attributionControl>
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>-Mitwirkende' />
      <Fit points={points} />
      {points.map((p) => (
        <Marker key={p.id} position={[p.lat, p.lng]} icon={pinIcon(p, selected === p.id ? "selected" : hover === p.id ? "hover" : "normal")} eventHandlers={{ click: () => onSelect?.(p.id) }} zIndexOffset={selected === p.id || hover === p.id ? 1000 : 0}>
          <Tooltip direction="top" offset={[0, -34]} opacity={1}>
            <div style={{ fontWeight: 600 }}>{p.label}</div>
            <div style={{ color: "#5b6b80" }}>{p.sub}</div>
          </Tooltip>
        </Marker>
      ))}
    </MapContainer>
  );
}
