import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import * as coach from "@/app/api/coach/route";
import * as alerts from "@/app/api/coach/alerts/route";
import * as download from "@/app/api/coach/export/route";
import * as body from "@/app/api/nutrition/anthropometry/route";
import * as foods from "@/app/api/nutrition/foods/route";
import * as logs from "@/app/api/nutrition/logs/route";
import { DELETE } from "@/app/api/nutrition/logs/[id]/route";
import * as summary from "@/app/api/nutrition/summary/route";
import * as targets from "@/app/api/nutrition/targets/route";
import { getUserId } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";

vi.mock("@/lib/auth/session", async (importOriginal) => ({
  ...await importOriginal<typeof import("@/lib/auth/session")>(), getUserId: vi.fn(),
}));

const request = (path: string, data?: unknown) => new Request("http://localhost/api/" + path,
  data === undefined ? {} : {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
  });

const getRoutes = [
  () => coach.GET(), () => alerts.GET(request("coach/alerts")), () => download.GET(request("coach/export")),
  () => body.GET(), () => foods.GET(request("nutrition/foods")), () => logs.GET(request("nutrition/logs")),
  () => summary.GET(request("nutrition/summary")), () => targets.GET(request("nutrition/targets")),
];

it("memerlukan autentikasi sebelum memeriksa input atau mengakses DB", async () => {
  vi.mocked(getUserId).mockResolvedValue(null);
  const routes = [
    ...getRoutes,
    ...[coach.POST, body.POST, logs.POST, summary.POST, targets.POST].map((post) => () => post(request("test"))),
    () => DELETE(request("test"), { params: Promise.resolve({ id: "invalid" }) }),
  ];
  for (const handler of routes) {
    const response = await handler();
    expect(response.status).toBe(401);
    expect(response.headers.get("cache-control")).toContain("no-store");
  }
});

