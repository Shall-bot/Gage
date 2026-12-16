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

type ActiveSheet = "none" | "scan_meal" | "body_profile";

export default function GageAppPage() {
  const [activeTab, setActiveTab] = useState<TabId>("home");
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>("none");
  const [detailRace, setDetailRace] = useState<RaceEvent | null>(null);
  const [selectedRaceId, setSelectedRaceId] = useState("mnrn-2027");
  const [weeklyKm, setWeeklyKm] = useState(54.2);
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
        />
      )}

      {activeTab === "events" && (
        <EventsScreen
          selectedRaceId={selectedRaceId}
          onOpenRaceDetail={(race) => setDetailRace(race)}
        />
      )}

      {activeTab === "training" && (
        <TrainingScreen weeklyKm={weeklyKm} weeklyTargetKm={58} />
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
          onAddWorkoutKm={(km) => setWeeklyKm((prev) => Number((prev + km).toFixed(1)))}
          onOpenBodyInput={() => setActiveSheet("body_profile")}
        />
      )}

      <FloatingDock activeTab={activeTab} onSelectTab={setActiveTab} />
    </>
  );
}
