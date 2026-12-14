# Product Requirements Document (PRD)
## **Gagé** — Road Running Performance, Event Preparation, AI Coach & Clinical Nutrition PWA

| Field | Detail |
| :--- | :--- |
| **Versi Dokumen** | `v1.4` |
| **Tanggal** | 14 Desember 2026 |
| **Target Rilis** | `v1.0` (Q4 2026) |
| **Domain** | Digital Health, Sports Performance & Clinical Nutrition |
| **Platform** | **Mobile-First Progressive Web App (PWA)** — Installable pada iOS & Android, responsif pada Desktop |
| **Target Pengguna Utama** | Pelari Road Indonesia pengejar *Personal Best* (5K, 10K, HM, FM) *(dengan dukungan mode pemula pada alur onboarding)* |

---

## 1. Ringkasan Eksekutif & Visi Produk

**Gagé** adalah aplikasi Mobile-First PWA *Health & Sports Performance Decision Support* bagi pelari road di Indonesia. Aplikasi ini menggabungkan tiga pilar utama:
1. **Performance Tracker:** Pencatatan dan analisis performa lari (HR, pace, jarak, volume mingguan) dengan jalur input utama **Import Screenshot Ringkasan Lari** (AI Vision/OCR + *PWA Web Share Target* langsung dari HP), input manual & *health check-in*, serta upload `.gpx`/`.fit` (dengan integrasi Strava API sebagai opsi `v1.1`).
2. **Indonesian Event Preparation & AI Coach (USP):** Katalog event road running tahunan Indonesia (dilengkapi COT, elevasi, profil iklim, estimasi biaya), kalkulasi *Event Readiness*, rencana latihan 4 fase (*Base–Build–Peak–Taper*), *gear/admin checklist*, serta **Pelatih AI** yang patuh kebijakan privasi data.
3. **Clinical-Grade Sports Nutrition & Anthropometry:** Perhitungan BMI/IMT (standar WHO Asia-Pacific & Kemenkes RI dengan *clinical disclaimer*), BMR/TDEE (*Mifflin-St Jeor*), pelacakan nutrisi harian & *race fueling* berbasis panduan ACSM/AND/DC (2016), serta *Clinical Safety Guardrails*.

> [!IMPORTANT]
> **Klasifikasi Sistem (Regulatory & Clinical Scope):** Aplikasi ini merupakan **Decision Support & Educational Tool** untuk kebugaran dan nutrisi olahraga, **bukan perangkat diagnosis medis** (*non-SaMD*). Setiap rekomendasi latihan dan nutrisi wajib disertai *disclaimer* klinis dan *red-flag safety screening*.

---

## 2. Arsitektur Aliran Data & Kepatuhan (*Compliance-by-Design*)

Arsitektur data **Gagé** dirancang agar bebas hambatan perangkat (*device-agnostic*) pada `v1.0` melalui import gambar/manual, sekaligus menerapkan pemisahan ketat (*Data Firewall*) untuk integrasi API pihak ketiga seperti Strava pada `v1.1`.

```mermaid
flowchart LR
    subgraph Input["Sumber Data User"]
        IMG["Screenshot Ringkasan Lari (v1.0)\n(PWA Share Target / Upload -> OCR + Verifikasi User)"]
        M["Manual Log, GPX/FIT & Health Check-in (v1.0)\n(HR, Pace, Jarak, RHR, Tidur, RPE, Nutrisi)"]
        E["Katalog Event Road Running ID\n& Target PB User"]
        S["Strava OAuth Sync (v1.1 Opsional)\n(Aktivitas Lari)"]
    end

    subgraph Firewall["Engine & Compliance Data Firewall"]
        RB["Rule-Based Sports Science Engine\n(Pace Zones, Readiness, Volume, BMI/BMR/TDEE)"]
        AI["AI Personal Coach (LLM)\n(Evaluasi Mingguan, Strategi PB, Adaptasi Menu)"]
    end

    subgraph Output["Antarmuka PWA"]
        UI1["Performance & Event Dashboard"]
        UI2["AI Coach Chat & Adaptive Plan"]
        UI3["Clinical Nutrition & Safety Alerts"]
    end

    IMG --> RB
    IMG --> AI
    M --> RB
    M --> AI
    E --> RB
    E --> AI
    S -->|"STRICT: Non-AI Only"| RB

    RB --> UI1
    RB --> UI3
    AI --> UI2
```

