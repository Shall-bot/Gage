"use client";

import React, { useState } from "react";
import {
  INDONESIAN_FOOD_PRESETS,
  type MealEntry,
  type MealSlot,
} from "@/lib/mock/gage-data";

interface ScanMealSheetProps {
  onClose: () => void;
  onSaveMeal: (meal: MealEntry) => void;
}

const SLOTS: MealSlot[] = ["Breakfast", "Lunch", "Dinner", "Snack"];
const PORTIONS = [
  { label: "0.5× Half", mult: 0.5 },
  { label: "1× Bowl", mult: 1.0 },
  { label: "1.5× Large", mult: 1.5 },
  { label: "2× Double", mult: 2.0 },
];

export function ScanMealSheet({ onClose, onSaveMeal }: ScanMealSheetProps) {
  const [slot, setSlot] = useState<MealSlot>("Lunch");
  const [portionMult, setPortionMult] = useState<number>(1.0);
  const [search, setSearch] = useState("");
  const [selectedPreset, setSelectedPreset] = useState(INDONESIAN_FOOD_PRESETS[0]);

  const kcal = Math.round(selectedPreset.kcal * portionMult);
  const proteinG = Math.round(selectedPreset.proteinG * portionMult);
  const carbsG = Math.round(selectedPreset.carbsG * portionMult);
  const fatG = Math.round(selectedPreset.fatG * portionMult);
  const grams = Math.round(selectedPreset.grams * portionMult);

  const matchingPresets = INDONESIAN_FOOD_PRESETS.filter((p) =>
    p.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  const handleSave = () => {
    onSaveMeal({
      id: `meal-${Date.now()}`,
      name: selectedPreset.name,
      slot,
      time: "Now",
      kcal,
      proteinG,
      carbsG,
      fatG,
      grams,
    });
    onClose();
  };

  return (
    <div style={{ minHeight: "100dvh", backgroundColor: "var(--color-bg)", paddingBottom: "28px" }}>
      {/* Camera Preview Header */}
      <div
        style={{
          position: "relative",
          height: "235px",
          backgroundImage: "url(/images/fuel_meal_hero.png)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          padding: "16px 18px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <button
            type="button"
            onClick={onClose}
            aria-label="Back to Fuel"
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
          <span
            style={{
              backgroundColor: "rgba(255,255,255,0.92)",
              color: "#1C1917",
              fontSize: "11.5px",
              fontWeight: 700,
              padding: "6px 12px",
              borderRadius: "9999px",
            }}
          >
            Retake Photo
          </span>
        </div>

        {/* Scan Reticle */}
        <div
          style={{
            margin: "0 auto",
            width: "168px",
            height: "130px",
            border: "2px dashed rgba(255,255,255,0.55)",
            borderRadius: "20px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            color: "#FAF9F6",
            textAlign: "center",
            padding: "10px",
          }}
        >
          <div style={{ fontSize: "12px", fontWeight: 700 }}>Meal Vision Ready</div>
          <div style={{ fontSize: "10.5px", color: "#D6D3D1", marginTop: "3px" }}>
            {selectedPreset.name}
          </div>
        </div>
        <div />
      </div>

      {/* Curved Detail Sheet */}
      <div
        style={{
          marginTop: "-22px",
          position: "relative",
          zIndex: 2,
          backgroundColor: "var(--color-bg)",
          borderTopLeftRadius: "26px",
          borderTopRightRadius: "26px",
          padding: "20px 18px",
          display: "flex",
          flexDirection: "column",
          gap: "14px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px" }}>
          <div>
            <h1 style={{ margin: 0, fontSize: "19px", fontWeight: 800 }}>{selectedPreset.name}</h1>
            <p style={{ margin: "2px 0 0", fontSize: "12px", color: "var(--color-ink-muted)" }}>
              Detected from photo · Edit portion below
            </p>
          </div>
          <span
            style={{
              backgroundColor: "var(--color-ink)",
              color: "#FFFFFF",
              fontSize: "11px",
              fontWeight: 700,
              padding: "5px 10px",
              borderRadius: "9999px",
              flexShrink: 0,
            }}
          >
            94% match
          </span>
        </div>

        {/* Meal Slots */}
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {SLOTS.map((s) => {
            const active = s === slot;
            return (
              <button
                key={s}
                type="button"
                onClick={() => setSlot(s)}
                style={{
                  minHeight: "40px",
                  padding: "8px 15px",
                  borderRadius: "9999px",
                  border: active ? "1px solid var(--color-brand)" : "1px solid var(--color-border)",
                  backgroundColor: active ? "var(--color-brand)" : "var(--color-surface)",
                  color: active ? "#FFFFFF" : "var(--color-ink-muted)",
                  fontSize: "12.5px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {s}
              </button>
            );
          })}
        </div>

        {/* Portion Size */}
        <div className="gage-card" style={{ padding: "14px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
            <span style={{ fontSize: "13px", fontWeight: 700 }}>Portion Size</span>
            <span className="tabular-nums" style={{ fontSize: "13px", fontWeight: 700, color: "var(--color-brand)" }}>
              {grams}g · {kcal} kcal
            </span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "6px" }}>
            {PORTIONS.map((p) => {
              const active = p.mult === portionMult;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setPortionMult(p.mult)}
                  style={{
                    minHeight: "42px",
                    padding: "10px 6px",
                    borderRadius: "9999px",
                    border: "none",
                    backgroundColor: active ? "var(--color-ink)" : "var(--color-surface-subtle)",
                    color: active ? "#FFFFFF" : "var(--color-ink)",
                    fontSize: "11.5px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Macro Breakdown */}
        <div
          className="gage-card"
          style={{
            padding: "13px 14px",
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
            textAlign: "center",
            gap: "6px",
          }}
        >
          {[
            { lbl: "Calories", val: `${kcal} kcal`, color: "var(--color-ink)" },
            { lbl: "Protein", val: `${proteinG}g`, color: "var(--color-optimal)" },
            { lbl: "Carbs", val: `${carbsG}g`, color: "var(--color-brand)" },
            { lbl: "Fat", val: `${fatG}g`, color: "#B45309" },
          ].map((m) => (
            <div key={m.lbl}>
              <div style={{ fontSize: "11px", color: "var(--color-ink-caption)" }}>{m.lbl}</div>
              <div className="tabular-nums" style={{ fontSize: "14px", fontWeight: 800, color: m.color }}>
                {m.val}
              </div>
            </div>
          ))}
        </div>

        {/* Manual Indonesian Food Search */}
        <div className="gage-card" style={{ padding: "11px 13px" }}>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Wrong item? Search Indonesian foods..."
            aria-label="Search Indonesian foods"
            style={{
              width: "100%",
              border: "none",
              outline: "none",
              backgroundColor: "transparent",
              fontSize: "13px",
              color: "var(--color-ink)",
            }}
          />
          {search.trim().length > 0 && (
            <div style={{ marginTop: "8px", display: "flex", flexDirection: "column", gap: "6px" }}>
              {matchingPresets.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => {
                    setSelectedPreset(p);
                    setSearch("");
                  }}
                  style={{
                    textAlign: "left",
                    padding: "7px 10px",
                    borderRadius: "10px",
                    border: "1px solid var(--color-divider)",
                    backgroundColor: "var(--color-bg)",
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {p.name} ({p.kcal} kcal)
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleSave}
          style={{
            width: "100%",
            padding: "14px",
            borderRadius: "9999px",
            border: "none",
            backgroundColor: "var(--color-ink)",
            color: "#FFFFFF",
            fontSize: "14px",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          ✓ Save to {slot} ({kcal} kcal)
        </button>
      </div>
    </div>
  );
}
