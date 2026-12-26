import type { AnthropometryLog as Row } from "@/generated/prisma/client";
import { getPrisma } from "@/lib/db/prisma";
import { calculateAnthropometry } from "@/lib/clinical/anthropometry";
import { classifyAsiaPacific, classifyKemenkes } from "@/lib/clinical/bmi";
import { readJson, withAthlete } from "@/lib/clinical/http";
import { measurementsSchema } from "@/lib/clinical/schema";
import type { AnthropometryLog } from "@/types/contracts";

const clinicalDisclaimer = "BMI is a screening measure. It cannot distinguish muscle from fat and can overestimate body fat in muscular runners. Resting energy and daily needs are estimates.";

function toLog(row: Row): AnthropometryLog {
  return {
    ...row, recordedAt: row.recordedAt.toISOString(),
    bmiWhoAsiaPacific: classifyAsiaPacific(row.bmiValue),
    bmiKemenkesRi: classifyKemenkes(row.bmiValue),
  };
}

export function GET() {
  return withAthlete(async ({ id }, now) => {
    const rows = await getPrisma().anthropometryLog.findMany({
      where: { userId: id, recordedAt: { lte: now } },
      orderBy: [{ recordedAt: "desc" }, { id: "desc" }], take: 100,
    });
    return Response.json({ logs: rows.map(toLog), clinicalDisclaimer });
  });
}

export function POST(request: Request) {
  return withAthlete(async (profile, recordedAt) => {
    const measurements = measurementsSchema.strict().parse(await readJson(request));
    const { bmiValue, bmrKcal, tdeeBaseKcal } = calculateAnthropometry({ profile, measurements, recordedAt });
    const row = await getPrisma().anthropometryLog.create({
      data: { userId: profile.id, ...measurements, recordedAt, bmiValue, bmrKcal, tdeeBaseKcal },
    });
    return Response.json({ log: toLog(row), clinicalDisclaimer }, { status: 201 });
  });
}
