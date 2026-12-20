import type { ClimateProfile, EventDistanceOption, RaceDistanceLabel } from "@/types/contracts";

/**
 * Katalog event, dicek 2026-12-16. Hanya event yang COT-nya berasal dari penyelenggara
 * atau mitra tiket resmi. Aturan:
 * - dateConfirmed=false: tanggal hanya PERKIRAAN (bulan edisi sebelumnya).
 * - registrationIdr=null: tidak ditemukan di sumber resmi.
 * - basis: edisi asal COT/biaya; angka edisi lama bisa berubah.
 * - climateProfile adalah penilaian kita, bukan data penyelenggara.
 */
export interface CatalogEvent {
  slug: string;
  name: string;
  city: string;
  province: string;
  eventDate: string;
  dateConfirmed: boolean;
  climateProfile: ClimateProfile;
  officialUrl: string;
  distances: EventDistanceOption[];
  basis: string;
  sources: string[];
}

const KM: Record<RaceDistanceLabel, number> = { "5K": 5, "10K": 10, "21.1K": 21.0975, "42.2K": 42.195 };

const d = (label: RaceDistanceLabel, cotMinutes: number, registrationIdr: number | null = null) => ({
  label,
  distanceKm: KM[label],
  cotMinutes,
  registrationIdr,
});

