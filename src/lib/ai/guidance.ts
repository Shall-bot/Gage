import { hotRaceSodiumNote, raceFueling } from "@/lib/clinical/race-fueling";
import { clinicalDisclaimer } from "@/lib/clinical/safety";
import type { Screening } from "@/lib/clinical/screening";
import type { AiCoachStructuredResponse } from "@/types/contracts";
import type { CoachContext } from "./context";
import type { Action, CoachDecision } from "./gemini";
import { nutritionActions } from "./nutrition";

type Advice = Omit<AiCoachStructuredResponse, "sessionId" | "createdAt">;

function trainingFacts({ training, checkin }: CoachContext) {
  const parts = [
    training.runCount
      ? `You logged ${training.distanceKm} km in ${training.runCount} eligible ${training.runCount === 1 ? "run" : "runs"} over the last 7 days.`
      : "No confirmed, coach-eligible runs in the last 7 days.",
  ];
  if (training.previousWeeklyKm != null) parts.push(`The prior three weeks averaged ${training.previousWeeklyKm} km.`);
  if (training.averageRpe != null) parts.push(`Average effort was ${training.averageRpe}/10.`);
  if (checkin) parts.push(`Your last fatigue rating was ${checkin.fatigueLevel}/10.`);
  return parts.join(" ");
}

function foodFacts({ nutrition: n }: CoachContext) {
  const days = `Food was logged on ${n.daysWithFood} of the last 7 completed days.`;
  if (!n.daysWithFood) return days;
  const protein = n.proteinDaysInRange == null ? "" :
    ` Protein fell within the reference range on ${n.proteinDaysInRange} of those days.`;
  return days + ` Recorded intake averaged ${n.averageKcal} kcal and ${n.averageProteinG} g protein on those days.` + protein;
}

function goalFacts({ race }: CoachContext) {
  if (!race) return "Choose an upcoming event plan to compare your goal with recent runs.";
  const time = !race.dateConfirmed ? "Confirm the race date." : race.daysUntil === 0
    ? "Today is race day." : `Race day is in ${race.daysUntil} ${race.daysUntil === 1 ? "day" : "days"}.`;
  return `Your ${race.label} plan is in the ${race.phase} phase. ${time}`;
}

function review(context: CoachContext) {
  return context.weekly ? ` ${trainingFacts(context)} ${foodFacts(context)}` : "";
}

function paceTip({ race, runnerMode }: CoachContext) {
  if (!race) return "";
  const parts = [];
  if (runnerMode === "target_pb" && race.predictedTimeSec != null) {
    const pace = Math.round(race.targetTimeSec / race.distanceKm);
    const paceText = Math.floor(pace / 60) + ":" + String(pace % 60).padStart(2, "0");
    if (race.predictedTimeSec > race.targetTimeSec) {
      parts.push("Recent runs suggest the goal is ambitious. Revisit the time goal before chasing splits.");
    } else {
      parts.push(`Your goal averages ${paceText} min/km. Start conservatively and keep effort steady.`);
    }
  } else {
    parts.push("Start conservatively and aim for a steady effort.");
    if (race.predictedTimeSec == null) parts.push("A recent confirmed run of at least 3 km would help assess the goal.");
  }
  if (race.climate === "hot_humid") parts.push("Slow down in heat and humidity.");
  if (race.elevationGainM) parts.push(`Allow slower uphill splits over the course's ${race.elevationGainM} m of ascent.`);
  if (race.predictedTimeSec != null && race.predictedTimeSec > race.cutOffMinutes * 60) {
    parts.push("The recent estimate exceeds the event cutoff. Review the distance with your coach.");
  }
  return parts.join(" ");
}

function fuelTip(health: Screening) {
  if (!health.race) return "";
  const plan = raceFueling(health.race, health.reference?.weightKg ?? null, null);
  if (!plan.applicable) return "Practice drinking to thirst in similar conditions. Check the location of aid stations.";
  const parts = [];
  if (plan.inRaceCarbsGPerHour) {
    parts.push(`The in-race carbohydrate range is ${plan.inRaceCarbsGPerHour} from drinks and food combined. Test it in training first.`);
  }
  if (plan.carbLoadingWindowHours) {
    parts.push(`The loading reference is ${plan.carbLoadingTargetGPerKg} starting 36–48 hours before the race.`);
  }
  if (!health.race.dateConfirmed) parts.push("Confirm the event date first.");
  parts.push("Use thirst and practice runs to guide hydration.");
  if (plan.notes.includes(hotRaceSodiumNote)) parts.push(hotRaceSodiumNote);
  return parts.join(" ");
}

