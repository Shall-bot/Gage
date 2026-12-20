import { describe, expect, it } from "vitest";
import { safeNext } from "@/lib/auth/redirect";

describe("safeNext", () => {
  it("menerima path internal", () => {
    expect(safeNext("/training?tab=plan")).toBe("/training?tab=plan");
  });

  it.each([null, "", "https://evil.example", "//evil.example", "/\\evil.example", "javascript:alert(1)"])(
    "menolak %s",
    (value) => expect(safeNext(value)).toBe("/"),
  );
});
