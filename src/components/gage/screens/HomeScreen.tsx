"use client";

import React from "react";
import type { TabId } from "@/lib/mock/gage-data";
import { WorkoutBadgeIcon } from "../Icons";
import { LogRunPromoCard } from "../LogRunPromoCard";

interface HomeScreenProps {
  bmi: number;
  bmiStatus: string;
  consumedKcal: number;
  dailyFuelKcal: number;
  waterL: number;
  weeklyKm: number;
  onNavigate: (tab: TabId) => void;
  onOpenBodyInput: () => void;
  onOpenLogRun: (mode: "ocr" | "manual") => void;
}

export function HomeScreen({
  bmi,
  bmiStatus,
  consumedKcal,
  dailyFuelKcal,
  waterL,
  onNavigate,
  onOpenBodyInput,
  onOpenLogRun,
}: HomeScreenProps) {
  const fuelPct = Math.min(100, Math.round((consumedKcal / dailyFuelKcal) * 100));

  return (
    <div style={{ paddingBottom: "104px" }}>
      {/* Hero Event Backdrop — 1:1 Figma Variasi B */}
      <section
        style={{
          position: "relative",
          minHeight: "430px",
          padding: "20px 18px 34px",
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
              "linear-gradient(180deg, rgba(18,15,13,0.34) 0%, rgba(18,15,13,0.48) 38%, rgba(18,15,13,0.88) 78%, rgba(18,15,13,0.98) 100%)",
          }}
        />

        {/* Top Header: Gagé + D-122 · Solo */}
        <header
          style={{
            position: "relative",
            zIndex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ fontSize: "22px", fontWeight: 800, letterSpacing: "-0.03em" }}>
            Gagé
          </div>
          <button
            type="button"
            onClick={() => onNavigate("events")}
            className="tabular-nums"
            style={{
              minHeight: "36px",
              padding: "6px 12px",
              borderRadius: "9999px",
              backgroundColor: "rgba(28, 25, 23, 0.56)",
              backdropFilter: "blur(8px)",
              border: "1px solid rgba(255,255,255,0.22)",
              color: "#FFFFFF",
              fontSize: "11.5px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            D-122 · Solo
          </button>
        </header>

        {/* Bottom Hero: Race Title + Readiness Ring */}
        <div
          style={{
            position: "relative",
            zIndex: 1,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: "12px",
          }}
        >
          <div>
            <div style={{ fontSize: "11.5px", color: "#E7E5E4", fontWeight: 500 }}>
              Apr 18, 2027 · Pura Mangkunegaran
            </div>
            <h1
              style={{
                margin: "4px 0 10px",
                fontSize: "27px",
                lineHeight: 1.1,
                fontWeight: 800,
                letterSpacing: "-0.02em",
              }}
            >
              Mangkunegaran
              <br />
              Run 2027
            </h1>
            <span
              style={{
                display: "inline-block",
                backgroundColor: "rgba(28, 25, 23, 0.72)",
                border: "1px solid rgba(255,255,255,0.18)",
                borderRadius: "9999px",
                padding: "5px 11px",
                fontSize: "11px",
                fontWeight: 600,
                color: "#F5F5F4",
              }}
            >
              Half Marathon · Target PB 1:48
            </span>
          </div>

          {/* Readiness Ring — 1:1 Figma SVG */}
          <div
            style={{
              position: "relative",
              width: "78px",
              height: "78px",
              borderRadius: "9999px",
              backgroundColor: "rgba(255, 255, 255, 0.10)",
              backdropFilter: "blur(10px)",
              WebkitBackdropFilter: "blur(10px)",
              border: "1px solid rgba(255, 255, 255, 0.20)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <svg
              width="70"
              height="70"
              viewBox="0 0 70 70"
              style={{ position: "absolute", inset: "3px", transform: "rotate(-90deg)" }}
            >
              <circle
                cx="35"
                cy="35"
                r="29"
                fill="none"
                stroke="rgba(255, 255, 255, 0.16)"
                strokeWidth="4.5"
              />
              <circle
                cx="35"
                cy="35"
                r="29"
                fill="none"
                stroke="#F4A261"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeDasharray={`${Math.round(0.84 * 2 * Math.PI * 29)} ${Math.round(2 * Math.PI * 29)}`}
              />
            </svg>
            <div
              style={{
                position: "relative",
                zIndex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <span className="tabular-nums" style={{ fontSize: "21px", fontWeight: 800, lineHeight: 1 }}>
                84
              </span>
              <span style={{ fontSize: "10.5px", fontWeight: 600, color: "#F4A261", marginTop: "2px" }}>
                Ready
              </span>
            </div>
          </div>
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
              width: "40px",
              height: "40px",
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

        {/* Dedicated Log Completed Run Section */}
        <LogRunPromoCard onOpenLogRun={onOpenLogRun} />
      </div>
    </div>
  );
}
