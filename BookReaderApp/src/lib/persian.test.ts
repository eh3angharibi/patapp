import { describe, expect, it } from "vitest";
import { normalizeIranianMobile, toEnglishDigits, toPersianDigits } from "./persian";

describe("normalizeIranianMobile", () => {
  it.each([
    ["09123456789", "09123456789"],
    ["9123456789", "09123456789"],
    ["+989123456789", "09123456789"],
    ["00989123456789", "09123456789"],
    ["989123456789", "09123456789"],
    ["۰۹۱۲۳۴۵۶۷۸۹", "09123456789"],
    ["0912 345 6789", "09123456789"],
    ["0912-345-6789", "09123456789"],
  ])("normalizes %s", (input, expected) => {
    expect(normalizeIranianMobile(input)).toBe(expected);
  });

  it.each(["", "0912345678", "091234567890", "08123456789", "abc", "02112345678"])(
    "rejects %s",
    (input) => {
      expect(normalizeIranianMobile(input)).toBeNull();
    },
  );
});

describe("digits", () => {
  it("round-trips", () => {
    expect(toPersianDigits(2026)).toBe("۲۰۲۶");
    expect(toEnglishDigits("۲۰۲۶ و ٣")).toBe("2026 و 3");
  });
});
