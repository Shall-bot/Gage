# M4 · Target gizi pelari dewasa

Panggil [`calculateDailyNutrition`](./nutrition.ts) di server dengan data milik
satu pelari. Hasilnya berupa estimasi untuk edukasi. Batas usia 19–78 tahun
dan validasi ukuran mengikuti [modul antropometri](./README.md).

```ts
import { calculateDailyNutrition } from "@/lib/clinical/nutrition";

const result = calculateDailyNutrition({
  profile: { birthDate: "2002-12-25", sex: "male", activityLevel: "sedentary" },
  measurements: { weightKg: 64, heightCm: 171 },
  asOf: new Date("2026-12-25T12:00:00+07:00"),
  activityBasis: "excludes_running",
  trainingTier: "moderate",
  workouts: [{
    id: "run-1", startedAt: "2026-12-25T06:00:00+07:00", source: "manual",
    userVerified: true, distanceKm: 10, durationSec: 3600,
  }],
});
```

Pada contoh ini energi dasar 1.912,5 kkal ditambah 640 kkal dari lari
menghasilkan 2.552,5 kkal. Karbohidrat 320–448 g, protein 76,8–128 g, dan
lemak sekitar 56,7–85,1 g per hari. Hanya bulatkan untuk tampilan.

## Pemakaian hasil

- `targets` mengikuti `DailyNutritionTargets`. `energy` memisahkan biaya lari dari
  tambahan yang benar-benar masuk perhitungan. Gunakan `includes_running` jika
  aktivitas profil sudah mencakup lari. Gunakan `excludes_running` hanya jika
  faktor profil mewakili hari tanpa lari. Jangan menebak dari mode target PB.
- Ambil sesi milik pengguna yang sudah selesai pada `asOf`. Hari mengikuti
  waktu mulai di WIB dan tiap ID hanya dihitung sekali. OCR harus sudah
  dikonfirmasi. Strava boleh masuk hitungan untuk pemilik. Jika
  `containsStrava` bernilai benar, seluruh hasil turunannya dilarang masuk
  ke AI. Untuk konteks pelatih, hitung ulang dengan sesi dari
  [`getAiEligibleWorkouts`](../running/queries.ts) saja.
- Pilih `trainingTier` sesuai beban yang direncanakan. Durasi saja tidak
  menentukan intensitas. `light` untuk istirahat atau latihan ringan,
  `moderate` untuk sekitar satu jam latihan sedang, `endurance` untuk
  latihan daya tahan sekitar 1–3 jam. Latihan ekstrem perlu penilaian tersendiri.
- `macroEnergyFit` memeriksa apakah ada kombinasi dalam rentang makro yang
  cocok dengan energi harian. Jika `below_minimum` atau `above_maximum`,
  tampilkan rentang sebagai acuan terpisah dan sarankan peninjauan oleh ahli
  gizi olahraga. Jangan memaksakan semua angka sekaligus, terutama menjelang
  lomba. `compatible` hanya berarti ada kombinasi yang cocok secara aritmetika.

## Dasar angka dan batas penerapan

