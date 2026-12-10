// "Uptime": an endless runner. A small CRT-headed bot keeps a service up by
// jumping bugs and server stacks and ducking latency spikes. Original pixel art.
export type Game = { input(a: "up" | "down" | "downEnd" | "left" | "right" | "start"): void; dispose(): void };

const BOT_A = [
  "..XXXXXXXX..",
  "..X......X..",
  "..X.X..X.X..",
  "..X......X..",
  "..X..XX..X..",
  "..XXXXXXXX..",
  ".....XX.....",
  "...XXXXXX...",
  "..X.XXXX.X..",
  "....XXXX....",
  "....X..X....",
  "...XX...X...",
];
const BOT_B = [...BOT_A.slice(0, 10), "....X..X....", "....X..XX..."];
const BOT_DUCK = [
  "............",
  "............",
  "............",
  "............",
  ".XXXXXXXX...",
  ".X.X..X.XXX.",
  ".X......XXXX",
  ".XXXXXXXXXX.",
  "...XXXXXX...",
  "...X....X...",
  "..XX....XX..",
  "............",
];
const BUG = [
  "X..XX..X",
  ".X.XX.X.",
  "..XXXX..",
  "XXXXXXXX",
  "..XXXX..",
  ".XXXXXX.",
  "X.XXXX.X",
  "..X..X..",
];
const RACK = ["XXXXXX", "X....X", "X.XX.X", "X....X", "XXXXXX", "X....X", "X.XX.X", "X....X", "XXXXXX", "X....X", "X.XX.X", "X....X", "XXXXXX"];
const SPIKE_A = ["....XX....", "..XXXXXX..", "XXXXXXXXXX", "..XXXXXX..", ".X......X."];
const SPIKE_B = ["....XX....", "..XXXXXX..", "XXXXXXXXXX", "..XXXXXX..", "X........X"];

