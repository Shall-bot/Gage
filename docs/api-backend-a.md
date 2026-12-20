# API Backend A (untuk Track UI)

Semua endpoint butuh login (cookie Supabase) kecuali register dan login. Respons error berbentuk `{ "error": "..." }`.

| Kode | Arti |
| :--- | :--- |
| 401 | Belum login |
| 409 `profile_incomplete` | Akun ada tapi profil belum diisi: arahkan ke onboarding, lalu `PUT /api/profile` |
| 400 / 422 | Data tidak valid (`issues` berisi detail Zod) |

## Akun
| Method | Path | Catatan |
| :--- | :--- | :--- |
| POST | `/api/auth/register` | email, password (8-72), name, birthDate, sex, runnerMode, activityLevel. `needsEmailConfirmation`, `profileSaved` |
| POST | `/api/auth/login`, `/api/auth/logout` | |
| GET / PUT | `/api/profile` | PUT idempoten, dipakai juga untuk melengkapi profil |

## Lari (M2)
| Method | Path | Catatan |
| :--- | :--- | :--- |
| GET / POST | `/api/workouts` | input manual: startedAt (ISO + offset), distanceKm, durationSec, avgHr?, maxHr?, elevationGainM?, rpe?, notes? |
| GET | `/api/workouts/summary` | `PerformanceDashboardSummary` (volume 7 hari, beban, zona HR) |
| GET / POST | `/api/workouts/checkins` | `hasRedFlagSymptoms` wajib |
| POST | `/api/workouts/ocr/extract` | `multipart/form-data`, field `image` (JPEG/PNG/WebP, maks 4 MB). Tidak menyimpan apa pun |
| POST | `/api/workouts/ocr/confirm` | kirim angka yang sudah diperiksa user (body sama dengan input manual) |
| POST | `/api/workouts/gpx` | `multipart/form-data`, field `file` (.gpx, maks 5 MB). 409 kalau file sama diunggah lagi |

Alur OCR: `extract` mengembalikan `extracted`, `confidence`, `warnings`, `requiresUserConfirmation: true`. Isi form verifikasi dengan `extracted`, tampilkan `warnings`, lalu kirim ke `confirm` setelah user menyetujui. Waktu dari OCR dianggap WIB.

## Event dan rencana latihan (M3)
| Method | Path | Catatan |
| :--- | :--- | :--- |
| GET / POST | `/api/events` | katalog + custom event milik sendiri |
| GET | `/api/events/[id]` | |
| POST | `/api/events/[id]/plans` | `{ distanceLabel: "21.1K", targetTimeSec }`. Mengembalikan `plan`, `sessions`, `warnings`. 409 kalau rencana event itu sudah ada |
| GET | `/api/events/plans` | daftar rencana |
| GET / DELETE | `/api/events/plans/[planId]` | GET menghitung ulang readiness dan fase. `highIntensityBlocked: true` saat ada red flag |
| GET / POST | `/api/events/plans/[planId]/checklist` | |
| PATCH / DELETE | `.../checklist/[itemId]` | `{ completed: true }` untuk mencentang |
| PATCH | `.../sessions/[sessionId]` | `{ status: "completed" \| "skipped" \| "planned" }` |

`dateConfirmed: false` berarti tanggal event masih perkiraan: tampilkan sebagai "perkiraan".

## Perbedaan istilah dengan `src/lib/mock/gage-data.ts`
| UI (mock) | API |
| :--- | :--- |
| `WorkoutType` `easy`, `long` | `easy_run`, `long_run` (lainnya sama) |
| jarak `"21K HM"`, `"42K FM"` | `"21.1K"`, `"42.2K"` (`5K`, `10K` sama) |
| `RaceEvent.date`, `countdownDays` | `eventDate` (YYYY-MM-DD), hitung sendiri |
| `RaceEvent.elevationGain` (teks) | `elevationGainM` (angka, bisa null) |
| `RaceEvent.location` | `city` + `province` |
| `LoggedRunPayload.durationMin` | `durationSec` |
| `LoggedRunPayload.source` | `screenshot_ocr` \| `manual` \| `gpx` |

## Belum ada
- **PWA share target.** Browser mengirim file lewat navigasi, jadi `extract` (yang mengembalikan JSON) tidak bisa jadi tujuannya. Usulan: manifest (milik UI) menunjuk ke halaman UI, service worker menahan file lalu memanggil `extract`. Perlu disepakati.
- Strava (v1.1), upload `.fit`.
