"use client";
import { useEffect, useRef } from "react";

// The bulb by my head flickers now and then while you scroll past it. Off with reduced motion.
export function BulbFlicker() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const fig = ref.current?.closest<HTMLElement>(".b-portrait");
    if (!fig || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let seen = false, last = 0, t = 0;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    io.observe(fig);
    const onScroll = () => {
      const now = performance.now();
      // wait until it has lit up the first time, then at most one flicker every ~0.9 s
      if (!seen || fig.dataset.in !== "true" || now - last < 900 || Math.random() > 0.5) return;
      last = now;
      fig.dataset.flick = "";
      clearTimeout(t);
      t = window.setTimeout(() => { fig.dataset.flick = String(Math.random() < 0.5 ? 1 : 2); }, 16);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { io.disconnect(); window.removeEventListener("scroll", onScroll); clearTimeout(t); };
  }, []);
  return <span ref={ref} hidden />;
}