export function startRunner(cv: HTMLCanvasElement, onScore: (s: number, best: number) => void): Game {
  const g = cv.getContext("2d")!;
  const W = 600, H = 180, GROUND = 150, PX = 3;
  const ink = "#e6e8ec", dim = "#5b6070", acc = "#ffa46b";
  let dpr = 1;
  const size = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = cv.isConnected ? cv.getBoundingClientRect() : { width: W, height: H }; // off-screen: drawn into the laptop screen
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    g.setTransform((r.width * dpr) / W, 0, 0, (r.height * dpr) / H, 0, 0);
    g.imageSmoothingEnabled = false;
  };
  size();
  const ro = new ResizeObserver(size); ro.observe(cv);

  const sprite = (rows: string[], x: number, y: number, c = ink, s = PX) => {
    g.fillStyle = c;
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === "X") g.fillRect(Math.round(x + i * s), Math.round(y + j * s), s, s); });
  };

  type Ob = { x: number; kind: "bug" | "rack" | "rack2" | "spike"; y: number; w: number; h: number };
  let best = 0;
  try { best = Number(localStorage.getItem("kp-uptime") || 0); } catch {}
  let state: "ready" | "run" | "over" = "ready";
  let y = 0, vy = 0, duck = false, speed = 6, score = 0, t = 0, next = 60, obs: Ob[] = [], packets: { x: number; y: number }[] = [], blink = 0;
  const reset = () => { y = 0; vy = 0; duck = false; speed = 6; score = 0; t = 0; next = 60; obs = []; packets = []; };

  const jump = () => {
    if (state !== "run") { reset(); state = "run"; return; }
    if (y === 0) vy = 11.2;
  };

  const spawn = () => {
    const r = Math.random();
    let o: Ob;
    if (score > 300 && r < 0.22) o = { x: W, kind: "spike", y: Math.random() < 0.5 ? GROUND - 40 - 15 : GROUND - 70 - 15, w: 30, h: 15 };
    else if (r < 0.55) o = { x: W, kind: "bug", y: GROUND - 24, w: 24, h: 24 };
    else if (r < 0.85) o = { x: W, kind: "rack", y: GROUND - 39, w: 18, h: 39 };
    else o = { x: W, kind: "rack2", y: GROUND - 39, w: 38, h: 39 };
    obs.push(o);
    next = Math.max(38, 70 - speed * 2) + Math.random() * 60;
  };

  let raf = 0, last = 0;
  const loop = (now: number) => {
    const dt = Math.min(2, last ? (now - last) / 16.67 : 1);
    last = now;
    t += dt;
    if (state === "run") {
      speed = Math.min(14, 6 + score / 260);
      score += 0.18 * dt * (speed / 6);
      vy -= (duck ? 1.6 : 0.62) * dt;
      y = Math.max(0, y + vy * dt);
      if (y === 0) vy = 0;
      next -= dt * (speed / 6);
      if (next <= 0) spawn();
      obs.forEach((o) => (o.x -= speed * dt));
      obs = obs.filter((o) => o.x > -50);
      // hitbox: a little smaller than the sprite, so near misses feel fair
      const bx = 52 + 8, bw = 36 - 14, bh = duck && y === 0 ? 20 : 34, by = GROUND - bh - y;
      for (const o of obs) {
        if (bx < o.x + o.w - 4 && bx + bw > o.x + 4 && by < o.y + o.h - 3 && by + bh > o.y + 3) {
          state = "over";
          const s = Math.floor(score);
          if (s > best) { best = s; try { localStorage.setItem("kp-uptime", String(best)); } catch {} }
          onScore(s, best);
        }
      }
      if (Math.random() < 0.02 * dt) packets.push({ x: W, y: 20 + Math.random() * 50 });
      packets.forEach((p) => (p.x -= speed * 0.3 * dt));
      packets = packets.filter((p) => p.x > -20);
      if (Math.floor(score) % 100 === 0 && Math.floor(score) > 0) blink = 30;
      onScore(Math.floor(score), best);
    }
    blink = Math.max(0, blink - dt);

    // draw
    g.clearRect(0, 0, W, H);
    g.fillStyle = "#0d1014"; g.fillRect(0, 0, W, H);
    packets.forEach((p) => { g.fillStyle = dim; g.fillRect(p.x, p.y, 14, 3); g.fillRect(p.x - 8, p.y, 3, 3); });
    g.fillStyle = ink; g.fillRect(0, GROUND, W, 2);
    for (let i = 0; i < 40; i++) {
      const gx = ((i * 53 - t * speed) % W + W) % W;
      g.fillStyle = dim; g.fillRect(gx, GROUND + 6 + (i % 3) * 5, i % 2 ? 3 : 6, 2);
    }
    obs.forEach((o) => {
      if (o.kind === "bug") sprite(BUG, o.x, o.y);
      else if (o.kind === "rack") sprite(RACK, o.x, o.y);
      else if (o.kind === "rack2") { sprite(RACK, o.x, o.y); sprite(RACK, o.x + 20, o.y); }
      else sprite(Math.floor(t / 8) % 2 ? SPIKE_A : SPIKE_B, o.x, o.y, acc);
    });
    const ducking = duck && y === 0 && state === "run";
    const frame = ducking ? BOT_DUCK : state === "run" && y === 0 ? (Math.floor(t / 5) % 2 ? BOT_A : BOT_B) : BOT_A;
    sprite(frame, 52, GROUND - 36 - y);
    if (state !== "over") { g.fillStyle = acc; g.fillRect(52 + (ducking ? 30 : 15), GROUND - 36 - y + (ducking ? 15 : 12), 3, 3); }

    g.font = "15px ui-monospace, Consolas, monospace";
    g.textAlign = "right";
    g.fillStyle = blink && Math.floor(blink / 5) % 2 ? acc : ink;
    g.fillText(`UPTIME ${String(Math.floor(score)).padStart(5, "0")}`, W - 12, 22);
    g.fillStyle = dim; g.fillText(`BEST ${String(best).padStart(5, "0")}`, W - 140, 22);
    g.textAlign = "center";
    if (state === "ready") { g.fillStyle = ink; g.fillText("PRESS SPACE OR TAP TO START", W / 2, 80); }
    if (state === "over") {
      g.fillStyle = acc; g.font = "bold 20px ui-monospace, Consolas, monospace"; g.fillText("OUTAGE", W / 2, 70);
      g.fillStyle = ink; g.font = "15px ui-monospace, Consolas, monospace"; g.fillText("SPACE OR TAP TO RESTART", W / 2, 92);
    }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  const vis = () => { last = 0; };
  document.addEventListener("visibilitychange", vis);

  return {
    input(a) {
      if (a === "up" || a === "start") jump();
      else if (a === "down") { if (state === "run") duck = true; }
      else if (a === "downEnd") duck = false;
    },
    dispose() { cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener("visibilitychange", vis); },
  };
}
