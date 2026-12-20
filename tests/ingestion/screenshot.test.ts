import { afterEach, describe, expect, it, vi } from "vitest";
import { extractFromScreenshot, toExtractResponse } from "@/lib/ingestion/screenshot";

const good = {
  startedAtLocal: "2026-12-15T06:10", distanceKm: 10, durationSec: 3000, avgPaceSecPerKm: 300,
  avgHr: 150, maxHr: 171, elevationGainM: 40, detectedApp: "Garmin",
};

afterEach(() => vi.unstubAllGlobals());

describe("toExtractResponse", () => {
  it("lengkap dan konsisten", () => {
    const r = toExtractResponse(good);
    expect(r).toMatchObject({ confidence: "high", requiresUserConfirmation: true });
    expect(r.extracted.startedAt).toBe("2026-12-15T06:10:00+07:00");
  });

  it("pace tidak cocok jadi low", () => {
    expect(toExtractResponse({ ...good, avgPaceSecPerKm: 400 }).confidence).toBe("low");
  });

  it("nilai tidak wajar dibuang", () => {
    const r = toExtractResponse({ ...good, avgHr: 999, distanceKm: -1 });
    expect(r.extracted).toMatchObject({ avgHr: null, distanceKm: null });
    expect(r.confidence).toBe("low");
  });
});

describe("extractFromScreenshot", () => {
  it("mengirim store:false dan membaca model_output", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      Response.json({ steps: [{ type: "model_output", content: [{ type: "text", text: JSON.stringify(good) }] }] }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const r = await extractFromScreenshot(new Uint8Array([1]), "image/png", "k");

    expect(r.extracted.distanceKm).toBe(10);
    expect(JSON.parse(fetchMock.mock.calls[0]![1].body).store).toBe(false);
  });
});
