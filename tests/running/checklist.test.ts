import { describe, expect, it } from "vitest";
import { defaultChecklist, itemUpdateSchema } from "@/lib/running/plan/checklist";

describe("race checklist", () => {
  it("fueling hanya untuk HM dan FM", () => {
    expect(defaultChecklist(10).some((i) => i.category === "fueling")).toBe(false);
    expect(defaultChecklist(21.0975).some((i) => i.category === "fueling")).toBe(true);
  });

  it("menolak update kosong dan membuang planId kiriman client", () => {
    expect(itemUpdateSchema.safeParse({}).success).toBe(false);
    expect(itemUpdateSchema.parse({ completed: true, planId: "lain" })).toEqual({ completed: true });
  });
});
