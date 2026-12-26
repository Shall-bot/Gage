import { z } from "zod";
import { getUserId, profileIncomplete, unauthorized } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";
import type { ActivityLevelFactor, BiologicalSex, RunnerMode } from "@/types/contracts";

export interface Athlete {
  id: string;
  birthDate: string;
  sex: BiologicalSex;
  activityLevel: ActivityLevelFactor;
  runnerMode: RunnerMode;
}

export class RequestError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

export async function readJson(request: Request): Promise<unknown> {
  const type = request.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase();
  if (type !== "application/json") throw new RequestError(415, "Gunakan application/json.");
  // Batas yang sama untuk permintaan dengan maupun tanpa Content-Length.
  const reader = request.body?.getReader();
  if (!reader) throw new RequestError(400, "JSON wajib diisi.");
  const decoder = new TextDecoder();
  let body = "";
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 16_384) {
      await reader.cancel();
      throw new RequestError(413, "Isi permintaan terlalu besar.");
    }
    body += decoder.decode(value, { stream: true });
  }
  try {
    return JSON.parse(body + decoder.decode());
  } catch {
    throw new RequestError(400, "JSON tidak valid.");
  }
}

export function queryOf(request: Request) {
  const params = new URL(request.url).searchParams;
  if (params.size !== new Set(params.keys()).size) {
    throw new RequestError(400, "Parameter ganda.");
  }
  return Object.fromEntries(params);
}

function noStore(response: Response) {
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export async function withAthlete(run: (athlete: Athlete, now: Date) => Promise<Response>) {
  let response: Response;
  try {
    const id = await getUserId();
    if (!id) return noStore(unauthorized());
    const profile = await getPrisma().user.findUnique({
      where: { id },
      select: { id: true, birthDate: true, sex: true, activityLevel: true, runnerMode: true },
    });
    if (!profile) return noStore(profileIncomplete());
    response = await run({ ...profile, birthDate: profile.birthDate.toISOString().slice(0, 10) }, new Date());
  } catch (err) {
    if (err instanceof z.ZodError) {
      const issues = err.issues.map(({ path, code, message }) => ({
        path, code, ...(code === "custom" && { message }),
      }));
      response = Response.json({ error: "Input tidak valid", issues }, { status: 400 });
    } else if (err instanceof RequestError) {
      response = Response.json({ error: err.message }, { status: err.status });
    } else {
      // Jangan sertakan data kesehatan, isi request atau pesan driver di respons/log.
      response = Response.json({ error: "Layanan tidak tersedia." }, { status: 500 });
    }
  }
  return noStore(response);
}
