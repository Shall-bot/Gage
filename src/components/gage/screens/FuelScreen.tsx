"use client";

import React from "react";
import type { MealEntry } from "@/lib/mock/gage-data";
import { CameraIcon } from "../Icons";

interface FuelScreenProps {
  meals: MealEntry[];
  dailyFuelKcal: number;
  waterTargetL: number;
  waterCurrentL: number;
  bmi: number;
  bmiStatus: string;
  onAddWater: () => void;
  onOpenScanMeal: () => void;
  onOpenBodyInput: () => void;
}

export function FuelScreen({
  meals,
  dailyFuelKcal,
  waterTargetL,
  waterCurrentL,
  bmi,
  bmiStatus,
  onAddWater,
  onOpenScanMeal,
  onOpenBodyInput,
}: FuelScreenProps) {
  const totals = meals.reduce(
    (acc, m) => ({
      kcal: acc.kcal + m.kcal,
      protein: acc.protein + m.proteinG,
      carbs: acc.carbs + m.carbsG,
      fat: acc.fat + m.fatG,
    }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const pct = Math.min(100, Math.round((totals.kcal / dailyFuelKcal) * 100));
  const leftKcal = Math.max(0, dailyFuelKcal - totals.kcal);
  const totalMacroG = Math.max(1, totals.protein + totals.carbs + totals.fat);
  const pPct = Math.round((totals.protein / totalMacroG) * 100);
  const cPct = Math.round((totals.carbs / totalMacroG) * 100);
  const fPct = Math.max(0, 100 - pPct - cPct);
  const bmiMarkerPct = Math.min(96, Math.max(4, ((bmi - 15) / (30 - 15)) * 100));

  return (
    <div style={{ paddingBottom: "104px" }}>
      {/* Meal Hero Banner matching Figma 1:1 */}
      <section
        style={{
          position: "relative",
          minHeight: "205px",
          padding: "20px 18px 28px",
          backgroundImage: "url(/images/fuel_meal_hero.png)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          color: "#FFFFFF",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
        }}
      >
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
            <div style={{ fontSize: "12px", fontWeight: 700, color: "#FDBA74" }}>
              Mangkunegaran Run · Endurance Prep
            </div>
            <h1 style={{ margin: "2px 0 0", fontSize: "24px", fontWeight: 800, letterSpacing: "-0.02em" }}>
              Fuel & BMI
            </h1>
          </div>

          <button
            type="button"
            onClick={onOpenScanMeal}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "7px",
              minHeight: "42px",
              backgroundColor: "#FFFFFF",
              color: "#1C1917",
              border: "none",
              borderRadius: "9999px",
              padding: "9px 15px",
              fontSize: "12.5px",
              fontWeight: 700,
              cursor: "pointer",
              flexShrink: 0,
              boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
            }}
          >
            <CameraIcon color="#1C1917" size={15} />
            <span>Scan Meal</span>
          </button>
        </div>
      </section>

      {/* Curved Warm Paper Sheet */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          marginTop: "-16px",
          backgroundColor: "var(--color-bg)",
          borderTopLeftRadius: "24px",
          borderTopRightRadius: "24px",
          padding: "18px 18px 16px",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        {/* Daily Fuel · Today matching Figma 1:1 */}
        <section className="gage-card" style={{ padding: "14px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
            <div>
              <h2 style={{ margin: 0, fontSize: "15.5px", fontWeight: 800 }}>Daily Fuel · Today</h2>
              <div className="tabular-nums" style={{ fontSize: "11.5px", color: "var(--color-ink-muted)", marginTop: "2px" }}>
                {leftKcal.toLocaleString()} kcal left · Target {dailyFuelKcal.toLocaleString()} kcal
              </div>
            </div>
            <span
              className="tabular-nums"
              style={{
                backgroundColor: "var(--color-brand-soft)",
                color: "var(--color-brand)",
                fontSize: "11px",
                fontWeight: 700,
                padding: "4px 10px",
                borderRadius: "9999px",
                flexShrink: 0,
              }}
            >
              {pct}% met
            </span>
          </div>

          {/* 3-color Rounded-Cap SVG Macro Donut + 3 clean horizontal rows */}
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            {(() => {
              const r = 36;
              const circ = 2 * Math.PI * r;
              const gap = 15; // 9px rounded caps + 6px clean visual gap
              const pSlice = (pPct / 100) * circ;
              const cSlice = (cPct / 100) * circ;
              const fSlice = (fPct / 100) * circ;
              const pLen = Math.max(4, pSlice - gap);
              const cLen = Math.max(4, cSlice - gap);
              const fLen = Math.max(4, fSlice - gap);
              const pOff = -(gap / 2);
              const cOff = -(pSlice + gap / 2);
              const fOff = -(pSlice + cSlice + gap / 2);
              return (
                <div style={{ position: "relative", width: "88px", height: "88px", flexShrink: 0 }}>
                  <svg width="88" height="88" viewBox="0 0 88 88" style={{ transform: "rotate(-90deg)" }}>
                    <circle cx="44" cy="44" r={r} fill="none" stroke="#EFECE6" strokeWidth="9" />
                    <circle
                      cx="44"
                      cy="44"
                      r={r}
                      fill="none"
                      stroke="#2D6A4F"
                      strokeWidth="9"
                      strokeLinecap="round"
                      strokeDasharray={`${pLen} ${circ}`}
                      strokeDashoffset={pOff}
                    />
                    <circle
                      cx="44"
                      cy="44"
                      r={r}
                      fill="none"
                      stroke="#D95D39"
                      strokeWidth="9"
                      strokeLinecap="round"
                      strokeDasharray={`${cLen} ${circ}`}
                      strokeDashoffset={cOff}
                    />
                    <circle
                      cx="44"
                      cy="44"
                      r={r}
                      fill="none"
                      stroke="#D97706"
                      strokeWidth="9"
                      strokeLinecap="round"
                      strokeDasharray={`${fLen} ${circ}`}
                      strokeDashoffset={fOff}
                    />
                  </svg>
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <span className="tabular-nums" style={{ fontSize: "15.5px", fontWeight: 800, lineHeight: 1.1 }}>
                      {totals.kcal.toLocaleString()}
                    </span>
                    <span style={{ fontSize: "10px", color: "var(--color-ink-caption)" }}>kcal</span>
                  </div>
                </div>
              );
            })()}

            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "7px" }}>
              {[
                { label: "Protein", g: totals.protein, share: pPct, dot: "#2D6A4F" },
                { label: "Carbs", g: totals.carbs, share: cPct, dot: "#D95D39" },
                { label: "Fat", g: totals.fat, share: fPct, dot: "#D97706" },
              ].map((row) => (
                <div
                  key={row.label}
                  style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "12.5px" }}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "7px", color: "var(--color-ink-muted)", fontWeight: 600 }}>
                    <span style={{ width: "7px", height: "7px", borderRadius: "9999px", backgroundColor: row.dot }} />
                    {row.label}
                  </span>
                  <span className="tabular-nums" style={{ fontWeight: 800, color: "var(--color-ink)" }}>
                    {row.g}g{" "}
                    <span style={{ fontWeight: 500, color: "var(--color-ink-caption)", marginLeft: "4px" }}>
                      {row.share}%
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Hydration Row */}
          <div
            style={{
              marginTop: "12px",
              paddingTop: "10px",
              borderTop: "1px solid var(--color-divider)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "10px",
            }}
          >
            <div className="tabular-nums" style={{ fontSize: "12.5px", fontWeight: 700 }}>
              Hydration · {waterCurrentL.toFixed(1)} / {waterTargetL.toFixed(1)} L
            </div>
            <button
              type="button"
              onClick={onAddWater}
              style={{
                minHeight: "40px",
                backgroundColor: "var(--color-surface-subtle)",
                color: "var(--color-ink)",
                border: "none",
                borderRadius: "9999px",
                padding: "8px 15px",
                fontSize: "12px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              + 250 ml
            </button>
          </div>
        </section>

        {/* WHO Asia-Pacific BMI Card matching Figma 1:1 */}
        <section className="gage-card" style={{ padding: "14px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px" }}>
            <div>
              <div style={{ fontSize: "12px", color: "var(--color-ink-muted)", fontWeight: 600 }}>
                Body Mass Index (WHO Asia-Pacific)
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: "6px", marginTop: "4px" }}>
                <span className="tabular-nums" style={{ fontSize: "24px", fontWeight: 800 }}>
                  {bmi.toFixed(1)}
                </span>
                <span style={{ fontSize: "12px", color: "var(--color-ink-muted)", fontWeight: 500 }}>
                  kg/m² · {bmiStatus}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenBodyInput}
              style={{
                minHeight: "40px",
                backgroundColor: "var(--color-optimal-soft)",
                color: "var(--color-optimal)",
                border: "1px solid rgba(45, 106, 79, 0.22)",
                borderRadius: "9999px",
                padding: "8px 14px",
                fontSize: "12px",
                fontWeight: 700,
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              Edit Body
            </button>
          </div>

          <div style={{ position: "relative", marginTop: "12px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "23fr 30fr 14fr 33fr", gap: "3px", height: "7px" }}>
              <div style={{ backgroundColor: "#93C5FD", borderRadius: "9999px" }} />
              <div style={{ backgroundColor: "#34D399", borderRadius: "9999px" }} />
              <div style={{ backgroundColor: "#FBBF24", borderRadius: "9999px" }} />
              <div style={{ backgroundColor: "#F87171", borderRadius: "9999px" }} />
            </div>
            <div
              style={{
                position: "absolute",
                top: "-3.5px",
                left: `${bmiMarkerPct}%`,
                transform: "translateX(-50%)",
                width: "14px",
                height: "14px",
                borderRadius: "9999px",
                backgroundColor: "#1C1917",
                border: "2.5px solid #FFFFFF",
                boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
              }}
            />
          </div>
          <p style={{ margin: "10px 0 0", fontSize: "11px", color: "var(--color-ink-caption)" }}>
            Note: BMI excludes muscle mass · Tap Edit Body to recalculate.
          </p>
        </section>

        {/* Today's Meals matching Figma 1:1 */}
        <section className="gage-card" style={{ padding: "14px", display: "flex", flexDirection: "column", gap: "10px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ margin: 0, fontSize: "15px", fontWeight: 800 }}>Today&apos;s Meals</h2>
            <button
              type="button"
              onClick={onOpenScanMeal}
              style={{
                minHeight: "40px",
                backgroundColor: "var(--color-ink)",
                border: "none",
                borderRadius: "9999px",
                padding: "8px 14px",
                color: "#FFFFFF",
                fontSize: "12px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              + Log Meal
            </button>
          </div>

          <div
            style={{
              backgroundColor: "var(--color-brand-tint)",
              color: "var(--color-brand)",
              fontSize: "11.5px",
              fontWeight: 600,
              padding: "9px 12px",
              borderRadius: "12px",
            }}
          >
            Carbs fit today&apos;s Tempo run · Add 400 ml electrolytes.
          </div>

          {meals.map((meal, idx) => (
            <div
              key={meal.id}
              style={{
                paddingTop: idx > 0 ? "8px" : "2px",
                borderTop: idx > 0 ? "1px solid var(--color-divider)" : "none",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "10px",
              }}
            >
              <span style={{ fontSize: "12.5px", fontWeight: 600, color: "var(--color-ink)" }}>
                {meal.slot} · {meal.name}
              </span>
              <span className="tabular-nums" style={{ fontSize: "12.5px", fontWeight: 700, color: "var(--color-ink-muted)", flexShrink: 0 }}>
                {meal.kcal} kcal
              </span>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
