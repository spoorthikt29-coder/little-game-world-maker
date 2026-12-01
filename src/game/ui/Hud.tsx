import { motion, AnimatePresence, useSpring, useTransform } from "framer-motion";
import { Droplets, Home, Music, Smile, Sparkles, Volume2, VolumeX, Zap, Mic, MicOff, Trophy } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { cityStats } from "../logic";
import { MISSIONS } from "../missions";
import { useGame } from "../store";

function AnimatedNumber({ value }: { value: number }) {
  const sp = useSpring(value, { stiffness: 120, damping: 20 });
  const txt = useTransform(sp, (v) => Math.round(v).toLocaleString());
  useEffect(() => { sp.set(value); }, [value, sp]);
  return <motion.span>{txt}</motion.span>;
}

function Bar({ icon, label, value, tone }: { icon: ReactNode; label: string; value: number; tone: string }) {
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-1.5" title={`${label}: ${value}%`}>
      <span className="text-foreground">{icon}</span>
      <div>
        <div className="hidden text-[10px] font-bold uppercase tracking-wide text-muted-foreground sm:block">{label}</div>
        <div className="h-2 w-14 overflow-hidden rounded-full bg-muted sm:w-20">
          <motion.div className={`h-full rounded-full ${tone}`} initial={false} animate={{ width: `${value}%` }} transition={{ duration: 1.2 }} />
        </div>
      </div>
    </div>
  );
}

export function Hud() {
  const { completed, score, run, screen, mission, go, music, sfx, voice, toggle, sound } = useGame();
  const st = cityStats(completed);
  const done = completed.filter(Boolean).length;
  const inMission = screen === "mission" && mission !== null;
  const shownScore = score + (inMission ? run.score : 0);
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 p-2 sm:p-3">
      <div className="pointer-events-auto mx-auto flex max-w-5xl flex-wrap items-center gap-2 rounded-2xl bg-panel px-3 py-2 shadow-panel backdrop-blur-md sm:gap-4">
        <button aria-label="City map" onClick={() => { sound("click"); go("city"); }} className="shrink-0 rounded-xl bg-primary p-2 text-primary-foreground shadow-game active:translate-y-0.5"><Home className="h-4 w-4" /></button>
        <div className="flex shrink-0 items-center gap-1.5 font-display text-lg font-bold"><Trophy className="h-5 w-5 text-secondary-foreground" /><AnimatedNumber value={shownScore} /></div>
        <div className="hidden min-w-0 shrink text-xs font-bold text-muted-foreground md:block">
          {inMission ? `Mission ${(mission ?? 0) + 1}: ${MISSIONS[mission ?? 0]?.title}` : `Missions ${done}/4`}
        </div>
        <div className="flex flex-1 flex-wrap items-center justify-end gap-2 sm:gap-3">
          <Bar icon={<Sparkles className="h-4 w-4" />} label="Clean" value={st.cleanliness} tone="bg-primary" />
          <Bar icon={<Droplets className="h-4 w-4" />} label="Water" value={st.water} tone="bg-water" />
          <Bar icon={<Zap className="h-4 w-4" />} label="Energy" value={st.energy} tone="bg-sun" />
          <Bar icon={<Smile className="h-4 w-4" />} label="Happy" value={st.happiness} tone="bg-destructive" />
        </div>
        <div className="flex shrink-0 gap-1">
          <IconToggle on={music} label="Music" onClick={() => toggle("music")} onIcon={<Music className="h-4 w-4" />} offIcon={<Music className="h-4 w-4 opacity-40" />} />
          <IconToggle on={sfx} label="Sound effects" onClick={() => toggle("sfx")} onIcon={<Volume2 className="h-4 w-4" />} offIcon={<VolumeX className="h-4 w-4" />} />
          <IconToggle on={voice} label="Mayor voice" onClick={() => toggle("voice")} onIcon={<Mic className="h-4 w-4" />} offIcon={<MicOff className="h-4 w-4" />} />
        </div>
      </div>
    </div>
  );
}

function IconToggle({ on, label, onClick, onIcon, offIcon }: { on: boolean; label: string; onClick: () => void; onIcon: ReactNode; offIcon: ReactNode }) {
  return (
    <button aria-label={`${label} ${on ? "on" : "off"}`} aria-pressed={on} onClick={onClick} className={`rounded-lg p-1.5 transition-colors ${on ? "bg-muted text-foreground" : "text-muted-foreground"}`}>
      {on ? onIcon : offIcon}
    </button>
  );
}

export function MayorBubble() {
  const line = useGame((s) => s.line);
  const mood = useGame((s) => s.mood);
  const face: Record<string, string> = { happy: "😄", excited: "🤩", sad: "😢", confused: "🤔", surprised: "😮", proud: "😎", wave: "👋", point: "👉", idle: "🙂" };
  return (
    <AnimatePresence mode="wait">
      {line && (
        <motion.div key={line} initial={{ opacity: 0, y: -10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }}
          className="pointer-events-none absolute left-1/2 top-20 z-10 w-[min(92vw,28rem)] -translate-x-1/2 sm:top-24">
          <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-2xl border-2 border-primary bg-card px-4 py-3 shadow-panel">
            <span className="text-3xl">{face[mood] ?? "🙂"}</span>
            <div className="min-w-0">
              <div className="font-display text-xs font-bold uppercase tracking-wider text-primary">Mayor Leafy</div>
              <p className="text-sm font-semibold leading-snug text-card-foreground">{line}</p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
