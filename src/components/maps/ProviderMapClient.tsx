"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import { formatRupiah } from "@/lib/format";

export interface MapProviderPin {
  providerId: string;
  rank?: number;
  workshopName: string;
  district: string;
  baseLat: number;
  baseLng: number;
  avgRating: number;
  servicePrice?: number;
  badge?: string;
}

interface ProviderMapClientProps {
  centerLat: number;
  centerLng: number;
  providers?: MapProviderPin[];
  radiusKm?: number;
  heightClass?: string;
}

export default function ProviderMapClient({
  centerLat,
  centerLng,
  providers = [],
  radiusKm,
  heightClass = "h-[360px]",
}: ProviderMapClientProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const map = L.map(containerRef.current, {
      center: [centerLat, centerLng],
      zoom: radiusKm ? 12 : 13,
      scrollWheelZoom: false,
    });
    mapRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);

    // Center marker (Customer location or Provider base)
    const centerIcon = L.divIcon({
      className: "",
      html: `<div style="width:18px;height:18px;border-radius:999px;background:#1C3144;border:3px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,0.35)"></div>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    });

    L.marker([centerLat, centerLng], { icon: centerIcon })
      .addTo(map)
      .bindPopup(
        radiusKm
          ? `<strong>Titik Bengkel Digital</strong><br/>Radius layanan ${radiusKm} km`
          : `<strong>Lokasi Anda</strong>`
      );

    if (radiusKm) {
      L.circle([centerLat, centerLng], {
        radius: radiusKm * 1000,
        color: "#1C3144",
        fillColor: "#B86B35",
        fillOpacity: 0.2,
        weight: 2,
      }).addTo(map);
    }

    providers.forEach((p) => {
      const rankBadge = p.rank ? `#${p.rank}` : "★";
      const icon = L.divIcon({
        className: "",
        html: `<div style="background:${
          p.rank === 1 ? "#2F6B45" : "#B86B35"
        };color:${
          p.rank === 1 ? "#fff" : "#0F172A"
        };font-weight:800;font-size:11px;padding:4px 9px;border-radius:999px;border:2px solid #fff;box-shadow:0 4px 12px rgba(81,70,53,0.35);white-space:nowrap">${rankBadge} ${p.workshopName.split(" ").slice(0, 2).join(" ")}</div>`,
        iconSize: [110, 28],
        iconAnchor: [55, 14],
      });

      L.marker([p.baseLat, p.baseLng], { icon })
        .addTo(map)
        .bindPopup(
          `<div style="font-family:Inter,sans-serif;min-width:170px">
            <strong style="font-size:13px;color:#0F172A">${p.workshopName}</strong><br/>
            <span style="font-size:11px;color:#475569">${p.district} · ★ ${p.avgRating.toFixed(1)}</span><br/>
            ${p.servicePrice ? `<strong style="font-size:12px;color:#2F6B45">${formatRupiah(p.servicePrice)}</strong><br/>` : ""}
            <a href="/penyedia/${p.providerId}" style="display:inline-block;margin-top:6px;padding:4px 10px;border-radius:999px;background:#1C3144;color:#fff;font-size:11px;font-weight:700;text-decoration:none">Lihat Profil ›</a>
          </div>`
        );
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [centerLat, centerLng, providers, radiusKm]);

  return (
    <div
      ref={containerRef}
      className={`w-full ${heightClass} rounded-2xl border border-[rgba(15,23,42,0.09)] overflow-hidden shadow-inner`}
    />
  );
}
