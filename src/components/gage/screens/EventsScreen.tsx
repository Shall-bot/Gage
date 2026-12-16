"use client";

import React, { useMemo, useState } from "react";
import {
  INDONESIAN_RACES,
  type DistanceFilter,
  type RaceEvent,
} from "@/lib/mock/gage-data";

const FILTERS: DistanceFilter[] = ["Nearest", "5K", "10K", "21K HM", "42K FM"];

interface EventsScreenProps {
  selectedRaceId: string;
  onOpenRaceDetail: (race: RaceEvent) => void;
}

export function EventsScreen({ selectedRaceId, onOpenRaceDetail }: EventsScreenProps) {
  const [filter, setFilter] = useState<DistanceFilter>("Nearest");
  const [sortByDate, setSortByDate] = useState(false);
  const [query, setQuery] = useState("");

  const filteredRaces = useMemo(() => {
    const list = INDONESIAN_RACES.filter((race) => {
      const matchesDist =
        filter === "Nearest" || race.distances.includes(filter);
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        race.name.toLowerCase().includes(q) ||
        race.location.toLowerCase().includes(q);
      return matchesDist && matchesQuery;
    });
    if (sortByDate) {
      return [...list].sort((a, b) => a.countdownDays - b.countdownDays);
    }
    return list;
  }, [filter, query, sortByDate]);

  return (
    <div style={{ padding: "16px 18px 104px", display: "flex", flexDirection: "column", gap: "12px" }}>
      {/* 1:1 Figma Search Pill with integrated Sort/Filter button inside */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "8px",
          height: "48px",
          backgroundColor: "var(--color-surface)",
          border: "1px solid var(--color-border)",
          borderRadius: "9999px",
          padding: "0 6px 0 16px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px", flex: 1 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
            <circle cx="11" cy="11" r="7" stroke="#57534E" strokeWidth="2" />
            <path d="M20 20L16.5 16.5" stroke="#57534E" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events"
            aria-label="Search events"
            style={{
              border: "none",
              outline: "none",
              width: "100%",
              height: "44px",
              backgroundColor: "transparent",
              fontSize: "13.5px",
              color: "var(--color-ink)",
            }}
          />
        </div>

        <button
          type="button"
          onClick={() => setSortByDate((s) => !s)}
          aria-label="Toggle sort by soonest race"
          title={sortByDate ? "Sorted by soonest" : "Sort by soonest"}
          style={{
            width: "38px",
            height: "38px",
            borderRadius: "9999px",
            border: "none",
            backgroundColor: sortByDate ? "var(--color-brand-soft)" : "transparent",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M4 7H20M7 12H17M10 17H14" stroke={sortByDate ? "#D95D39" : "#1C1917"} strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      {/* Distance Filter Chips matching Figma 1:1 */}
      <div
        className="gage-no-scrollbar"
        style={{ display: "flex", gap: "6px", overflowX: "auto", paddingBottom: "2px" }}
      >
        {FILTERS.map((f) => {
          const active = f === filter;
          return (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              style={{
                flexShrink: 0,
                minHeight: "38px",
                padding: "7px 11px",
                borderRadius: "9999px",
                border: active ? "1px solid var(--color-brand)" : "1px solid var(--color-border)",
                backgroundColor: active ? "var(--color-brand)" : "var(--color-surface)",
                color: active ? "#FFFFFF" : "var(--color-ink)",
                fontSize: "12px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {f}
            </button>
          );
        })}
      </div>

      {/* Race Cards (clickable -> opens Event Detail Page) */}
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {filteredRaces.map((race) => {
          const isSelected = race.id === selectedRaceId;
          return (
            <article
              key={race.id}
              onClick={() => onOpenRaceDetail(race)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") onOpenRaceDetail(race);
              }}
              className="gage-card"
              style={{
                padding: "14px",
                cursor: "pointer",
                overflow: "hidden",
                borderColor: isSelected ? "var(--color-brand)" : "var(--color-border)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px" }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: "16px", fontWeight: 800, color: "var(--color-ink)" }}>
                    {race.name}
                  </h2>
                  <p style={{ margin: "2px 0 0", fontSize: "11.5px", color: "var(--color-ink-muted)" }}>
                    {race.date}
                  </p>
                </div>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                    fontSize: "11.5px",
                    fontWeight: 600,
                    color: "var(--color-ink-muted)",
                    flexShrink: 0,
                  }}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                    <path d="M12 21C15.5 17 19 13.5 19 9.5C19 5.9 15.9 3 12 3C8.1 3 5 5.9 5 9.5C5 13.5 8.5 17 12 21Z" stroke="#78716C" strokeWidth="2" />
                    <circle cx="12" cy="9.5" r="2" fill="#78716C" />
                  </svg>
                  {race.location.split(",").pop()?.trim()}
                </span>
              </div>

              {/* 3-Metric Strip */}
              <div
                style={{
                  marginTop: "10px",
                  backgroundColor: "var(--color-bg)",
                  borderRadius: "12px",
                  padding: "9px 12px",
                  display: "grid",
                  gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                  gap: "10px",
                }}
              >
                <div style={{ borderRight: "1px solid var(--color-border)", paddingRight: "8px" }}>
                  <div style={{ fontSize: "10px", color: "var(--color-ink-caption)" }}>Distances</div>
                  <div className="tabular-nums" style={{ fontSize: "12.5px", fontWeight: 700, marginTop: "2px" }}>
                    {race.distances.slice(0, 3).map((d) => d.replace(" HM", "").replace(" FM", "")).join(" · ")}
                  </div>
                </div>
                <div style={{ borderRight: "1px solid var(--color-border)", paddingRight: "8px" }}>
                  <div style={{ fontSize: "10px", color: "var(--color-ink-caption)" }}>Countdown</div>
                  <div className="tabular-nums" style={{ fontSize: "12.5px", fontWeight: 700, marginTop: "2px" }}>
                    {race.countdownDays} Days
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: "10px", color: "var(--color-ink-caption)" }}>
                    {isSelected ? "Readiness" : "Elevation"}
                  </div>
                  <div
                    className="tabular-nums"
                    style={{
                      fontSize: "12.5px",
                      fontWeight: 700,
                      marginTop: "2px",
                      color: isSelected ? "var(--color-optimal)" : "var(--color-ink)",
                    }}
                  >
                    {isSelected ? "84% Ready" : `${race.elevationGain} Gain`}
                  </div>
                </div>
              </div>

              {/* Varied Official Media Layouts */}
              {race.media.length === 3 && (
                <div
                  style={{
                    marginTop: "10px",
                    marginLeft: "-14px",
                    marginRight: "-14px",
                    display: "grid",
                    gridTemplateColumns: "1fr 1.35fr 1fr",
                    gap: "6px",
                  }}
                >
                  {race.media.map((src, i) => (
                    <img
                      key={src}
                      src={src}
                      alt={`${race.name} visual ${i + 1}`}
                      style={{
                        width: "100%",
                        height: "92px",
                        objectFit: "cover",
                        borderRadius: i === 1 ? "10px" : i === 0 ? "0 10px 10px 0" : "10px 0 0 10px",
                      }}
                    />
                  ))}
                </div>
              )}

              {race.media.length === 2 && (
                <div
                  style={{
                    marginTop: "10px",
                    display: "grid",
                    gridTemplateColumns: "1fr 1.3fr",
                    gap: "6px",
                  }}
                >
                  {race.media.map((src, i) => (
                    <img
                      key={src}
                      src={src}
                      alt={`${race.name} visual ${i + 1}`}
                      style={{
                        width: "100%",
                        height: "92px",
                        objectFit: "cover",
                        borderRadius: "10px",
                      }}
                    />
                  ))}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
