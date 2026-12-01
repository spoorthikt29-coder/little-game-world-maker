import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { applyAnswer, missionTotal, starsFor } from "./logic";
import { playSfx, speak, startMusic, stopMusic, stopSpeech, type Sfx } from "./audio";
import { MISSIONS } from "./missions";

export type Screen = "loading" | "menu" | "how" | "settings" | "intro" | "city" | "mission" | "complete" | "victory" | "explore";
export type Mood = "idle" | "happy" | "sad" | "confused" | "surprised" | "proud" | "excited" | "wave" | "point";

export interface RunResult { mission: number; score: number; stars: number; correct: number; wrong: number }

interface GameState {
  screen: Screen;
  mission: number | null; // index 0-3
  completed: boolean[];
  missionScores: number[];
  score: number;
  run: { score: number; correct: number; wrong: number; done: number };
  lastResult: RunResult | null;
  mood: Mood;
  moodId: number;
  line: string;
  music: boolean;
  sfx: boolean;
  voice: boolean;
  pulse: number; // increments on each correct action (drives machines/particles)
  go: (s: Screen) => void;
  say: (mood: Mood, line: string, persist?: boolean) => void;
  sound: (s: Sfx) => void;
  startMission: (i: number) => void;
  answer: (ok: boolean, line: string) => void;
  finishMission: () => void;
  toggle: (k: "music" | "sfx" | "voice") => void;
  reset: () => void;
}

const fresh = {
  screen: "loading" as Screen,
  mission: null,
  completed: [false, false, false, false],
  missionScores: [0, 0, 0, 0],
  score: 0,
  run: { score: 0, correct: 0, wrong: 0, done: 0 },
  lastResult: null,
  mood: "wave" as Mood,
  moodId: 0,
  line: "",
  pulse: 0,
};

export const useGame = create<GameState>()(
  persist(
    (set, get) => ({
      ...fresh,
      music: true,
      sfx: true,
      voice: true,
      go: (screen) => set({ screen }),
      sound: (s) => { if (get().sfx) playSfx(s); },
      say: (mood, line, keep = false) => {
        const id = get().moodId + 1;
        set({ mood, line, moodId: id });
        if (get().voice && line) speak(line);
        if (!keep) setTimeout(() => { if (get().moodId === id) set({ mood: "idle" }); }, 2600);
      },
      startMission: (i) => {
        const m = MISSIONS[i];
        if (!m) return;
        set({ mission: i, screen: "mission", run: { score: 0, correct: 0, wrong: 0, done: 0 } });
        get().say("point", m.intro);
      },
      answer: (ok, line) => {
        const r = get().run;
        set({
          run: { score: applyAnswer(r.score, ok), correct: r.correct + (ok ? 1 : 0), wrong: r.wrong + (ok ? 0 : 1), done: r.done + (ok ? 1 : 0) },
          pulse: ok ? get().pulse + 1 : get().pulse,
        });
        get().sound(ok ? "good" : "bad");
        get().say(ok ? "happy" : "confused", ok ? line : `Hmm, not quite. ${line} Try again!`);
      },
      finishMission: () => {
        const { mission, run, completed, missionScores, score } = get();
        if (mission === null) return;
        const total = missionTotal(run.score, run.wrong);
        const prev = missionScores[mission] ?? 0;
        const best = Math.max(prev, total);
        const nextScores = missionScores.map((s, i) => (i === mission ? best : s));
        set({
          completed: completed.map((c, i) => c || i === mission),
          missionScores: nextScores,
          score: score - prev + best,
          lastResult: { mission, score: total, stars: starsFor(run.wrong), correct: run.correct, wrong: run.wrong },
          screen: "complete",
        });
        get().sound("win");
        get().say("excited", `Mission complete! ${MISSIONS[mission]?.reward ?? ""}`, true);
      },
      toggle: (k) => {
        const v = !get()[k];
        set({ [k]: v } as Pick<GameState, typeof k>);
        if (k === "music") { if (v) startMusic(); else stopMusic(); }
        if (k === "voice" && !v) stopSpeech();
      },
      reset: () => set({ ...fresh, screen: "intro" }),
    }),
    {
      name: "ecoville-session",
      storage: createJSONStorage(() => sessionStorage),
      partialize: (s) => ({ completed: s.completed, missionScores: s.missionScores, score: s.score, music: s.music, sfx: s.sfx, voice: s.voice }),
    },
  ),
);
