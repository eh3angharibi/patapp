import { describe, expect, it } from "vitest";
import {
  addDays,
  computeStreak,
  durationParts,
  formatDuration,
  persianDate,
  tehranDay,
} from "./time";

describe("time helpers", () => {
  it("uses the Tehran calendar day", () => {
    // 21:00 UTC is already the next day in Tehran (UTC+3:30).
    expect(tehranDay(new Date("2026-12-06T21:00:00Z"))).toBe("2026-12-07");
    expect(tehranDay(new Date("2026-12-06T20:00:00Z"))).toBe("2026-12-06");
  });

  it("adds days across month ends", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("counts streaks ending today or yesterday", () => {
    const days = ["2026-12-05", "2026-12-06", "2026-12-07", "2026-12-01"];
    expect(computeStreak(days, "2026-12-07")).toBe(3);
    expect(computeStreak(days, "2026-12-08")).toBe(3);
    expect(computeStreak(days, "2026-12-09")).toBe(0);
    expect(computeStreak([], "2026-12-07")).toBe(0);
  });

  it("formats durations in Persian", () => {
    expect(formatDuration(30)).toBe("کمتر از یک دقیقه");
    expect(formatDuration(45 * 60)).toBe("۴۵ دقیقه");
    expect(formatDuration(3 * 3600)).toBe("۳ ساعت");
    expect(formatDuration(3 * 3600 + 20 * 60)).toBe("۳ ساعت و ۲۰ دقیقه");
    expect(durationParts(200 * 60)).toEqual({ value: "۳:۲۰", unit: "ساعت" });
    expect(durationParts(5 * 60)).toEqual({ value: "۵", unit: "دقیقه" });
  });

  it("writes the Solar Hijri date in reading order", () => {
    expect(persianDate(new Date("2026-12-07T08:00:00Z"))).toBe("دوشنبه ۱۶ آذر ۱۴۰۵");
  });
});
