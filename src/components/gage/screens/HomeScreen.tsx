"use client";

import React from "react";
import type { TabId } from "@/lib/mock/gage-data";
import { WorkoutBadgeIcon } from "../Icons";

interface HomeScreenProps {
  bmi: number;
  bmiStatus: string;
  consumedKcal: number;
  dailyFuelKcal: number;
  waterL: number;
  weeklyKm: number;
  onNavigate: (tab: TabId) => void;
  onOpenBodyInput: () => void;
}

export function HomeScreen({
  bmi,
  bmiStatus,
  consumedKcal,
  dailyFuelKcal,
  waterL,
  weeklyKm,
  onNavigate,
  onOpenBodyInput,
}: HomeScreenProps) {
  const fuelPct = Math.min(100, Math.round((consumedKcal / dailyFuelKcal) * 100));

  return (
    <div style={{ paddingBottom: "98px" }}>
      {/* Hero Event Backdrop */}
      <section
        style={{
          position: "relative",
          minHeight: "390px",
          padding: "18px 18px 28px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundImage: "url(/images/mnrn_diponegoro_hero.png)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          color: "#FFFFFF",
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(18,15,13,0.42) 0%, rgba(18,15,13,0.58) 38%, rgba(18,15,13,0.88) 78%, rgba(18,15,13,0.97) 100%)",
          }}
        />

        {/* Top Header */}
        <header
          style={{
            position: "relative",
            zIndex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div style={{ fontSize: "22px", fontWeight: 800, letterSpacing: "-0.03em" }}>
              Gagé
            </div>
            <div style={{ fontSize: "12px", color: "#E7E5E4", fontWeight: 500 }}>
              D-122 · Solo Half Marathon
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("account")}
            aria-label="Open Haidar Account"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              minHeight: "42px",
              padding: "4px 12px 4px 5px",
              borderRadius: "9999px",
              backgroundColor: "rgba(255,255,255,0.16)",
              border: "1px solid rgba(255,255,255,0.28)",
              color: "#FFFFFF",
              cursor: "pointer",
            }}
          >
            <img
              src="/images/haidar_avatar.jpg"
              alt="Haidar"
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "9999px",
                objectFit: "cover",
              }}
            />
            <span style={{ fontSize: "12.5px", fontWeight: 600 }}>Haidar</span>
          </button>
        </header>

        {/* Center Readiness Ring + Target */}
        <div
          style={{
            position: "relative",
            zIndex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: "24px",
            marginBottom: "18px",
          }}
        >
          <div>
            <div style={{ fontSize: "12px", color: "#FDBA74", fontWeight: 700 }}>
              Mangkunegaran Run 2027
            </div>
            <h1
              style={{
                margin: "4px 0 6px",
                fontSize: "26px",
                lineHeight: 1.15,
                fontWeight: 800,
                letterSpacing: "-0.02em",
              }}
            >
              Race Readiness
            </h1>
            <p style={{ margin: 0, fontSize: "12.5px", color: "#D6D3D1" }}>
              HR recovery optimal · Fuel 75% met
            </p>
          </div>

          {/* Readiness Ring */}
          <div
            style={{
              position: "relative",
              width: "76px",
              height: "76px",
              borderRadius: "9999px",
              background:
                "conic-gradient(#D95D39 0deg 302deg, rgba(255,255,255,0.18) 302deg 360deg)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <div
              style={{
                width: "62px",
                height: "62px",
                borderRadius: "9999px",
                backgroundColor: "#161311",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <span className="tabular-nums" style={{ fontSize: "20px", fontWeight: 800, lineHeight: 1 }}>
                84
              </span>
              <span style={{ fontSize: "10px", fontWeight: 600, color: "#86EFAC" }}>
                Ready
              </span>
            </div>
          </div>
        </div>

        {/* 3 White Telemetry Pills */}
        <div
          style={{
            position: "relative",
            zIndex: 1,
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gap: "8px",
          }}
        >
          {[
            { val: "5:12/km", lbl: "Avg Pace" },
            { val: "154 bpm", lbl: "Avg HR" },
            { val: `${weeklyKm.toFixed(1)} km`, lbl: "Weekly Vol" },
          ].map((stat) => (
            <div
              key={stat.lbl}
              style={{
                backgroundColor: "#FFFFFF",
                color: "var(--color-ink)",
                borderRadius: "14px",
                padding: "10px 11px",
              }}
            >
              <div className="tabular-nums" style={{ fontSize: "14px", fontWeight: 800 }}>
                {stat.val}
              </div>
              <div style={{ fontSize: "10.5px", color: "var(--color-ink-muted)", fontWeight: 500 }}>
                {stat.lbl}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Curved Warm Paper Content Sheet */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          marginTop: "-18px",
          backgroundColor: "var(--color-bg)",
          borderTopLeftRadius: "26px",
          borderTopRightRadius: "26px",
          padding: "20px 18px 16px",
          display: "flex",
          flexDirection: "column",
          gap: "14px",
        }}
      >
        {/* Today's Workout */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <h2 style={{ margin: 0, fontSize: "16px", fontWeight: 800, letterSpacing: "-0.01em" }}>
            Today&apos;s Workout
          </h2>
          <span
            style={{
              backgroundColor: "var(--color-optimal-soft)",
              color: "var(--color-optimal)",
              fontSize: "11px",
              fontWeight: 700,
              padding: "4px 10px",
              borderRadius: "9999px",
            }}
          >
            Build · Week 6
          </span>
        </div>

        <button
          type="button"
          onClick={() => onNavigate("training")}
          className="gage-card"
          style={{
            width: "100%",
            padding: "14px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            cursor: "pointer",
            textAlign: "left",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                width: "42px",
                height: "42px",
                borderRadius: "9999px",
                backgroundColor: "var(--color-surface-subtle)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <WorkoutBadgeIcon type="tempo" />
            </div>
            <div>
              <div style={{ fontSize: "15px", fontWeight: 700, color: "var(--color-ink)" }}>
                Progressive Tempo Run
              </div>
              <div className="tabular-nums" style={{ fontSize: "12px", color: "var(--color-ink-muted)", marginTop: "2px" }}>
                10 km · 52 min · Pace 5:05/km
              </div>
            </div>
          </div>
          <div
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "9999px",
              backgroundColor: "var(--color-ink)",
              color: "#FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "12px",
              flexShrink: 0,
            }}
          >
            ▶
          </div>
        </button>

        {/* 2-Column Fuel & BMI Bento */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: "10px",
          }}
        >
          <button
            type="button"
            onClick={() => onNavigate("fuel")}
            className="gage-card"
            style={{
              padding: "14px",
              textAlign: "left",
              cursor: "pointer",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: "10px",
            }}
          >
            <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--color-ink-muted)" }}>
              Fuel
            </div>
            <div>
              <div className="tabular-nums" style={{ fontSize: "18px", fontWeight: 800, color: "var(--color-ink)" }}>
                {consumedKcal.toLocaleString()}{" "}
                <span style={{ fontSize: "11.5px", fontWeight: 500, color: "var(--color-ink-caption)" }}>
                  / {dailyFuelKcal.toLocaleString()} kcal
                </span>
              </div>
              <div
                style={{
                  marginTop: "8px",
                  height: "6px",
                  borderRadius: "9999px",
                  backgroundColor: "var(--color-divider)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${fuelPct}%`,
                    height: "100%",
                    backgroundColor: "var(--color-brand)",
                    borderRadius: "9999px",
                  }}
                />
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenBodyInput}
            className="gage-card"
            style={{
              padding: "14px",
              textAlign: "left",
              cursor: "pointer",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: "8px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "4px" }}>
              <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--color-ink-muted)" }}>
                BMI · Water
              </span>
              <span
                style={{
                  backgroundColor: "var(--color-optimal-soft)",
                  color: "var(--color-optimal)",
                  fontSize: "10px",
                  fontWeight: 700,
                  padding: "2px 7px",
                  borderRadius: "9999px",
                }}
              >
                {bmiStatus}
              </span>
            </div>
            <div>
              <div className="tabular-nums" style={{ fontSize: "18px", fontWeight: 800, color: "var(--color-ink)" }}>
                {bmi.toFixed(1)}{" "}
                <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--color-optimal)" }}>
                  · 2.1/{waterL}L
                </span>
              </div>
              <div style={{ fontSize: "11px", color: "var(--color-ink-caption)", marginTop: "2px" }}>
                WHO Asia-Pacific
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