**Aturan Wajib (Non-Negotiable):**
- Setiap data yang diekstrak dari gambar (*AI Vision / OCR*) **wajib melewati konfirmasi user (*Human-in-the-Loop*)** sebelum disimpan ke database guna mencegah kesalahan angka klinis/performa.
- Untuk integrasi **Strava API (`v1.1`)**, data yang ditarik hanya boleh ditampilkan kembali kepada user pemilik akun tersebut dan diproses oleh **Rule-Based Engine** (non-AI), serta **dilarang keras** dikirim ke pipeline LLM guna mematuhi *Strava API Agreement*.

---

## 3. Ruang Lingkup & Prioritas Fitur (Scope Matrix)

Seluruh fitur diprioritaskan secara ketat untuk rilis awal (`v1.0`) guna menjaga kualitas teknis, kepatuhan data, dan ketepatan waktu peluncuran:

| ID | Modul | Fitur | Prioritas | Catatan Eksekusi |
| :--- | :--- | :--- | :---: | :--- |
| **M1** | **Auth & Onboarding** | Register/Login, Profil Atlet (usia, jenis kelamin, BB, TB, lingkar pinggang opsional), Pemilihan Mode (*Target PB* / *Finish Strong*) | **P0** | Fondasi arsitektur multi-user berbasis database relasional |
| **M2** | **Performance Tracker** | **Import Screenshot Lari** (AI Vision/OCR + *PWA Share Target* + Verifikasi User), Input Manual & *Health Check-in*, Upload `.gpx` (opsional), Dashboard tren Pace, HR, Jarak, Volume Mingguan | **P0** | *Device-agnostic*: bekerja untuk semua merek jam/aplikasi HP tanpa kendala approval API |
| **M2b** | **Strava Integration (`v1.1`)** | OAuth2 Connect + Sync aktivitas lari terbaru (rate-limit aware + webhook/manual refresh) | **P1** | Terisolasi di Jalur Non-AI (*Data Firewall*); opsional pasca-inti `v1.0` |
| **M3** | **Event Prep & Management** | Katalog 15–20 Event Road Running Indonesia (5K/10K/HM/FM) + Custom Event, *Event Readiness Score*, 4-Phase Training Plan (*Rule-Based*), Admin & Gear Checklist | **P0** | Skema katalog event terstruktur (COT, elevasi, cuaca, biaya) |
| **M4** | **Clinical Nutrition & Body Metrics** | Kalkulator IMT/BMI (WHO Asia-Pacific + Kemenkes RI + *disclaimer*), BMR/TDEE (Mifflin-St Jeor), Target Makro Pelari (ACSM 2016), Food & Hydration Log harian, Protokol *Race Fueling* (*Carb-loading* & Elektrolit) | **P0** | Inti sistem pendukung keputusan gizi & antropometri berbasis literatur klinis |
| **M5** | **AI Personal Coach** | Evaluasi mingguan berbasis non-Strava data, Q&A strategi PB/pacing/nutrisi, adaptasi menu jika user lelah/skip latihan, dengan *Safety Guardrails* | **P0** | Prioritas utama; memiliki fallback *rule-based* jika API LLM limit |
| **M6** | **Clinical Safety & Interoperability** | *Red-Flag Alerts* (overtraining >15%/mgg, defisit kalori ekstrem, gejala medis), Export Ringkasan Kesehatan (JSON terstruktur berorientasi konsep `HL7 FHIR Observation`) | **P1** | Standar keselamatan pengguna & interoperabilitas data kesehatan |
| **M7** | **Post-MVP (Roadmap v2.0)** | Native Mobile App (HealthKit/Health Connect), Barcode Scanner Makanan, Komunitas/Leaderboard Sosial | **P2** | Masuk tahap pengembangan fase berikutnya (*out of scope* `v1.0`) |

