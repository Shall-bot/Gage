import { describe, expect, it } from "vitest";
import { EVENT_CATALOG } from "@/lib/running/events/catalog";
import { customEventSchema } from "@/lib/running/events/event";

describe("katalog event", () => {
  it("slug unik", () => {
    expect(new Set(EVENT_CATALOG.map((e) => e.slug)).size).toBe(EVENT_CATALOG.length);
  });

  it.each(EVENT_CATALOG)("$slug valid dan bersumber", (e) => {
    const { slug: _s, dateConfirmed: _d, basis: _b, sources, ...input } = e;
    expect(customEventSchema.safeParse(input).success).toBe(true);
    expect(e.eventDate > "2026-12-16").toBe(true);
    expect(sources.length).toBeGreaterThan(0);
    expect(sources.every((s) => s.startsWith("https://"))).toBe(true);
  });
});

describe("custom event", () => {
  it("client tidak bisa menyetel ownerId atau isCustom", () => {
    const { slug: _s, dateConfirmed: _d, basis: _b, sources: _x, ...input } = EVENT_CATALOG[0]!;
    const parsed = customEventSchema.parse({ ...input, ownerId: "x", isCustom: false });
    expect(parsed).not.toHaveProperty("ownerId");
    expect(parsed).not.toHaveProperty("isCustom");
  });
});
