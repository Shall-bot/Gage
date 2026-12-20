import { describe, expect, it } from "vitest";
import { checkinInputSchema } from "@/lib/running/checkin";

const input = { recordedAt: "2026-12-14", fatigueLevel: 5, hasRedFlagSymptoms: false };

describe("health check-in", () => {
  it("menerima input minimal", () => {
    expect(checkinInputSchema.safeParse(input).success).toBe(true);
  });

  it("menolak fatigue di luar 1-10 dan red flag kosong", () => {
    expect(checkinInputSchema.safeParse({ ...input, fatigueLevel: 11 }).success).toBe(false);
    expect(checkinInputSchema.safeParse({ ...input, hasRedFlagSymptoms: undefined }).success).toBe(false);
  });
});