---

## 4. Spesifikasi Fungsional & Standar Ilmiah (Medical Informatics Core)

### 4.1 Modul Performance Tracker (`M2`)
- **Input Aktivitas:**
  - **Import Screenshot Ringkasan Lari (Utama `v1.0`):** User dapat membagikan gambar hasil lari langsung dari HP ke **Gagé** (via *PWA Web Share Target* pada Android, atau tombol *Upload Gambar* pada iOS/Desktop). Backend mengekstrak `date`, `distance_km`, `duration_sec`, `avg_pace`, `avg_hr`, dan `elevation_m` menggunakan *AI Vision / OCR*, lalu menampilkan **Form Verifikasi (*Human-in-the-Loop*)** agar user mengecek/mengoreksi angka sebelum disimpan.
  - **Input Manual & *Weekly Health Check-in*:** Tanggal, jarak (km), durasi (jj:mm:dd), avg HR (opsional), RPE (1–10), serta metrik kesehatan pendukung (*Resting HR*, jam tidur, dan keluhan fisik/cedera).
  - **Upload `.gpx` / `.fit` (Opsional `v1.0`) & Strava Sync (`v1.1`):** Ekstraksi metrik dari file standar olahraga atau sinkronisasi OAuth Strava (khusus jalur Non-AI).
- **Metrik Output:**
  - Grafik tren Pace vs HR (indikator efisiensi aerobik).
  - Distribusi Zona HR (Zone 1–5 berbasis estimasi `HRmax = 220 - usia` atau input HRmax aktual user).
  - Volume mingguan (km/minggu) + peringatan kenaikan beban mendadak (*Acute Load Warning* jika naik >15% dari rata-rata 3 minggu sebelumnya).

### 4.2 Modul Event Preparation & Management (`M3`)
- **Katalog Event Road Running Indonesia:**
  - Minimal 15 event road running tahunan Indonesia (seperti *Yogyakarta City 10K*, *Mandiri Jogja Marathon*, *Solo Run Fest*, *Borobudur Marathon*, *Maybank Marathon Bali*, *Jakarta Running Festival*, *Pocari Sweat Run*, dll. — wajib verifikasi data resmi sebelum *seeding*).
  - Atribut per event: `name`, `city`, `date`, `dateConfirmed`, `distances[]` (5K/10K/21.1K/42.2K), `cotMinutes`, `elevationGainM`, `climateProfile` (panas/lembap/sejuk), `registrationIdr`, `officialUrl`.
  - Fitur **Custom Event** agar user bisa menambahkan lomba yang belum ada di katalog.
- **Event Readiness Score (0–100%, Rule-Based):**
  - Mengukur kesenjangan (*gap*) antara kondisi user saat ini (jarak lari terpanjang 30 hari terakhir, rata-rata volume mingguan, estimasi pace terkini) terhadap tuntutan event (jarak lomba, target waktu PB user, dan batas COT).
- **4-Phase Training Plan Generator:**
  - Menghitung mundur minggu menuju tanggal event dan membagi ke 4 fase (*Base → Build → Peak → Taper*), menghasilkan jadwal latihan mingguan (Easy Run, Tempo/Threshold, Interval, Long Run, Rest/Recovery) beserta target pace masing-masing sesi.
- **Race Checklist:**
  - Daftar persiapan administrasi (registrasi, surat sehat/MCU, pengambilan RPC) dan perlengkapan (*gear*), dengan status centang tersimpan di database.

