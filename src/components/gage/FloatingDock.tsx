"use client";

import React from "react";
import type { TabId } from "@/lib/mock/gage-data";
import {
  AccountIcon,
  EventsIcon,
  FuelIcon,
  HomeIcon,
  TrainingCalendarIcon,
} from "./Icons";

interface FloatingDockProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
}

const TABS: { id: TabId; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "events", label: "Events" },
  { id: "training", label: "Training" },
  { id: "fuel", label: "Fuel" },
  { id: "account", label: "Account" },
];

export function FloatingDock({ activeTab, onSelectTab }: FloatingDockProps) {
  const renderIcon = (id: TabId, isActive: boolean) => {
    switch (id) {
      case "home":
        return <HomeIcon active={isActive} />;
      case "events":
        return <EventsIcon active={isActive} />;
      case "training":
        return <TrainingCalendarIcon active={isActive} />;
      case "fuel":
        return <FuelIcon active={isActive} />;
      case "account":
        return <AccountIcon active={isActive} />;
    }
  };

  return (
    <nav
      aria-label="Primary navigation"
      style={{
        position: "fixed",
        bottom: "16px",
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 40,
        display: "flex",
        alignItems: "center",
        gap: "6px",
        padding: "7px 8px",
        backgroundColor: "rgba(255, 255, 255, 0.96)",
        backdropFilter: "blur(12px)",
        borderRadius: "9999px",
        border: "1px solid var(--color-border)",
        boxShadow: "0 10px 28px rgba(28, 25, 23, 0.12)",
      }}
    >
      {TABS.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onSelectTab(tab.id)}
            aria-label={tab.label}
            aria-current={isActive ? "page" : undefined}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: isActive ? "6px" : "0px",
              height: "44px",
              minWidth: isActive ? "auto" : "44px",
              padding: isActive ? "0 16px" : "0",
              borderRadius: "9999px",
              border: "none",
              cursor: "pointer",
              backgroundColor: isActive
                ? "var(--color-ink)"
                : "var(--color-surface-subtle)",
              color: isActive ? "#FFFFFF" : "var(--color-ink)",
              fontSize: "12px",
              fontWeight: 700,
              transition: "all 180ms ease-out",
            }}
          >
            {renderIcon(tab.id, isActive)}
            {isActive && <span>{tab.label}</span>}
          </button>
        );
      })}
    </nav>
  );
}
