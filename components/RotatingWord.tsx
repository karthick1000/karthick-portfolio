"use client";
import { useEffect, useRef, useState } from "react";
import { hero } from "@/content/site";

// The hero's last word: "keep it running." quietly turns through what "running" means to me.
// Every word sits stacked in one inline grid cell, so the cell is always as wide as the longest word:
// the line breaks the same way for every word and nothing around it ever moves.
// Screen readers and reduced motion get the first word only; it pauses when off screen or the tab is hidden.
// The words live in content/profile.ts (hero.words).
export const HOLD = 2800;

export function RotatingWord({ words = hero.words }: { words?: string[] }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [i, setI] = useState(0);
  const [prev, setPrev] = useState(-1);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0, seen = false;
    const run = () => {
      clearTimeout(timer);
      if (!seen || document.hidden) return;
      timer = window.setTimeout(() => {
        setI((n) => { setPrev(n); return (n + 1) % words.length; });
        run();
      }, HOLD);
    };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); });
    io.observe(el);
    const vis = () => run();
    document.addEventListener("visibilitychange", vis);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", vis); clearTimeout(timer); };
  }, [words.length]);

  return (
    <>
      <span className="sr-only">{words[0]}.</span>
      <span className="rw" ref={ref} aria-hidden="true">
        {words.map((w, k) => (
          <span key={w} className="rw-w" data-s={k === i ? "on" : k === prev ? "out" : "off"}>
            <em className="it">{w}</em>.
          </span>
        ))}
      </span>
    </>
  );
}

// The headline's first letter blinks like a terminal cursor twice when it first appears, then stays solid.
// CSS only (see .hero-caret in globals.css): read mode starts it after the lines rise in, the dive after the lid opens.
// It's just a span around one letter, so screen readers read the line as normal; reduced motion skips it.
export function Caret({ text }: { text: string }) {
  return <><span className="hero-caret">{text.slice(0, 1)}</span>{text.slice(1)}</>;
}
