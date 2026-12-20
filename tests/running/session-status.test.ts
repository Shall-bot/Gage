import { describe, expect, it, vi } from "vitest";
import { setSessionStatus } from "@/lib/running/plan/session-status";

const now = new Date("2026-12-16T01:00:00+07:00");
const dbWith = (scheduled: string | null) => {
  const update = vi.fn().mockResolvedValue({});
  const findFirst = vi.fn().mockResolvedValue(scheduled && { id: "s", scheduledDate: new Date(scheduled) });
  return { db: { trainingSession: { findFirst, update } } as never, findFirst, update };
};

describe("status sesi", () => {
  it("sesi hari ini (WIB) bisa selesai, besok belum", async () => {
    expect((await setSessionStatus(dbWith("2026-12-16").db, "u", "p", "s", "completed", now)).error).toBeUndefined();
    expect((await setSessionStatus(dbWith("2026-12-17").db, "u", "p", "s", "completed", now)).error).toBe("future");
  });

  it("sesi mendatang boleh ditandai dilewati", async () => {
    expect((await setSessionStatus(dbWith("2026-12-20").db, "u", "p", "s", "skipped", now)).error).toBeUndefined();
  });

  it("dibatasi ke pemilik rencana, tanpa update kalau tidak ketemu", async () => {
    const { db, findFirst, update } = dbWith(null);
    expect((await setSessionStatus(db, "u", "p", "s", "skipped", now)).error).toBe("not_found");
    expect(findFirst).toHaveBeenCalledWith({ where: { id: "s", planId: "p", plan: { userId: "u" } } });
    expect(update).not.toHaveBeenCalled();
  });
});
