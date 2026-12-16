import React from "react";
import type { WorkoutType } from "@/lib/mock/gage-data";

export function HomeIcon({ active = false }: { active?: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 10.5L12 4L20 10.5V19.5C20 20.0523 19.5523 20.5 19 20.5H5C4.44772 20.5 4 20.0523 4 19.5V10.5Z"
        stroke={active ? "#FFFFFF" : "#1C1917"}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 20.5V13.5H14.5V20.5"
        stroke={active ? "#FFFFFF" : "#1C1917"}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function EventsIcon({ active = false }: { active?: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path
        d="M5 20V4.5M5 5H17.5L15 9.5L17.5 14H5"
        stroke={active ? "#FFFFFF" : "#1C1917"}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TrainingCalendarIcon({ active = false }: { active?: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <rect
        x="3.5"
        y="5"
        width="17"
        height="15.5"
        rx="3"
        stroke={active ? "#FFFFFF" : "#1C1917"}
        strokeWidth="1.9"
      />
      <path
        d="M8 3V6.5M16 3V6.5M3.5 9.5H20.5"
        stroke={active ? "#FFFFFF" : "#1C1917"}
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <circle cx="8.5" cy="13.5" r="1.15" fill={active ? "#FFFFFF" : "#1C1917"} />
      <circle cx="12" cy="13.5" r="1.15" fill={active ? "#FFFFFF" : "#1C1917"} />
      <circle cx="15.5" cy="13.5" r="1.15" fill={active ? "#FFFFFF" : "#D95D39"} />
      <circle cx="8.5" cy="17" r="1.15" fill={active ? "#FFFFFF" : "#1C1917"} />
      <circle cx="12" cy="17" r="1.15" fill={active ? "#FFFFFF" : "#1C1917"} />
    </svg>
  );
}

export function FuelIcon({ active = false }: { active?: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 3.5A8.5 8.5 0 1 0 20.5 12H12V3.5Z"
        stroke={active ? "#FFFFFF" : "#1C1917"}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function AccountIcon({ active = false }: { active?: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <circle
        cx="12"
        cy="8.5"
        r="3.5"
        stroke={active ? "#FFFFFF" : "#1C1917"}
        strokeWidth="1.9"
      />
      <path
        d="M5 19.5C5.8 16.2 8.6 14.5 12 14.5C15.4 14.5 18.2 16.2 19 19.5"
        stroke={active ? "#FFFFFF" : "#1C1917"}
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function WorkoutBadgeIcon({ type }: { type: WorkoutType }) {
  const color = type === "tempo" || type === "interval" ? "#D95D39" : "#1C1917";
  if (type === "tempo") {
    return (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
        <path d="M13 2L4 14H12L11 22L20 10H12L13 2Z" stroke={color} strokeWidth="2.1" strokeLinejoin="round" />
      </svg>
    );
  }
  if (type === "interval") {
    return (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
        <path d="M4 18V10M10 18V6M16 18V12M21 18V4" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === "long") {
    return (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
        <path d="M4 17C8 17 7 7 12 7C17 7 16 17 20 17" stroke={color} strokeWidth="2.1" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === "rest") {
    return (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
        <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5A7.5 7.5 0 1 0 19 14.5Z" stroke="#78716C" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="6" stroke={color} strokeWidth="2" />
    </svg>
  );
}

export function CameraIcon({ color = "#FFFFFF", size = 16 }: { color?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M4 7C4 5.895 4.895 5 6 5H8.5L10 3H14L15.5 5H18C19.105 5 20 5.895 20 7V18C20 19.105 19.105 20 18 20H6C4.895 20 4 19.105 4 18V7Z"
        stroke={color}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12.5" r="3.5" stroke={color} strokeWidth="2" />
    </svg>
  );
}

export function ShoeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M3 17H21V14.5C21 13.1 19.9 12 18.5 12H16L11 7L8.5 9.5C7 11 5 11.5 3 11.5V17Z" stroke="#1C1917" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M3 19.5H21" stroke="#D95D39" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function EcgIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M3 12H7L10 5L14 19L17 12H21" stroke="#D95D39" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