| Komponen | Rujukan dan keputusan Gagé |
| --- | --- |
| Biaya lari | Sekitar 1 kkal/kg/km di atas energi istirahat untuk lari datar. [Margaria dkk.](https://pubmed.ncbi.nlm.nih.gov/13932993/) dan [Mayhew](https://pubmed.ncbi.nlm.nih.gov/922272/). Kemiringan, berjalan kaki dan variasi ekonomi lari belum dimodelkan. [Faktor aktivitas](https://phes.appstate.edu/laboratories/chfa/metabolic-fitness-testing) dapat mencakup latihan rutin. |
| Karbohidrat dan protein | [Thomas dkk., 2016](https://www.andeal.org/files/files/Collaborations/Position_Athletic-Performance_2016March.pdf#page=8) dan [USADA](https://www.usada.org/athletes/substances/nutrition-guide/). Karbohidrat 3–5, 5–7 atau 6–10 g/kg/hari menurut beban. Protein 1,2–2 g/kg/hari dengan acuan sekitar 0,3 g/kg per waktu makan. |
| Lemak | PRD §4.3 memilih 20–30% energi dari rentang 20–35% pada makalah Thomas. Konversi [USDA](https://www.nal.usda.gov/programs/fnic) sebesar 4 kkal/g untuk karbohidrat dan protein, 9 kkal/g untuk lemak. |
| Air harian | [Permenkes 28/2019, tabel 1, hlm. 7–8](https://jdih.kemkes.go.id/storage/documents/pdfs/2019permenkes028.pdf#page=7). Laki-laki/perempuan 19–64 tahun 2.500/2.350 mL, usia 65–78 tahun 1.800/1.550 mL. Acuan mencakup [air dari makanan dan minuman](https://rsrw.go.id/artikel/waspada-dehidrasi-kecukupan-cairan-tubuh-saat-cuaca-panas). Kebutuhan khusus seperti kehamilan, menyusui, atau pembatasan cairan medis memerlukan penilaian terpisah. |

## Lomba dan hidrasi

`race` bersifat opsional. Gunakan `distanceLabel` dari opsi jarak yang dipilih
di katalog, `targetTimeSec` dari rencana dan `eventDate`, `dateConfirmed`,
`climateProfile` dari event. Isi `startsAt` hanya bila jam start diketahui,
dengan zona waktu. `raceFueling` mengikuti `RaceFuelingProtocol`. Nilai
`null` berarti tidak ada lomba atau tanggal sudah lewat. Sembunyikan kolom
string kosong dan tetap tampilkan `notes` bila protokol berlaku.

- Protokol berlaku untuk HM/FM atau durasi di atas 90 menit. Untuk HM/FM
  di atas 90 menit, persiapan karbohidrat 10–12 g/kg per 24 jam dimulai
  36–48 jam sebelum lomba. Gagé menggunakan batas 48 jam untuk mengganti
  tier harian ke `carb_loading` pada tanggal lomba terkonfirmasi. Pergantian
  ini hanya berlaku sebelum hari H. Bila jam belum diketahui, hanya H-1
  yang pasti masuk jendela tersebut. Tanggal perkiraan tidak mengubah target.
- PRD memilih acuan awal 40–60 g/jam untuk konsumsi selama lomba. Gagé
  menggunakannya setelah ambang 75 menit. [Panduan lari jarak jauh World
  Athletics](https://worldathletics.org/download/download?filename=6babe10a-9969-407e-b0cd-f7d96df50f51.pdf&urlslug=Contemporary+Nutrition+Strategies+to+Optimize+Performance+in+Distance+Runners+and+Race+Walkers#page=5)
  membedakan lomba lebih singkat dan lomba di atas 2,5 jam. Pada lomba
  panjang, kebutuhan bisa lebih tinggi dan perlu diuji saat latihan.
- `sweatTest` adalah pengamatan latihan dalam kondisi serupa. Cantumkan
  `beforeKg`, `afterKg`, `drinkMl`, `urineMl` (nol jika tidak berkemih),
  `durationSec` dan `climateProfile`. Sesuai [NATA, tabel 2–3](https://www.nata.org/sites/default/files/2025-08/fluid_replacement_for_the_physically_active.pdf#page=7),
  kehilangan keringat dalam mL diperkirakan dari penurunan berat dalam kg
  × 1.000, ditambah minum dan dikurangi urine. Bagi dengan durasi dalam jam
  untuk laju per jam. Hasil `sweat` terpisah dari air harian. Hindari
  menambahkan seluruh kehilangan dari uji latihan ke target hari ini.
- Gagé hanya menampilkan **laju minum yang pernah dicoba** untuk lomba di
  atas satu jam, pada iklim yang sama, dari uji 1–2 jam. Ini batas penerapan
  aplikasi berdasarkan [panduan pengukuran IRONMAN](https://u.ironman.com/course-bin/coaching/content/resources/Nutrition-Calculating-Sweat-Rate.pdf)
  dan [keterbatasan uji panjang](https://pmc.ncbi.nlm.nih.gov/articles/PMC5371639/).
  Ulangi uji dengan kecepatan dan kondisi yang serupa. Angka ditahan bila asupan
  di luar rentang umum [400–800 mL/jam](https://www.andeal.org/files/files/Collaborations/Position_Athletic-Performance_2016March.pdf#page=15),
  asupan melebihi keringat, berat bertambah, atau penurunan berat saat uji
  maupun proyeksi defisit cairan lomba mencapai 2% massa tubuh. Proyeksi
  memakai selisih laju keringat dan minum dikali durasi lomba, dengan asumsi
  laju tetap. Gunakan rasa haus dan toleransi. Hindari minum paksa.
- Untuk lomba panas di atas satu jam, [konsensus IOC](https://bjsm.bmj.com/content/bjsports/early/2022/09/23/bjsports-2022-105942.full.pdf#page=8)
  menyebut 500–700 mg **natrium per liter**. Kalikan dengan laju minum
  dalam L/jam untuk menghitung kandungan natrium dari minuman per jam.
  Contoh laju 600 mL/jam menghasilkan 300–420 mg/jam. Jangan menambahkan
  angka ini sebagai dosis suplemen.

Jalankan `npm test -- tests/clinical`. Pengujian memeriksa rumus, batas,
dan contoh lapangan yang dipublikasikan. Akurasi pada masing-masing
pelari belum diuji dengan pengukuran langsung.
