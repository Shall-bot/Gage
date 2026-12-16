# PRODUCT.md — Gagé

## Product Truth
- **Name:** Gagé (display name with acute accent `é`; repository/slug `gage`)
- **Platform:** Mobile-First Progressive Web App (PWA) — primary viewport `390px–430px`, installable (`standalone` + Android `share_target`), adaptive desktop.
- **Surface Mode (`impeccable`):** **Operate** (returning runners completing daily/weekly training, logging, and nutrition tasks; scanability, consistency, and physical usage context lead).

## Audience & Physical Use Scene
- **Primary User:** Indonesian road runners training for a Personal Best (5K, 10K, Half Marathon, Full Marathon), with secondary onboarding support for *Finish Strong* (first-time/COT) runners.
- **Physical Environment:**
  - **Pre-run / Post-run outdoors (05:00–10:00 WIB):** Bright tropical Indonesian daylight, sweaty hands, quick glances after finishing a run to share a workout screenshot from the phone.
  - **Evening planning / meal logging:** Indoor ambient light, reviewing weekly mileage, macro/hydration targets, BMI/IMT, and asking the AI Coach for schedule adjustments.

## Core Jobs to Be Done
1. **Log Workout Effortlessly (`M2`):** Share/upload a run summary screenshot from any phone fitness app → AI Vision/OCR extracts metrics → user verifies numbers (*Human-in-the-Loop*) before saving; plus manual entry, weekly health check-in (RHR, sleep, RPE, pain), and optional `.gpx` upload.
2. **Prepare for an Indonesian Road Race (`M3`):** Pick a target Indonesian event (5K–FM, with COT, elevation, climate, cost) + PB target → see *Event Readiness* → follow a 4-phase (*Base–Build–Peak–Taper*) training plan and *Admin/Gear Checklist* (readable offline).
3. **Track Clinical Sports Nutrition & Body Metrics (`M4`):** Compute BMI/IMT (WHO Asia-Pacific + Kemenkes RI with CDC/WHO athlete limitation disclaimer), BMR/TDEE (Mifflin-St Jeor 1990), daily runner macros (ACSM 2016), local Indonesian food & fluid logging, and HM/FM race fueling protocol.
4. **Consult AI Personal Coach Safely (`M5`/`M6`):** Get weekly evaluations and schedule adjustments using non-Strava data only (*Data Firewall*), guarded by clinical red-flag safety alerts (chest pain, acute injury, >15% weekly load jump, low energy availability) and FHIR-inspired JSON health summary export.

## Non-Negotiable Constraints
- **Regulatory Scope:** Decision support & educational tool only (*non-SaMD*). Never diagnose.
- **Data Compliance:** Strava data (`v1.1`, `source === "strava"`) must never enter LLM prompts (`ai_eligible = false`).
- **Accessibility & Ergonomics:** Minimum 44×44px touch targets, ≥4.5:1 text contrast in outdoor daylight, no horizontal overflow, complete states (empty, loading, error, verified, red-flag).
