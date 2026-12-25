# Gagé · Backend B

## Menjalankan modul

Gunakan Node 22, `npm ci`, lalu siapkan PostgreSQL dan konfigurasi Supabase sesuai `.env.example`.
Setelah mengatur `DIRECT_URL` untuk migrasi dan `DATABASE_URL` untuk aplikasi
pada basis data yang sama, jalankan dari akar repo.

```sh
npm run db:migrate
npm run db:generate
node --import tsx src/lib/clinical/seed-foods.ts
npm run dev
```

Seed ini terpisah dari seed lomba milik Backend A. Satu transaksi melakukan
upsert berdasarkan nama unik. Pengulangan mempertahankan ID, tautan ke log
dan entri lain. Mengubah nama merupakan penambahan item baru. Endpoint GET
tidak menjalankan seed.

Semua endpoint memerlukan sesi Supabase dan profil. Jalankan permintaan di
origin yang sama dengan cookie sesi. Kirim JSON tanpa `userId` atau nilai
klinis turunan. Waktu kalender mengikuti WIB. Respons personal menggunakan
`Cache-Control: private, no-store`. Batas isi permintaan 16 KiB. Kesalahan
validasi memakai HTTP 400, sesi kosong 401, sumber daya tak ditemukan atau
milik pengguna lain 404, profil atau pengukuran belum tersedia 409, dan
permintaan terlalu besar 413. POST memerlukan `Content-Type: application/json`
atau mengembalikan 415.

## M4 · Antropometri, makanan dan target harian

| Metode dan rute | Masukan dan hasil |
| --- | --- |
| GET /api/nutrition/anthropometry | `logs` berisi hingga 100 pengukuran terbaru, beserta `clinicalDisclaimer` untuk ditampilkan di UI. |
| POST /api/nutrition/anthropometry | `weightKg`, `heightCm`, opsional `waistCm`. Mengembalikan `log` dengan dua klasifikasi BMI, estimasi BMR, TDEE dasar, dan penjelasan keterbatasan. |
| GET /api/nutrition/foods | `q` untuk nama dan `category` opsional. Hasil `foods` memuat takaran dan nilai per takaran. |
| GET /api/nutrition/logs | `logDate` opsional dalam format YYYY-MM-DD, default hari ini. Hasil `logs` dan `totals` juga tersedia sebelum pengukuran pertama. |
| POST /api/nutrition/logs | Satu item katalog atau masukan mandiri. Hasil `log` menyimpan total pada waktu pencatatan. |
| DELETE /api/nutrition/logs/{id} | Hapus satu catatan milik sendiri, hasil 204. Untuk koreksi, buat entri pengganti. |
| GET atau POST /api/nutrition/targets | Target, rincian energi, kecocokan rentang makro, uji keringat, protokol lomba, peringatan dan keterbatasan. |
| GET atau POST /api/nutrition/summary | Masukan sama dengan targets. Menambahkan `totals` serta `progress` untuk energi, karbohidrat, protein, lemak dan air. |

Untuk 150 g nasi dengan takaran dasar 100 g, kirim
`{"foodItemId":"<id-katalog>","servings":1.5}`. Untuk minuman di luar katalog,
kirim semua nilai **per satu takaran**. Contoh setengah takaran berikut
mencatat 50 kkal, 12,5 g karbohidrat, 125 mg natrium dan 250 mL cairan.

```json
{
  "customFoodName": "Minuman latihan",
  "servings": 0.5,
  "caloriesKcal": 100,
  "carbsG": 25,
  "proteinG": 0,
  "fatG": 0,
  "sodiumMg": 250,
  "fluidMl": 500
}
```

Klien tidak perlu mengalikan ulang isi log. `logDate` juga diterima di POST.
Tanggal mendatang ditolak. Progres melaporkan `value`, `min`, `max`,
`percentOfMin` tanpa batas 100%, serta `status` berupa `below`, `within`
atau `above`. Natrium dicatat sebagai total, tanpa resep natrium harian.