### 4.3 Modul Clinical Nutrition & Anthropometry (`M4`)

Seluruh formula di modul ini **wajib merujuk literatur klinis tervalidasi**:

1. **Indeks Massa Tubuh (IMT / BMI):**
   $$\text{BMI} = \frac{\text{Berat Badan (kg)}}{(\text{Tinggi Badan (m)})^2}$$
   - Menampilkan klasifikasi **WHO Asia-Pacific** (*Underweight* `<18.5`, *Normal* `18.5–22.9`, *Overweight/At Risk* `23.0–24.9`, *Obesitas I* `25.0–29.9`, *Obesitas II* `≥30.0`) sekaligus pembanding **Kemenkes RI P2PTM** (*Normal* `18.5–25.0`, *Gemuk Ringan* `>25.0–27.0`, *Gemuk Berat/Obesitas* `>27.0`).
   - **Disclaimer Klinis Wajib (CDC & WHO):** UI wajib menampilkan catatan bahwa BMI adalah alat skrining awal (*rough guide*) yang tidak membedakan massa otot dan massa lemak, sehingga pelari berotot dapat terklasifikasi lebih tinggi; didukung input opsional **Lingkar Pinggang (cm)**.

2. **Basal Metabolic Rate (BMR) — Persamaan Mifflin-St Jeor (1990):**
   - **Pria:** $\text{BMR} = (10 \times W) + (6.25 \times H) - (5 \times A) + 5$
   - **Wanita:** $\text{BMR} = (10 \times W) + (6.25 \times H) - (5 \times A) - 161$
   *(Keterangan: $W$ = berat dalam kg, $H$ = tinggi dalam cm, $A$ = usia dalam tahun).*

3. **Total Daily Energy Expenditure (TDEE) & Penyesuaian Kalori Latihan:**
   - $\text{TDEE}_{\text{dasar}} = \text{BMR} \times \text{Faktor Aktivitas Harian}$ + estimasi energi terbakar dari sesi lari hari tersebut (berbasis jarak & berat badan).

4. **Target Makronutrien Pelari — ACSM / AND / DC Position Stand (Thomas, Erdman, & Burke, 2016):**
   - **Karbohidrat Harian:**
     - Latihan ringan: `3–5 g/kg BB/hari`
     - Latihan sedang (~1 jam/hari): `5–7 g/kg BB/hari`
     - Latihan endurance (1–3 jam/hari): `6–10 g/kg BB/hari`
     - *Carb-Loading* (36–48 jam sebelum HM/FM >90 menit): `10–12 g/kg BB/hari`
   - **Protein Harian:** `1.2–2.0 g/kg BB/hari` (rekomendasi distribusi `~0.3 g/kg` per porsi makan untuk sintesis protein otot).
   - **Lemak:** Sisa kebutuhan kalori (umumnya `20–30%` total energi harian).

5. **Food & Hydration Tracker (Rilis `v1.0`):**
   - Menyediakan **Database Makanan Lokal Indonesia Terkurasi** (50–100 item umum pelari: nasi putih/merah, dada ayam, telur, tempe, tahu, pisang, oatmeal, roti gandum, sport gel, isotonik, dll.) + fitur **Custom Food Entry** (kalori, karbo, protein, lemak, natrium, cairan).
   - Visualisasi progres harian terhadap target Kalori, Karbo, Protein, Lemak, dan Cairan (ml).
   - **Protokol Race Fueling Otomatis:** Jika event yang dipilih adalah HM/FM, sistem menampilkan panduan karbohidrat per jam (`40–60 g/jam`), hidrasi, dan elektrolit menjelang & saat lomba.

