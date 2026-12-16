"use client";

import React, { useState } from "react";
import {
  calculateClinicalMetrics,
  type AthleteBodyState,
} from "@/lib/mock/gage-data";

interface BodyProfileSheetProps {
  initialBody: AthleteBodyState;
  onClose: () => void;
  onSaveBody: (next: AthleteBodyState) => void;
}

export function BodyProfileSheet({
  initialBody,
  onClose,
  onSaveBody,
}: BodyProfileSheetProps) {
  const [body, setBody] = useState<AthleteBodyState>(initialBody);
  const metrics = calculateClinicalMetrics(body);

  return (
    <div style={{ minHeight: "100dvh", backgroundColor: "var(--color-bg)", padding: "18px 18px 32px", display: "flex", flexDirection: "column", gap: "14px" }}>
      <header style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <button
          type="button"
          onClick={onClose}
          aria-label="Back"
          style={{
            width: "44px",
            height: "44px",
            borderRadius: "9999px",
            border: "1px solid var(--color-border)",
            backgroundColor: "var(--color-surface)",
            color: "var(--color-ink)",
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
        <div>
          <h1 style={{ margin: 0, fontSize: "19px", fontWeight: 800 }}>Body & Clinical Profile</h1>
          <p style={{ margin: "2px 0 0", fontSize: "11.5px", color: "var(--color-ink-muted)" }}>
            WHO Asia-Pacific BMI · Mifflin–St Jeor TDEE
          </p>
        </div>
      </header>

      {/* Height & Weight Steppers */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "10px" }}>
        <div className="gage-card" style={{ padding: "14px" }}>
          <div style={{ fontSize: "12px", color: "var(--color-ink-muted)", fontWeight: 600 }}>Height</div>
          <div className="tabular-nums" style={{ fontSize: "24px", fontWeight: 800, margin: "6px 0 10px" }}>
            {body.heightCm} <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--color-ink-muted)" }}>cm</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <button
              type="button"
              onClick={() => setBody((b) => ({ ...b, heightCm: Math.max(130, b.heightCm - 1) }))}
              aria-label="Decrease height"
              style={{
                width: "42px",
                height: "42px",
                borderRadius: "9999px",
                border: "none",
                backgroundColor: "var(--color-surface-subtle)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M5 12H19" stroke="#1C1917" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
            </button>
            <span style={{ fontSize: "11px", color: "var(--color-ink-caption)" }}>Tap to edit</span>
            <button
              type="button"
              onClick={() => setBody((b) => ({ ...b, heightCm: Math.min(220, b.heightCm + 1) }))}
              aria-label="Increase height"
              style={{
                width: "42px",
                height: "42px",
                borderRadius: "9999px",
                border: "none",
                backgroundColor: "var(--color-ink)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M12 5V19M5 12H19" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>

        <div className="gage-card" style={{ padding: "14px" }}>
          <div style={{ fontSize: "12px", color: "var(--color-ink-muted)", fontWeight: 600 }}>Weight</div>
          <div className="tabular-nums" style={{ fontSize: "24px", fontWeight: 800, margin: "6px 0 10px" }}>
            {body.weightKg.toFixed(1)}{" "}
            <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--color-ink-muted)" }}>kg</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <button
              type="button"
              onClick={() => setBody((b) => ({ ...b, weightKg: Math.max(35, Number((b.weightKg - 0.5).toFixed(1))) }))}
              aria-label="Decrease weight"
              style={{
                width: "42px",
                height: "42px",
                borderRadius: "9999px",
                border: "none",
                backgroundColor: "var(--color-surface-subtle)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M5 12H19" stroke="#1C1917" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
            </button>
            <span style={{ fontSize: "11px", color: "var(--color-ink-caption)" }}>Tap to edit</span>
            <button
              type="button"
              onClick={() => setBody((b) => ({ ...b, weightKg: Math.min(160, Number((b.weightKg + 0.5).toFixed(1))) }))}
              aria-label="Increase weight"
              style={{
                width: "42px",
                height: "42px",
                borderRadius: "9999px",
                border: "none",
                backgroundColor: "var(--color-ink)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M12 5V19M5 12H19" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Personal Metrics */}
      <div className="gage-card" style={{ padding: "14px", display: "flex", flexDirection: "column", gap: "12px" }}>
        <div style={{ fontSize: "14px", fontWeight: 800 }}>Personal Metrics</div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: "13px", color: "var(--color-ink-muted)" }}>Biological Sex</span>
          <div style={{ display: "flex", gap: "6px" }}>
            {(["male", "female"] as const).map((sex) => {
              const active = body.sex === sex;
              return (
                <button
                  key={sex}
                  type="button"
                  onClick={() => setBody((b) => ({ ...b, sex }))}
                  style={{
                    minHeight: "40px",
                    padding: "8px 16px",
                    borderRadius: "9999px",
                    border: "none",
                    backgroundColor: active ? "var(--color-ink)" : "var(--color-surface-subtle)",
                    color: active ? "#FFFFFF" : "var(--color-ink-muted)",
                    fontSize: "12.5px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {sex === "male" ? "Male" : "Female"}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "10px" }}>
          <label style={{ backgroundColor: "var(--color-surface-subtle)", borderRadius: "12px", padding: "10px 12px" }}>
            <div style={{ fontSize: "11px", color: "var(--color-ink-caption)" }}>Age (years)</div>
            <input
              type="number"
              value={body.age}
              min={14}
              max={90}
              onChange={(e) => setBody((b) => ({ ...b, age: Number(e.target.value) || 24 }))}
              className="tabular-nums"
              style={{
                width: "100%",
                border: "none",
                backgroundColor: "transparent",
                fontSize: "15px",
                fontWeight: 800,
                color: "var(--color-ink)",
                outline: "none",
                marginTop: "2px",
              }}
            />
          </label>
          <label style={{ backgroundColor: "var(--color-surface-subtle)", borderRadius: "12px", padding: "10px 12px" }}>
            <div style={{ fontSize: "11px", color: "var(--color-ink-caption)" }}>Waist (cm)</div>
            <input
              type="number"
              value={body.waistCm}
              min={50}
              max={150}
              onChange={(e) => setBody((b) => ({ ...b, waistCm: Number(e.target.value) || 76 }))}
              className="tabular-nums"
              style={{
                width: "100%",
                border: "none",
                backgroundColor: "transparent",
                fontSize: "15px",
                fontWeight: 800,
                color: "var(--color-ink)",
                outline: "none",
                marginTop: "2px",
              }}
            />
          </label>
        </div>
      </div>

      {/* Training Goal & Load */}
      <div className="gage-card" style={{ padding: "14px", display: "flex", flexDirection: "column", gap: "10px" }}>
        <div style={{ fontSize: "14px", fontWeight: 800 }}>Training Goal & Load</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "8px" }}>
          {[
            { id: "target_pb" as const, title: "Target PB", sub: "5 runs/wk · High" },
            { id: "finish_strong" as const, title: "Finish Strong", sub: "3–4 runs/wk" },
          ].map((g) => {
            const active = body.goalMode === g.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setBody((b) => ({ ...b, goalMode: g.id }))}
                style={{
                  textAlign: "left",
                  padding: "11px 12px",
                  borderRadius: "14px",
                  border: active ? "1.5px solid var(--color-brand)" : "1px solid var(--color-border)",
                  backgroundColor: active ? "var(--color-brand-tint)" : "var(--color-surface-subtle)",
                  cursor: "pointer",
                }}
              >
                <div style={{ fontSize: "13px", fontWeight: 700, color: active ? "var(--color-brand)" : "var(--color-ink)" }}>
                  {g.title}
                </div>
                <div style={{ fontSize: "11px", color: "var(--color-ink-muted)", marginTop: "2px" }}>{g.sub}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Clinical Calculation */}
      <div
        style={{
          backgroundColor: "var(--color-ink)",
          color: "#FFFFFF",
          borderRadius: "20px",
          padding: "16px",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: "13px", fontWeight: 700, color: "#E7E5E4" }}>Live Calculation</span>
          <span
            style={{
              backgroundColor: "var(--color-optimal)",
              color: "#FFFFFF",
              fontSize: "11px",
              fontWeight: 700,
              padding: "3px 10px",
              borderRadius: "9999px",
            }}
          >
            {metrics.bmiStatus} BMI
          </span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "8px" }}>
          {[
            { lbl: "BMI", val: metrics.bmi.toFixed(1) },
            { lbl: "BMR", val: `${metrics.bmr.toLocaleString()} kcal` },
            { lbl: "Daily Fuel", val: `${metrics.dailyFuelKcal.toLocaleString()} kcal` },
            { lbl: "Water", val: `${metrics.waterL} L` },
          ].map((m) => (
            <div key={m.lbl}>
              <div style={{ fontSize: "10.5px", color: "#A8A29E" }}>{m.lbl}</div>
              <div className="tabular-nums" style={{ fontSize: "13px", fontWeight: 800, marginTop: "2px" }}>
                {m.val}
              </div>
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          onSaveBody(body);
          onClose();
        }}
        style={{
          width: "100%",
          padding: "14px",
          borderRadius: "9999px",
          border: "none",
          backgroundColor: "var(--color-brand)",
          color: "#FFFFFF",
          fontSize: "14px",
          fontWeight: 700,
          cursor: "pointer",
        }}
      >
        Save Profile & Recalculate
      </button>
    </div>
  );
}
