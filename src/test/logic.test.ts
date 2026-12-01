import { describe, expect, it } from "vitest";
import { applyAnswer, cityStats, missionTotal, starsFor } from "@/game/logic";

describe("scoring", () => {
  it("adds 100 for a correct answer", () => expect(applyAnswer(200, true)).toBe(300));
  it("subtracts 20 for a wrong answer, never below 0", () => {
    expect(applyAnswer(100, false)).toBe(80);
    expect(applyAnswer(10, false)).toBe(0);
  });
  it("gives stars by mistakes", () => {
    expect(starsFor(0)).toBe(3);
    expect(starsFor(2)).toBe(2);
    expect(starsFor(3)).toBe(1);
  });
  it("adds star bonus", () => expect(missionTotal(800, 0)).toBe(950));
  it("city improves as missions complete", () => {
    const a = cityStats([false, false, false, false]);
    const b = cityStats([true, true, true, true]);
    expect(b.cleanliness).toBeGreaterThan(a.cleanliness);
    expect(b.water).toBe(100);
  });
});