**Target harian.** GET menggunakan parameter URL. POST menerima field yang sama
dalam JSON dan mendukung `sweatTest` opsional. Pilih `trainingTier` dan
`activityBasis` secara eksplisit untuk menghindari penghitungan latihan dua kali.
`planId` opsional mengacu pada rencana sendiri. `startsAt` opsional memerlukan
rencana dan tanggal lomba yang cocok di WIB.

```json
{
  "trainingTier": "moderate",
  "activityBasis": "excludes_running",
  "planId": "<id-rencana>",
  "sweatTest": {
    "beforeKg": 65,
    "afterKg": 64.6,
    "drinkMl": 600,
    "urineMl": 0,
    "durationSec": 3600,
    "climateProfile": "hot_humid"
  }
}
```

Uji ini menghasilkan estimasi keringat 1.000 mL/jam. Data uji tidak disimpan.
Saat meninjau `logDate` lampau, layanan menggunakan pengukuran terakhir sampai
akhir hari itu, usia saat itu, dan profil aktivitas serta rencana yang tersedia
saat permintaan. Profil dan rencana tidak memiliki riwayat versi. Jika belum
ada pengukuran pada hari tersebut, responsnya `409 measurement_required`.

Baca [antropometri](./README.md) dan [acuan gizi, faktor aktivitas, kelas latihan,
pemuatan karbohidrat dan hidrasi](./nutrition.md) untuk persamaan, batas usia,
interpretasi `macroEnergyFit`, dan kapan target per jam perlu dikosongkan.
Tampilkan penjelasan klinis serta `safetyAlerts` bersama saran.

### Asal 87 item

