import { describe, expect, it } from "vitest";
import { ADMIN_PHONE, isAdminUser } from "./admin-access";

describe("isAdminUser", () => {
  const owner = { role: "admin", phoneNumber: ADMIN_PHONE, phoneNumberVerified: true };

  it("lets only the verified admin number in", () => {
    expect(isAdminUser(owner)).toBe(true);
    expect(isAdminUser({ ...owner, phoneNumber: "09120000001" })).toBe(false);
    expect(isAdminUser({ ...owner, phoneNumberVerified: false })).toBe(false);
    expect(isAdminUser({ ...owner, role: "user" })).toBe(false);
  });
});
