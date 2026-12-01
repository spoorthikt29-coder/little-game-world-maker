import { useEffect, useMemo, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, BookOpen, Check, ChevronRight, Compass, Lock, Map, Play, RotateCcw, Settings as SettingsIcon, Star } from "lucide-react";
import { useGame } from "../store";
import { MISSIONS } from "../missions";
import { cityStats } from "../logic";
import { startMusic } from "../audio";

const fade = { initial: { opacity: 0, scale: 0.96 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 0.96 }, transition: { duration: 0.35 } };

export function GameButton({ children, onClick, variant = "primary", className = "" }: { children: ReactNode; onClick: () => void; variant?: "primary" | "sun" | "ghost"; className?: string }) {
  const sound = useGame((s) => s.sound);
  const v = variant === "primary" ? "bg-primary text-primary-foreground shadow-game" : variant === "sun" ? "bg-secondary text-secondary-foreground shadow-game" : "bg-card text-foreground border-2 border-border";
  return (
    <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96, y: 3 }} onClick={() => { sound("click"); onClick(); }}
      className={`inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3 font-display text-lg font-bold tracking-wide ${v} ${className}`}>
      {children}
    </motion.button>
  );
}

function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-3xl bg-panel p-5 shadow-panel backdrop-blur-md sm:p-7 ${className}`}>{children}</div>;
}

export function Loading() {
  const go = useGame((s) => s.go);
  const [p, setP] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setP((v) => Math.min(100, v + 4 + Math.random() * 6)), 90);
    return () => clearInterval(id);
  }, []);
  useEffect(() => { if (p >= 100) { const t = setTimeout(() => go("menu"), 400); return () => clearTimeout(t); } }, [p, go]);
  const tips = ["Planting trees…", "Cleaning the river…", "Polishing solar panels…", "Waking up the Mayor…"];
  return (
    <motion.div {...fade} className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-6 bg-hero px-6 text-primary-foreground">
      <motion.div animate={{ rotate: [0, 10, -10, 0], y: [0, -12, 0] }} transition={{ repeat: Infinity, duration: 1.6 }} className="text-7xl">🌱</motion.div>
      <h1 className="text-center font-display text-4xl font-bold sm:text-6xl">MAYOR REBOOT</h1>
      <p className="font-display text-xl font-semibold opacity-90">Save Ecoville</p>
      <div className="h-4 w-72 overflow-hidden rounded-full bg-primary-foreground/25"><motion.div className="h-full rounded-full bg-secondary" animate={{ width: `${p}%` }} /></div>
      <p className="text-sm font-bold opacity-90">{tips[Math.min(3, Math.floor(p / 26))]}</p>
    </motion.div>
  );
}

export function Menu() {
  const { go, completed, music, say } = useGame();
  const started = completed.some(Boolean);
  useEffect(() => { say("wave", "", true); }, [say]);
  const start = (to: "intro" | "city") => { if (music) startMusic(); go(to); };
  return (
    <motion.div {...fade} className="absolute inset-0 z-30 flex items-center justify-center p-4">
      <Card className="w-full max-w-md text-center">
        <motion.div initial={{ y: -20 }} animate={{ y: 0 }} className="mb-1 text-5xl">🏛️🌳</motion.div>
        <h1 className="font-display text-4xl font-bold leading-none text-primary sm:text-5xl">MAYOR REBOOT</h1>
        <p className="mt-1 font-display text-xl font-semibold text-foreground">Save Ecoville</p>
        <p className="mt-2 text-sm font-semibold text-muted-foreground">An SDG 12 adventure in responsible consumption and production.</p>
        <div className="mt-6 flex flex-col gap-3">
          <GameButton onClick={() => start(started ? "city" : "intro")}><Play className="h-5 w-5" />{started ? "CONTINUE" : "START GAME"}</GameButton>
          <GameButton variant="sun" onClick={() => go("how")}><BookOpen className="h-5 w-5" />HOW TO PLAY</GameButton>
          <GameButton variant="ghost" onClick={() => go("settings")}><SettingsIcon className="h-5 w-5" />SETTINGS</GameButton>
        </div>
      </Card>
    </motion.div>
  );
}

export function HowTo() {
  const go = useGame((s) => s.go);
  const rows = [
    ["🗺️", "Pick a mission on the city map. Each takes place in a different part of Ecoville."],
    ["✋", "Drag items onto the right bin – or tap an item, then tap a bin. Works with mouse and touch."],
    ["🔧", "In Resource Rescue, choose a tool and use it on what's wasting water or energy."],
    ["⭐", "+100 for each right answer, −20 for a wrong one. Fewer mistakes earn more stars."],
    ["🌆", "Every mission you finish visibly transforms the city. Finish all four to save Ecoville!"],
  ];
  return (
    <motion.div {...fade} className="absolute inset-0 z-30 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg">
        <h2 className="mb-4 font-display text-3xl font-bold text-primary">How to play</h2>
        <ul className="space-y-3">{rows.map(([e, t]) => <li key={t} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 text-sm font-semibold text-foreground"><span className="text-2xl">{e}</span><span>{t}</span></li>)}</ul>
        <GameButton className="mt-6 w-full" onClick={() => go("menu")}><ArrowLeft className="h-5 w-5" />BACK</GameButton>
      </Card>
    </motion.div>
  );
}

function Switch({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return (
    <button role="switch" aria-checked={on} onClick={onClick} className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl bg-muted px-4 py-3 text-left font-display text-lg font-bold text-foreground">
      <span>{label}</span>
      <span className={`relative h-7 w-12 rounded-full transition-colors ${on ? "bg-primary" : "bg-border"}`}><motion.span layout className={`absolute top-1 h-5 w-5 rounded-full bg-card ${on ? "right-1" : "left-1"}`} /></span>
    </button>
  );
}

export function Settings() {
  const { go, music, sfx, voice, toggle, completed, reset } = useGame();
  return (
    <motion.div {...fade} className="absolute inset-0 z-30 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <h2 className="mb-4 font-display text-3xl font-bold text-primary">Settings</h2>
        <div className="space-y-2">
          <Switch label="Background music" on={music} onClick={() => toggle("music")} />
          <Switch label="Sound effects" on={sfx} onClick={() => toggle("sfx")} />
          <Switch label="Mayor voice narration" on={voice} onClick={() => toggle("voice")} />
        </div>
        {completed.some(Boolean) && <GameButton variant="ghost" className="mt-4 w-full" onClick={() => { reset(); go("menu"); }}><RotateCcw className="h-5 w-5" />RESET PROGRESS</GameButton>}
        <GameButton className="mt-3 w-full" onClick={() => go("menu")}><ArrowLeft className="h-5 w-5" />BACK</GameButton>
      </Card>
    </motion.div>
  );
}

const INTRO: { mood: "wave" | "sad" | "surprised" | "proud"; line: string }[] = [
  { mood: "wave", line: "Hello! I'm Mayor Leafy, and welcome to Ecoville!" },
  { mood: "sad", line: "Our city is in trouble. Food is wasted, litter fills the river, and smoke covers the sky." },
  { mood: "surprised", line: "But you can help! Responsible consumption can reboot our whole town." },
  { mood: "proud", line: "Complete four missions with me and together we'll save Ecoville. Let's go!" },
];
export function Intro() {
  const { go, say } = useGame();
  const [i, setI] = useState(0);
  const step = INTRO[i]!;
  useEffect(() => { say(step.mood, step.line, true); }, [i, say, step]);
  return (
    <motion.div {...fade} className="absolute inset-x-0 bottom-0 z-30 p-4">
      <Card className="mx-auto max-w-xl">
        <div className="font-display text-sm font-bold uppercase tracking-wider text-primary">Mayor Leafy · {i + 1}/{INTRO.length}</div>
        <motion.p key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-1 text-lg font-bold text-foreground">{step.line}</motion.p>
        <div className="mt-4 flex justify-between gap-2">
          <GameButton variant="ghost" onClick={() => { say("wave", "", true); go("city"); }}>Skip</GameButton>
          <GameButton onClick={() => { if (i < INTRO.length - 1) setI(i + 1); else { say("point", "Pick your first mission on the map!"); go("city"); } }}>
            {i < INTRO.length - 1 ? "Next" : "Let's go!"}<ChevronRight className="h-5 w-5" />
          </GameButton>
        </div>
      </Card>
    </motion.div>
  );
}

export function CityMap() {
  const { completed, missionScores, startMission, go, say } = useGame();
  const next = completed.findIndex((c) => !c);
  const allDone = next === -1;
  useEffect(() => { if (allDone) say("proud", "Every mission is complete! Let's see our new Ecoville!", true); }, [allDone, say]);
  return (
    <motion.div {...fade} className="absolute inset-x-0 bottom-0 z-20 p-2 sm:p-4">
      <div className="mx-auto max-w-5xl">
        <div className="mb-2 flex items-center justify-center gap-2 font-display text-lg font-bold text-foreground"><Map className="h-5 w-5 text-primary" /><span className="rounded-full bg-panel px-3 py-0.5 shadow-panel">Choose a mission</span></div>
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          {MISSIONS.map((m, i) => {
            const done = completed[i];
            const locked = !done && i > 0 && !completed[i - 1];
            const icons = ["🛒", "🌊", "♻️", "💧"];
            return (
              <motion.button key={m.id} disabled={locked} whileHover={locked ? {} : { y: -4 }} whileTap={locked ? {} : { scale: 0.97 }}
                onClick={() => startMission(i)}
                className={`relative rounded-2xl border-2 bg-panel p-3 text-left shadow-panel backdrop-blur-md ${i === next ? "border-secondary ring-4 ring-secondary/60" : done ? "border-primary" : "border-border"} ${locked ? "opacity-60" : ""}`}>
                <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2">
                  <span className="text-3xl">{locked ? "🔒" : icons[i]}</span>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Mission {m.id} · {m.location}</div>
                    <div className="truncate font-display text-base font-bold text-foreground sm:text-lg">{m.title}</div>
                  </div>
                </div>
                <div className="mt-1 text-xs font-semibold text-muted-foreground">
                  {done ? <span className="inline-flex items-center gap-1 text-primary"><Check className="h-3.5 w-3.5" />Best: {missionScores[i]} · Replay</span> : locked ? <span className="inline-flex items-center gap-1"><Lock className="h-3 w-3" />Finish mission {m.id - 1} first</span> : <span>{m.reward}</span>}
                </div>
              </motion.button>
            );
          })}
        </div>
        {allDone && <div className="mt-3 flex justify-center"><GameButton variant="sun" onClick={() => go("victory")}><Star className="h-5 w-5" />SEE SAVED ECOVILLE</GameButton></div>}
      </div>
    </motion.div>
  );
}

function Confetti() {
  const bits = useMemo(() => Array.from({ length: 60 }, (_, i) => ({ i, x: Math.random() * 100, d: 1.8 + Math.random() * 1.8, delay: Math.random() * 0.8, r: Math.random() * 720, c: ["bg-primary", "bg-secondary", "bg-accent", "bg-destructive", "bg-water"][i % 5] })), []);
  return (
    <div className="pointer-events-none absolute inset-0 z-40 overflow-hidden">
      {bits.map((b) => (
        <motion.span key={b.i} className={`absolute top-0 h-3 w-2 rounded-sm ${b.c}`} style={{ left: `${b.x}%` }}
          initial={{ y: -20, rotate: 0, opacity: 1 }} animate={{ y: "105vh", rotate: b.r, opacity: [1, 1, 0.6] }} transition={{ duration: b.d, delay: b.delay, ease: "easeIn", repeat: 2 }} />
      ))}
    </div>
  );
}

export function Complete() {
  const { lastResult, completed, go } = useGame();
  if (!lastResult) return null;
  const m = MISSIONS[lastResult.mission]!;
  const allDone = completed.every(Boolean);
  return (
    <motion.div {...fade} className="absolute inset-0 z-30 flex items-end justify-center p-4 sm:items-center">
      <Confetti />
      <Card className="relative w-full max-w-md text-center">
        <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Mission {m.id} complete</div>
        <h2 className="font-display text-3xl font-bold text-primary">{m.title}</h2>
        <div className="my-3 flex justify-center gap-2">
          {[1, 2, 3].map((s) => (
            <motion.div key={s} initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.3 + s * 0.25, type: "spring" }}>
              <Star className={`h-12 w-12 ${s <= lastResult.stars ? "fill-secondary text-secondary-foreground" : "text-border"}`} />
            </motion.div>
          ))}
        </div>
        <div className="font-display text-4xl font-bold text-foreground">{lastResult.score} pts</div>
        <p className="text-sm font-semibold text-muted-foreground">{lastResult.correct} correct · {lastResult.wrong} mistakes · star bonus included</p>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="mt-3 rounded-2xl bg-muted p-3 text-sm font-bold text-foreground">🌆 City upgrade: {m.reward}</motion.p>
        <GameButton className="mt-5 w-full" onClick={() => go(allDone ? "victory" : "city")}>{allDone ? "SEE THE NEW ECOVILLE" : "BACK TO CITY"}<ChevronRight className="h-5 w-5" /></GameButton>
      </Card>
    </motion.div>
  );
}

export function Victory() {
  const { score, completed, reset, go, say, sound } = useGame();
  const st = cityStats(completed);
  const before = cityStats([false, false, false, false]);
  useEffect(() => { sound("win"); say("excited", "Congratulations! You saved Ecoville! Look how beautiful our city is now!", true); }, [say, sound]);
  const rows = [["✨ Cleanliness", before.cleanliness, st.cleanliness], ["💧 Water health", before.water, st.water], ["⚡ Energy efficiency", before.energy, st.energy], ["😊 Happiness", before.happiness, st.happiness]] as const;
  return (
    <motion.div {...fade} className="absolute inset-0 z-30 flex items-end justify-center p-4 sm:items-center">
      <Confetti />
      <Card className="relative w-full max-w-lg text-center">
        <motion.h1 initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", delay: 0.3 }} className="font-display text-3xl font-bold text-primary sm:text-4xl">CONGRATULATIONS, MAYOR!</motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} className="font-display text-2xl font-bold text-foreground">YOU SAVED ECOVILLE!</motion.p>
        <div className="mt-3 font-display text-4xl font-bold text-secondary-foreground">🏆 {score.toLocaleString()}</div>
        <div className="text-xs font-bold uppercase text-muted-foreground">Final score · {completed.filter(Boolean).length}/4 missions completed</div>
        <div className="mt-4 space-y-2 text-left">
          {rows.map(([label, a, b], i) => (
            <div key={label} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 text-sm font-bold text-foreground">
              <div className="min-w-0"><div>{label}</div>
                <div className="h-2 overflow-hidden rounded-full bg-muted"><motion.div className="h-full rounded-full bg-primary" initial={{ width: `${a}%` }} animate={{ width: `${b}%` }} transition={{ delay: 1 + i * 0.2, duration: 1.2 }} /></div>
              </div>
              <span className="shrink-0 text-primary">{a}% → {b}%</span>
            </div>
          ))}
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <GameButton variant="sun" onClick={() => reset()}><RotateCcw className="h-5 w-5" />PLAY AGAIN</GameButton>
          <GameButton onClick={() => { say("wave", "Enjoy exploring, Mayor!"); go("explore"); }}><Compass className="h-5 w-5" />EXPLORE ECOVILLE</GameButton>
        </div>
      </Card>
    </motion.div>
  );
}

export function Explore() {
  const go = useGame((s) => s.go);
  const allDone = useGame((s) => s.completed.every(Boolean));
  return (
    <motion.div {...fade} className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2 p-4">
      <div className="rounded-full bg-panel px-4 py-1 text-sm font-bold text-foreground shadow-panel">Drag to orbit · scroll or pinch to zoom</div>
      <GameButton className="pointer-events-auto" onClick={() => go(allDone ? "victory" : "city")}><ArrowLeft className="h-5 w-5" />BACK</GameButton>
    </motion.div>
  );
}
