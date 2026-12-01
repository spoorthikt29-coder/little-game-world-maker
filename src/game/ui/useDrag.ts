import { useRef, useState, type PointerEvent } from "react";

/** Pointer-based drag & drop that works with mouse and touch. Drop targets carry data-drop="<id>". */
export function useDrag(onDrop: (id: string, target: string) => void, onTap: (id: string) => void) {
  const [ghost, setGhost] = useState<{ id: string; x: number; y: number } | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const s = useRef<{ id: string; x: number; y: number; moved: boolean } | null>(null);
  const targetAt = (x: number, y: number) => {
    const el = document.elementFromPoint(x, y)?.closest("[data-drop]");
    return el instanceof HTMLElement ? el.dataset["drop"] ?? null : null;
  };
  const bind = (id: string) => ({
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      s.current = { id, x: e.clientX, y: e.clientY, moved: false };
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const st = s.current;
      if (!st) return;
      if (!st.moved && Math.hypot(e.clientX - st.x, e.clientY - st.y) > 8) st.moved = true;
      if (st.moved) { setGhost({ id, x: e.clientX, y: e.clientY }); setOver(targetAt(e.clientX, e.clientY)); }
    },
    onPointerUp: (e: PointerEvent<HTMLElement>) => {
      const st = s.current;
      s.current = null; setGhost(null); setOver(null);
      if (!st) return;
      if (!st.moved) { onTap(id); return; }
      const t = targetAt(e.clientX, e.clientY);
      if (t) onDrop(id, t);
    },
    onPointerCancel: () => { s.current = null; setGhost(null); setOver(null); },
    style: { touchAction: "none" as const },
  });
  return { ghost, over, bind };
}
