import { describe, expect, it } from "vitest";
import { hasUsedAnalysisToday, localDayKey } from "@/lib/daily-limit";

describe("daily analysis limit", () => {
  it("allows one analysis on the same local calendar day", () => {
    const morning = new Date(2026, 11, 23, 8, 0);
    const night = new Date(2026, 11, 23, 23, 59);
    const usedDay = localDayKey(morning);

    expect(hasUsedAnalysisToday(usedDay, localDayKey(night))).toBe(true);
  });

  it("allows a new analysis on the next local calendar day", () => {
    const beforeMidnight = new Date(2026, 11, 23, 23, 59);
    const afterMidnight = new Date(2026, 11, 24, 0, 0);

    expect(hasUsedAnalysisToday(localDayKey(beforeMidnight), localDayKey(afterMidnight))).toBe(false);
  });

  it("allows an analysis when no earlier day is stored", () => {
    expect(hasUsedAnalysisToday(null, "2026-12-23")).toBe(false);
  });
});
