// "Packet": steer a packet train across the die, picking up requests.
// Hitting the die edge or your own train drops the connection.
import type { Game } from "./runner";

export function startPacket(cv: HTMLCanvasElement, onScore: (s: number, best: number) => void): Game {
  const g = cv.getContext("2d")!;
  const C = 24, R = 15, CELL = 20, W = C * CELL, H = R * CELL;
  const ink = "#e6e8ec", dim = "#262b33", copper = "#c98a4b", acc = "#ffa46b";
  const size = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = cv.isConnected ? cv.getBoundingClientRect() : { width: W, height: H }; // off-screen: drawn into the laptop screen
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    g.setTransform((r.width * dpr) / W, 0, 0, (r.height * dpr) / H, 0, 0);
  };
  size();
  const ro = new ResizeObserver(size); ro.observe(cv);

  let best = 0;
  try { best = Number(localStorage.getItem("kp-packet") || 0); } catch {}
  type P = { x: number; y: number };
  let state: "ready" | "run" | "over" = "ready";
  let body: P[] = [], dir: P = { x: 1, y: 0 }, queue: P[] = [], food: P = { x: 0, y: 0 }, score = 0, acc_t = 0, step = 130;
  const place = () => {
    do { food = { x: Math.floor(Math.random() * C), y: Math.floor(Math.random() * R) }; } while (body.some((b) => b.x === food.x && b.y === food.y));
  };
  const reset = () => { body = [{ x: 6, y: 7 }, { x: 5, y: 7 }, { x: 4, y: 7 }]; dir = { x: 1, y: 0 }; queue = []; score = 0; step = 130; place(); };
  reset();

  const turn = (x: number, y: number) => {
    if (state !== "run") { reset(); state = "run"; dir = { x, y }.x === -1 ? { x: 1, y: 0 } : { x, y }; return; }
    const last = queue.length ? queue[queue.length - 1] : dir;
    if (last.x === -x && last.y === -y) return;
    if (last.x === x && last.y === y) return;
    if (queue.length < 3) queue.push({ x, y });
  };

  let raf = 0, last = 0, pulse = 0;
  const loop = (now: number) => {
    const dt = last ? Math.min(100, now - last) : 16;
    last = now;
    pulse += dt;
    if (state === "run") {
      acc_t += dt;
      while (acc_t >= step && state === "run") {
        acc_t -= step;
        if (queue.length) dir = queue.shift()!;
        const h = { x: body[0].x + dir.x, y: body[0].y + dir.y };
        if (h.x < 0 || h.y < 0 || h.x >= C || h.y >= R || body.some((b) => b.x === h.x && b.y === h.y)) {
          state = "over";
          if (score > best) { best = score; try { localStorage.setItem("kp-packet", String(best)); } catch {} }
          onScore(score, best);
          break;
        }
        body.unshift(h);
        if (h.x === food.x && h.y === food.y) { score++; step = Math.max(60, step - 3); place(); onScore(score, best); }
        else body.pop();
      }
    }

    g.fillStyle = "#0d1014"; g.fillRect(0, 0, W, H);
    // the die: a grid of vias with a few copper traces
    for (let x = 0; x < C; x++) for (let y = 0; y < R; y++) { g.fillStyle = dim; g.fillRect(x * CELL + 9, y * CELL + 9, 2, 2); }
    g.strokeStyle = "#1c2027"; g.lineWidth = 1;
    g.strokeRect(0.5, 0.5, W - 1, H - 1);
    // request
    const s = 1 + Math.sin(pulse / 180) * 0.15;
    g.fillStyle = ink;
    const fx = food.x * CELL + CELL / 2, fy = food.y * CELL + CELL / 2;
    g.fillRect(fx - 5 * s, fy - 5 * s, 10 * s, 10 * s);
    g.strokeStyle = ink; g.strokeRect(fx - 8.5, fy - 8.5, 17, 17);
    // train
    body.forEach((b, i) => {
      g.fillStyle = i === 0 ? acc : copper;
      const pad = i === 0 ? 2 : 4;
      g.fillRect(b.x * CELL + pad, b.y * CELL + pad, CELL - pad * 2, CELL - pad * 2);
      if (i > 0) {
        const p = body[i - 1];
        g.fillRect(Math.min(p.x, b.x) * CELL + CELL / 2 - 2, Math.min(p.y, b.y) * CELL + CELL / 2 - 2, Math.abs(p.x - b.x) * CELL + 4, Math.abs(p.y - b.y) * CELL + 4);
      }
    });
    g.font = "15px ui-monospace, Consolas, monospace";
    g.textAlign = "left"; g.fillStyle = ink; g.fillText(`REQUESTS ${String(score).padStart(3, "0")}`, 10, 18);
    g.textAlign = "right"; g.fillStyle = "#8c919b"; g.fillText(`BEST ${String(best).padStart(3, "0")}`, W - 10, 18);
    g.textAlign = "center";
    if (state !== "run") {
      g.fillStyle = "rgba(13,16,20,0.78)"; g.fillRect(0, H / 2 - 34, W, 68);
      g.fillStyle = state === "over" ? acc : ink; g.font = "bold 19px ui-monospace, Consolas, monospace";
      g.fillText(state === "over" ? "CONNECTION DROPPED" : "PACKET", W / 2, H / 2 - 6);
      g.fillStyle = ink; g.font = "15px ui-monospace, Consolas, monospace";
      g.fillText("ARROWS, SWIPE OR THE PAD TO MOVE", W / 2, H / 2 + 16);
    }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  return {
    input(a) {
      if (a === "up") turn(0, -1);
      else if (a === "down") turn(0, 1);
      else if (a === "left") turn(-1, 0);
      else if (a === "right") turn(1, 0);
      else if (a === "start" && state !== "run") turn(1, 0);
    },
    dispose() { cancelAnimationFrame(raf); ro.disconnect(); },
  };
}
