import { describe, expect, it, vi } from "vitest";
import { saveProfile } from "@/lib/auth/profile";
import { profileSchema } from "@/lib/auth/schema";

const input = {
  name: "Ani",
  birthDate: "1995-04-02",
  sex: "female" as const,
  runnerMode: "target_pb" as const,
  activityLevel: "very_active" as const,
};

describe("profil", () => {
  it("membuang id/email kiriman client", () => {
    expect(profileSchema.parse({ ...input, id: "x", email: "y@z.com" })).toEqual(input);
  });

  it("upsert memakai id dari sesi dan mengubah birthDate jadi Date", async () => {
    const upsert = vi.fn().mockResolvedValue({});
    await saveProfile({ user: { upsert } } as never, "uid", "ani@example.com", input);

    const args = upsert.mock.calls[0]![0];
    expect(args.where).toEqual({ id: "uid" });
    expect(args.create).toMatchObject({ id: "uid", email: "ani@example.com" });
    expect(args.update.birthDate).toEqual(new Date("1995-04-02"));
  });
});
