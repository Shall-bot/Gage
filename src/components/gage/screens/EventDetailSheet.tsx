"use client";

import React, { useState } from "react";
import type { RaceEvent } from "@/lib/mock/gage-data";

interface EventDetailSheetProps {
  race: RaceEvent;
  isTargetRace: boolean;
  onClose: () => void;
  onSetTargetRace: (raceId: string) => void;
}

const PACE_BY_CATEGORY: Record<string, { pace: string; finish: string; gels: string }> = {
  "5K": { pace: "4:28/km", finish: "22:18", gels: "Water only · 150 ml" },
  "10K": { pace: "4:40/km", finish: "46:40", gels: "1 Gel @ KM 5 · 300 ml" },
  "21K HM": { pace: "4:50/km", finish: "1:42:00", gels: "2 Gels · 60g carbs/hr" },
  "42K FM": { pace: "5:25/km", finish: "3:48:30", gels: "5 Gels · 75g carbs/hr" },
};

export function EventDetailSheet({
  race,
  isTargetRace,
  onClose,
  onSetTargetRace,
}: EventDetailSheetProps) {
  const [selectedDist, setSelectedDist] = useState(
    race.distances[race.distances.length - 1]
  );

  const heroImage =
    race.media[race.media.length - 1] || "/images/mnrn_diponegoro_hero.png";
  const routeMap = race.media[0];
  const distMeta = PACE_BY_CATEGORY[selectedDist] || PACE_BY_CATEGORY["21K HM"];

  return (
    <div style={{ minHeight: "100dvh", backgroundColor: "var(--color-bg)", paddingBottom: "32px" }}>
      {/* Editorial Hero with Frosted Telemetry Strip */}
      <section
        style={{
          position: "relative",
          minHeight: "278px",
          padding: "16px 18px 28px",
          backgroundImage: `url(${heroImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          color: "#FFFFFF",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: "16px",
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(18,15,13,0.42) 0%, rgba(18,15,13,0.65) 42%, rgba(18,15,13,0.92) 82%, rgba(18,15,13,0.97) 100%)",
          }}
        />

        <div style={{ position: "relative", zIndex: 1, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <button
            type="button"
            onClick={onClose}
            aria-label="Back to Events"
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "9999px",
              border: "none",
              backgroundColor: "rgba(255,255,255,0.92)",
              color: "#1C1917",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M15 18L9 12L15 6" stroke="#1C1917" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span
              className="tabular-nums"
              style={{
                backgroundColor: "rgba(255,255,255,0.16)",
                border: "1px solid rgba(255,255,255,0.28)",
                color: "#FFFFFF",
                fontSize: "11.5px",
                fontWeight: 600,
                padding: "7px 12px",
                borderRadius: "9999px",
              }}
            >
              {race.location.split(",").pop()?.trim()}
            </span>
            <span
              className="tabular-nums"
              style={{
                backgroundColor: "var(--color-brand)",
                color: "#FFFFFF",
                fontSize: "11.5px",
                fontWeight: 700,
                padding: "7px 12px",
                borderRadius: "9999px",
              }}
            >
              D-{race.countdownDays}
            </span>
          </div>
        </div>

        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ fontSize: "12px", fontWeight: 700, color: "#FDBA74" }}>
            {race.date} · {race.location}
          </div>
          <h1 style={{ margin: "4px 0 12px", fontSize: "24px", fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.15 }}>
            {race.name}
          </h1>

          {/* 3-Tile Frosted Telemetry Strip */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "8px" }}>
            {[
              { val: distMeta.finish, lbl: `${selectedDist} Goal`, accent: "#FDBA74" },
              { val: distMeta.pace, lbl: "Target Pace", accent: "#FFFFFF" },
              { val: race.elevationGain, lbl: "Course Gain", accent: "#86EFAC" },
            ].map((tile) => (
              <div
                key={tile.lbl}
                style={{
                  backgroundColor: "rgba(28, 25, 23, 0.56)",
                  backdropFilter: "blur(8px)",
                  border: "1px solid rgba(255, 255, 255, 0.18)",
                  borderRadius: "14px",
                  padding: "8px 10px",
                }}
              >
                <div className="tabular-nums" style={{ fontSize: "14.5px", fontWeight: 800, color: tile.accent }}>
                  {tile.val}
                </div>
                <div style={{ fontSize: "10px", color: "#D6D3D1" }}>{tile.lbl}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Curved Warm Paper Sheet */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          marginTop: "-18px",
          backgroundColor: "var(--color-bg)",
          borderTopLeftRadius: "26px",
          borderTopRightRadius: "26px",
          padding: "18px 18px",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        {/* Interactive Category Pills */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
          <span style={{ fontSize: "13px", fontWeight: 800 }}>Category</span>
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
            {race.distances.map((dist) => {
              const active = dist === selectedDist;
              return (
                <button
                  key={dist}
                  type="button"
                  onClick={() => setSelectedDist(dist)}
                  style={{
                    minHeight: "38px",
                    padding: "7px 13px",
                    borderRadius: "9999px",
                    border: active ? "1px solid var(--color-ink)" : "1px solid var(--color-border)",
                    backgroundColor: active ? "var(--color-ink)" : "var(--color-surface)",
                    color: active ? "#FFFFFF" : "var(--color-ink)",
                    fontSize: "12px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {dist}
                </button>
              );
            })}
          </div>
        </div>

        {/* Official Course Map + Aid Stations */}
        {routeMap && (
          <section className="gage-card" style={{ padding: "14px", display: "flex", flexDirection: "column", gap: "10px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <h2 style={{ margin: 0, fontSize: "14.5px", fontWeight: 800 }}>Official Course Map</h2>
                <div style={{ fontSize: "11px", color: "var(--color-ink-muted)" }}>
                  Road loop · Water stations every 2.5 km
                </div>
              </div>
              <span
                style={{
                  backgroundColor: "var(--color-optimal-soft)",
                  color: "var(--color-optimal)",
                  fontSize: "10.5px",
                  fontWeight: 700,
                  padding: "4px 9px",
                  borderRadius: "9999px",
                }}
              >
                Verified
              </span>
            </div>
            <img
              src={routeMap}
              alt={`${race.name} official route map`}
              style={{
                width: "100%",
                height: "184px",
                objectFit: "cover",
                borderRadius: "14px",
                border: "1px solid var(--color-divider)",
              }}
            />
          </section>
        )}

        {/* 2-Column Bento: Race Fuel Strategy + Weather */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "10px" }}>
          <div className="gage-card" style={{ padding: "13px", display: "flex", flexDirection: "column", gap: "4px" }}>
            <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--color-brand)" }}>
              Fuel Strategy
            </span>
            <div style={{ fontSize: "13.5px", fontWeight: 800, color: "var(--color-ink)" }}>
              {distMeta.gels}
            </div>
            <div style={{ fontSize: "11px", color: "var(--color-ink-muted)" }}>
              D-3 carb-load 8g/kg
            </div>
          </div>

          <div className="gage-card" style={{ padding: "13px", display: "flex", flexDirection: "column", gap: "4px" }}>
            <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--color-optimal)" }}>
              Start Conditions
            </span>
            <div className="tabular-nums" style={{ fontSize: "13.5px", fontWeight: 800, color: "var(--color-ink)" }}>
              05:30 WIB · 24°C
            </div>
            <div style={{ fontSize: "11px", color: "var(--color-ink-muted)" }}>
              78% RH · Add electrolytes
            </div>
          </div>
        </div>

        {/* 16-Week Periodization Timeline */}
        <section className="gage-card" style={{ padding: "14px", display: "flex", flexDirection: "column", gap: "10px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "14px", fontWeight: 800 }}>16-Week Training Block</span>
            <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--color-brand)" }}>Week 6 active</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "6px" }}>
            {[
              { name: "Base", wks: "W1–W4", active: false, done: true },
              { name: "Build", wks: "W5–W10", active: true, done: false },
              { name: "Peak", wks: "W11–W13", active: false, done: false },
              { name: "Taper", wks: "W14–W16", active: false, done: false },
            ].map((phase) => (
              <div
                key={phase.name}
                style={{
                  padding: "9px 6px",
                  borderRadius: "12px",
                  textAlign: "center",
                  backgroundColor: phase.active
                    ? "var(--color-brand-soft)"
                    : phase.done
                    ? "var(--color-optimal-soft)"
                    : "var(--color-bg)",
                  border: phase.active ? "1px solid var(--color-brand)" : "1px solid var(--color-divider)",
                }}
              >
                <div
                  style={{
                    fontSize: "12px",
                    fontWeight: 800,
                    color: phase.active
                      ? "var(--color-brand)"
                      : phase.done
                      ? "var(--color-optimal)"
                      : "var(--color-ink)",
                  }}
                >
                  {phase.name}
                </div>
                <div className="tabular-nums" style={{ fontSize: "10px", color: "var(--color-ink-muted)", marginTop: "2px" }}>
                  {phase.wks}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Action CTA */}
        <button
          type="button"
          onClick={() => {
            onSetTargetRace(race.id);
            onClose();
          }}
          style={{
            width: "100%",
            minHeight: "48px",
            padding: "13px",
            borderRadius: "9999px",
            border: "none",
            backgroundColor: isTargetRace ? "var(--color-optimal)" : "var(--color-brand)",
            color: "#FFFFFF",
            fontSize: "14px",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          {isTargetRace
            ? `✓ Active Target (${selectedDist})`
            : `Set ${race.name} (${selectedDist}) as Target`}
        </button>
      </div>
    </div>
  );
}