- 74 baris [TKPI 2017 Kemenkes RI](https://repository.kemkes.go.id/book/777).
  Kode dan halaman PDF ada di [foods.ts](./foods.ts). Lima nilai per item
  diperiksa juga pada [transkripsi data TKPI](https://huggingface.co/datasets/ULM-DS-Lab/food-composition-matrix).
  Transkripsi membantu memeriksa penyalinan dari sumber yang sama.
- 11 baris [USDA FoodData Central SR Legacy 2018](https://fdc.nal.usda.gov/download-datasets/).
  Nomor dalam kode adalah FDC ID. Air kemasan memakai 250 mL, setara sekitar
  250 g dengan 5 mg natrium untuk contoh ini.
- Label [Pocari Sweat Jepang](https://www.otsuka.co.jp/en/products/nutraceutical/pocarisweat/).
  Per 500 mL terdapat 0,6 g garam ekuivalen, sekitar 240 mg natrium menurut
  [konversi WHO](https://www.who.int/news-room/fact-sheets/detail/sodium-reduction).
  Label [Maurten Gel 100 Australia](https://www.runningwarehouse.com.au/Maurten_Gel_100_Individual_Sachet/descpage-MAUGELIND.html)
  mencantumkan 25 g karbohidrat dan 34 mg natrium per 40 g. Air minum dicatat
  terpisah dari gel. Gunakan entri mandiri bila label produk setempat berbeda.

Takaran baku 100 g bagian yang dapat dimakan kecuali bila dinyatakan lain.
Untuk bahan pangan, 1 g kandungan air didekati sebagai 1 mL. Untuk minuman
dengan takaran mL dipakai volume saji. Resep dan kadar air dapat berbeda.

## M5 · Pelatih

`POST /api/coach` menerima pertanyaan bahasa Indonesia atau Inggris. Isi
`includeWeeklySummary` dengan boolean dan tambahkan `planId` untuk strategi
rute. Contoh berikut meminta penyesuaian jadwal.

```json
{
  "userMessage": "Saya melewatkan sesi kemarin. Bagaimana mengatur jadwal dan pacing HM?",
  "includeWeeklySummary": true,
  "planId": "<id-rencana>"
}
```

Respons 201 mengikuti `AiCoachStructuredResponse`. `GET /api/coach`
mengembalikan 20 sesi terbaru milik pengguna. Pertanyaan dan hasil akhir
tersimpan di `AiCoachSession`. Saran penyesuaian tidak mengubah kalender
latihan. Data sesi lampau adalah riwayat. Untuk kondisi terbaru ambil
`GET /api/coach/alerts` dengan `planId` opsional. Di luar rentang usia
estimasi dewasa 19–78 tahun, layanan memakai ringkasan lokal dan menahan
angka anjuran pribadi.

Pemisahan data berjalan sebelum panggilan model.

1. Konteks latihan hanya dari [getAiEligibleWorkouts](../running/queries.ts).
   Saring ulang pemilik, `aiEligible === true`, verifikasi, sumber manual/GPX/OCR,
   sesi selesai dan jendela waktu. Hitung ulang performa dari kumpulan itu.
   Jangan pakai skor tersimpan, pace sesi, hasil targets, atau catatan bebas.
2. Aturan lokal pemilik boleh memeriksa Strava untuk memicu peringatan.
   Peringatan tersebut tidak dikirim ke Gemini. Pesan mentah dipakai secara
   lokal untuk deteksi gejala dan topik. Nama, ID, email, tanggal lahir,
   lokasi, judul lomba, dan teks catatan tidak dikirim.
3. Dengan `GEMINI_API_KEY`, server menggunakan [Gemini Interactions](https://ai.google.dev/gemini-api/docs/interactions)
   dengan `store: false`, `GEMINI_MODEL` opsional dan [format terstruktur](https://ai.google.dev/gemini-api/docs/structured-output).
   Model menerima topik, mode pelari, tingkat aktivitas, ringkasan latihan,
   RPE, check-in, ringkasan pangan, fase dan parameter rute. Model memilih
   fokus, prioritas tindakan, jenis strategi dan keputusan menahan saran.
   Server membatasi pilihan dengan Zod dan menyusun kalimat serta angka dari
   sumber lokal. Ini membatasi jawaban pada domain pelari dan nutrisi.
4. Sesudah panggilan, server membaca ulang kondisi sebelum merender respons.
   Peringatan membatalkan saran. Tanpa kunci, saat kuota habis, waktu tunggu
   10 detik terlampaui, atau format gagal, respons tetap tersedia dengan
   `generatedBy: "rule_based_fallback"`. Uji otomatis memakai respons sintetis.

## M6 · Batas skrining

| Kondisi | Keputusan |
| --- | --- |
| Gejala akut | Periksa flag dan catatan check-in terbaru dalam 14 hari WIB, pertanyaan sekarang, serta pertanyaan dan catatan lari yang selesai dalam 24 jam terakhir. Hentikan saran latihan serta protokol lomba. Arahkan ke bantuan medis. |
| Kenaikan jarak | Bandingkan 7 hari termasuk hari ini dengan rata-rata tiga periode 7 hari sebelumnya. Peringatan di atas 15% mengikuti PRD. Perlu riwayat minimal 21 hari dan pembanding positif. |
| Asupan berulang rendah | Dari 7 hari WIB yang sudah selesai, periksa hanya hari dengan catatan energi positif. Dua hari atau lebih di bawah 80% estimasi energi istirahat terkini memicu tinjauan kelengkapan catatan dan anjuran konsultasi. |
| Target waktu agresif | Pada tanggal lomba terkonfirmasi dengan sisa 0–27 hari, beri peringatan bila perkiraan waktu lebih dari 20% di atas target. Gunakan [estimasi Backend A](../running/plan/readiness.ts) dengan lari terbaik minimal 3 km dalam 30 hari. |
| Kelelahan atau sesi terlewat | Laporan lelah atau nilai minimal 7 dari 10 mengutamakan istirahat. Sesi yang dilewati atau belum dikonfirmasi di hari sebelumnya tidak otomatis dipindah atau ditumpuk. |

Ambang dan jendela di atas merupakan aturan produk untuk ditinjau tim klinis.
Deteksi kata kunci bisa melewatkan keluhan atau menandai kalimat negatif.
Ketiadaan peringatan tidak memastikan aman berlatih. Rujukan gejala meliputi
[AHA untuk nyeri dada](https://www.heart.org/en/health-topics/heart-attack/warning-signs-of-a-heart-attack),
[NHS untuk pusing saat latihan](https://www.cpft.nhs.uk/download.cfm?doc=docm93jijm4n5166.pdf&ver=6961#page=24)
dan [NHS untuk cedera akut](https://www.nhs.uk/conditions/sprains-and-strains/).

[IOC 2023](https://bjsm.bmj.com/content/57/17/1073) membedakan ketersediaan
energi dari asupan saja. Penilaian membutuhkan pengeluaran energi latihan
dan massa bebas lemak. Gagé tidak menghitung ketersediaan energi atau
mendiagnosis REDs. [Kajian metodologi IOC](https://bjsm.bmj.com/content/57/17/1136)
menjelaskan masalah pelaporan asupan. [Tinjauan beban latihan](https://pubmed.ncbi.nlm.nih.gov/30534459/)
tidak menetapkan ambang universal prediksi cedera. [Estimasi Riegel](https://pmc.ncbi.nlm.nih.gov/articles/PMC5000509/)
memiliki keterbatasan, khususnya untuk maraton. Saat panas prioritaskan
[usaha yang dirasakan](https://www.worldathletics.org/personal-best/performance/running-through-extreme-weather).
Saran sesi terlewat mengikuti [panduan menghindari penumpukan latihan](https://run.ronaldmcdonaldhouse.org/runners-circle/missed-workouts/).

### Ekspor

`GET /api/coach/export` mengunduh JSON konseptual sesuai
`FhirInspiredHealthSummaryExport`. File ini bukan FHIR Bundle. Tanggal pengukuran
berbeda dari waktu ekspor. Jika `planId` diberikan, `readiness` berisi skor produk
terpisah dari observasi klinis untuk lomba yang akan datang. Tanpa riwayat lari,
skor tetap kosong. Pengukuran yang hilang diabaikan.

| Pengukuran | Kode dan satuan |
| --- | --- |
| Berat, tinggi, BMI terbaru | [HL7 FHIR R4 Vital Signs](https://hl7.org/fhir/R4/observation-vitalsigns.html) memetakan 29463-7 (kg), 8302-2 (cm), 39156-5 (kg/m2). |
| Rerata denyut jantung | [103205-1](https://loinc.org/103205-1) (/min), rerata sesi selesai terakhir yang mencatat denyut jantung dalam 30 hari. Waktu mengacu pada awal sesi. |
| Pinggang terbaru | Konfirmasi `waistMethod` saat ekspor. `umbilical_tape` untuk [pita setinggi pusar](https://loinc.org/8280-0) (8280-0), `nhanes` untuk [protokol NHANES](https://loinc.org/56114-2) (56114-2), `whi` untuk [protokol WHI](https://loinc.org/56117-5) (56117-5). Semua dalam cm. |

Metode pengukuran pinggang tidak disimpan pada skema saat ini. Jika tidak
diketahui, ekspor nilai dengan teks tanpa menebak kode. Identitas, catatan
bebas, isi percakapan dan kredensial tidak masuk file.

## Pengujian

```sh
npm run typecheck
npm test
npm run build
```

Pengujian PostgreSQL aktif saat `GAGE_TEST_DATABASE_URL` menunjuk basis data
lokal khusus bernama `gage_test` atau `gage_test_...`. Gunakan database kosong
terpisah. Contoh berikut memakai variabel koneksi lokal yang sudah diatur.

```sh
DIRECT_URL="$GAGE_TEST_DATABASE_URL" DATABASE_URL="$GAGE_TEST_DATABASE_URL" npm run db:migrate
DATABASE_URL="$GAGE_TEST_DATABASE_URL" node --import tsx src/lib/clinical/seed-foods.ts
GAGE_TEST_DATABASE_URL="$GAGE_TEST_DATABASE_URL" npm test
```

Tes membuat dua akun sintetis dan menghapusnya setelah pengujian.
Sesi Supabase dan panggilan Gemini diganti dengan data uji. Tes integrasi
memeriksa isolasi akun, hasil tersimpan, respons klinis, firewall dan ekspor.
Kredensial eksternal dan data peserta nyata tidak diperlukan.
