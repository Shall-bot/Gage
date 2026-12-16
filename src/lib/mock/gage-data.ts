export type TabId = "home" | "events" | "training" | "fuel" | "account";
export type DistanceFilter = "Nearest" | "5K" | "10K" | "21K HM" | "42K FM";
export type WorkoutType = "easy" | "tempo" | "interval" | "long" | "rest";
export type MealSlot = "Breakfast" | "Lunch" | "Dinner" | "Snack";

export interface RaceEvent {
  id: string;
  name: string;
  date: string;
  location: string;
  distances: ("5K" | "10K" | "21K HM" | "42K FM")[];
  distanceKmLabel: string;
  elevationGain: string;
  countdownDays: number;
  registered?: boolean;
  media: string[];
}

export interface CalendarDay {
  day: number;
  label: string;
  type?: WorkoutType;
  km?: string;
  completed?: boolean;
  isToday?: boolean;
}

export interface MealEntry {
  id: string;
  name: string;
  slot: MealSlot;
  time: string;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  grams: number;
}

export interface AthleteBodyState {
  heightCm: number;
  weightKg: number;
  sex: "male" | "female";
  age: number;
  waistCm: number;
  goalMode: "target_pb" | "finish_strong";
}

export function calculateClinicalMetrics(body: AthleteBodyState) {
  const heightM = body.heightCm / 100;
  const bmi = Number((body.weightKg / (heightM * heightM)).toFixed(1));
  const bmrBase = 10 * body.weightKg + 6.25 * body.heightCm - 5 * body.age;
  const bmr = Math.round(body.sex === "male" ? bmrBase + 5 : bmrBase - 161);
  const multiplier = body.goalMode === "target_pb" ? 1.51 : 1.38;
  const dailyFuelKcal = Math.round((bmr * multiplier) / 10) * 10;
  const waterL = Number((body.weightKg * 0.044).toFixed(1));

  let bmiStatus: "Underweight" | "Normal" | "Overweight" | "Obese" = "Normal";
  if (bmi < 18.5) bmiStatus = "Underweight";
  else if (bmi < 23.0) bmiStatus = "Normal";
  else if (bmi < 25.0) bmiStatus = "Overweight";
  else bmiStatus = "Obese";

  return { bmi, bmiStatus, bmr, dailyFuelKcal, waterL };
}

export const INDONESIAN_RACES: RaceEvent[] = [
  {
    id: "mnrn-2027",
    name: "Mangkunegaran Run 2027",
    date: "Apr 18, 2027",
    location: "Pura Mangkunegaran, Solo",
    distances: ["5K", "10K", "21K HM"],
    distanceKmLabel: "21.1 km",
    elevationGain: "48 m",
    countdownDays: 122,
    registered: true,
    media: [
      "/images/mnrn_hm_route.png",
      "/images/mnrn_2027_campaign.png",
      "/images/mnrn_diponegoro_hero.png",
    ],
  },
  {
    id: "borobudur-2026",
    name: "Borobudur Marathon 2026",
    date: "Nov 15, 2026",
    location: "Lumbini Park, Magelang",
    distances: ["10K", "21K HM", "42K FM"],
    distanceKmLabel: "42.2 km",
    elevationGain: "265 m",
    countdownDays: 148,
    media: ["/images/borobudur_hm_route.png", "/images/borobudur_campaign.png"],
  },
  {
    id: "jrf-2026",
    name: "Jakarta Running Festival",
    date: "Oct 25, 2026",
    location: "GBK Senayan, Jakarta",
    distances: ["5K", "10K", "21K HM", "42K FM"],
    distanceKmLabel: "21.1 km",
    elevationGain: "32 m",
    countdownDays: 196,
    media: ["/images/jrf_hm_route.png", "/images/jrf_campaign.png"],
  },
  {
    id: "maybank-bali",
    name: "Maybank Marathon Bali",
    date: "Aug 23, 2026",
    location: "Gianyar, Bali",
    distances: ["10K", "21K HM", "42K FM"],
    distanceKmLabel: "42.2 km",
    elevationGain: "312 m",
    countdownDays: 249,
    media: [],
  },
  {
    id: "yogya-marathon",
    name: "Mandiri Jogja Marathon",
    date: "Jun 28, 2026",
    location: "Prambanan Temple, Yogyakarta",
    distances: ["5K", "10K", "21K HM", "42K FM"],
    distanceKmLabel: "21.1 km",
    elevationGain: "88 m",
    countdownDays: 193,
    media: [],
  },
  {
    id: "bandung-pocari",
    name: "Pocari Sweat Run Indonesia",
    date: "Jul 19, 2026",
    location: "Gedung Sate, Bandung",
    distances: ["5K", "10K", "21K HM", "42K FM"],
    distanceKmLabel: "10.0 km",
    elevationGain: "124 m",
    countdownDays: 214,
    media: [],
  },
  {
    id: "solo-heritage",
    name: "Solo City Heritage 10K",
    date: "Feb 14, 2027",
    location: "Stadion Manahan, Solo",
    distances: ["5K", "10K"],
    distanceKmLabel: "10.0 km",
    elevationGain: "18 m",
    countdownDays: 59,
    media: [],
  },
  {
    id: "semarang-10k",
    name: "Semarang 10K",
    date: "Dec 20, 2026",
    location: "Kota Lama, Semarang",
    distances: ["5K", "10K"],
    distanceKmLabel: "10.0 km",
    elevationGain: "26 m",
    countdownDays: 3,
    media: [],
  },
  {
    id: "surabaya-marathon",
    name: "Surabaya Marathon",
    date: "Aug 09, 2026",
    location: "Tunjungan, Surabaya",
    distances: ["5K", "10K", "21K HM", "42K FM"],
    distanceKmLabel: "21.1 km",
    elevationGain: "22 m",
    countdownDays: 235,
    media: [],
  },
  {
    id: "bintaro-loop",
    name: "Bintaro Loop 5K Dash",
    date: "Jan 24, 2027",
    location: "Bintaro Jaya, Tangerang",
    distances: ["5K"],
    distanceKmLabel: "5.0 km",
    elevationGain: "12 m",
    countdownDays: 38,
    media: [],
  },
];

