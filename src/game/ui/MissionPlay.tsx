import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Target as TargetIcon } from "lucide-react";
import { MISSIONS, taskCount, type FixMission, type SortMission } from "../missions";
import { useGame } from "../store";
import { useDrag } from "./useDrag";

function Progress({ done, total }: { done: number; total: number }) {
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
      <motion.div className="h-full rounded-full bg-primary" animate={{ width: `${(done / total) * 100}%` }} transition={{ type: "spring", stiffness: 90 }} />
    </div>
  );
}

function FloatScore({ n }: { n: { id: number; ok: boolean } | null }) {
  return (
    <AnimatePresence>
      {n && (
        <motion.div key={n.id} initial={{ opacity: 1, y: 0, scale: 0.8 }} animate={{ opacity: 0, y: -60, scale: 1.4 }} transition={{ duration: 1 }}
          className={`pointer-events-none absolute left-1/2 top-0 z-30 -translate-x-1/2 font-display text-3xl font-bold ${n.ok ? "text-primary" : "text-destructive"}`}>
          {n.ok ? "+100" : "-20"}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Shell({ title, objective, done, total, children }: { title: string; objective: string; done: number; total: number; children: ReactNode }) {
  const run = useGame((s) => s.run);
  return (
    <motion.div initial={{ y: 300, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 300, opacity: 0 }} transition={{ type: "spring", damping: 22 }}
      className="absolute inset-x-0 bottom-0 z-20 p-2 sm:p-4">
      <div className="relative mx-auto max-w-4xl rounded-3xl bg-panel p-3 shadow-panel backdrop-blur-md sm:p-5">
        <div className="mb-2 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <div className="min-w-0">
            <h2 className="truncate font-display text-xl font-bold text-foreground sm:text-2xl">{title}</h2>
            <p className="flex items-start gap-1.5 text-xs font-semibold text-muted-foreground sm:text-sm"><TargetIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{objective}</p>
          </div>
          <div className="shrink-0 text-right text-xs font-bold text-muted-foreground">
            <div className="font-display text-lg text-foreground">{done}/{total}</div>
            <div>✓ {run.correct} · ✗ {run.wrong}</div>
          </div>
        </div>
        <Progress done={done} total={total} />
        <div className="mt-3">{children}</div>
      </div>
    </motion.div>
  );
}

function SortPlay({ m }: { m: SortMission }) {
  const { answer, finishMission, sound } = useGame();
  const [left, setLeft] = useState(m.items);
  const [sel, setSel] = useState<string | null>(null);
  const [flash, setFlash] = useState<{ t: string; ok: boolean } | null>(null);
  const [fs, setFs] = useState<{ id: number; ok: boolean } | null>(null);

  const drop = (id: string, target: string) => {
    const item = left.find((i) => i.id === id);
    if (!item) return;
    const ok = item.target === target;
    answer(ok, ok ? item.good : item.hint);
    setFlash({ t: target, ok }); setFs({ id: Date.now(), ok }); setSel(null);
    setTimeout(() => setFlash(null), 600);
    if (ok) {
      const next = left.filter((i) => i.id !== id);
      setLeft(next);
      if (next.length === 0) setTimeout(finishMission, 1300);
    }
  };
  const { ghost, over, bind } = useDrag(drop, (id) => { sound("pop"); setSel((s) => (s === id ? null : id)); });
  const ghostItem = ghost ? m.items.find((i) => i.id === ghost.id) : null;

  return (
    <Shell title={m.title} objective={m.objective} done={m.items.length - left.length} total={m.items.length}>
      <div className="relative">
        <FloatScore n={fs} />
        <div className="flex gap-2 overflow-x-auto pb-2">
          <AnimatePresence>
            {left.map((it) => (
              <motion.button layout key={it.id} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0, opacity: 0 }}
                {...bind(it.id)} aria-label={`${it.name}: ${it.tag}`}
                className={`w-24 shrink-0 cursor-grab select-none rounded-2xl border-2 bg-card p-2 text-center shadow-game active:cursor-grabbing sm:w-28 ${sel === it.id ? "border-secondary ring-4 ring-secondary" : "border-border"} ${ghost?.id === it.id ? "opacity-40" : ""}`}>
                <div className="animate-floaty text-3xl sm:text-4xl">{it.emoji}</div>
                <div className="truncate text-xs font-bold text-foreground">{it.name}</div>
                <div className="mt-1 rounded-md bg-muted px-1 py-0.5 text-[10px] font-semibold leading-tight text-muted-foreground">{it.tag}</div>
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
        <p className="mb-2 text-center text-[11px] font-semibold text-muted-foreground">Drag an item onto a bin, or tap an item then tap a bin.</p>
        <div className={`grid gap-2 ${m.targets.length === 4 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"}`}>
          {m.targets.map((t) => {
            const f = flash?.t === t.id ? flash : null;
            return (
              <motion.button key={t.id} data-drop={t.id} onClick={() => sel && drop(sel, t.id)}
                animate={f ? (f.ok ? { scale: [1, 1.12, 1] } : { x: [0, -8, 8, -6, 0] }) : {}}
                className={`rounded-2xl border-4 border-dashed p-2 text-center transition-colors sm:p-3 ${f ? (f.ok ? "border-primary bg-primary/20" : "border-destructive bg-destructive/15") : over === t.id ? "border-secondary bg-secondary/40" : sel ? "border-primary/60 bg-muted" : "border-border bg-muted/60"}`}>
                <div className="text-2xl sm:text-3xl">{t.emoji}</div>
                <div className="font-display text-sm font-bold text-foreground sm:text-base">{t.label}</div>
                <div className="text-[10px] font-semibold text-muted-foreground sm:text-xs">{t.hint}</div>
              </motion.button>
            );
          })}
        </div>
      </div>
      {ghost && ghostItem && (
        <div className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 text-5xl drop-shadow-lg" style={{ left: ghost.x, top: ghost.y }}>{ghostItem.emoji}</div>
      )}
    </Shell>
  );
}

function FixPlay({ m }: { m: FixMission }) {
  const { answer, finishMission, sound } = useGame();
  const [fixed, setFixed] = useState<string[]>([]);
  const [tool, setTool] = useState<string | null>(null);
  const [shake, setShake] = useState<string | null>(null);
  const [fs, setFs] = useState<{ id: number; ok: boolean } | null>(null);
  const total = taskCount(m);

  const apply = (toolId: string, fixtureId: string) => {
    const f = m.fixtures.find((x) => x.id === fixtureId);
    if (!f || fixed.includes(f.id)) return;
    const ok = f.tool === toolId;
    const hint = f.tool === null ? f.hint : `Wrong tool! ${f.hint}`;
    answer(ok, ok ? f.good : hint);
    setFs({ id: Date.now(), ok });
    if (ok) {
      const next = [...fixed, f.id];
      setFixed(next);
      if (next.length === total) setTimeout(finishMission, 1300);
    } else { setShake(f.id); setTimeout(() => setShake(null), 500); }
  };
  const { ghost, over, bind } = useDrag(apply, (id) => { sound("pop"); setTool((t) => (t === id ? null : id)); });
  const ghostTool = ghost ? m.tools.find((t) => t.id === ghost.id) : null;

  return (
    <Shell title={m.title} objective={m.objective} done={fixed.length} total={total}>
      <div className="relative">
        <FloatScore n={fs} />
        <div className="mb-2 grid grid-cols-3 gap-2">
          {m.tools.map((t) => (
            <button key={t.id} {...bind(t.id)} aria-pressed={tool === t.id}
              className={`select-none rounded-2xl border-2 p-2 text-center shadow-game ${tool === t.id ? "border-secondary bg-secondary ring-4 ring-secondary/50" : "border-border bg-card"}`}>
              <div className="text-2xl">{t.emoji}</div>
              <div className="font-display text-sm font-bold text-foreground">{t.label}</div>
              <div className="text-[10px] font-semibold text-muted-foreground">{t.hint}</div>
            </button>
          ))}
        </div>
        <p className="mb-2 text-center text-[11px] font-semibold text-muted-foreground">Pick a tool, then tap (or drag it onto) what needs fixing.</p>
        <div className="grid max-h-[32vh] grid-cols-3 gap-2 overflow-y-auto sm:max-h-none">
          {m.fixtures.map((f) => {
            const isFixed = fixed.includes(f.id);
            return (
              <motion.button key={f.id} data-drop={f.id} onClick={() => tool && apply(tool, f.id)}
                animate={shake === f.id ? { x: [0, -8, 8, -6, 0] } : isFixed ? { scale: [1, 1.1, 1] } : {}}
                className={`relative rounded-2xl border-2 p-2 text-center transition-colors ${isFixed ? "border-primary bg-primary/15" : over === f.id ? "border-secondary bg-secondary/40" : "border-border bg-card"}`}>
                <div className="text-2xl sm:text-3xl">{isFixed ? f.fixedEmoji : f.emoji}</div>
                {!isFixed && f.tool === "wrench" && <motion.span className="absolute left-1/2 top-9 text-sm" animate={{ y: [0, 10], opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 0.9 }}>💧</motion.span>}
                {!isFixed && f.tool === "switch" && <motion.span className="absolute right-2 top-2 text-xs" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.2 }}>⚡</motion.span>}
                <div className="truncate text-xs font-bold text-foreground">{f.name}</div>
                <div className={`text-[10px] font-semibold leading-tight ${isFixed ? "text-primary" : "text-muted-foreground"}`}>{isFixed ? f.fixedStatus : f.status}</div>
              </motion.button>
            );
          })}
        </div>
      </div>
      {ghost && ghostTool && <div className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 text-5xl drop-shadow-lg" style={{ left: ghost.x, top: ghost.y }}>{ghostTool.emoji}</div>}
    </Shell>
  );
}

export function MissionPlay() {
  const mission = useGame((s) => s.mission);
  const m = mission !== null ? MISSIONS[mission] : undefined;
  const [k, setK] = useState(0);
  useEffect(() => setK((x) => x + 1), [mission]);
  if (!m) return null;
  return m.kind === "sort" ? <SortPlay key={k} m={m} /> : <FixPlay key={k} m={m} />;
}
