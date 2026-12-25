import { z } from "zod";
import type { CoachContext } from "./context";

// Keluaran adalah keputusan dari kosakata tertutup. Semua angka, peringatan dan
// kalimat yang dilihat pelari disusun di server dari data yang sudah divalidasi.
const focus = z.enum(["training", "nutrition", "race", "recovery"]);
const action = z.enum([
  "check_in", "review_runs", "recover", "resume", "review_goal", "food_log",
  "protein", "hydration", "fueling", "schedule", "carbs", "energy",
]);
const tip = z.enum(["pacing", "fueling", "both", "none"]);
const safety = z.enum(["routine", "hold"]);

const decision = z.strictObject({
  summaryFocus: focus,
  actionItems: z.array(action).min(1).max(3),
  pacingOrFuelingTip: tip,
  safety: safety,
}).refine((d) => new Set(d.actionItems).size === d.actionItems.length);

export type CoachDecision = z.infer<typeof decision>;
export type Action = z.infer<typeof action>;

const schema = {
  type: "object",
  additionalProperties: false,
  properties: {
    summaryFocus: { type: "string", enum: focus.options },
    actionItems: { type: "array", minItems: 1, maxItems: 3, items: { type: "string", enum: action.options } },
    pacingOrFuelingTip: { type: "string", enum: tip.options },
    safety: { type: "string", enum: safety.options },
  },
  required: ["summaryFocus", "actionItems", "pacingOrFuelingTip", "safety"],
};

const interaction = z.object({
  status: z.literal("completed").optional(),
  steps: z.array(z.object({
    type: z.string(),
    content: z.array(z.object({ type: z.string(), text: z.string().optional() })).optional(),
  })),
});

const prompt = `Plan a running coach response using only the structured facts below.
Choose the summary focus that best answers the topics. Select up to three distinct actions
in priority order. Use resume for missed sessions, recover for fatigue, check_in if the
check-in is missing. Consider sleep, RPE, training phase, goal, distance and the 7 completed
days of food logs. Missing entries are unknown. Do not infer a medical condition.
Use review_goal and a pacing tip for PB questions. Use food_log, carbs, energy, protein, hydration or
fueling for nutrition questions. Race tips require an upcoming race. Choose hold if the
runner should pause and seek human review. Never recommend a load increase.`;

export async function askGemini(context: CoachContext, apiKey: string): Promise<CoachDecision | null> {
  try {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method: "POST", cache: "no-store", redirect: "error",
      headers: { "content-type": "application/json", "x-goog-api-key": apiKey, "Api-Revision": "2026-05-20" },
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({
        model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
        store: false,
        input: [{ type: "text", text: prompt + "\n" + JSON.stringify(context) }],
        response_format: { type: "text", mime_type: "application/json", schema },
      }),
    });
    if (!response.ok) return null;
    const output = interaction.parse(await response.json()).steps
      .filter((step) => step.type === "model_output")
      .flatMap((step) => step.content ?? [])
      .filter((part) => part.type === "text")
      .map((part) => part.text ?? "").join("");
    return decision.parse(JSON.parse(output));
  } catch {
    // Kuota, timeout, jaringan dan keluaran tidak valid semuanya memakai aturan lokal.
    return null;
  }
}
