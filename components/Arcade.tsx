"use client";
import { useEffect, useRef, useState } from "react";
import type { Game } from "@/lib/games/runner";

type Pick = "menu" | "uptime" | "packet";
type Act = "up" | "down" | "downEnd" | "left" | "right" | "start";

// The laptop's screen, up close: a small menu and two games. Loaded only when someone opens it.
export default function Arcade({ onClose }: { onClose: () => void }) {
  const [pick, setPick] = useState<Pick>("menu");
  const [score, setScore] = useState<[number, number]>([0, 0]);
  const box = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const game = useRef<Game | null>(null);
  const first = useRef<HTMLButtonElement>(null);

  // focus into the dialog, back out on close
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    first.current?.focus();
    document.documentElement.classList.add("arcade-on");
    return () => { document.documentElement.classList.remove("arcade-on"); prev?.focus?.(); };
  }, []);

  useEffect(() => {
    if (pick === "menu") { first.current?.focus(); return; }
    if (!cv.current) return;
    let alive = true;
    const load = pick === "uptime" ? import("@/lib/games/runner").then((m) => m.startRunner) : import("@/lib/games/packet").then((m) => m.startPacket);
    load.then((start) => {
      if (!alive || !cv.current) return;
      game.current = start(cv.current, (s, b) => setScore([s, b]));
      cv.current.focus();
    });
    return () => { alive = false; game.current?.dispose(); game.current = null; };
  }, [pick]);

  // keys stay inside the laptop: site shortcuts and page scrolling don't see them
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const map: Record<string, Act> = { ArrowUp: "up", " ": "up", w: "up", ArrowDown: "down", s: "down", ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right", Enter: "start" };
    const down = (e: KeyboardEvent) => {
      e.stopPropagation();
      if (e.key === "Escape") { e.preventDefault(); if (pick === "menu") onClose(); else setPick("menu"); return; }
      if (e.key === "Tab") {
        const f = [...el.querySelectorAll<HTMLElement>("button, canvas[tabindex]")];
        const i = f.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1]?.focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0]?.focus(); }
        return;
      }
      const a = map[e.key.length === 1 ? e.key.toLowerCase() : e.key];
      if (!a || pick === "menu") return;
      if ((e.target as HTMLElement).tagName === "BUTTON" && (e.key === " " || e.key === "Enter")) return;
      e.preventDefault();
      game.current?.input(a);
    };
    const up = (e: KeyboardEvent) => {
      e.stopPropagation();
      if (e.key === "ArrowDown" || e.key.toLowerCase() === "s") game.current?.input("downEnd");
    };
    // listen on the window in the capture phase, so keys reach the game wherever focus is
    window.addEventListener("keydown", down, true);
    window.addEventListener("keyup", up, true);
    return () => { window.removeEventListener("keydown", down, true); window.removeEventListener("keyup", up, true); };
  }, [pick, onClose]);

  // touch: tap to jump / start, swipe to steer or duck
  useEffect(() => {
    const c = cv.current;
    if (!c || pick === "menu") return;
    let sx = 0, sy = 0, moved = false;
    const ds = (e: PointerEvent) => { sx = e.clientX; sy = e.clientY; moved = false; c.setPointerCapture(e.pointerId); };
    const mv = (e: PointerEvent) => {
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (moved || Math.hypot(dx, dy) < 24) return;
      moved = true;
      if (Math.abs(dx) > Math.abs(dy)) game.current?.input(dx > 0 ? "right" : "left");
      else game.current?.input(dy > 0 ? "down" : "up");
    };
    const de = () => {
      if (!moved) game.current?.input(pick === "uptime" ? "up" : "start");
      if (pick === "uptime") game.current?.input("downEnd");
    };
    c.addEventListener("pointerdown", ds);
    c.addEventListener("pointermove", mv);
    c.addEventListener("pointerup", de);
    return () => { c.removeEventListener("pointerdown", ds); c.removeEventListener("pointermove", mv); c.removeEventListener("pointerup", de); };
  }, [pick]);

  const pad = (a: Act) => ({ onPointerDown: (e: React.PointerEvent) => { e.preventDefault(); game.current?.input(a); } });

  return (
    <div className="arcade" role="dialog" aria-modal="true" aria-label="The laptop: two small games" ref={box} data-arcade>
      <div className="arcade-lid">
        <div className="arcade-bezel">
          <span className="arcade-notch" aria-hidden="true" />
          <div className="arcade-screen">
            <div className="arcade-bar mono">
              <span className="arcade-dots" aria-hidden="true"><i /><i /><i /></span>
              <span>{pick === "menu" ? "~/play" : pick === "uptime" ? "~/play/uptime" : "~/play/packet"}</span>
              <span className="arcade-bar-r">
                {pick !== "menu" && <button className="arcade-x" onClick={() => setPick("menu")}>← Back</button>}
                <button className="arcade-x" onClick={onClose}>Close lid ✕</button>
              </span>
            </div>

            {pick === "menu" ? (
              <div className="arcade-menu">
                <p className="mono arcade-prompt">$ ls ~/play</p>
                <button className="arcade-card" onClick={() => setPick("uptime")} ref={first}>
                  <span className="mono arcade-k">01 · runner</span>
                  <strong>Uptime</strong>
                  <span>Keep the service up. Jump the bugs and server stacks, duck the latency spikes.</span>
                  <span className="mono arcade-k">Space / ↑ jump · ↓ duck · tap to jump</span>
                </button>
                <button className="arcade-card" onClick={() => setPick("packet")}>
                  <span className="mono arcade-k">02 · routing</span>
                  <strong>Packet</strong>
                  <span>Steer a packet train across the die and pick up requests. Don&rsquo;t hit the edge or yourself.</span>
                  <span className="mono arcade-k">Arrows / WASD · swipe on touch</span>
                </button>
              </div>
            ) : (
              <div className="arcade-game" data-game={pick}>
                <canvas ref={cv} tabIndex={0} aria-label={pick === "uptime" ? `Uptime, an endless runner. Score ${score[0]}, best ${score[1]}. Space to jump, down to duck.` : `Packet, a routing game. ${score[0]} requests, best ${score[1]}. Arrow keys to steer.`} />
                {pick === "packet" && (
                  <div className="arcade-pad" aria-hidden="true">
                    <button tabIndex={-1} {...pad("up")}>↑</button>
                    <button tabIndex={-1} {...pad("left")}>←</button>
                    <button tabIndex={-1} {...pad("down")}>↓</button>
                    <button tabIndex={-1} {...pad("right")}>→</button>
                  </div>
                )}
                <p className="sr-only" aria-live="polite">{score[0] > 0 && score[0] === score[1] ? "New best" : ""}</p>
              </div>
            )}
          </div>
        </div>
        <div className="arcade-base" aria-hidden="true"><span /></div>
      </div>
    </div>
  );
}
