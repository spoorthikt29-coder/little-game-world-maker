let ctx: AudioContext | null = null;
let musicTimer: ReturnType<typeof setInterval> | null = null;
let master: GainNode | null = null;

function ac(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const C = window.AudioContext;
    if (!C) return null;
    ctx = new C();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, start: number, dur: number, type: OscillatorType, vol: number) {
  const c = ac();
  if (!c || !master) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  const t = c.currentTime + start;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export type Sfx = "good" | "bad" | "click" | "win" | "pop";
export function playSfx(kind: Sfx) {
  switch (kind) {
    case "good": tone(660, 0, 0.15, "triangle", 0.25); tone(990, 0.08, 0.25, "triangle", 0.2); break;
    case "bad": tone(220, 0, 0.25, "sawtooth", 0.08); tone(180, 0.12, 0.3, "sawtooth", 0.07); break;
    case "click": tone(880, 0, 0.06, "sine", 0.15); break;
    case "pop": tone(520, 0, 0.08, "square", 0.06); break;
    case "win": [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.12, 0.4, "triangle", 0.22)); break;
  }
}

const SCALE = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3];
const PATTERN = [0, 2, 4, 2, 5, 4, 2, 1, 0, 2, 4, 6, 5, 4, 2, 4];
export function startMusic() {
  if (musicTimer || !ac()) return;
  let step = 0;
  musicTimer = setInterval(() => {
    const n = PATTERN[step % PATTERN.length] ?? 0;
    tone(SCALE[n] ?? 262, 0, 0.35, "sine", 0.06);
    if (step % 4 === 0) tone((SCALE[n % 3] ?? 262) / 2, 0, 0.9, "triangle", 0.05);
    step++;
  }, 280);
}
export function stopMusic() {
  if (musicTimer) clearInterval(musicTimer);
  musicTimer = null;
}

export function speak(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/[^\p{L}\p{N}\s.,!?'–-]/gu, ""));
  u.pitch = 1.35;
  u.rate = 1.05;
  window.speechSynthesis.speak(u);
}
export function stopSpeech() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
}