### 4.4 Modul AI Personal Coach (`M5`) & Clinical Safety Guardrails (`M6`)
- **Fungsi AI Coach:**
  - Menerima ringkasan konteks terstruktur (*non-Strava data*: profil atlet, target event & PB, fase latihan saat ini, log manual/GPX, *weekly check-in* RPE/kelelahan, dan ringkasan kepatuhan nutrisi 7 hari terakhir).
  - Memberikan: (1) evaluasi mingguan yang personal, (2) penyesuaian jadwal latihan jika user melewatkan sesi atau kelelahan, (3) saran strategi pacing & fueling khusus rute event.
  - **Structured Output:** AI mengembalikan respons terstruktur (ringkasan evaluasi, rekomendasi aksi, peringatan keamanan) agar dapat dirender secara konsisten pada antarmuka pengguna.
- **Clinical Safety Guardrails:**
  - *Red-Flag Detection* (rule-based di backend sebelum & sesudah LLM):
    - Jika user melaporkan nyeri dada, pusing berat, atau cedera akut → sistem memblokir rekomendasi latihan intensitas tinggi dan menampilkan peringatan konsultasi tenaga medis.
    - Jika asupan kalori harian tercatat jauh di bawah BMR secara berulang → peringatan risiko *Low Energy Availability (LEA) / RED-S*.
    - Jika target PB tidak realistis dibanding baseline (misal memotong pace terlalu ekstrem dalam waktu <4 minggu) → peringatan risiko cedera *overuse*.
- **FHIR-Inspired Health Summary Export (`M6`):**
  - Tombol *Export Health & Readiness Summary (JSON)* yang memetakan metrik kunci (BMI, Berat Badan, Tinggi Badan, Lingkar Pinggang, Avg HR) mengikuti struktur konseptual `HL7 FHIR Observation` (dilengkapi *standard LOINC code* terverifikasi saat implementasi) untuk mendukung interoperabilitas data kesehatan terstandar.

---

## 5. Model Data & Kontrak Skema (ERD)

```mermaid
erDiagram
    USERS ||--o{ ANTHROPOMETRY_LOGS : records
    USERS ||--o{ WORKOUTS : logs
    USERS ||--o{ USER_EVENT_PLANS : creates
    USERS ||--o{ NUTRITION_LOGS : tracks
    USERS ||--o{ AI_COACH_SESSIONS : consults
    EVENTS ||--o{ USER_EVENT_PLANS : selected_in
    USER_EVENT_PLANS ||--o{ TRAINING_SESSIONS : generates
    USER_EVENT_PLANS ||--o{ PLAN_CHECKLISTS : contains
    FOOD_ITEMS ||--o{ NUTRITION_LOGS : referenced_by

    USERS {
        uuid id PK
        string email
        string name
        date birth_date
        string sex
        string runner_mode
        int max_hr_override
        string strava_athlete_id
    }

    ANTHROPOMETRY_LOGS {
        uuid id PK
        uuid user_id FK
        float weight_kg
        float height_cm
        float waist_cm
        float bmi_value
        float bmr_kcal
        datetime recorded_at
    }

    WORKOUTS {
        uuid id PK
        uuid user_id FK
        string source "screenshot_ocr | manual | gpx | strava"
        string external_id
        float distance_km
        int duration_sec
        float avg_pace_sec_km
        int avg_hr
        int max_hr
        float elevation_m
        int rpe
        boolean user_verified "true after HITL check"
        boolean ai_eligible "false if source == strava"
        datetime started_at
    }

    EVENTS {
        uuid id PK
        string slug
        string name
        string city
        date event_date
        boolean date_confirmed
        json distances_json
        int elevation_gain_m
        string climate_profile
        int registration_idr
        boolean is_custom
    }

    USER_EVENT_PLANS {
        uuid id PK
        uuid user_id FK
        uuid event_id FK
        float target_distance_km
        int target_time_sec
        float readiness_score
        string current_phase
        datetime created_at
    }

    TRAINING_SESSIONS {
        uuid id PK
        uuid plan_id FK
        int week_number
        string phase
        date scheduled_date
        string workout_type
        float target_distance_km
        string target_pace_range
        string status
    }

    NUTRITION_LOGS {
        uuid id PK
        uuid user_id FK
        uuid food_item_id FK
        string custom_food_name
        float servings
        float calories_kcal
        float carbs_g
        float protein_g
        float fat_g
        float sodium_mg
        float fluid_ml
        date log_date
    }
```