export const EVENT_CATALOG: CatalogEvent[] = [
  {
    slug: "btn-run",
    name: "BTN Run",
    city: "Jakarta",
    province: "DKI Jakarta",
    eventDate: "2027-01-17",
    dateConfirmed: true,
    climateProfile: "hot_humid",
    officialUrl: "https://btnrun.com/",
    distances: [d("5K", 90, 200_000), d("10K", 120, 300_000)],
    basis: "Edisi 2027. Half marathon tidak dimuat di situs ini.",
    sources: ["https://btnrun.com/"],
  },
  {
    slug: "sanur-bali-half-marathon",
    name: "Sanur Bali International Half Marathon",
    city: "Denpasar",
    province: "Bali",
    eventDate: "2027-02-07",
    dateConfirmed: true,
    climateProfile: "hot_humid",
    officialUrl: "https://sanurmarathon.com/",
    distances: [d("5K", 90, 460_000), d("10K", 120, 620_000), d("21.1K", 225, 990_000)],
    basis: "Edisi 2027, harga normal kategori Nasional.",
    sources: ["https://sanurmarathon.com/faq/", "https://sanurmarathon.com/gun-time-cop-cot/"],
  },
  {
    slug: "makassar-half-marathon",
    name: "Makassar Half Marathon",
    city: "Makassar",
    province: "Sulawesi Selatan",
    eventDate: "2027-05-30",
    dateConfirmed: true,
    climateProfile: "hot_humid",
    officialUrl: "https://mhm.events.race.id/",
    distances: [d("10K", 120), d("21.1K", 240)],
    basis: "Tanggal edisi 2027; COT dari edisi 2026.",
    sources: ["https://mhm.events.race.id/syarat-ketentuan/", "https://mhm.events.race.id/en/about/"],
  },
  {
    slug: "jakarta-international-marathon",
    name: "Jakarta International Marathon",
    city: "Jakarta",
    province: "DKI Jakarta",
    eventDate: "2027-06-13",
    dateConfirmed: true,
    climateProfile: "hot_humid",
    officialUrl: "https://jakim.id/",
    distances: [d("5K", 60, 500_000), d("10K", 120, 650_000), d("21.1K", 210, 850_000), d("42.2K", 420, 1_000_000)],
    basis: "Edisi 2027, harga General Nasional. 5K dan 10K digelar 12 Juni.",
    sources: ["https://jakim.id/race", "https://www.jakim.id/pre-race"],
  },
  {
    slug: "mandiri-jogja-marathon",
    name: "Mandiri Jogja Marathon",
    city: "Yogyakarta",
    province: "DI Yogyakarta",
    eventDate: "2027-06-20",
    dateConfirmed: false,
    climateProfile: "hot_humid",
    officialUrl: "https://www.bankmandiri.co.id/mandiri-jogja-marathon-2026",
    distances: [d("5K", 60, 450_000), d("10K", 120, 650_000), d("21.1K", 225, 800_000), d("42.2K", 405, 1_000_000)],
    basis: "COT dan biaya kategori Closed (WNI) dari syarat dan ketentuan edisi 2025. Tanggal 2027 belum diumumkan resmi; 20 Juni hanya perkiraan dari sumber pihak ketiga.",
    sources: ["https://www.bankmandiri.co.id/livin/mandiri-jogja-marathon-2025/syarat-dan-ketentuan"],
  },
  {
    slug: "pocari-sweat-run-lombok",
    name: "Pocari Sweat Run Lombok",
    city: "Lombok Tengah",
    province: "Nusa Tenggara Barat",
    eventDate: "2027-07-11",
    dateConfirmed: false,
    climateProfile: "hot_humid",
    officialUrl: "https://sporticx.com/faq_tnc/pocari",
    distances: [d("10K", 120, 525_000), d("21.1K", 240, 725_000), d("42.2K", 330, 849_000)],
    basis: "COT dan biaya edisi 2026 (halaman mitra tiket resmi).",
    sources: ["https://sporticx.com/faq_tnc/pocari"],
  },
  {
    slug: "maybank-marathon-bali",
    name: "Maybank Marathon Bali",
    city: "Gianyar",
    province: "Bali",
    eventDate: "2027-08-22",
    dateConfirmed: false,
    climateProfile: "hot_humid",
    officialUrl: "https://www.maybank.co.id/en/maybank-marathon",
    distances: [d("10K", 120), d("21.1K", 210), d("42.2K", 420)],
    basis: "COT dari aturan edisi 2025.",
    sources: ["https://www.maybank.co.id/en/maybank-marathon/race-information/rules"],
  },
  {
    slug: "bromo-marathon",
    name: "Bromo Marathon",
    city: "Pasuruan",
    province: "Jawa Timur",
    eventDate: "2027-09-05",
    dateConfirmed: false,
    climateProfile: "cool_highland",
    officialUrl: "https://www.bromomarathon.com/",
    distances: [d("5K", 180, 600_000), d("10K", 240, 700_000), d("21.1K", 420, 800_000), d("42.2K", 600, 900_000)],
    basis: "COT dan biaya WNI edisi 2026.",
    sources: ["https://www.bromomarathon.com/faq"],
  },
  {
    slug: "solo-run-fest",
    name: "Solo Run Fest",
    city: "Surakarta",
    province: "Jawa Tengah",
    eventDate: "2027-09-26",
    dateConfirmed: true,
    climateProfile: "hot_humid",
    officialUrl: "https://solorunfest.com/",
    distances: [d("5K", 80, 350_000), d("10K", 120, 450_000), d("21.1K", 225, 650_000)],
    basis: "Edisi 2027.",
    sources: ["https://solorunfest.com/faq/", "https://solorunfest.com/race/"],
  },
  {
    slug: "jakarta-running-festival",
    name: "Jakarta Running Festival",
    city: "Jakarta",
    province: "DKI Jakarta",
    eventDate: "2027-10-24",
    dateConfirmed: true,
    climateProfile: "hot_humid",
    officialUrl: "https://jakartarunningfestival.id/",
    distances: [d("5K", 60), d("10K", 120), d("21.1K", 225), d("42.2K", 300)],
    basis: "Tanggal edisi 2027; COT dari aturan 2026 (2027 masih TBC). HM digelar 23 Oktober.",
    sources: ["https://jakartarunningfestival.id/", "https://jakartarunningfestival.id/JRF26_RULES_REGULATIONS_EN.pdf"],
  },
  {
    slug: "soerabaja-10k",
    name: "Bank Jatim JConnect Soerabaja 10K",
    city: "Surabaya",
    province: "Jawa Timur",
    eventDate: "2027-09-26",
    dateConfirmed: false,
    climateProfile: "hot_humid",
    officialUrl: "https://soerabaja10k.com/",
    distances: [d("5K", 75), d("10K", 120)],
    basis: "COT dari edisi 2026 (27 September 2026). Tanggal 2027 perkiraan; biaya hanya ada sebagai gambar di situs.",
    sources: ["https://soerabaja10k.com/"],
  },
  {
    slug: "borobudur-marathon",
    name: "Borobudur Marathon",
    city: "Magelang",
    province: "Jawa Tengah",
    eventDate: "2027-11-14",
    dateConfirmed: false,
    climateProfile: "hot_humid",
    officialUrl: "https://www.borobudurmarathon.com/",
    distances: [d("10K", 120, 650_000), d("21.1K", 220, 850_000), d("42.2K", 390, 950_000)],
    basis: "COT dan biaya edisi 2026.",
    sources: ["https://www.borobudurmarathon.com/rules-regulations-borobudur-marathon/"],
  },
];
