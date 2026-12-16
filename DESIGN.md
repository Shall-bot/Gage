# DESIGN.md — Gagé Design System Contract (Variasi B Locked)

> **Visual World:** **Warm Paper & Track Terracotta (Variasi B — Locked)** — restrained, daylight-legible editorial running & clinical nutrition PWA UI.
> **Figma Master Showcase:** `variasi_b_track_terracotta` (`fileKey: kSaFq251cQLZmORuCFixgN`, `nodeId: 2095:968`, page `2044:399` `"Gagé — Mobile PWA UI"`)
> **UI Copy Language:** English (internationalized running & clinical terminology with Indonesian road-running events)
> **Product Truth:** [PRODUCT.md](./PRODUCT.md) · **PRD:** [PRD.md](./PRD.md)

---

## 1. Visual Thesis & Locked Screen Map (`2095:968`)

**Gagé** pairs warm editorial paper surfaces (`#FAF9F6`) with deep espresso ink (`#1C1917`) and Track Terracotta (`#D95D39`) accents, grounded in real Indonesian road-running photography and official race route maps.

1. **`varB_01_home` (`2167:490`) — Home:** Full-bleed Mangkunegaran Run Jalan Diponegoro hero with raised dark gradient scrim, `Gagé` + `D-122 · Solo` header, Readiness Ring (`84 Ready`), 3 white telemetry pills (`Avg Pace`, `Avg HR`, `Weekly Vol`), `Progressive Tempo Run` workout card, and 2-column `Fuel` / `BMI · Water` bento.
2. **`varB_02_events` (`2196:490`) — Events:** Search & distance filter chips (`Nearest`, `5K`, `10K`, `21K HM`, `42K FM`) above a vertical feed of 10 verified Indonesian road races with varied media layouts (3-tile edge-bleed on Mangkunegaran Run 2027, 2-tile wide on Borobudur Marathon & Jakarta Running Festival, clean metrics-only cards on races #4–#10).
3. **`varB_03_training_detail` (`2204:490`) — Training:** Mangkunegaran Run Pasar Singosaren hero with 5-stop dark gradient scrim, frosted `54.2 / 58 km` (`93% weekly goal`) progress strip, Strava-style `December 2026` training calendar with 5 restrained monochrome + Terracotta SVG workout icons (`Easy`, `Tempo`, `Interval`, `Long`, `Rest`), and scrollable `Week 6 · Build Phase Menu` + `Week 7 · Build Peak`.
4. **`varB_04_nutrition_bmi` (`2095:1350`) — Fuel & BMI:** Overhead meal hero + `Scan Meal` pill, `Daily Fuel · Today` macro donut (`1,840 kcal · 75% met`) + `Hydration · 2.1 / 2.8 L`, `Body Mass Index (WHO Asia-Pacific)` (`21.8 kg/m² · Normal`) 4-zone scale, and `Today's Meals`.
   - **Sub-page `varB_04b_scan_meal` (`2242:490`):** Camera scan reticle, meal slot selector (`Breakfast`, `Lunch`, `Dinner`, `Snack`), portion stepper (`0.5×`, `1×`, `1.5×`, `Custom`), macro breakdown, manual Indonesian food search, and `Save to Lunch` CTA.
   - **Sub-page `varB_04c_body_anthropometry` (`2242:558`):** Height/Weight steppers (`171 cm`, `64.0 kg`), Biological Sex, Age (`24 years`), Waist (`76 cm`), Goal Mode (`Target PB` / `Finish Strong`), and live clinical calculation card (`BMI 21.8 · BMR 1,620 kcal · Daily Fuel 2,450 kcal · Water 2.8 L`).
5. **`varB_05_account` (`2245:382`) — Account:** Athlete Passport hero with Haidar profile photo, `6w streak`, `Body` + Settings pills, Personal Bests strip (`5K 22:18`, `10K 46:40`, `21K Target 1:42:00`), `6-Week Build Volume` bar chart, `Upload Run Screenshot` (Non-Strava OCR + `Manual`), 2-column Bento (`MNRN 2027` checklist + `Medical Export` `FHIR JSON` / `WHO PDF`), `Asics Novablast 4` shoe rotation, and `Physiology & HR Zones` (`VO₂ 51`).

---

## 2. Color Tokens (Semantic CSS Variables)

All components MUST use semantic CSS custom properties — **no raw hex codes inside component JSX**.

| Role | Token | Hex | Usage & Contrast Rule |
| :--- | :--- | :--- | :--- |
| **Canvas (Warm Paper)** | `--color-bg` | `#FAF9F6` | Primary warm paper background across all screens & bottom sheets |
| **Surface** | `--color-surface` | `#FFFFFF` | Cards, telemetry pills, floating 5-tab dock |
| **Surface Subtle (Warm Stone)** | `--color-surface-subtle` | `#F2EFE9` | Inactive pills, secondary buttons, inner stat strips |
| **Ink Primary (Espresso)** | `--color-ink` | `#1C1917` | Headings, primary telemetry numbers, active dock pill, solid dark CTAs |
| **Ink Secondary** | `--color-ink-muted` | `#57534E` | Supporting labels, metadata, timestamps |
| **Ink Caption** | `--color-ink-caption` | `#78716C` | Micro-captions, secondary units |
| **Primary Accent (Track Terracotta)** | `--color-brand` | `#D95D39` | Active race/training highlights, current week bar, primary action accents (`#FFF1EC` / `#FFF8F5` soft tint) |
| **Clinical Optimal (Forest Sage)** | `--color-optimal` | `#2D6A4F` | Normal WHO Asia-Pacific BMI, `OCR Ready`, streak & shoe health badges (`#EAF4EE` soft tint) |
| **Hairline Border** | `--color-border` | `#DFD9CE` | Crisp `1px` card, chip, and input hairlines (`#EFECE6` for inner dividers) |

---

## 3. Typography System

- **Primary UI & Display:** **`Plus Jakarta Sans`** (`Regular` 400, `Medium` 500, `SemiBold` 600, `Bold` 700, `ExtraBold` 800) with tight tracking (`-0.02em`) on screen titles and `tabular-nums` on pace, HR, countdown, and clinical values.
- **Viewport Frame:** `390×844` mobile-first PWA shell (`rounded-[32px]` in showcase, `max-w-[430px] mx-auto` in browser), zero horizontal overflow.

---

## 4. Unified 5-Tab Floating Dock

Floating pill dock (`height: 54px`, `rounded-full`, `#FFFFFF` surface) centered at bottom safe area across all 5 primary screens:

1. **Home** — Hero Readiness, Today's Workout, Fuel & BMI summary
2. **Events** — Indonesian Road Running Catalog (10 races, `5K`–`42K FM`)
3. **Training** — Calendar-Plan SVG icon (`December 2026` grid + weekly build menu)
4. **Fuel** — Meal scan, macros donut, hydration & WHO Asia-Pacific BMI
5. **Account** — Athlete Passport, 6-week volume, Workout Screenshot OCR/Manual, MNRN checklist & HL7 FHIR R4 / WHO PDF export

---

## 5. Anti-Slop & State Completeness Rules

- **Restrained Accent Discipline:** Reserve Track Terracotta (`#D95D39`) strictly for active/key focal points — no rainbow icon sets, no oversized dark blocks inside light sheets, and no uppercase monospace eyebrow clutter.
- **Authentic Media Only:** Use real Indonesian road-running photography and official course maps; never substitute generic stock silhouettes or unverified assets.
- **Mandatory Implementation States:** Every interactive screen MUST implement **Empty**, **Loading (skeleton)**, **Error (with retry)**, **OCR Verification (HITL)**, and **Clinical Non-SaMD Disclaimer** states when built in code.
