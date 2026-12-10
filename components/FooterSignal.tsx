"use client";
import { useEffect, useRef } from "react";

// A laptop sends packets to a server rack, which passes them on to the world.
// Everything is drawn from short rounded dashes on a 2D canvas: no images, no libraries.
// Pauses off screen and in hidden tabs; reduced motion gets one still frame.
export function FooterSignal({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const g = cv.getContext("2d");
    if (!g) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const INK = tone === "dark" ? "230, 232, 236" : "20, 21, 24";
    const ACC = tone === "dark" ? "217, 137, 74" : "194, 65, 12";

    let W = 0, H = 0, u = 8, dpr = 1;
    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      u = H / 16; // one grid unit
    };

    const dash = (x: number, y: number, w: number, a: number, c = INK) => {
      if (w <= 0 || a <= 0) return;
      const h = u * 0.62;
      g.fillStyle = `rgba(${c}, ${a})`;
      g.beginPath();
      g.roundRect(x, y - h / 2, w, h, h / 2);
      g.fill();
    };

    // packets travelling laptop → rack → globe
    type P = { leg: 0 | 1; t: number; v: number };
    const packets: P[] = [];
    let spawn = 0;
    const leds = [0, 0, 0, 0, 0];

    const draw = (time: number, dt: number) => {
      g.clearRect(0, 0, W, H);
      const mid = H * 0.56;
      const narrow = W < 560;

      // ---- laptop (left) ----
      const lx = 0, lw = 11 * u, sh = 7 * u, sTop = mid - sh / 2 - u;
      for (let i = 0; i < 4; i++) dash(lx + i * 2.9 * u, sTop, 2.4 * u, 0.9); // top edge, broken into dashes
      for (let r = 1; r < 6; r++) { dash(lx, sTop + r * u * 1.1, 0.9 * u, 0.9); dash(lx + lw - 0.9 * u, sTop + r * u * 1.1, 0.9 * u, 0.9); }
      // code lines that type themselves
      const lines = [4.6, 6.4, 3.2, 5.4];
      lines.forEach((len, i) => {
        const cyc = ((time * 0.00045 + i * 0.23) % 1);
        const typed = Math.min(1, cyc * 1.6) * len * u;
        dash(lx + (1.6 + (i === 1 || i === 2 ? 0.9 : 0)) * u, sTop + (1.3 + i * 1.15) * u, typed, i === 3 ? 0.9 : 0.55, i === 3 ? ACC : INK);
      });
      const baseY = sTop + 6.9 * u;
      dash(lx - 1.2 * u, baseY, lw + 2.4 * u, 0.9); // base
      dash(lx + 3.6 * u, baseY + 1.05 * u, 3.8 * u, 0.4); // trackpad lip

      // ---- rack (middle) ----
      const rw = 5.4 * u, rx = narrow ? W * 0.5 - rw / 2 : W * 0.5 - rw / 2, rTop = mid - 5.4 * u;
      for (let r = 0; r < 5; r++) {
        const y = rTop + r * 2.2 * u;
        dash(rx, y, rw - 1.6 * u, 0.85);
        leds[r] = Math.max(0, leds[r] - dt * 0.0022);
        dash(rx + rw - 1.1 * u, y, 0.9 * u, 0.25 + leds[r] * 0.75, leds[r] > 0.05 ? ACC : INK);
      }
      dash(rx - 0.6 * u, rTop + 10.4 * u, rw + 1.2 * u, 0.5); // plinth

      // ---- globe (right): a rotating dot grid ----
      const R = 6.4 * u, gx = W - R - u * 0.5, gy = mid - 0.4 * u;
      const rot = time * 0.00018;
      for (let lat = -75; lat <= 75; lat += 15) {
        const la = (lat * Math.PI) / 180, cr = Math.cos(la) * R, y = gy + Math.sin(la) * R;
        for (let lon = 0; lon < 360; lon += 20) {
          const lo = (lon * Math.PI) / 180 + rot;
          const z = Math.cos(lo);
          if (z < -0.05) continue;
          const x = gx + Math.sin(lo) * cr;
          const w = Math.max(0.22, z) * 0.9 * u;
          dash(x - w / 2, y, w, 0.2 + 0.7 * z);
        }
      }

      // ---- links: faint dotted paths ----
      const a0 = lx + lw + 1.6 * u, a1 = rx - 1.2 * u, b0 = rx + rw + 0.4 * u, b1 = gx - R - 0.6 * u;
      for (let x = a0; x < a1; x += 1.4 * u) dash(x, mid, 0.35 * u, 0.18);
      for (let x = b0; x < b1; x += 1.4 * u) dash(x, mid, 0.35 * u, 0.18);

      // ---- packets ----
      spawn -= dt;
      if (spawn <= 0) {
        packets.push({ leg: 0, t: 0, v: 0.00034 + Math.random() * 0.00018 });
        spawn = 520 + Math.random() * 700;
      }
      for (let i = packets.length - 1; i >= 0; i--) {
        const p = packets[i];
        p.t += p.v * dt * (p.leg === 0 ? 1 : 0.8);
        if (p.t >= 1) {
          if (p.leg === 0) { leds[Math.floor(Math.random() * 5)] = 1; p.leg = 1; p.t = 0; }
          else { packets.splice(i, 1); continue; }
        }
        const [s, e] = p.leg === 0 ? [a0, a1] : [b0, b1];
        const k = p.t * p.t * (3 - 2 * p.t);
        const x = s + (e - s) * k;
        const fade = Math.min(1, p.t * 6, (1 - p.t) * 6);
        dash(x, mid, 1.4 * u, 0.95 * fade, ACC);
        dash(x - 1.9 * u, mid, 0.6 * u, 0.35 * fade, ACC); // short trail
      }
    };

    size();
    let raf = 0, last = 0, on = false;
    const loop = (t: number) => {
      const dt = last ? Math.min(50, t - last) : 16;
      last = t;
      draw(t, dt);
      raf = on ? requestAnimationFrame(loop) : 0;
    };
    const start = () => { if (on || reduce) return; on = true; last = 0; raf = requestAnimationFrame(loop); };
    const stop = () => { on = false; cancelAnimationFrame(raf); };

    if (reduce) {
      packets.push({ leg: 0, t: 0.55, v: 0 }, { leg: 1, t: 0.35, v: 0 });
      leds[2] = 1;
      draw(1200, 0);
    }
    const io = new IntersectionObserver(([e]) => (e.isIntersecting && !document.hidden ? start() : stop()));
    io.observe(cv);
    const onVis = () => (document.hidden ? stop() : cv.getBoundingClientRect().top < innerHeight && start());
    const onResize = () => { size(); if (!on) draw(1200, 0); };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("resize", onResize);
    return () => {
      stop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("resize", onResize);
    };
  }, [tone]);

  return <canvas ref={ref} className="foot-signal" aria-hidden="true" />;
}
