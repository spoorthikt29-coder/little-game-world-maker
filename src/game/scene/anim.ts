import type { FocusKey } from "../missions";
/** Per-frame animated values, written by the Stepper, read by scene parts. Never React state. */
export const anim = { up: [0, 0, 0, 0], all: 0, pulse: 0, t: 0 };

export const FOCUS: Record<FocusKey | "victory" | "intro", { cam: [number, number, number]; look: [number, number, number]; mayor: [number, number, number] }> = {
  overview: { cam: [15, 15, 17], look: [0, 0, 1], mayor: [1.5, 0, 2] },
  intro: { cam: [4, 3.2, 8.5], look: [1.5, 0.2, 2], mayor: [1.5, 0, 2] },
  supermarket: { cam: [-3, 5.5, 3], look: [-6.5, -0.8, -3.5], mayor: [-5, 0, -1.6] },
  river: { cam: [5, 5.5, 15], look: [1, -1, 8], mayor: [2, 0, 8.5] },
  recycling: { cam: [11.5, 5.5, 3], look: [7, -0.8, -3.5], mayor: [5.2, 0, -1.6] },
  houses: { cam: [-3, 5.5, 14], look: [-7, -0.8, 6.5], mayor: [-5, 0, 8.5] },
  victory: { cam: [13, 9, 15], look: [0, 0, 2], mayor: [0, 0, 0] },
};
