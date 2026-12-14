/**
 * Gagé — Shared TypeScript Domain & API Contracts (v1.0)
 *
 * Single Source of Truth across:
 * - Track UI (Frontend & PWA)
 * - Track Backend A (Performance, Screenshot OCR/GPX Ingestion & Events)
 * - Track Backend B (Clinical Nutrition, Anthropometry, AI Coach & Safety)
 *
 * IMPORTANT: Any breaking change to this file must be agreed upon before merging.
 */

// ============================================================================
// 1. User & Onboarding (M1)
// ============================================================================

export type BiologicalSex = "male" | "female";
export type RunnerMode = "target_pb" | "finish_strong";
export type ActivityLevelFactor =
  | "sedentary" // 1.2
  | "lightly_active" // 1.375
  | "moderately_active" // 1.55
  | "very_active" // 1.725
  | "extra_active"; // 1.9

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  birthDate: string; // ISO date YYYY-MM-DD
  sex: BiologicalSex;
  runnerMode: RunnerMode;
  activityLevel: ActivityLevelFactor;
  maxHrOverride?: number | null;
  stravaConnected: boolean;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// 2. Performance Tracker & Ingestion (M2 / M2b)
// ============================================================================

export type WorkoutSource = "screenshot_ocr" | "manual" | "gpx" | "strava";

export interface WorkoutRecord {
  id: string;
  userId: string;
  source: WorkoutSource;
  externalId?: string | null;
  startedAt: string; // ISO datetime
  distanceKm: number;
  durationSec: number;
  avgPaceSecPerKm: number;
  avgHr?: number | null;
  maxHr?: number | null;
  elevationGainM?: number | null;
  rpe?: number | null; // 1-10
  notes?: string | null;
  /** Must be true after Human-in-the-Loop confirmation for screenshot_ocr */
  userVerified: boolean;
  /**
   * Compliance Firewall:
   * MUST ALWAYS be false when source === "strava".
   * AI Coach endpoints MUST filter workouts where aiEligible === true.
   */
  aiEligible: boolean;
  createdAt: string;
}

export interface ScreenshotOcrExtractResponse {
  extracted: {
    startedAt?: string | null;
    distanceKm?: number | null;
    durationSec?: number | null;
    avgPaceSecPerKm?: number | null;
    avgHr?: number | null;
    maxHr?: number | null;
    elevationGainM?: number | null;
    detectedApp?: string | null;
  };
  confidence: "high" | "medium" | "low";
  warnings: string[];
  requiresUserConfirmation: true;
}

export interface WeeklyHealthCheckin {
  id: string;
  userId: string;
  recordedAt: string; // ISO date
  restingHrBpm?: number | null;
  sleepHoursAvg?: number | null;
  fatigueLevel: number; // 1-10
  sorenessOrInjuryNotes?: string | null;
  hasRedFlagSymptoms: boolean; // chest pain, severe dizziness, acute injury
}

export interface HrZoneDistribution {
  zone1Pct: number;
  zone2Pct: number;
  zone3Pct: number;
  zone4Pct: number;
  zone5Pct: number;
}

export interface PerformanceDashboardSummary {
  weeklyVolumeKm: number;
  previous3WeekAvgKm: number;
  acuteLoadChangePct: number;
  acuteLoadWarning: boolean; // true if > 15% sudden jump
  longestRun30dKm: number;
  recentAvgPaceSecPerKm: number | null;
  recentAvgHr: number | null;
  hrZones: HrZoneDistribution | null;
}

// ============================================================================
// 3. Event Preparation & Management (M3)
// ============================================================================

export type RaceDistanceLabel = "5K" | "10K" | "21.1K" | "42.2K";
export type ClimateProfile = "hot_humid" | "moderate" | "cool_highland";
export type TrainingPhase = "base" | "build" | "peak" | "taper";
export type WorkoutType =
  | "easy_run"
  | "tempo"
  | "interval"
  | "long_run"
  | "recovery"
  | "rest";

export interface EventDistanceOption {
  label: RaceDistanceLabel;
  distanceKm: number;
  cotMinutes: number;
  registrationIdr?: number | null;
}

export interface RoadRunningEvent {
  id: string;
  slug: string;
  name: string;
  city: string;
  province: string;
  eventDate: string; // ISO date YYYY-MM-DD
  dateConfirmed: boolean;
  distances: EventDistanceOption[];
  elevationGainM?: number | null;
  climateProfile: ClimateProfile;
  officialUrl?: string | null;
  isCustom: boolean;
}

export interface UserEventPlan {
  id: string;
  userId: string;
  eventId: string;
  event?: RoadRunningEvent;
  targetDistanceKm: number;
  targetTimeSec: number;
  targetPaceSecPerKm: number;
  readinessScore: number; // 0-100
  currentPhase: TrainingPhase;
  weeksRemaining: number;
  createdAt: string;
}

export interface TrainingSession {
  id: string;
  planId: string;
  weekNumber: number;
  phase: TrainingPhase;
  scheduledDate: string; // ISO date
  workoutType: WorkoutType;
  targetDistanceKm: number;
  targetPaceRange: string; // e.g., "5:30 - 5:45 /km"
  description: string;
  status: "planned" | "completed" | "skipped";
}