export const DECEMBER_CALENDAR: CalendarDay[] = [
  { day: 1, label: "Tue", type: "easy", km: "7.0", completed: true },
  { day: 2, label: "Wed", type: "interval", km: "9.2", completed: true },
  { day: 3, label: "Thu", type: "easy", km: "6.5", completed: true },
  { day: 4, label: "Fri", type: "rest" },
  { day: 5, label: "Sat", type: "tempo", km: "10.0", completed: true },
  { day: 6, label: "Sun", type: "long", km: "16.0", completed: true },
  { day: 7, label: "Mon", type: "rest" },
  { day: 8, label: "Tue", type: "easy", km: "8.0", completed: true },
  { day: 9, label: "Wed", type: "interval", km: "10.0", completed: true },
  { day: 10, label: "Thu", type: "easy", km: "7.0", completed: true },
  { day: 11, label: "Fri", type: "rest" },
  { day: 12, label: "Sat", type: "tempo", km: "11.2", completed: true },
  { day: 13, label: "Sun", type: "long", km: "18.0", completed: true },
  { day: 14, label: "Mon", type: "rest" },
  { day: 15, label: "Tue", type: "easy", km: "8.2", completed: true },
  { day: 16, label: "Wed", type: "interval", km: "10.0", completed: true },
  { day: 17, label: "Thu", type: "tempo", km: "10.0", isToday: true },
  { day: 18, label: "Fri", type: "rest" },
  { day: 19, label: "Sat", type: "easy", km: "8.0" },
  { day: 20, label: "Sun", type: "long", km: "18.0" },
  { day: 21, label: "Mon", type: "rest" },
];

export const INITIAL_MEALS: MealEntry[] = [
  {
    id: "m1",
    name: "Oatmeal, Banana & Boiled Eggs",
    slot: "Breakfast",
    time: "06:45",
    kcal: 485,
    proteinG: 24,
    carbsG: 66,
    fatG: 13,
    grams: 310,
  },
  {
    id: "m2",
    name: "Brown Rice & Grilled Chicken",
    slot: "Lunch",
    time: "12:30",
    kcal: 595,
    proteinG: 42,
    carbsG: 68,
    fatG: 17,
    grams: 380,
  },
  {
    id: "m3",
    name: "Soto Ayam Solo + Tempeh",
    slot: "Dinner",
    time: "19:15",
    kcal: 540,
    proteinG: 34,
    carbsG: 58,
    fatG: 16,
    grams: 400,
  },
  {
    id: "m4",
    name: "Electrolyte Gel & Dates",
    slot: "Snack",
    time: "16:10",
    kcal: 220,
    proteinG: 2,
    carbsG: 52,
    fatG: 1,
    grams: 95,
  },
];

export const INDONESIAN_FOOD_PRESETS = [
  { name: "Brown Rice & Grilled Chicken", kcal: 595, proteinG: 42, carbsG: 68, fatG: 17, grams: 380 },
  { name: "Nasi Pecel Madiun + Telur", kcal: 510, proteinG: 22, carbsG: 64, fatG: 18, grams: 350 },
  { name: "Gado-Gado Betawi (Light Sauce)", kcal: 460, proteinG: 21, carbsG: 48, fatG: 19, grams: 360 },
  { name: "Bubur Ayam Kampung", kcal: 380, proteinG: 20, carbsG: 54, fatG: 9, grams: 340 },
];
