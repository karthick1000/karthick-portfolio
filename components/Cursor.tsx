"use client";
import { useEffect, useRef } from "react";
import { paintLens, LENS_R } from "@/lib/lens";

// A single dot that trails the pointer with a soft, slightly lagging ease, in place of the system
// cursor. Over anything clickable it opens into a hollow ring (a change of shape, not just colour),
// and it shrinks on press. It's small and uses difference blending, so it never hides text.
// Only on fine pointers. Text fields keep the native I-beam. Reduced motion keeps the native cursor.
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = ref.current;
    if (!fine || reduce || !el) return;
    const root = document.documentElement;
    root.classList.add("dot-cursor");

    let tx = -100, ty = -100, x = tx, y = ty, raf = 0, seen = false, lr = 0, lt = 0;
    const tick = () => {
      x += (tx - x) * 0.085; y += (ty - y) * 0.085;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      // the swapped-colour name shows through the ring, wherever the ring is
      lr += (lt - lr) * 0.2;
      paintLens(x, y, lr);
      raf = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(lt - lr) > 0.1 ? requestAnimationFrame(tick) : 0;
    };
    const hot = (t: Element | null) =>
      !!t?.closest?.("a, button, [role='button'], label, summary, select, [data-cursor='lock'], .world[data-hover-laptop='true'], .stack svg");
    const typing = (t: Element | null) => !!t?.closest?.("input, textarea, [contenteditable='true']");
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX; ty = e.clientY;
      if (!seen) { x = tx; y = ty; seen = true; }
      const t = e.target as Element | null;
      el.dataset.on = typing(t) ? "false" : "true";
      el.dataset.hot = String(hot(t));
      lt = t?.closest?.(".wordmark, .wordmark-lg") ? LENS_R : 0;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const leave = () => { el.dataset.on = "false"; };
    const down = () => { el.dataset.press = "true"; };
    const up = () => { el.dataset.press = "false"; };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    document.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);
    return () => {
      root.classList.remove("dot-cursor");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      document.removeEventListener("pointerleave", leave);
      window.removeEventListener("blur", leave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return <div ref={ref} className="cursor" aria-hidden="true"><i /></div>;
}
