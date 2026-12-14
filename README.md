# Gagé — Road Running Performance, Event Preparation, AI Coach & Clinical Nutrition PWA

**Gagé** adalah aplikasi Mobile-First Progressive Web App (PWA) *Health & Sports Performance Decision Support* bagi pelari road di Indonesia.

## Dokumen Utama
- **[PRD.md](./PRD.md)** — Product Requirements Document (`v1.4`), mencakup arsitektur data, spesifikasi modul `M1`–`M6`, formula klinis tervalidasi (WHO Asia-Pacific, Kemenkes RI, Mifflin-St Jeor, ACSM 2016), ERD, dan *Acceptance Criteria*.
- **[src/types/contracts.ts](./src/types/contracts.ts)** — Kontrak tipe data TypeScript bersama (*Single Source of Truth*) lintas modul Frontend dan Backend.

## Pembagian Modul (*Code Ownership*)
| Track | Fokus | Batas Direktori |
| :--- | :--- | :--- |
| **Track UI** | Frontend & Mobile-First PWA Shell | `src/app/**/page.tsx`, `src/components/**`, `public/manifest.webmanifest` |
| **Track Backend A** | Performance, Screenshot OCR/GPX Ingestion & Events | `prisma/**`, `src/lib/ingestion/**`, `src/lib/running/**`, `src/app/api/workouts/**`, `src/app/api/events/**` |
| **Track Backend B** | Clinical Nutrition, Anthropometry, AI Coach & Safety | `src/lib/clinical/**`, `src/lib/ai/**`, `src/app/api/nutrition/**`, `src/app/api/coach/**`, `tests/clinical/**` |

## Alur Kolaborasi Git
1. `main` — Production release (protected).
2. `dev` — Branch integrasi utama.
3. `feat/<track>-<fitur>` — Branch kerja fitur (contoh: `feat/ui-pwa-shell`, `feat/backend-a-ocr-ingest`, `feat/backend-b-nutrition-engine`).
4. Perubahan pada `src/types/contracts.ts` atau `prisma/schema.prisma` wajib disepakati bersama sebelum merge ke `dev`.
