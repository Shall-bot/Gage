"use client";

import React, { useState } from "react";
import { DECEMBER_CALENDAR, type WorkoutType } from "@/lib/mock/gage-data";
import { CameraIcon, WorkoutBadgeIcon } from "../Icons";

interface TrainingScreenProps {
  weeklyKm: number;
  weeklyTargetKm: number;
  onOpenLogRun: () => void;
}

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

export function TrainingScreen({
  weeklyKm,
  weeklyTargetKm,
  onOpenLogRun,
}: TrainingScreenProps) {
  const [selectedDay, setSelectedDay] = useState<number>(16);
  const pct = Math.min(100, Math.round((weeklyKm / weeklyTargetKm) * 100));
  const activeDayObj = DECEMBER_CALENDAR.find((d) => d.day === selectedDay);

  return (
    <div style={{ paddingBottom: "104px" }}>
      {/* Hero Header matching Figma 1:1 */}
      <section
        style={{
          position: "relative",
          padding: "20px 18px 28px",
          backgroundImage: "url(/images/mnrn_singosaren_morning.png)",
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
              "linear-gradient(180deg, rgba(18,15,13,0.42) 0%, rgba(18,15,13,0.65) 42%, rgba(18,15,13,0.90) 82%, rgba(18,15,13,0.97) 100%)",
          }}
        />
        <div style={{ position: "relative", zIndex: 1, marginTop: "8px", display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "10px" }}>
            <div>
              <div style={{ fontSize: "12px", fontWeight: 700, color: "#FDBA74" }}>
                Mangkunegaran Run · Week 6 of 16
              </div>
              <h1 style={{ margin: "2px 0 0", fontSize: "24px", fontWeight: 800, letterSpacing: "-0.02em" }}>
                Training Calendar
              </h1>
            </div>
            <button
              type="button"
              onClick={onOpenLogRun}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                minHeight: "42px",
                backgroundColor: "var(--color-brand)",
                color: "#FFFFFF",
                border: "1px solid rgba(255,255,255,0.22)",
                borderRadius: "9999px",
                padding: "9px 15px",
                fontSize: "12.5px",
                fontWeight: 700,
                cursor: "pointer",
                flexShrink: 0,
                boxShadow: "0 8px 20px rgba(217, 93, 57, 0.45)",
              }}
            >
              <CameraIcon size={15} color="#FFFFFF" />
              <span>+ Log Run</span>
            </button>
          </div>

          {/* Full-width frosted progress card matching Figma 1:1 */}
          <div
            style={{
              backgroundColor: "rgba(28, 25, 23, 0.56)",
              backdropFilter: "blur(10px)",
              border: "1px solid rgba(255, 255, 255, 0.20)",
              borderRadius: "16px",
              padding: "12px 14px",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <div>
                <span className="tabular-nums" style={{ fontSize: "20px", fontWeight: 800 }}>
                  {weeklyKm.toFixed(1)}
                </span>{" "}
                <span className="tabular-nums" style={{ fontSize: "12px", color: "#E7E5E4" }}>
                  / {weeklyTargetKm} km this week
                </span>
              </div>
              <span className="tabular-nums" style={{ fontSize: "12px", fontWeight: 700, color: "#FDBA74" }}>
                {pct}% goal
              </span>
            </div>
            <div
              style={{
                height: "6px",
                borderRadius: "9999px",
                backgroundColor: "rgba(255,255,255,0.18)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${pct}%`,
                  height: "100%",
                  backgroundColor: "var(--color-brand)",
                  borderRadius: "9999px",
                }}
              />
            </div>
          </div>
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
          gap: "14px",
        }}
      >
        {/* Eye-Catching Quick Log Run Banner */}
        <button
          type="button"
          onClick={onOpenLogRun}
          style={{
            width: "100%",
            minHeight: "56px",
            padding: "11px 14px",
            borderRadius: "18px",
            border: "1.5px dashed rgba(217, 93, 57, 0.5)",
            backgroundColor: "var(--color-brand-tint)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "10px",
            cursor: "pointer",
            textAlign: "left",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div
              style={{
                width: "38px",
                height: "38px",
                borderRadius: "12px",
                backgroundColor: "var(--color-brand)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <CameraIcon size={18} color="#FFFFFF" />
            </div>
            <div>
              <div style={{ fontSize: "13.5px", fontWeight: 800, color: "var(--color-ink)" }}>
                Finished a run? Log it here
              </div>
              <div style={{ fontSize: "11px", color: "var(--color-ink-muted)" }}>
                Upload watch screenshot (OCR) or enter manually
              </div>
            </div>
          </div>
          <span
            style={{
              backgroundColor: "var(--color-ink)",
              color: "#FFFFFF",
              fontSize: "11px",
              fontWeight: 700,
              padding: "6px 11px",
              borderRadius: "9999px",
              flexShrink: 0,
            }}
          >
            Add
          </span>
        </button>
        {/* Strava-style December 2026 Calendar matching Figma 1:1 */}
        <section className="gage-card" style={{ padding: "14px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <h2 style={{ margin: 0, fontSize: "15.5px", fontWeight: 800 }}>December 2026</h2>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
                backgroundColor: "var(--color-surface-subtle)",
                color: "var(--color-ink)",
                fontSize: "11px",
                fontWeight: 700,
                padding: "4px 10px",
                borderRadius: "9999px",
              }}
            >
              <span style={{ width: "6px", height: "6px", borderRadius: "9999px", backgroundColor: "var(--color-brand)" }} />
              12-day streak
            </span>
          </div>

          {/* Weekday labels */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", textAlign: "center", marginBottom: "6px" }}>
            {WEEKDAYS.map((d, idx) => (
              <span key={idx} style={{ fontSize: "11px", fontWeight: 600, color: "var(--color-ink-caption)" }}>
                {d}
              </span>
            ))}
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
              gap: "6px",
            }}
          >
            {DECEMBER_CALENDAR.slice(6, 27).map((item) => {
              const isSelected = item.day === selectedDay;
              const isRest = !item.type || item.type === "rest";
              return (
                <button
                  key={item.day}
                  type="button"
                  onClick={() => setSelectedDay(item.day)}
                  aria-label={`December ${item.day}, ${item.type || "rest"}`}
                  style={{
                    minHeight: "54px",
                    padding: "4px 0",
                    border: "none",
                    backgroundColor: "transparent",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "4px",
                    cursor: "pointer",
                  }}
                >
                  <span
                    className="tabular-nums"
                    style={{
                      fontSize: "10.5px",
                      fontWeight: isSelected ? 800 : 600,
                      color: isSelected ? "var(--color-brand)" : "var(--color-ink-muted)",
                    }}
                  >
                    {item.day}
                  </span>
                  <div
                    style={{
                      width: "34px",
                      height: "34px",
                      borderRadius: "9999px",
                      backgroundColor: isSelected
                        ? "var(--color-brand)"
                        : isRest
                        ? "var(--color-surface-subtle)"
                        : "#FFFFFF",
                      border: isSelected
                        ? "1.5px solid var(--color-brand)"
                        : isRest
                        ? "none"
                        : item.completed
                        ? "1.5px solid var(--color-ink)"
                        : "1px solid var(--color-border)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <WorkoutBadgeIcon
                      type={(item.type || "rest") as WorkoutType}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div
            style={{
              marginTop: "12px",
              paddingTop: "10px",
              borderTop: "1px solid var(--color-divider)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: "10.5px",
              color: "var(--color-ink-muted)",
              fontWeight: 600,
            }}
          >
            {(["easy", "tempo", "interval", "long", "rest"] as WorkoutType[]).map((t) => (
              <span key={t} style={{ display: "inline-flex", alignItems: "center", gap: "4px", textTransform: "capitalize" }}>
                <WorkoutBadgeIcon type={t} />
                {t}
              </span>
            ))}
          </div>

          {activeDayObj && (
            <div
              style={{
                marginTop: "10px",
                padding: "8px 12px",
                borderRadius: "12px",
                backgroundColor: "var(--color-bg)",
                display: "flex",
                justifyContent: "space-between",
                fontSize: "11.5px",
              }}
            >
              <span style={{ fontWeight: 700 }}>
                Dec {activeDayObj.day} · {(activeDayObj.type || "rest").toUpperCase()}
              </span>
              <span className="tabular-nums" style={{ color: "var(--color-ink-muted)", fontWeight: 600 }}>
                {activeDayObj.km ? `${activeDayObj.km} km planned` : "Active recovery"}
              </span>
            </div>
          )}
        </section>

        {/* Week 6 · Build Phase Menu */}
        <section className="gage-card" style={{ padding: "14px", display: "flex", flexDirection: "column", gap: "10px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ margin: 0, fontSize: "15px", fontWeight: 800 }}>
              Week 6 · Build Phase Menu
            </h2>
            <span className="tabular-nums" style={{ fontSize: "11.5px", color: "var(--color-ink-muted)", fontWeight: 600 }}>
              4 runs · 58 km
            </span>
          </div>

          {[
            { day: "Wed 16", title: "Progressive Tempo Run", detail: "10 km · Pace 5:05/km", type: "tempo" as const, tag: "Today", active: true },
            { day: "Thu 17", title: "6 × 800m Track Intervals", detail: "9.5 km · Pace 4:35/km", type: "interval" as const, tag: "Next", active: false },
            { day: "Fri 18", title: "Easy Aerobic Shakeout", detail: "6.5 km · HR < 142 bpm", type: "easy" as const, tag: "Planned", active: false },
          ].map((session, i) => (
            <div
              key={session.title}
              style={{
                paddingTop: i > 0 ? "10px" : "0",
                borderTop: i > 0 ? "1px solid var(--color-divider)" : "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "10px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "9999px",
                    backgroundColor: session.active ? "var(--color-brand-soft)" : "var(--color-surface-subtle)",
                    border: session.active ? "1px solid var(--color-brand)" : "none",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <WorkoutBadgeIcon type={session.type} />
                </div>
                <div>
                  <div style={{ fontSize: "13px", fontWeight: 700 }}>{session.title}</div>
                  <div className="tabular-nums" style={{ fontSize: "11px", color: "var(--color-ink-muted)" }}>
                    {session.day} · {session.detail}
                  </div>
                </div>
              </div>
              <span
                style={{
                  backgroundColor: session.active ? "var(--color-brand-soft)" : "var(--color-surface-subtle)",
                  color: session.active ? "var(--color-brand)" : "var(--color-ink-muted)",
                  fontSize: "10.5px",
                  fontWeight: 700,
                  padding: "5px 10px",
                  borderRadius: "9999px",
                  flexShrink: 0,
                }}
              >
                {session.tag}
              </span>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
