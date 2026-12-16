-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "BiologicalSex" AS ENUM ('male', 'female');

-- CreateEnum
CREATE TYPE "RunnerMode" AS ENUM ('target_pb', 'finish_strong');

-- CreateEnum
CREATE TYPE "ActivityLevel" AS ENUM ('sedentary', 'lightly_active', 'moderately_active', 'very_active', 'extra_active');

-- CreateEnum
CREATE TYPE "WorkoutSource" AS ENUM ('screenshot_ocr', 'manual', 'gpx', 'strava');

-- CreateEnum
CREATE TYPE "ClimateProfile" AS ENUM ('hot_humid', 'moderate', 'cool_highland');

-- CreateEnum
CREATE TYPE "TrainingPhase" AS ENUM ('base', 'build', 'peak', 'taper');

-- CreateEnum
CREATE TYPE "WorkoutType" AS ENUM ('easy_run', 'tempo', 'interval', 'long_run', 'recovery', 'rest');

-- CreateEnum
CREATE TYPE "SessionStatus" AS ENUM ('planned', 'completed', 'skipped');

-- CreateEnum
CREATE TYPE "ChecklistCategory" AS ENUM ('admin', 'medical', 'gear', 'fueling');

-- CreateEnum
CREATE TYPE "FoodCategory" AS ENUM ('staple', 'protein', 'fruit_veg', 'snack', 'sport_fuel', 'hydration');

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "birth_date" DATE NOT NULL,
    "sex" "BiologicalSex" NOT NULL,
    "runner_mode" "RunnerMode" NOT NULL,
    "activity_level" "ActivityLevel" NOT NULL,
    "max_hr_override" INTEGER,
    "strava_athlete_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "anthropometry_logs" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "weight_kg" DOUBLE PRECISION NOT NULL,
    "height_cm" DOUBLE PRECISION NOT NULL,
    "waist_cm" DOUBLE PRECISION,
    "bmi_value" DOUBLE PRECISION NOT NULL,
    "bmr_kcal" DOUBLE PRECISION NOT NULL,
    "tdee_base_kcal" DOUBLE PRECISION NOT NULL,
    "recorded_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "anthropometry_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workouts" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "source" "WorkoutSource" NOT NULL,
    "external_id" TEXT,
    "started_at" TIMESTAMP(3) NOT NULL,
    "distance_km" DOUBLE PRECISION NOT NULL,
    "duration_sec" INTEGER NOT NULL,
    "avg_pace_sec_km" DOUBLE PRECISION NOT NULL,
    "avg_hr" INTEGER,
    "max_hr" INTEGER,
    "elevation_m" DOUBLE PRECISION,
    "rpe" INTEGER,
    "notes" TEXT,
    "user_verified" BOOLEAN NOT NULL DEFAULT false,
    "ai_eligible" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "workouts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "weekly_health_checkins" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "recorded_at" DATE NOT NULL,
    "resting_hr_bpm" INTEGER,
    "sleep_hours_avg" DOUBLE PRECISION,
    "fatigue_level" INTEGER NOT NULL,
    "soreness_or_injury_notes" TEXT,
    "has_red_flag_symptoms" BOOLEAN NOT NULL,

    CONSTRAINT "weekly_health_checkins_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "events" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "province" TEXT NOT NULL,
    "event_date" DATE NOT NULL,
    "date_confirmed" BOOLEAN NOT NULL DEFAULT false,
    "distances_json" JSONB NOT NULL,
    "elevation_gain_m" INTEGER,
    "climate_profile" "ClimateProfile" NOT NULL,
    "official_url" TEXT,
    "is_custom" BOOLEAN NOT NULL DEFAULT false,
    "owner_id" UUID,

    CONSTRAINT "events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_event_plans" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "target_distance_km" DOUBLE PRECISION NOT NULL,
    "target_time_sec" INTEGER NOT NULL,
    "readiness_score" DOUBLE PRECISION NOT NULL,
    "current_phase" "TrainingPhase" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_event_plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "training_sessions" (
    "id" UUID NOT NULL,
    "plan_id" UUID NOT NULL,
    "week_number" INTEGER NOT NULL,
    "phase" "TrainingPhase" NOT NULL,
    "scheduled_date" DATE NOT NULL,
    "workout_type" "WorkoutType" NOT NULL,
    "target_distance_km" DOUBLE PRECISION NOT NULL,
    "target_pace_range" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "status" "SessionStatus" NOT NULL DEFAULT 'planned',

    CONSTRAINT "training_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "plan_checklists" (
    "id" UUID NOT NULL,
    "plan_id" UUID NOT NULL,
    "category" "ChecklistCategory" NOT NULL,
    "title" TEXT NOT NULL,
    "note" TEXT,
    "completed" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "plan_checklists_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "food_items" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "category" "FoodCategory" NOT NULL,
    "serving_label" TEXT NOT NULL,
    "calories_kcal" DOUBLE PRECISION NOT NULL,
    "carbs_g" DOUBLE PRECISION NOT NULL,
    "protein_g" DOUBLE PRECISION NOT NULL,
    "fat_g" DOUBLE PRECISION NOT NULL,
    "sodium_mg" DOUBLE PRECISION NOT NULL,
    "fluid_ml" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "food_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "nutrition_logs" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "food_item_id" UUID,
    "custom_food_name" TEXT,
    "servings" DOUBLE PRECISION NOT NULL,
    "calories_kcal" DOUBLE PRECISION NOT NULL,
    "carbs_g" DOUBLE PRECISION NOT NULL,
    "protein_g" DOUBLE PRECISION NOT NULL,
    "fat_g" DOUBLE PRECISION NOT NULL,
    "sodium_mg" DOUBLE PRECISION NOT NULL,
    "fluid_ml" DOUBLE PRECISION NOT NULL,
    "log_date" DATE NOT NULL,

    CONSTRAINT "nutrition_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_coach_sessions" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "user_message" TEXT NOT NULL,
    "response" JSONB NOT NULL,
    "generated_by" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_coach_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_strava_athlete_id_key" ON "users"("strava_athlete_id");

-- CreateIndex
CREATE INDEX "anthropometry_logs_user_id_recorded_at_idx" ON "anthropometry_logs"("user_id", "recorded_at");

-- CreateIndex
CREATE INDEX "workouts_user_id_started_at_idx" ON "workouts"("user_id", "started_at");

-- CreateIndex
CREATE UNIQUE INDEX "workouts_user_id_source_external_id_key" ON "workouts"("user_id", "source", "external_id");

-- CreateIndex
CREATE INDEX "weekly_health_checkins_user_id_recorded_at_idx" ON "weekly_health_checkins"("user_id", "recorded_at");

-- CreateIndex
CREATE UNIQUE INDEX "events_slug_key" ON "events"("slug");

-- CreateIndex
CREATE INDEX "user_event_plans_user_id_idx" ON "user_event_plans"("user_id");

-- CreateIndex
CREATE INDEX "training_sessions_plan_id_scheduled_date_idx" ON "training_sessions"("plan_id", "scheduled_date");

-- CreateIndex
CREATE INDEX "plan_checklists_plan_id_idx" ON "plan_checklists"("plan_id");

-- CreateIndex
CREATE UNIQUE INDEX "food_items_name_key" ON "food_items"("name");

-- CreateIndex
CREATE INDEX "nutrition_logs_user_id_log_date_idx" ON "nutrition_logs"("user_id", "log_date");

-- CreateIndex
CREATE INDEX "ai_coach_sessions_user_id_created_at_idx" ON "ai_coach_sessions"("user_id", "created_at");

-- AddForeignKey
ALTER TABLE "anthropometry_logs" ADD CONSTRAINT "anthropometry_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workouts" ADD CONSTRAINT "workouts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "weekly_health_checkins" ADD CONSTRAINT "weekly_health_checkins_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "events" ADD CONSTRAINT "events_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_event_plans" ADD CONSTRAINT "user_event_plans_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_event_plans" ADD CONSTRAINT "user_event_plans_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "training_sessions" ADD CONSTRAINT "training_sessions_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "user_event_plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plan_checklists" ADD CONSTRAINT "plan_checklists_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "user_event_plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nutrition_logs" ADD CONSTRAINT "nutrition_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nutrition_logs" ADD CONSTRAINT "nutrition_logs_food_item_id_fkey" FOREIGN KEY ("food_item_id") REFERENCES "food_items"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_coach_sessions" ADD CONSTRAINT "ai_coach_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Strava Data Firewall & Human-in-the-Loop, ditegakkan di database
ALTER TABLE "workouts" ADD CONSTRAINT "workouts_strava_not_ai_eligible"
  CHECK ("source" <> 'strava' OR "ai_eligible" = false);
ALTER TABLE "workouts" ADD CONSTRAINT "workouts_ocr_verified"
  CHECK ("source" <> 'screenshot_ocr' OR "user_verified" = true);
ALTER TABLE "workouts" ADD CONSTRAINT "workouts_rpe_range"
  CHECK ("rpe" IS NULL OR "rpe" BETWEEN 1 AND 10);

-- Tabel di schema public terekspos lewat Data API Supabase. RLS aktif tanpa policy
-- menutup akses anon/authenticated; Prisma (pemilik tabel) tidak terpengaruh.
ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "anthropometry_logs" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "workouts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "weekly_health_checkins" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "events" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "user_event_plans" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "training_sessions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "plan_checklists" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "food_items" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "nutrition_logs" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ai_coach_sessions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "_prisma_migrations" ENABLE ROW LEVEL SECURITY;
