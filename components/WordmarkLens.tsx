"use client";
import { useEffect } from "react";
import { paintLens, LENS_R } from "@/lib/lens";

// Where there is no trailing dot cursor (touch, or reduced motion), the lens still works:
// a mouse shows it right at the pointer, and a tap on the name shows it for a moment at the tap point.
export function WordmarkLens() {
  useEffect(() => {
    let off = 0;
    const dotCursor = () => document.documentElement.classList.contains("dot-cursor");
    const onName = (t: EventTarget | null) => !!(t as Element | null)?.closest?.(".wordmark, .wordmark-lg");
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || dotCursor()) return;
      paintLens(e.clientX, e.clientY, onName(e.target) ? LENS_R : 0);
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse" || !onName(e.target)) return;
      paintLens(e.clientX, e.clientY, LENS_R + 6);
      clearTimeout(off);
      off = window.setTimeout(() => paintLens(0, 0, 0), 700);
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerdown", down); clearTimeout(off); };
  }, []);
  return null;
}
