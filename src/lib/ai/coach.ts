import { randomUUID } from "node:crypto";
import { z } from "zod";
import type { AiCoachRequest, AiCoachStructuredResponse } from "@/types/contracts";
import { getPrisma } from "@/lib/db/prisma";
import type { Athlete } from "@/lib/clinical/http";
import { screening } from "@/lib/clinical/screening";
import { coachContext } from "./context";
import { askGemini } from "./gemini";
import { advice, needsRecovery } from "./guidance";

export const coachInput = z.strictObject({
  userMessage: z.string().trim().min(1).max(2000),
  includeWeeklySummary: z.boolean(),
  planId: z.uuid().nullish(),
});

export async function coach(
  athlete: Athlete, input: z.infer<typeof coachInput>, now: Date,
): Promise<AiCoachStructuredResponse> {
  const request: AiCoachRequest = { ...input, userId: athlete.id };
  const read = (at: Date) => screening(athlete, at, request.planId, request.userMessage);
  const before = await read(now);
  const context = await coachContext(athlete, request, before, now);
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const useModel = apiKey && before.ageSupported && !before.owner.alerts.length && !needsRecovery(context);

  const decision = useModel ? await askGemini(context, apiKey) : null;
  // Periksa lagi setelah panggilan model, termasuk bila gagal. Check-in baru
  // selama menunggu harus dapat membatalkan saran yang sebelumnya diizinkan.
  const after = useModel ? await read(new Date()) : before;
  const current = useModel ? await coachContext(athlete, request, after, new Date()) : context;
  const createdAt = new Date();
  const result = {
    sessionId: randomUUID(), createdAt: createdAt.toISOString(),
    ...advice(current, after, decision),
  } satisfies AiCoachStructuredResponse;
  await getPrisma().aiCoachSession.create({
    data: {
      id: result.sessionId, createdAt, userId: athlete.id, userMessage: request.userMessage,
      response: { ...result, safetyAlerts: result.safetyAlerts.map((alert) => ({ ...alert })) },
      generatedBy: result.generatedBy,
    },
  });
  return result;
}