function actionText(context: CoachContext, health: Screening): Record<Action, string> {
  const next = context.schedule?.nextSession?.replaceAll("_", " ");
  return {
    ...nutritionActions(health),
    check_in: "Update your weekly check-in with sleep, fatigue and any symptoms.",
    review_runs: "Confirm recent runs and record perceived effort so you can compare similar sessions.",
    recover: next && next !== "rest"
      ? `Replace the next ${next} session with rest and reassess fatigue before resuming.`
      : "Take a rest day and reassess fatigue before resuming. Seek medical advice if it persists.",
    resume: "Leave missed sessions out. Keep the next rest day and avoid doubling up to catch up.",
    review_goal: context.race
      ? "Review your goal against recent runs and the event cutoff with your coach."
      : "Select a race plan and record a recent representative run to check your target.",
    food_log: "Check food portions, snacks and drinks before comparing your totals with daily targets.",
    fueling: "Practice your race fuel during training and count carbohydrate from both gels and drinks.",
    schedule: next
      ? `Your next scheduled session is ${next}. Review fatigue before it and preserve the planned recovery days.`
      : "Keep recovery days in your schedule and review the next week with your coach.",
  };
}

// Prioritas permintaan pelari tidak dapat dibuang oleh model.
function requiredActions(context: CoachContext): Action[] {
  const { topics, schedule, race } = context;
  const actions: Action[] = [];
  if (topics.includes("missed") || schedule?.missedCount) actions.push("resume");
  if (topics.includes("protein")) actions.push("protein");
  if (topics.includes("carbs")) actions.push("carbs");
  if (topics.includes("energy")) actions.push("energy");
  if (topics.includes("hydration")) actions.push("hydration");
  if (topics.includes("nutrition")) actions.push("food_log");
  if (topics.includes("fueling") || (topics.includes("carbs") && race)) actions.push(race ? "fueling" : "review_goal");
  if (topics.includes("pacing")) actions.push("review_goal");
  if (topics.includes("schedule")) actions.push("schedule");
  return actions;
}

export function needsRecovery(context: CoachContext) {
  return (context.checkin?.fatigueLevel ?? 0) >= 7 || context.topics.includes("recovery");
}

export function advice(context: CoachContext, health: Screening, decision: CoachDecision | null): Advice {
  const { topics, weekly, race } = context;
  const safetyAlerts = health.owner.alerts;
  const fallback = { safetyAlerts, clinicalDisclaimer, generatedBy: "rule_based_fallback" as const };
  if (safetyAlerts.length) {
    const details = safetyAlerts.some((a) => a.severity === "critical") ? "" : review(context);
    return {
      ...fallback, summary: safetyAlerts[0].title + "." + details,
      actionItems: safetyAlerts.map((a) => a.message),
      pacingOrFuelingTip: null,
    };
  }
  const actions = actionText(context, health);
  const missedActions = context.schedule?.missedCount || topics.includes("missed") ? [actions.resume] : [];
  if (needsRecovery(context) || decision?.safety === "hold") {
    return {
      ...fallback,
      summary: "Prioritize recovery before changing your training load." + review(context),
      actionItems: [actions.recover, ...missedActions, actions.check_in],
      pacingOrFuelingTip: null,
    };
  }
  if (!health.ageSupported) {
    return {
      ...fallback,
      summary: "The nutrition estimates cover ages 19–78." + review(context),
      actionItems: [...missedActions, "Ask a qualified clinician or sports dietitian for age-appropriate guidance."],
      pacingOrFuelingTip: null,
    };
  }

  const requested = requiredActions(context);
  const defaults: Action[] = [
    context.checkin ? "review_runs" : "check_in",
    context.nutrition.daysWithFood < 7 ? "food_log" : "protein",
  ];
  const selected = [...new Set([...requested, ...(decision?.actionItems ?? defaults)])];
  const focus = decision?.summaryFocus;
  const summary = new Set<string>();
  if (focus === "race" && race) summary.add(goalFacts(context));
  if (focus === "nutrition") summary.add(foodFacts(context));
  if (focus === "training") summary.add(trainingFacts(context));
  if (focus === "recovery") summary.add("Check how you feel before the next session.");
  if (weekly || topics.includes("schedule") || topics.includes("missed")) summary.add(trainingFacts(context));
  if (weekly || topics.some((t) => ["nutrition", "protein", "hydration", "energy", "carbs"].includes(t))) {
    summary.add(foodFacts(context));
  }
  if ((weekly && race) || topics.includes("pacing") || topics.includes("fueling")) summary.add(goalFacts(context));
  const missed = context.schedule?.missedCount;
  if (missed) {
    summary.add(`${missed} ${missed === 1 ? "session was" : "sessions were"} skipped or unconfirmed this week.`);
  }
  if (!summary.size) summary.add(trainingFacts(context));

  const tip = decision?.pacingOrFuelingTip ?? (weekly ? "both" : "none");
  const tips = [];
  if (race && (topics.includes("pacing") || tip === "pacing" || tip === "both")) tips.push(paceTip(context));
  if (race && (topics.includes("fueling") || topics.includes("carbs") || topics.includes("hydration") ||
      tip === "fueling" || tip === "both")) {
    tips.push(fuelTip(health));
  }
  return {
    ...fallback, generatedBy: decision ? "llm" : "rule_based_fallback",
    summary: [...summary].join(" "), actionItems: [...new Set(selected.map((key) => actions[key]))],
    pacingOrFuelingTip: tips.join(" ") || null,
  };
}
