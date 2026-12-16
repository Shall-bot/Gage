"use client";

import React, { useRef, useState } from "react";
import type { WorkoutType } from "@/lib/mock/gage-data";
import { CameraIcon } from "../Icons";

export interface LoggedRunPayload {
  title: string;
  type: WorkoutType;
  distanceKm: number;
  durationMin: number;
  avgHr: number;
  source: "screenshot_ocr" | "manual";
}

interface LogRunSheetProps {
  initialMode?: "ocr" | "manual";
  onClose: () => void;
  onSaveRun: (run: LoggedRunPayload) => void;
}

const TYPES: { id: WorkoutType; label: string }[] = [
  { id: "easy", label: "Easy" },
  { id: "tempo", label: "Tempo" },
  { id: "interval", label: "Interval" },
  { id: "long", label: "Long" },
];

export function LogRunSheet({
  initialMode = "ocr",
  onClose,
  onSaveRun,
}: LogRunSheetProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<"ocr" | "manual">(initialMode);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [workoutType, setWorkoutType] = useState<WorkoutType>("tempo");
  const [distanceKm, setDistanceKm] = useState("10.0");
  const [durationMin, setDurationMin] = useState("51");
  const [avgHr, setAvgHr] = useState("154");
  const [notes, setNotes] = useState("");

  const distNum = Math.max(0.1, parseFloat(distanceKm) || 0);
  const durNum = Math.max(1, parseFloat(durationMin) || 0);
  const paceSecTotal = Math.round((durNum * 60) / distNum);
  const paceMin = Math.floor(paceSecTotal / 60);
  const paceSec = String(paceSecTotal % 60).padStart(2, "0");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(file));
    setFileName(file.name);
    // Simulated OCR pre-fill for Human-in-the-Loop verification
    setDistanceKm("8.4");
    setDurationMin("44");
    setAvgHr("151");
    setWorkoutType("easy");
  };

  const handleSampleOcr = () => {
    setFileName("garmin_forerunner_tempo.png");
    setPreviewUrl("/images/mnrn_singosaren_morning.png");
    setDistanceKm("10.0");
    setDurationMin("51");
    setAvgHr("156");
    setWorkoutType("tempo");
  };

  const handleSave = () => {
    const labelMap: Record<WorkoutType, string> = {
      easy: "Easy Run",
      tempo: "Tempo Run",
      interval: "Track Intervals",
      long: "Long Run",
      rest: "Recovery",
    };
    onSaveRun({
      title: notes.trim() || labelMap[workoutType],
      type: workoutType,
      distanceKm: Number(distNum.toFixed(1)),
      durationMin: Math.round(durNum),
      avgHr: parseInt(avgHr, 10) || 150,
      source: mode === "ocr" ? "screenshot_ocr" : "manual",
    });
    onClose();
  };

  return (
    <div style={{ minHeight: "100dvh", backgroundColor: "var(--color-bg)", padding: "18px 18px 32px", display: "flex", flexDirection: "column", gap: "14px" }}>
      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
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
            <h1 style={{ margin: 0, fontSize: "19px", fontWeight: 800 }}>Log Run</h1>
            <p style={{ margin: "2px 0 0", fontSize: "11.5px", color: "var(--color-ink-muted)" }}>
              Non-Strava OCR & Manual Verification
            </p>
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
          AI Eligible
        </span>
      </header>

      {/* Mode Switcher */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          gap: "6px",
          padding: "4px",
          backgroundColor: "var(--color-surface-subtle)",
          borderRadius: "9999px",
        }}
      >
        {[
          { id: "ocr" as const, label: "Screenshot OCR" },
          { id: "manual" as const, label: "Manual Entry" },
        ].map((tab) => {
          const active = tab.id === mode;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              style={{
                minHeight: "40px",
                borderRadius: "9999px",
                border: "none",
                backgroundColor: active ? "var(--color-ink)" : "transparent",
                color: active ? "#FFFFFF" : "var(--color-ink-muted)",
                fontSize: "12.5px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Screenshot Upload Dropzone (OCR Mode) */}
      {mode === "ocr" && (
        <section className="gage-card" style={{ padding: "14px", display: "flex", flexDirection: "column", gap: "10px" }}>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            style={{ display: "none" }}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            style={{
              width: "100%",
              minHeight: "104px",
              borderRadius: "16px",
              border: "1.5px dashed rgba(217, 93, 57, 0.55)",
              backgroundColor: "var(--color-brand-tint)",
              padding: "14px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              cursor: "pointer",
            }}
          >
            {previewUrl ? (
              <div style={{ display: "flex", alignItems: "center", gap: "12px", width: "100%" }}>
                <img
                  src={previewUrl}
                  alt="Uploaded workout screenshot"
                  style={{ width: "56px", height: "56px", borderRadius: "10px", objectFit: "cover" }}
                />
                <div style={{ textAlign: "left" }}>
                  <div style={{ fontSize: "13px", fontWeight: 700, color: "var(--color-ink)" }}>
                    {fileName}
                  </div>
                  <div style={{ fontSize: "11px", color: "var(--color-optimal)", fontWeight: 600 }}>
                    OCR extracted · Verify metrics below
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "12px",
                    backgroundColor: "var(--color-brand)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <CameraIcon size={18} />
                </div>
                <div style={{ fontSize: "13px", fontWeight: 700, color: "var(--color-ink)" }}>
                  Tap to upload workout screenshot
                </div>
                <div style={{ fontSize: "11px", color: "var(--color-ink-muted)" }}>
                  Garmin · Coros · Apple Watch · Strava image
                </div>
              </>
            )}
          </button>

          {!previewUrl && (
            <button
              type="button"
              onClick={handleSampleOcr}
              style={{
                minHeight: "38px",
                borderRadius: "9999px",
                border: "1px solid var(--color-border)",
                backgroundColor: "var(--color-surface)",
                color: "var(--color-ink)",
                fontSize: "12px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Try Sample Garmin Screenshot
            </button>
          )}
        </section>
      )}

      {/* Workout Type Pills */}
      <section className="gage-card" style={{ padding: "14px", display: "flex", flexDirection: "column", gap: "10px" }}>
        <div style={{ fontSize: "13.5px", fontWeight: 800 }}>Workout Type</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "6px" }}>
          {TYPES.map((t) => {
            const active = t.id === workoutType;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setWorkoutType(t.id)}
                style={{
                  minHeight: "40px",
                  borderRadius: "9999px",
                  border: active ? "1px solid var(--color-brand)" : "1px solid var(--color-border)",
                  backgroundColor: active ? "var(--color-brand)" : "var(--color-surface-subtle)",
                  color: active ? "#FFFFFF" : "var(--color-ink)",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* HITL Editable Metrics */}
      <section className="gage-card" style={{ padding: "14px", display: "flex", flexDirection: "column", gap: "10px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: "13.5px", fontWeight: 800 }}>Run Metrics</span>
          <span className="tabular-nums" style={{ fontSize: "12px", fontWeight: 700, color: "var(--color-brand)" }}>
            Avg Pace {paceMin}:{paceSec}/km
          </span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "8px" }}>
          <label style={{ backgroundColor: "var(--color-surface-subtle)", borderRadius: "12px", padding: "9px 10px" }}>
            <div style={{ fontSize: "10.5px", color: "var(--color-ink-caption)" }}>Distance (km)</div>
            <input
              type="number"
              step="0.1"
              value={distanceKm}
              onChange={(e) => setDistanceKm(e.target.value)}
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
          <label style={{ backgroundColor: "var(--color-surface-subtle)", borderRadius: "12px", padding: "9px 10px" }}>
            <div style={{ fontSize: "10.5px", color: "var(--color-ink-caption)" }}>Duration (min)</div>
            <input
              type="number"
              value={durationMin}
              onChange={(e) => setDurationMin(e.target.value)}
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
          <label style={{ backgroundColor: "var(--color-surface-subtle)", borderRadius: "12px", padding: "9px 10px" }}>
            <div style={{ fontSize: "10.5px", color: "var(--color-ink-caption)" }}>Avg HR (bpm)</div>
            <input
              type="number"
              value={avgHr}
              onChange={(e) => setAvgHr(e.target.value)}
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

        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Optional title (e.g. Manahan Morning Loop)"
          aria-label="Workout title or notes"
          style={{
            width: "100%",
            padding: "10px 12px",
            borderRadius: "12px",
            border: "1px solid var(--color-border)",
            backgroundColor: "var(--color-bg)",
            fontSize: "12.5px",
            color: "var(--color-ink)",
            outline: "none",
          }}
        />
      </section>

      <button
        type="button"
        onClick={handleSave}
        style={{
          width: "100%",
          minHeight: "48px",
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
        ✓ Save Run (+{distNum.toFixed(1)} km · {paceMin}:{paceSec}/km)
      </button>
    </div>
  );
}
