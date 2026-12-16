"use client";

import React, { useState } from "react";
import {
  calculateClinicalMetrics,
  INITIAL_MEALS,
  type AthleteBodyState,
  type MealEntry,
  type RaceEvent,
  type TabId,
} from "@/lib/mock/gage-data";
import { FloatingDock } from "@/components/gage/FloatingDock";
import { HomeScreen } from "@/components/gage/screens/HomeScreen";
import { EventsScreen } from "@/components/gage/screens/EventsScreen";
import { TrainingScreen } from "@/components/gage/screens/TrainingScreen";
import { FuelScreen } from "@/components/gage/screens/FuelScreen";
import { AccountScreen } from "@/components/gage/screens/AccountScreen";
import { ScanMealSheet } from "@/components/gage/screens/ScanMealSheet";
import { BodyProfileSheet } from "@/components/gage/screens/BodyProfileSheet";
import { EventDetailSheet } from "@/components/gage/screens/EventDetailSheet";
import { LogRunSheet, type LoggedRunPayload } from "@/components/gage/screens/LogRunSheet";

type ActiveSheet = "none" | "scan_meal" | "body_profile" | "log_run_ocr" | "log_run_manual";

export default function GageAppPage() {
  const [activeTab, setActiveTab] = useState<TabId>("home");
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>("none");
  const [detailRace, setDetailRace] = useState<RaceEvent | null>(null);
  const [selectedRaceId, setSelectedRaceId] = useState("mnrn-2027");
  const [weeklyKm, setWeeklyKm] = useState(54.2);
  const [lastRunLabel, setLastRunLabel] = useState("Last: Tempo · 10.0 km · 5:05/km");
  const [meals, setMeals] = useState<MealEntry[]>(INITIAL_MEALS);
  const [waterCurrentL, setWaterCurrentL] = useState(2.1);
  const [body, setBody] = useState<AthleteBodyState>({
    heightCm: 171,
    weightKg: 64.0,
    sex: "male",
    age: 24,
    waistCm: 76,
    goalMode: "target_pb",
  });

  const clinical = calculateClinicalMetrics(body);
  const consumedKcal = meals.reduce((sum, m) => sum + m.kcal, 0);

  const handleSaveRun = (run: LoggedRunPayload) => {
    setWeeklyKm((prev) => Number((prev + run.distanceKm).toFixed(1)));
    const paceSecTotal = Math.round((run.durationMin * 60) / Math.max(0.1, run.distanceKm));
    const paceStr = `${Math.floor(paceSecTotal / 60)}:${String(paceSecTotal % 60).padStart(2, "0")}/km`;
    setLastRunLabel(`Last: ${run.title} · ${run.distanceKm.toFixed(1)} km · ${paceStr}`);
  };

  if (detailRace) {
    return (
      <EventDetailSheet
        race={detailRace}
        isTargetRace={detailRace.id === selectedRaceId}
        onClose={() => setDetailRace(null)}
        onSetTargetRace={(id) => setSelectedRaceId(id)}
      />
    );
  }

  if (activeSheet === "log_run_ocr" || activeSheet === "log_run_manual") {
    return (
      <LogRunSheet
        initialMode={activeSheet === "log_run_manual" ? "manual" : "ocr"}
        onClose={() => setActiveSheet("none")}
        onSaveRun={handleSaveRun}
      />
    );
  }

  if (activeSheet === "scan_meal") {
    return (
      <ScanMealSheet
        onClose={() => setActiveSheet("none")}
        onSaveMeal={(meal) => setMeals((prev) => [meal, ...prev])}
      />
    );
  }

  if (activeSheet === "body_profile") {
    return (
      <BodyProfileSheet
        initialBody={body}
        onClose={() => setActiveSheet("none")}
        onSaveBody={(next) => setBody(next)}
      />
    );
  }

  return (
    <>
      {activeTab === "home" && (
        <HomeScreen
          bmi={clinical.bmi}
          bmiStatus={clinical.bmiStatus}
          consumedKcal={consumedKcal}
          dailyFuelKcal={clinical.dailyFuelKcal}
          waterL={clinical.waterL}
          weeklyKm={weeklyKm}
          onNavigate={setActiveTab}
          onOpenBodyInput={() => setActiveSheet("body_profile")}
          onOpenLogRun={(mode) =>
            setActiveSheet(mode === "manual" ? "log_run_manual" : "log_run_ocr")
          }
        />
      )}

      {activeTab === "events" && (
        <EventsScreen
          selectedRaceId={selectedRaceId}
          onOpenRaceDetail={(race) => setDetailRace(race)}
        />
      )}

      {activeTab === "training" && (
        <TrainingScreen
          weeklyKm={weeklyKm}
          weeklyTargetKm={58}
          onOpenLogRun={(mode) =>
            setActiveSheet(mode === "manual" ? "log_run_manual" : "log_run_ocr")
          }
        />
      )}

      {activeTab === "fuel" && (
        <FuelScreen
          meals={meals}
          dailyFuelKcal={clinical.dailyFuelKcal}
          waterTargetL={clinical.waterL}
          waterCurrentL={waterCurrentL}
          bmi={clinical.bmi}
          bmiStatus={clinical.bmiStatus}
          onAddWater={() => setWaterCurrentL((w) => Number((w + 0.25).toFixed(2)))}
          onOpenScanMeal={() => setActiveSheet("scan_meal")}
          onOpenBodyInput={() => setActiveSheet("body_profile")}
        />
      )}

      {activeTab === "account" && (
        <AccountScreen
          bmi={clinical.bmi}
          bmiStatus={clinical.bmiStatus}
          weeklyKm={weeklyKm}
          lastRunLabel={lastRunLabel}
          onOpenLogRun={(mode) =>
            setActiveSheet(mode === "manual" ? "log_run_manual" : "log_run_ocr")
          }
          onOpenBodyInput={() => setActiveSheet("body_profile")}
        />
      )}

      <FloatingDock activeTab={activeTab} onSelectTab={setActiveTab} />
    </>
  );
}