> [!TIP]
> Kolom `ai_eligible` pada tabel `WORKOUTS` secara eksplisit menetapkan nilai `false` setiap kali `source === "strava"`, sehingga query backend menuju AI Coach cukup memfilter `WHERE ai_eligible = true`. Pendekatan ini memastikan kepatuhan data bersifat deterministik, mudah diaudit, dan meminimalkan risiko kesalahan implementasi.

---

## 6. Arsitektur Teknis (Mobile-First PWA), Pembagian Modul & Alur Git

### 6.1 Tech Stack Terpilih (Mobile-First PWA)
- **Framework Full-Stack:** Next.js (App Router) + TypeScript *(monorepo tunggal agar kontrak tipe data Frontend–Backend tersinkronisasi otomatis untuk kolaborasi tim secara modular)*.
- **PWA Layer:** `manifest.webmanifest` (`display: "standalone"`, `share_target` untuk menerima *direct share* gambar hasil lari dari HP, app icons 192px & 512px, theme color) + Service Worker (via `@serwist/next` atau Next.js PWA setup) untuk *installable mobile app experience* dan **mode offline baca-saja** pada *Training Plan* & *Race Checklist* (sangat berguna saat sinyal lemah di area start lomba).
- **UI & Visualisasi (Mobile-First):** Tailwind CSS + shadcn/ui + Recharts. Layout utama dirancang untuk viewport mobile (`390px`–`430px`) dengan **Bottom Navigation Bar** (Dashboard, Events, Coach, Nutrition, Profile) dan touch target minimal `44x44px`, lalu adaptif melebar rapi di Desktop.
- **Database & ORM:** PostgreSQL (Supabase / Neon free tier) + Prisma ORM.
- **AI Coach Provider:** Google Gemini API (`gemini-2.5-flash` atau setara, mendukung *structured JSON output*).

> [!NOTE]
> **Batasan Teknis PWA:** Meskipun dapat di-install seperti aplikasi mobile native, PWA berjalan di *browser engine* sehingga **tidak dapat mengakses Apple HealthKit / Google Health Connect secara langsung**. Oleh karena itu, jalur input **Import Screenshot (AI Vision + *PWA Web Share Target*) + Manual & *Health Check-in* + GPX Upload** menjadi standar resmi `v1.0`, dengan integrasi Strava OAuth sebagai opsi `v1.1`.

### 6.2 Pembagian Modul Pengembangan (Modular Tracks)

| Track | Peran | Fokus Deliverable | Batas Direktori (*Code Ownership*) |
| :--- | :--- | :--- | :--- |
| **Track UI** | Frontend & PWA Engineer | Design System, Mobile-First Layout (Bottom Nav), PWA Manifest & Service Worker, seluruh halaman & komponen UI (Dashboard, Event Catalog, Nutrition, AI Coach Chat, Checklist) | `src/app/**/page.tsx`, `src/components/**`, `public/manifest.webmanifest` |
| **Track Backend A** | Performance, Ingestion & Event Engineer | Prisma Schema, Auth, Modul `M2` (Endpoint Ekstraksi Screenshot AI Vision/OCR + HITL, Manual/Health Check-in, GPX Parser, serta Strava OAuth `v1.1` dengan Firewall `ai_eligible=false`), Modul `M3` Backend (Event Seed 15+ Event ID, Readiness & 4-Phase Generator) | `prisma/**`, `src/lib/ingestion/**`, `src/lib/running/**`, `src/app/api/workouts/**`, `src/app/api/events/**` |
| **Track Backend B** | Medical Informatics & AI Coach Engineer | Modul `M4` Backend (BMI WHO Asia-Pacific/Kemenkes, Mifflin-St Jeor BMR/TDEE, ACSM Macro Engine, Seed 50–100 Makanan Lokal), Modul `M5` (AI Coach API + Safety Guardrails), Modul `M6` (Red-Flag & FHIR-style JSON Export) + Unit Test Rumus Klinis | `src/lib/clinical/**`, `src/lib/ai/**`, `src/app/api/nutrition/**`, `src/app/api/coach/**`, `tests/clinical/**` |