export interface PlanChecklistItem {
  id: string;
  planId: string;
  category: "admin" | "medical" | "gear" | "fueling";
  title: string;
  note?: string | null;
  completed: boolean;
}

// ============================================================================
// 4. Clinical Nutrition & Anthropometry (M4)
// ============================================================================

export type BmiCategoryWhoAsiaPacific =
  | "underweight" // < 18.5
  | "normal" // 18.5 - 22.9
  | "overweight_at_risk" // 23.0 - 24.9
  | "obese_1" // 25.0 - 29.9
  | "obese_2"; // >= 30.0

export type BmiCategoryKemenkesRi =
  | "underweight" // < 18.5
  | "normal" // 18.5 - 25.0
  | "overweight_mild" // > 25.0 - 27.0
  | "obese"; // > 27.0

export interface AnthropometryLog {
  id: string;
  userId: string;
  weightKg: number;
  heightCm: number;
  waistCm?: number | null;
  bmiValue: number;
  bmiWhoAsiaPacific: BmiCategoryWhoAsiaPacific;
  bmiKemenkesRi: BmiCategoryKemenkesRi;
  bmrKcal: number; // Mifflin-St Jeor (1990)
  tdeeBaseKcal: number;
  recordedAt: string;
}

export type TrainingIntensityTier =
  | "light" // 3-5 g/kg/day carbs
  | "moderate" // 5-7 g/kg/day carbs (~1h/day)
  | "endurance" // 6-10 g/kg/day carbs (1-3h/day)
  | "carb_loading"; // 10-12 g/kg/day carbs (36-48h pre-race >90m)

export interface DailyNutritionTargets {
  targetCaloriesKcal: number;
  carbsMinG: number;
  carbsMaxG: number;
  proteinMinG: number; // 1.2 - 2.0 g/kg/day (ACSM 2016)
  proteinMaxG: number;
  proteinPerMealG: number; // ~0.3 g/kg/meal
  fatMinG: number;
  fatMaxG: number;
  fluidTargetMl: number;
  intensityTier: TrainingIntensityTier;
}

export interface FoodItem {
  id: string;
  name: string;
  category: "staple" | "protein" | "fruit_veg" | "snack" | "sport_fuel" | "hydration";
  servingLabel: string; // e.g., "100g", "1 porsi", "1 gel"
  caloriesKcal: number;
  carbsG: number;
  proteinG: number;
  fatG: number;
  sodiumMg: number;
  fluidMl: number;
}

export interface NutritionLog {
  id: string;
  userId: string;
  logDate: string; // ISO date YYYY-MM-DD
  foodItemId?: string | null;
  customFoodName?: string | null;
  servings: number;
  caloriesKcal: number;
  carbsG: number;
  proteinG: number;
  fatG: number;
  sodiumMg: number;
  fluidMl: number;
}

export interface RaceFuelingProtocol {
  applicable: boolean; // true for HM / FM or events > 90 min
  carbLoadingWindowHours: number; // 36-48h
  carbLoadingTargetGPerKg: string; // "10-12 g/kg/day"
  inRaceCarbsGPerHour: string; // "40-60 g/hour"
  inRaceFluidMlPerHour: string; // "600-900 ml/hour"
  inRaceSodiumMgPerHour: string; // "500-1000 mg/hour"
  notes: string[];
}

// ============================================================================
// 5. AI Personal Coach & Clinical Safety (M5 / M6)
// ============================================================================

export type AlertSeverity = "info" | "warning" | "critical";

export interface ClinicalRedFlagAlert {
  code:
    | "ACUTE_MEDICAL_SYMPTOM"
    | "OVERLOAD_VOLUME_SPIKE"
    | "LOW_ENERGY_AVAILABILITY"
    | "UNREALISTIC_PB_TIMELINE";
  severity: AlertSeverity;
  title: string;
  message: string;
  blocksHighIntensityPlan: boolean;
}

export interface AiCoachRequest {
  userId: string;
  planId?: string | null;
  userMessage: string;
  /** Backend MUST build context exclusively from aiEligible === true records */
  includeWeeklySummary: boolean;
}

export interface AiCoachStructuredResponse {
  sessionId: string;
  summary: string;
  actionItems: string[];
  pacingOrFuelingTip?: string | null;
  safetyAlerts: ClinicalRedFlagAlert[];
  clinicalDisclaimer: string;
  generatedBy: "llm" | "rule_based_fallback";
  createdAt: string;
}

export interface FhirInspiredObservation {
  resourceType: "Observation";
  status: "final";
  code: {
    text: string;
    loincCode?: string;
  };
  effectiveDateTime: string;
  valueQuantity: {
    value: number;
    unit: string;
  };
}

export interface FhirInspiredHealthSummaryExport {
  exportedAt: string;
  standardReference: "HL7 FHIR Observation (Conceptual Mapping)";
  clinicalDisclaimer: string;
  observations: FhirInspiredObservation[];
}