// Opsional, hanya pada basis data khusus lokal setelah migrasi dan seed.
const testUrl = process.env.GAGE_TEST_DATABASE_URL;
describe.skipIf(!testUrl)("Backend B dan PostgreSQL lokal", () => {
  let db: ReturnType<typeof getPrisma>;
  const a = randomUUID();
  const b = randomUUID();
  const login = (userId: string) => vi.mocked(getUserId).mockResolvedValue(userId);
  const profile = (id: string) => ({
    id, email: id + "@example.test", name: "Synthetic", birthDate: new Date("1996-05-05"),
    runnerMode: "target_pb" as const, activityLevel: "sedentary" as const, sex: "male" as const,
  });
  const options = { activityBasis: "excludes_running", trainingTier: "moderate" };
  const custom = {
    customFoodName: "Test", servings: 0.5, caloriesKcal: 400, carbsG: 65, proteinG: 12,
    fatG: 10, sodiumMg: 100, fluidMl: 500,
  };
  const now = new Date("2026-12-25T07:00:00Z");
  let planId: string;

  beforeAll(async () => {
    const url = new URL(testUrl!);
    const socket = url.searchParams.get("host");
    if (!["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) ||
      (socket && !socket.startsWith("/")) || !/^\/gage_test(_[a-z0-9_]+)?$/.test(url.pathname)) {
      throw new Error("Gunakan basis data PostgreSQL lokal khusus gage_test.");
    }
    vi.stubEnv("DATABASE_URL", testUrl);
    vi.stubEnv("GEMINI_API_KEY", "");
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(now);
    db = getPrisma();
    await db.user.createMany({ data: [profile(a), profile(b)] });
    const event = await db.event.create({
      data: {
        slug: randomUUID(), name: "Private HM", city: "Test", province: "Test", elevationGainM: 120,
        eventDate: new Date("2026-12-26"), dateConfirmed: true, climateProfile: "hot_humid",
        isCustom: true, ownerId: a, distances: [{ label: "21.1K", distanceKm: 21.1, cotMinutes: 210 }],
      },
    });
    const plan = await db.userEventPlan.create({
      data: { userId: a, eventId: event.id, targetDistanceKm: 21.1, targetTimeSec: 8100,
        readinessScore: 88, currentPhase: "taper" },
    });
    planId = plan.id;
    const run = {
      userId: a, distanceKm: 10, durationSec: 3000, startedAt: new Date("2026-12-25T00:00:00Z"),
      avgPaceSecPerKm: 300, userVerified: true, aiEligible: true, avgHr: 146, rpe: 5,
    };
    await db.workout.createMany({ data: [
      { ...run, source: "manual" }, { ...run, source: "manual", userId: b, avgHr: 129, distanceKm: 20 },
      { ...run, source: "strava", userVerified: false, aiEligible: false, distanceKm: 5,
        avgHr: 154, startedAt: new Date("2026-12-25T02:00:00Z") },
      { ...run, source: "gpx", userVerified: false, distanceKm: 50 },
      { ...run, source: "manual", startedAt: now, distanceKm: 77 },
    ] });
    login(a);
    const result = await body.POST(request("nutrition/anthropometry", { heightCm: 170, weightKg: 65, waistCm: 74 }));
    expect(result.status).toBe(201);
    expect((await result.json()).log).toMatchObject({
      bmrKcal: 1567.5, bmiWhoAsiaPacific: "normal", bmiKemenkesRi: "normal",
    });
  });

  beforeEach(() => { login(a); });

  afterAll(async () => {
    try {
      if (db) await db.user.deleteMany({ where: { id: { in: [a, b] } } });
    } finally {
      await db?.$disconnect();
      vi.useRealTimers();
      vi.unstubAllEnvs();
    }
  });

  it("menolak profil kosong, memasang no-store, dan membatasi riwayat antropometri", async () => {
    login(randomUUID());
    for (const handler of getRoutes) expect((await handler()).status).toBe(409);
    login(b);
    expect((await (await body.GET()).json()).logs).toEqual([]);
    expect((await targets.POST(request("nutrition/targets", options))).status).toBe(409);
    login(a);
    const response = await body.GET();
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect((await response.json()).logs).toHaveLength(1);
    expect((await body.POST(request("nutrition/anthropometry", { weightKg: 50, heightCm: 165, userId: b }))).status).toBe(400);
  });

  it("menghitung porsi sekali dan mengisolasi log dua pengguna", async () => {
    const rows = await (await foods.GET(request("nutrition/foods?q=NASI%20PUTIH&category=staple"))).json();
    expect(rows.foods).toHaveLength(1);
    const entry = { foodItemId: rows.foods[0].id, servings: 1.5 };
    const { log } = await (await logs.POST(request("nutrition/logs", entry))).json();
    expect(log).toMatchObject({ logDate: "2026-12-25", caloriesKcal: 270, foodItem: { name: "Nasi putih" } });
    const other = await (await logs.POST(request("nutrition/logs", custom))).json();
    expect(other.log).toMatchObject({ caloriesKcal: 200, fluidMl: 250 });
    expect((await logs.POST(request("nutrition/logs", { ...entry, caloriesKcal: 0 }))).status).toBe(400);
    expect((await logs.POST(request("nutrition/logs", { ...custom, logDate: "2026-12-26" }))).status).toBe(400);
    expect((await logs.POST(request("nutrition/logs", { ...entry, foodItemId: randomUUID() }))).status).toBe(404);
    const { progress } = await (await summary.POST(request("nutrition/summary", options))).json();
    expect(progress.caloriesKcal.value).toBe(470);
    expect(progress.proteinG.value).toBe(10.5);
    const remove = (id: string) => DELETE(request("nutrition/logs/" + id), { params: Promise.resolve({ id }) });
    login(b);
    expect((await remove(log.id)).status).toBe(404);
    expect((await (await logs.GET(request("nutrition/logs"))).json()).logs).toEqual([]);
    login(a);
    expect((await remove(log.id)).status).toBe(204);
    expect((await remove(other.log.id)).status).toBe(204);
  });

  it("menghitung target HM, pilihan aktivitas, dan uji keringat milik pelari", async () => {
    const opts = { ...options, planId, sweatTest: {
      beforeKg: 65, afterKg: 64.6, drinkMl: 600, urineMl: 0, durationSec: 3600, climateProfile: "hot_humid",
    } };
    const result = await (await targets.POST(request("nutrition/targets", opts))).json();
    expect(result).toMatchObject({
      targets: { intensityTier: "carb_loading", carbsMinG: 650, targetCaloriesKcal: 2856 },
      energy: { distanceKm: 15, runningKcal: 975 }, containsStrava: true,
      sweat: { sweatRateMlPerHour: 1000 },
      raceFueling: { inRaceFluidMlPerHour: "600 mL/hour", inRaceSodiumMgPerHour: "300-420 mg/hour" },
    });
    const query = "nutrition/targets?trainingTier=light&activityBasis=includes_running";
    expect((await (await targets.GET(request(query))).json()).energy.addedKcal).toBe(0);
    expect((await targets.GET(request(query + "&logDate=2026-12-24"))).status).toBe(409);
    login(b);
    expect((await targets.POST(request("nutrition/targets", opts))).status).toBe(404);
  });

  it("memisahkan data pemilik, riwayat pelatih dan tren non-Strava", async () => {
    const question = request("coach", { planId, userMessage: "Pacing dan fueling", includeWeeklySummary: true });
    login(b);
    expect((await coach.POST(question.clone())).status).toBe(404);
    login(a);
    const response = await coach.POST(question);
    expect(response.status).toBe(201);
    const reply = await response.json();
    expect(reply.summary).toContain("10 km");
    expect(reply.summary).not.toContain("15 km");
    expect(reply.pacingOrFuelingTip).toMatch(/40-60 g\/hour/);
    expect(reply.generatedBy).toBe("rule_based_fallback");
    expect((await (await coach.GET()).json()).sessions[0].response).toEqual(reply);
    login(b);
    expect((await (await coach.GET()).json()).sessions).toEqual([]);
  });

  it("memetakan LOINC, menahan metode pinggang tak diketahui, dan tidak menyalin identitas", async () => {
    const path = "coach/export?waistMethod=umbilical_tape&planId=" + planId;
    const file = await download.GET(request(path));
    expect(file.headers.get("content-disposition")).toMatch(/attachment.*json/);
    const result = await file.json();
    expect(JSON.stringify(result)).not.toContain(a);
    expect(result.readiness.distanceKm).toBe(21.1);
    expect(result.observations.map((o: { code: { loincCode: string } }) => o.code.loincCode))
      .toEqual(["29463-7", "8302-2", "39156-5", "8280-0", "103205-1"]);
    expect(result.observations.at(-1)).toMatchObject({
      valueQuantity: { unit: "/min", value: 154 }, effectiveDateTime: "2026-12-25T02:00:00.000Z",
    });
    const plain = await (await download.GET(request("coach/export"))).json();
    expect(plain.observations[3].code.loincCode).toBeUndefined();
    login(b);
    expect((await download.GET(request(path))).status).toBe(404);
    expect((await alerts.GET(request("coach/alerts?planId=" + planId))).status).toBe(404);
    const second = await (await download.GET(request("coach/export"))).json();
    expect(second.observations).toHaveLength(1);
    expect(second.observations[0].valueQuantity.value).toBe(129);
  });

  it("menahan strategi lomba dan carb-loading bila check-in terakhir menunjukkan gejala akut", async () => {
    const record = await db.weeklyHealthCheckin.create({
      data: { userId: a, recordedAt: new Date("2026-12-25"), fatigueLevel: 4, hasRedFlagSymptoms: true },
    });
    try {
      const result = await (await targets.POST(request("nutrition/targets", { ...options, planId }))).json();
      expect(result.safetyAlerts[0].code).toBe("ACUTE_MEDICAL_SYMPTOM");
      expect(result.raceFueling).toBeNull();
      expect(result.targets.intensityTier).toBe("moderate");
    } finally {
      await db.weeklyHealthCheckin.delete({ where: { id: record.id } });
    }
  });

  it("mengecualikan hari ini, air saja, dan hari di luar jendela skrining", async () => {
    const post = (logDate: string, caloriesKcal: number) => logs.POST(request("nutrition/logs", {
      ...custom, logDate, caloriesKcal, proteinG: 0, fatG: 0, carbsG: 0,
    }));
    const list = async () => (await (await alerts.GET(request("coach/alerts"))).json()).safetyAlerts;
    try {
      for (const date of ["2026-12-25", "2026-12-24", "2026-12-17"]) {
        expect((await post(date, 500)).status).toBe(201);
      }
      expect((await post("2026-12-20", 0)).status).toBe(201);
      expect(await list()).toEqual([]);
      expect((await post("2026-12-18", 500)).status).toBe(201);
      expect(await list()).toMatchObject([{ code: "LOW_ENERGY_AVAILABILITY" }]);
      login(b);
      expect(await list()).toEqual([]);
    } finally {
      await db.nutritionLog.deleteMany({ where: { userId: a } });
    }
  });

  it("mempertahankan blokir gejala untuk pertanyaan berikutnya dan membatasi durasinya", async () => {
    const ask = async (userMessage: string) => (await (await coach.POST(request("coach", {
      userMessage, includeWeeklySummary: false,
    }))).json());
    try {
      expect((await ask("Dada terasa sakit")).safetyAlerts[0].severity).toBe("critical");
      vi.setSystemTime(+now + 60_000);
      expect((await ask("Bisa latihan?")).safetyAlerts[0].severity).toBe("critical");
      vi.setSystemTime(+now + 86_400_001);
      expect((await ask("Bisa latihan?")).safetyAlerts).toEqual([]);
    } finally {
      vi.setSystemTime(now);
      await db.aiCoachSession.deleteMany({ where: { userId: a } });
    }
  });
});