### 6.3 Alur Kolaborasi Git (*Branching & Integration Standard*)
Untuk mencegah konflik kode selama pengembangan modular:
1. **Struktur Branch:**
   - `main` — Production release (dilindungi, hanya merge dari `dev` setelah lolos pengujian).
   - `dev` — Branch integrasi utama.
   - `feat/<track>-<fitur>` — Branch kerja per fitur (contoh: `feat/ui-pwa-shell`, `feat/backend-a-strava-sync`, `feat/backend-b-nutrition-engine`).
2. **Kontrak Tipe Data Bersama (`src/types/contracts.ts`):** Dikunci bersama pada tahap inisialisasi sebelum pengembangan fitur dimulai, sehingga pengembangan antarmuka (Frontend) dan layanan API (Backend) dapat berjalan paralel secara deterministik.
3. **Aturan Pull Request & Quality Gate:**
   - Dilarang melakukan *direct push* ke `main` atau `dev`.
   - Setiap Pull Request wajib menyertakan ringkasan perubahan serta lolos `npm run build` dan `npm test` (khususnya unit test rumus klinis & verifikasi *Strava Data Firewall*).
   - Perubahan kode dibatasi pada direktori milik masing-masing track; modifikasi pada `prisma/schema.prisma` atau `src/types/contracts.ts` wajib disepakati bersama terlebih dahulu.

---

## 7. Acceptance Criteria & Non-Functional Requirements (NFR)

- **Akurasi Formula Klinis (100% Teruji Unit Test):** Perhitungan BMI, BMR (Mifflin-St Jeor), TDEE, dan target makronutrien (ACSM 2016) wajib memiliki *automated unit test* guna menjamin presisi perhitungan klinis dan mencegah regresi kalkulasi.
- **Kepatuhan Strava Firewall:** Pengujian otomatis memastikan aktivitas dengan `source = "strava"` tidak pernah masuk ke payload API LLM.
- **Performa & Responsivitas:** Halaman dashboard utama termuat `< 2 detik`, responsif sempurna di layar Desktop (1440px) dan Mobile (390px).
- **Keamanan Dasar:** Password di-hash, token OAuth Strava dienkripsi/disimpan aman di server (tidak terekspos ke client), proteksi rute terautentikasi.

---

## 8. Referensi Klinis & Kepatuhan Teknis

1. **Mifflin, M. D., St Jeor, S. T., et al. (1990).** *A new predictive equation for resting energy expenditure in healthy individuals.* The American Journal of Clinical Nutrition, 51(2), 241–247. DOI: `10.1093/ajcn/51.2.241`.
2. **Thomas, D. T., Erdman, K. A., & Burke, L. M. (2016).** *Position of the Academy of Nutrition and Dietetics, Dietitians of Canada, and the American College of Sports Medicine: Nutrition and Athletic Performance.*
3. **CDC & WHO:** Pedoman klasifikasi dan keterbatasan Indeks Massa Tubuh (BMI/IMT) sebagai alat skrining awal (*rough guide*) serta ambang batas *WHO Asia-Pacific* dan *Kemenkes RI (P2PTM)*.
4. **Strava API Agreement:** Ketentuan pembatasan akses, *rate limit*, dan larangan penggunaan data Strava API untuk pelatihan/pipeline AI/ML.
