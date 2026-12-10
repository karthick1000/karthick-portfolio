"use client";
import { useEffect, useRef, useState } from "react";

// The dive's loader: a terminal boot log over the shut laptop while the 3D scene builds.
// Each line is a real loading step and turns "ok" only when that step has finished. If everything is done
// within SKIP ms the log never appears, so fast loads don't flash. Once shown it stays at least MIN_ON ms,
// prints its lines at a steady pace, ends on "ready ▍", then lifts and fades into the laptop.
export type BootStep = { key: string; label: string; state: "wait" | "ok" | "skip" };

export const SKIP = 400, MIN_ON = 1100, PACE = 190, READY_HOLD = 420, LEAVE = 480, SPIN = 80;
const FRAMES = "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏";

type Phase = "wait" | "show" | "ready" | "leave" | "gone";

export function BootLog({ steps }: { steps: BootStep[] }) {
  const [phase, setPhase] = useState<Phase>("wait");
  const [printed, setPrinted] = useState(0);
  const [spin, setSpin] = useState(0);
  const shownAt = useRef(0);
  const lastPrint = useRef(0);
  const done = steps.every((s) => s.state !== "wait");
  const doneRef = useRef(done);
  doneRef.current = done;

  // appear only if loading takes a while
  useEffect(() => {
    const t = window.setTimeout(() => {
      if (doneRef.current) { setPhase("gone"); return; }
      shownAt.current = performance.now();
      setPhase("show");
    }, SKIP);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => { if (done && phase === "wait") setPhase("gone"); }, [done, phase]);

  // one clock: the spinner, and printing the next line once the previous one is ok
  useEffect(() => {
    if (phase !== "show") return;
    const id = window.setInterval(() => {
      setSpin((n) => (n + 1) % FRAMES.length);
      const now = performance.now();
      setPrinted((p) => {
        if (p < steps.length && (p === 0 || steps[p - 1].state !== "wait") && now - lastPrint.current >= PACE) { lastPrint.current = now; return p + 1; }
        return p;
      });
    }, SPIN);
    return () => clearInterval(id);
  }, [phase, steps]);

  // every line printed and ok: say ready, hold a beat, then leave (never before MIN_ON on screen)
  useEffect(() => {
    if (phase !== "show" || printed < steps.length || !done) return;
    const t = window.setTimeout(() => setPhase("ready"), PACE);
    return () => clearTimeout(t);
  }, [phase, printed, done, steps.length]);
  useEffect(() => {
    if (phase !== "ready") return;
    const wait = Math.max(READY_HOLD, shownAt.current + MIN_ON - performance.now());
    const t = window.setTimeout(() => setPhase("leave"), wait);
    return () => clearTimeout(t);
  }, [phase]);
  useEffect(() => {
    if (phase !== "leave") return;
    const t = window.setTimeout(() => setPhase("gone"), LEAVE);
    return () => clearTimeout(t);
  }, [phase]);

  if (phase === "wait" || phase === "gone") return null;
  return (
    <div className="boot" data-phase={phase} role="status" aria-live="polite" aria-busy={phase === "show"}>
      <div className="boot-log mono">
        <p className="boot-head" aria-hidden="true">karthi.os · booting the dive</p>
        <ol>
          {steps.slice(0, printed).map((s) => (
            <li key={s.key} data-state={s.state}>
              <span className="boot-label">{s.label}</span>
              <span className="boot-dots" aria-hidden="true" />
              <span className="boot-res">{s.state === "ok" ? "ok" : s.state === "skip" ? "skipped" : <span aria-label="working">{FRAMES[spin]}</span>}</span>
            </li>
          ))}
        </ol>
        {(phase === "ready" || phase === "leave") && <p className="boot-ready">ready <span className="boot-caret" aria-hidden="true">▍</span></p>}
      </div>
    </div>
  );
}
