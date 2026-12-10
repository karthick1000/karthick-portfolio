"use client";
import { useCallback, useEffect, useState } from "react";
import { offClock } from "@/content/site";

// A dual-screen clamshell handheld, open, drawn in SVG with HTML screens. No brand, no logo.
// The games are shown as original cards (title, slot and a generated landscape), never box art.
// Move with the D-pad, the arrow keys or by tapping the lower touch screen; A opens a slot, B goes back.
const games = offClock.games;
const COLS = 3;

function seed(s: string) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) / 4294967296); }
const tones = [["#2b3a4a", "#d9894a"], ["#3a2f2a", "#e7c27a"], ["#24352f", "#9fc7a8"], ["#33283a", "#c9a0dc"], ["#2e2e2e", "#e6e8ec"], ["#2a3442", "#9fb8ff"]];

// A tiny generated scene per game: sky band, two ridge lines, a sun. Same title → same card.
function Card({ title, i, big = false }: { title: string; i: number; big?: boolean }) {
  const r = seed(title);
  const [bg, fg] = tones[i % tones.length];
  const ridge = (base: number, amp: number) => {
    let d = `M0 60 L0 ${base}`;
    for (let x = 0; x <= 100; x += 10) d += ` L${x} ${base - r() * amp}`;
    return d + " L100 60 Z";
  };
  const sx = 15 + r() * 70, sy = 12 + r() * 14;
  return (
    <svg viewBox="0 0 100 60" className="hh-card-art" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <rect width="100" height="60" fill={bg} />
      <circle cx={sx} cy={sy} r={big ? 6 : 7} fill={fg} opacity="0.9" />
      <path d={ridge(44, 14)} fill="#000" opacity="0.28" />
      <path d={ridge(52, 10)} fill="#000" opacity="0.45" />
      {Array.from({ length: 6 }, (_, k) => <rect key={k} x={0} y={k * 10} width="100" height="0.6" fill="#fff" opacity="0.04" />)}
    </svg>
  );
}

export function Handheld() {
  const [sel, setSel] = useState(0);
  const [open, setOpen] = useState(false);
  const [press, setPress] = useState("");
  const n = games.length;

  const move = useCallback((dx: number, dy: number) => {
    setOpen(false);
    setSel((s) => {
      if (dy) { const t = s + dy * COLS; return t < 0 || t >= n ? s : t; }
      return (s + dx + n) % n;
    });
  }, [n]);
  const flash = (k: string) => { setPress(k); window.setTimeout(() => setPress(""), 140); };
  const act = useCallback((k: string) => {
    flash(k);
    if (k === "up") move(0, -1); else if (k === "down") move(0, 1); else if (k === "left") move(-1, 0); else if (k === "right") move(1, 0);
    else if (k === "a") setOpen(true); else if (k === "b") setOpen(false);
  }, [move]);

  useEffect(() => {
    const map: Record<string, string> = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", Enter: "a", x: "a", z: "b", Backspace: "b", Escape: "b" };
    const k = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as Element | null)?.closest?.("input, textarea, select, [contenteditable='true']")) return;
      if ((e.target as Element | null)?.closest?.("a, button:not(.hh-btn)") && e.key === "Enter") return;
      const a = map[e.key];
      if (!a) return;
      e.preventDefault();
      act(a);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [act]);

  const slot = (i: number) => `Slot ${String(i + 1).padStart(2, "0")}`;
  const btn = (k: string, label: string, cls: string, text?: string) => (
    <button className={`hh-btn ${cls}`} data-on={press === k} aria-label={label} onPointerDown={(e) => { e.preventDefault(); act(k); }} onKeyDown={(e) => { if (e.key === " ") { e.preventDefault(); act(k); } }} data-cursor="lock">
      {text}
    </button>
  );

  return (
    <figure className="hh" aria-roledescription="handheld console" aria-label="Game room. Use the arrow keys or the D-pad to choose a game, Enter or A to open it, Escape or B to go back.">
      <div className="hh-lid">
        <span className="hh-speaker" aria-hidden="true" />
        <div className="hh-top" aria-live="polite">
          <div key={`${sel}-${open}`} className="hh-top-in">
            <Card title={games[sel]} i={sel} big />
            <div className="hh-top-copy">
              <span className="mono hh-k">{slot(sel)} · story game</span>
              <strong>{games[sel]}</strong>
              <span className="mono hh-k2">{open ? "Played it. My notes on this one are on their way." : "A  open slot   ·   B  back"}</span>
            </div>
          </div>
        </div>
        <span className="hh-speaker" aria-hidden="true" />
      </div>
      <div className="hh-hinge" aria-hidden="true"><i /><i /></div>
      <div className="hh-base">
        <div className="hh-left">
          <div className="hh-pad" role="group" aria-label="D-pad">
            {btn("up", "Up", "hh-u")}
            {btn("left", "Left", "hh-l")}
            <span className="hh-pc" aria-hidden="true" />
            {btn("right", "Right", "hh-r")}
            {btn("down", "Down", "hh-d")}
          </div>
          <span className="hh-dot mono" aria-hidden="true">POWER</span>
        </div>
        <div className="hh-bottom">
          <ol className="hh-grid">
            {games.map((g, i) => (
              <li key={g}>
                <button className="hh-tile" aria-current={i === sel ? "true" : undefined} onClick={() => { if (i === sel) setOpen(true); else { setSel(i); setOpen(false); } }} aria-label={`${slot(i)}: ${g}`}>
                  <Card title={g} i={i} />
                  <span className="mono">{i === sel ? "▶ " : ""}{String(i + 1).padStart(2, "0")}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className="hh-right">
          <div className="hh-abxy">
            {btn("x", "X", "hh-x", "X")}
            {btn("b", "B: back", "hh-b", "B")}
            {btn("a", "A: open slot", "hh-a", "A")}
            {btn("y", "Y", "hh-y", "Y")}
          </div>
          <div className="hh-ss mono" aria-hidden="true"><span>SELECT</span><span>START</span></div>
        </div>
      </div>
      <figcaption className="mono hh-cap">
        <span>{slot(sel)} / {String(n).padStart(2, "0")} · {games[sel]}</span>
        <span className="hide-touch">Arrows move · Enter opens · Esc backs out</span>
        <span className="show-touch">D-pad or tap a game · A opens</span>
      </figcaption>
    </figure>
  );
}
