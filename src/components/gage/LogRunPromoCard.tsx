"use client";

import React from "react";
import { CameraIcon } from "./Icons";

interface LogRunPromoCardProps {
  onOpenLogRun: (mode: "ocr" | "manual") => void;
}

export function LogRunPromoCard({ onOpenLogRun }: LogRunPromoCardProps) {
  return (
    <section
      className="gage-card"
      style={{
        padding: "14px",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
        <div>
          <h2 style={{ margin: 0, fontSize: "15px", fontWeight: 800, color: "var(--color-ink)" }}>
            Log Completed Run
          </h2>
          <p style={{ margin: "2px 0 0", fontSize: "11.5px", color: "var(--color-ink-muted)" }}>
            Upload Garmin, Coros, Watch screenshot or log manually
          </p>
        </div>
        <span
          style={{
            backgroundColor: "var(--color-optimal-soft)",
            color: "var(--color-optimal)",
            fontSize: "10.5px",
            fontWeight: 700,
            padding: "4px 9px",
            borderRadius: "9999px",
            flexShrink: 0,
          }}
        >
          OCR Ready
        </span>
      </div>

      <div style={{ display: "flex", gap: "8px" }}>
        <button
          type="button"
          onClick={() => onOpenLogRun("ocr")}
          style={{
            flex: 1,
            minHeight: "44px",
            borderRadius: "14px",
            border: "none",
            backgroundColor: "var(--color-brand)",
            color: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            fontSize: "13px",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          <CameraIcon size={16} color="#FFFFFF" />
          <span>Upload Screenshot</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenLogRun("manual")}
          style={{
            minHeight: "44px",
            padding: "0 16px",
            borderRadius: "14px",
            border: "1px solid var(--color-border)",
            backgroundColor: "var(--color-surface-subtle)",
            color: "var(--color-ink)",
            fontSize: "13px",
            fontWeight: 700,
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          Manual
        </button>
      </div>
    </section>
  );
}
