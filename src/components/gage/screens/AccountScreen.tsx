"use client";

import React, { useRef, useState } from "react";
import { CameraIcon, EcgIcon, ShoeIcon } from "../Icons";

interface AccountScreenProps {
  bmi: number;
  bmiStatus: string;
  weeklyKm: number;
  onAddWorkoutKm: (km: number, label: string) => void;
  onOpenBodyInput: () => void;
}

export function AccountScreen({
  bmi,
  bmiStatus,
  weeklyKm,
  onAddWorkoutKm,
  onOpenBodyInput,
}: AccountScreenProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [lastImport, setLastImport] = useState("Last: Tempo · 10.0 km · 5:05/km");
  const [lastTime, setLastTime] = useState("Today 07:12");
  const [checklistDone, setChecklistDone] = useState(4);
  const [manualOpen, setManualOpen] = useState(false);
  const [manualKm, setManualKm] = useState("6.5");
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const weeks = [
    { w: "W1", km: 36, active: false },
    { w: "W2", km: 41, active: false },
    { w: "W3", km: 45, active: false },
    { w: "W4", km: 48, active: false },
    { w: "W5", km: 52, active: false },
    { w: "W6", km: weeklyKm, active: true },
  ];

  const handleScreenshotPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onAddWorkoutKm(5.0, "OCR Run");
    setLastImport(`OCR: ${file.name.slice(0, 18)} · +5.0 km`);
    setLastTime("Just now");
  };

  const handleManualSave = () => {
    const parsed = parseFloat(manualKm);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    onAddWorkoutKm(parsed, "Manual Run");
    setLastImport(`Manual: Easy Run · ${parsed.toFixed(1)} km`);
    setLastTime("Just now");
    setManualOpen(false);
  };

  const handleFhirExport = () => {
    const bundle = {
      resourceType: "Bundle",
      type: "collection",
      entry: [
        {
          resource: {
            resourceType: "Observation",
            code: { text: "Body Mass Index (WHO Asia-Pacific)" },
            valueQuantity: { value: bmi, unit: "kg/m2" },
          },
        },
        {
          resource: {
            resourceType: "Observation",
            code: { text: "Weekly Running Volume" },
            valueQuantity: { value: weeklyKm, unit: "km" },
          },
        },
      ],
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "gage-fhir-r4-bundle.json";
    a.click();
    URL.revokeObjectURL(url);
    setExportNotice("HL7 FHIR R4 JSON downloaded");
    setTimeout(() => setExportNotice(null), 2500);
  };

  return (
    <div style={{ paddingBottom: "98px" }}>
      {/* Athlete Passport Hero */}
      <section
        style={{
          position: "relative",
          padding: "20px 18px 28px",
          backgroundImage: "url(/images/borobudur_campaign.png)",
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
              "linear-gradient(180deg, rgba(18,15,13,0.48) 0%, rgba(18,15,13,0.68) 45%, rgba(18,15,13,0.90) 80%, rgba(18,15,13,0.97) 100%)",
          }}
        />

        <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", gap: "14px", marginTop: "6px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <img
                src="/images/haidar_avatar.jpg"
                alt="Haidar profile portrait"
                style={{
                  width: "52px",
                  height: "52px",
                  borderRadius: "9999px",
                  objectFit: "cover",
                  border: "2px solid var(--color-brand)",
                  flexShrink: 0,
                }}
              />
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <h1 style={{ margin: 0, fontSize: "22px", fontWeight: 800 }}>Haidar</h1>
                  <span
                    style={{
                      backgroundColor: "var(--color-optimal)",
                      color: "#ECFDF5",
                      fontSize: "10px",
                      fontWeight: 700,
                      padding: "2px 7px",
                      borderRadius: "9999px",
                    }}
                  >
                    6w streak
                  </span>
                </div>
                <div className="tabular-nums" style={{ fontSize: "11.5px", color: "#E7E5E4", marginTop: "2px" }}>
                  Solo, ID · 24 yrs · BMI {bmi.toFixed(1)} {bmiStatus}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenBodyInput}
              style={{
                minHeight: "40px",
                backgroundColor: "rgba(255,255,255,0.16)",
                border: "1px solid rgba(255,255,255,0.28)",
                color: "#FFFFFF",
                borderRadius: "9999px",
                padding: "8px 15px",
                fontSize: "12px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Body
            </button>
          </div>

          {/* Personal Bests Strip */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "8px" }}>
            {[
              { val: "22:18", lbl: "5K Personal Best", accent: "#FFFFFF" },
              { val: "46:40", lbl: "10K Personal Best", accent: "#FFFFFF" },
              { val: "1:42:00", lbl: "21K Target · MNRN", accent: "#FDBA74" },
            ].map((pb) => (
              <div
                key={pb.lbl}
                style={{
                  backgroundColor: "rgba(28, 25, 23, 0.56)",
                  border: "1px solid rgba(255, 255, 255, 0.16)",
                  borderRadius: "14px",
                  padding: "8px 10px",
                }}
              >
                <div className="tabular-nums" style={{ fontSize: "15px", fontWeight: 700, color: pb.accent }}>
                  {pb.val}
                </div>
                <div style={{ fontSize: "10px", color: "#D6D3D1" }}>{pb.lbl}</div>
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
          marginTop: "-16px",
          backgroundColor: "var(--color-bg)",
          borderTopLeftRadius: "24px",
          borderTopRightRadius: "24px",
          padding: "16px 18px",
          display: "flex",
          flexDirection: "column",
          gap: "11px",
        }}
      >
        {/* 6-Week Build Volume Chart */}
        <section className="gage-card" style={{ padding: "14px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
            <h2 style={{ margin: 0, fontSize: "14px", fontWeight: 800 }}>6-Week Build Volume</h2>
            <span
              className="tabular-nums"
              style={{
                backgroundColor: "var(--color-brand-soft)",
                color: "var(--color-brand)",
                fontSize: "10.5px",
                fontWeight: 700,
                padding: "3px 8px",
                borderRadius: "9999px",
              }}
            >
              {weeklyKm.toFixed(1)} km this wk
            </span>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
              alignItems: "end",
              gap: "8px",
              height: "92px",
            }}
          >
            {weeks.map((item) => {
              const barH = Math.min(58, Math.max(24, Math.round((item.km / 60) * 58)));
              return (
                <div
                  key={item.w}
                  style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}
                >
                  <span
                    className="tabular-nums"
                    style={{
                      fontSize: "9.5px",
                      fontWeight: item.active ? 700 : 500,
                      color: item.active ? "var(--color-brand)" : "var(--color-ink-caption)",
                    }}
                  >
                    {Number.isInteger(item.km) ? item.km : item.km.toFixed(1)}
                  </span>
                  <div
                    style={{
                      width: "100%",
                      height: `${barH}px`,
                      borderRadius: "8px 8px 4px 4px",
                      backgroundColor: item.active ? "var(--color-brand)" : "#EAE5DC",
                    }}
                  />
                  <span
                    style={{
                      fontSize: "10px",
                      fontWeight: item.active ? 700 : 500,
                      color: item.active ? "var(--color-ink)" : "var(--color-ink-caption)",
                    }}
                  >
                    {item.w}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Workout Screenshot Sync (Non-Strava OCR) */}
        <section className="gage-card" style={{ padding: "13px", display: "flex", flexDirection: "column", gap: "8px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                background: "none",
                border: "none",
                padding: 0,
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <div
                style={{
                  width: "44px",
                  height: "44px",
                  borderRadius: "12px",
                  backgroundColor: "var(--color-brand)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <CameraIcon size={19} />
              </div>
              <div>
                <div style={{ fontSize: "13.5px", fontWeight: 700, color: "var(--color-ink)" }}>
                  Upload Run Screenshot
                </div>
                <div style={{ fontSize: "11px", color: "var(--color-ink-muted)" }}>
                  Garmin · Coros · Watch · OCR Ready
                </div>
              </div>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleScreenshotPick}
              style={{ display: "none" }}
            />

            <button
              type="button"
              onClick={() => setManualOpen((v) => !v)}
              style={{
                minHeight: "40px",
                backgroundColor: "var(--color-surface-subtle)",
                border: "none",
                borderRadius: "9999px",
                padding: "8px 14px",
                fontSize: "12px",
                fontWeight: 600,
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              Manual
            </button>
          </div>

          {manualOpen && (
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <input
                type="number"
                step="0.1"
                value={manualKm}
                onChange={(e) => setManualKm(e.target.value)}
                aria-label="Manual run distance in km"
                style={{
                  flex: 1,
                  padding: "7px 10px",
                  borderRadius: "10px",
                  border: "1px solid var(--color-border)",
                  fontSize: "12.5px",
                }}
              />
              <button
                type="button"
                onClick={handleManualSave}
                style={{
                  backgroundColor: "var(--color-ink)",
                  color: "#FFFFFF",
                  border: "none",
                  borderRadius: "10px",
                  padding: "8px 12px",
                  fontSize: "11.5px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                + Add km
              </button>
            </div>
          )}

          <div
            style={{
              backgroundColor: "var(--color-bg)",
              borderRadius: "10px",
              padding: "6px 10px",
              display: "flex",
              justifyContent: "space-between",
              fontSize: "11px",
            }}
          >
            <span className="tabular-nums" style={{ fontWeight: 600 }}>{lastImport}</span>
            <span style={{ color: "var(--color-ink-caption)" }}>{lastTime}</span>
          </div>
        </section>

        {/* 2-Column Bento: MNRN 2027 + Medical Export */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "10px" }}>
          <button
            type="button"
            onClick={() => setChecklistDone((c) => (c >= 6 ? 1 : c + 1))}
            className="gage-card"
            style={{
              padding: "13px",
              textAlign: "left",
              cursor: "pointer",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: "10px",
            }}
          >
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "13.5px", fontWeight: 700, color: "var(--color-ink)" }}>MNRN 2027</span>
                <span className="tabular-nums" style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--color-brand)" }}>
                  {checklistDone}/6
                </span>
              </div>
              <p style={{ margin: "4px 0 0", fontSize: "11px", color: "var(--color-ink-muted)", lineHeight: 1.35 }}>
                D-122 · Bib pickup & D-3 carb load
              </p>
            </div>
            <div>
              <div style={{ height: "6px", borderRadius: "9999px", backgroundColor: "var(--color-divider)", overflow: "hidden" }}>
                <div
                  style={{
                    width: `${Math.round((checklistDone / 6) * 100)}%`,
                    height: "100%",
                    backgroundColor: "var(--color-brand)",
                    borderRadius: "9999px",
                  }}
                />
              </div>
              <div style={{ fontSize: "11px", fontWeight: 600, marginTop: "6px", color: "var(--color-ink)" }}>
                Next: Gel & Pace Plan
              </div>
            </div>
          </button>

          <div
            className="gage-card"
            style={{
              padding: "13px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: "10px",
            }}
          >
            <div>
              <div style={{ fontSize: "13.5px", fontWeight: 700 }}>Medical Export</div>
              <p style={{ margin: "4px 0 0", fontSize: "11px", color: "var(--color-ink-muted)", lineHeight: 1.35 }}>
                Shareable clinical & nutrition records
              </p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "6px" }}>
              <button
                type="button"
                onClick={handleFhirExport}
                style={{
                  minHeight: "40px",
                  backgroundColor: "var(--color-ink)",
                  color: "#FAF9F6",
                  border: "none",
                  borderRadius: "10px",
                  padding: "9px 6px",
                  fontSize: "11px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                FHIR JSON
              </button>
              <button
                type="button"
                onClick={() => setExportNotice("WHO PDF report ready")}
                style={{
                  minHeight: "40px",
                  backgroundColor: "var(--color-surface-subtle)",
                  color: "var(--color-ink)",
                  border: "none",
                  borderRadius: "10px",
                  padding: "9px 6px",
                  fontSize: "11px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                WHO PDF
              </button>
            </div>
          </div>
        </div>

        {exportNotice && (
          <div
            style={{
              backgroundColor: "var(--color-optimal-soft)",
              color: "var(--color-optimal)",
              fontSize: "11.5px",
              fontWeight: 700,
              padding: "8px 12px",
              borderRadius: "12px",
              textAlign: "center",
            }}
          >
            {exportNotice}
          </div>
        )}

        {/* Active Shoe Rotation */}
        <section
          className="gage-card"
          style={{
            padding: "11px 14px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "10px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "10px",
                backgroundColor: "var(--color-surface-subtle)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ShoeIcon />
            </div>
            <div>
              <div style={{ fontSize: "12.5px", fontWeight: 700 }}>Asics Novablast 4</div>
              <div className="tabular-nums" style={{ fontSize: "11px", color: "var(--color-ink-muted)" }}>
                Primary Rotation · 312 / 600 km
              </div>
            </div>
          </div>
          <span
            style={{
              backgroundColor: "var(--color-optimal-soft)",
              color: "var(--color-optimal)",
              fontSize: "10.5px",
              fontWeight: 700,
              padding: "4px 8px",
              borderRadius: "9999px",
            }}
          >
            52% life
          </span>
        </section>

        {/* Physiology & HR Zones */}
        <section
          className="gage-card"
          style={{
            padding: "11px 14px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "10px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "10px",
                backgroundColor: "var(--color-brand-soft)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <EcgIcon />
            </div>
            <div>
              <div style={{ fontSize: "12.5px", fontWeight: 700 }}>Physiology & HR Zones</div>
              <div className="tabular-nums" style={{ fontSize: "11px", color: "var(--color-ink-muted)" }}>
                Z2 138–152 bpm · LT 4:52/km
              </div>
            </div>
          </div>
          <span
            className="tabular-nums"
            style={{
              backgroundColor: "var(--color-surface-subtle)",
              color: "var(--color-ink)",
              fontSize: "10.5px",
              fontWeight: 700,
              padding: "4px 8px",
              borderRadius: "9999px",
            }}
          >
            VO₂ 51
          </span>
        </section>
      </div>
    </div>
  );
}
