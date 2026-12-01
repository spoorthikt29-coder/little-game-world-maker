// Pure game rules: no React, no three.js.
export const CORRECT_POINTS = 100;
export const WRONG_PENALTY = 20;
export const STAR_BONUS = 50;

export function applyAnswer(score: number, correct: boolean): number {
  return correct ? score + CORRECT_POINTS : Math.max(0, score - WRONG_PENALTY);
}

export function starsFor(wrong: number): 1 | 2 | 3 {
  if (wrong === 0) return 3;
  if (wrong <= 2) return 2;
  return 1;
}

export function missionTotal(runScore: number, wrong: number): number {
  return runScore + starsFor(wrong) * STAR_BONUS;
}

export interface CityStats {
  cleanliness: number;
  water: number;
  energy: number;
  happiness: number;
}

/** completed[i] = mission i+1 done. Values are 0-100. */
export function cityStats(completed: readonly boolean[]): CityStats {
  const m = (i: number) => (completed[i] ? 1 : 0);
  const cleanliness = 15 + m(0) * 10 + m(1) * 40 + m(2) * 35;
  const water = 20 + m(1) * 35 + m(3) * 45;
  const energy = 20 + m(2) * 20 + m(3) * 60;
  const happiness = Math.round((cleanliness + water + energy) / 3 + m(0) * 5 + (completed.every(Boolean) ? 10 : 0));
  return { cleanliness, water, energy, happiness: Math.min(100, happiness) };
}
