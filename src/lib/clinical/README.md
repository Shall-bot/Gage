# M4 · Antropometri dewasa

Lihat [panduan Backend B](./backend-b.md) untuk seed, API M4–M6, batas skrining
dan pengujian. [Target gizi](./nutrition.md) membahas energi latihan, makro,
hidrasi dan penyesuaian lomba.

Gunakan `calculateAnthropometry` dengan profil akun (`birthDate` berupa YYYY-MM-DD,
`sex`, `activityLevel`), hasil pengukuran, dan `recordedAt` berupa `Date`.
Usia dihitung dalam tahun penuh pada hari pengukuran di WIB. Masukan yang tidak
sesuai menghasilkan `ZodError`. Batas formulir mengikuti `BodyProfileSheet`
(35–160 kg, 130–220 cm, lingkar pinggang opsional 50–150 cm).

## Dasar perhitungan

| Hasil | Metode dan sumber |
| --- | --- |
| `bmiValue` | Berat (kg) dibagi kuadrat tinggi (m). [CDC](https://www.cdc.gov/bmi/about/index.html) dan [contoh Kemenkes, hlm. 58](https://kms.kemkes.go.id/contents/1717661379322-ilovepdfmerged39compressed.pdf#page=58). |
| `bmiWhoAsiaPacific` | Ambang 18,5, 23, 25 dan 30 kg/m² sesuai [PNPK Tata Laksana Obesitas Dewasa 2025, tabel 3.1](https://keslan.kemkes.go.id/unduhan/KMK%20No.%20HK.01.07-MENKES-509-2025.pdf#page=13). |
| `bmiKemenkesRi` | Pembanding [Pedoman Gizi Seimbang 2014, dikutip Kemenkes](https://kemkes.go.id/app_asset/file_content_download/172602108466e0fddcd17b94.73789436.pdf#page=14). Normal mencakup 18,5 hingga 25. Kelebihan berat badan ringan mencakup nilai di atas 25 hingga 27. |
| `bmrKcal` | Persamaan sederhana [Mifflin dkk. (1990)](https://pubmed.ncbi.nlm.nih.gov/2305711/). Estimasi energi saat istirahat (REE) dalam kkal/hari. Nama kolom mengikuti kontrak Gagé. |
| `tdeeBaseKcal` | REE dikalikan faktor aktivitas profil. Kelima faktor dalam kontrak sesuai dengan [Tulane, modul 2, hlm. 3](https://goldringcenter.tulane.edu/wp-content/uploads/sites/10/2025/04/CME-Module-2-Weight-Mgmt-In-Class-PPT.pdf#page=3) dan [Appalachian State University](https://phes.appstate.edu/laboratories/chfa/metabolic-fitness-testing). |

## Interpretasi dan batas penggunaan

- Kedua kategori IMT dihitung dari angka sebelum pembulatan tampilan. Misalnya,
  pada 72,25 kg dan 170 cm, IMT tepat 25. Kategori Asia-Pasifik adalah
  `obese_1`, sedangkan kategori pembanding 2014 adalah `normal`. Saat menampilkan
  hasil, beri nama kedua pedoman beserta tahunnya. IMT hanya untuk skrining
  karena tidak membedakan massa otot dari lemak.
- Versi ini membatasi estimasi energi pada usia 19–78 tahun sesuai rentang
  sampel studi asli. Formulir saat ini mengizinkan usia 14–90 tahun. Saat
  integrasi, tampilkan alasan bila estimasi tidak tersedia. Jangan mengganti
  umur pengguna dengan batas terdekat.
- Akurasi estimasi dapat berbeda antar atlet. Lihat [tinjauan sistematis
  dan meta-analisis pada atlet](https://pubmed.ncbi.nlm.nih.gov/37632665/).
  Faktor aktivitas sudah mencakup olahraga rutin. Sebelum menambahkan beban
  lari harian, tentukan bagian yang sudah tercakup supaya tidak dihitung dua kali.

Jalankan `npm test -- tests/clinical` untuk memeriksa contoh, ambang, dan validasi.
Untuk perubahan rumus, cek kembali sumber primer, satuan, dan populasi studi,
lalu sertakan rujukan serta contoh hitung independen dalam pengujian.
