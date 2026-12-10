"use client";
import { useEffect, useRef } from "react";

// The footer's giant faint name, drawn as a field of dots: solid at the top, thinning into a halftone.
// Moving a cursor or dragging a finger across it is like trailing a hand through a still lake:
// soft rings spread out from the touch, the dots rise and brighten as a ring passes, then settle.
// One canvas, a rAF loop that only runs while rings are alive and the footer is on screen, DPR capped at 2.
// The plain text stays underneath for no-JS and reduced motion, and the whole mark is decorative.
type Dot = { x: number; y: number; r: number; a: number };
type Ring = { x: number; y: number; t0: number; s: number };

export function RippleMark({ text }: { text: string }) {
  const box = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = box.current, canvas = cv.current;
    if (!wrap || !canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const word = wrap.querySelector<HTMLElement>(".rm-text")!;
    const foot = wrap.closest<HTMLElement>(".foot") ?? wrap;

    let dots: Dot[] = [], W = 0, H = 0, dpr = 1, ink = "#141518", base = 0.22;
    const rings: Ring[] = [];
    let alive = true, built = false;
    let raf = 0, visible = false, last = { x: -1e4, y: -1e4, t: 0 };

    const build = () => {
      const rect = wrap.getBoundingClientRect();
      W = rect.width; H = rect.height;
      if (!W || !H) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      const cs = getComputedStyle(word);
      ink = getComputedStyle(foot).getPropertyValue("--f-ink").trim() || cs.color;
      base = parseFloat(cs.opacity) || 0.22;
      const size = parseFloat(cs.fontSize);
      const spacing = parseFloat(cs.letterSpacing) || 0;
      // rasterise the word once, then read where its glyphs are
      const off = document.createElement("canvas");
      off.width = Math.ceil(W); off.height = Math.ceil(H);
      const o = off.getContext("2d", { willReadFrequently: true })!;
      o.font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`;
      o.textBaseline = "alphabetic";
      const step = Math.max(4, Math.round(W / 360)); // finer on small screens, fewer dots on huge ones
      const chars = Array.from(text);
      // lay the letters out by their ink, not just their advance: the tight tracking would otherwise let
      // neighbours (the r and t) touch, so keep at least about one empty dot column between any two letters
      const gapMin = step * 1.6;
      const ms = chars.map((c) => o.measureText(c));
      const xs: number[] = [];
      let pen = 0;
      ms.forEach((m, i) => {
        if (i > 0) {
          const prev = ms[i - 1], px = xs[i - 1];
          const byAdvance = px + prev.width + spacing;
          const prevInkRight = px + prev.actualBoundingBoxRight;
          const byInk = prevInkRight + gapMin + m.actualBoundingBoxLeft;
          pen = Math.max(byAdvance, byInk);
        }
        xs.push(pen);
      });
      const last = ms.length - 1;
      const inkL = xs[0] - ms[0].actualBoundingBoxLeft, inkR = xs[last] + ms[last].actualBoundingBoxRight;
      const cap = o.measureText("K").actualBoundingBoxAscent || size * 0.7;
      const top = H * 0.04, baseline = top + cap;
      const shift = (W - (inkR - inkL)) / 2 - inkL;
      chars.forEach((c, i) => o.fillText(c, xs[i] + shift, baseline));
      const data = o.getImageData(0, 0, off.width, off.height).data;
      dots = [];
      for (let y = step / 2; y < H; y += step) {
        const v = (y - top) / cap; // 0 at the cap line, 1 at the baseline
        // like the CSS version: solid down to 30%, then the solid fill fades out by 64% and only fine dots remain
        const solid = v < 0.3 ? 1 : v > 0.64 ? 0 : 1 - (v - 0.3) / 0.34;
        for (let xx = step / 2; xx < W; xx += step) {
          if (data[(Math.floor(y) * off.width + Math.floor(xx)) * 4 + 3] < 128) continue;
          dots.push({ x: xx, y, r: step * (0.16 + solid * 0.26), a: 0.6 + solid * 0.4 });
        }
      }
      wrap.dataset.live = "true";
      draw(performance.now());
    };

    const draw = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = ink;
      // drop rings that have faded
      for (let i = rings.length - 1; i >= 0; i--) if (now - rings[i].t0 > 2600) rings.splice(i, 1);
      const live = rings.map((r) => {
        const age = (now - r.t0) / 1000;
        return { x: r.x, y: r.y, front: age * 260, amp: r.s * Math.exp(-age * 1.6) };
      });
      // quantise alpha into a few buckets so each bucket is one path
      const B = 8, paths: Path2D[] = Array.from({ length: B }, () => new Path2D());
      for (const d of dots) {
        let dx = 0, dy = 0, lift = 0;
        for (const r of live) {
          const ex = d.x - r.x, ey = d.y - r.y, dist = Math.hypot(ex, ey) || 1;
          const off = dist - r.front;
          if (off > 40 || off < -120) continue;
          // a soft wave packet travelling outwards: a crest at the front and a gentle trough behind it
          const w = Math.exp(-(off * off) / 900) * Math.cos(off * 0.09) * r.amp;
          dx += (ex / dist) * w * 6; dy += (ey / dist) * w * 6;
          lift += w;
        }
        const a = Math.min(1, Math.max(0, d.a * base * (1 + lift * 1.6)));
        const k = Math.min(B - 1, Math.floor((a / (base * 1.9)) * B));
        const rr = d.r * (1 + Math.max(0, lift) * 0.5);
        paths[k].moveTo(d.x + dx + rr, d.y + dy);
        paths[k].arc(d.x + dx, d.y + dy, rr, 0, Math.PI * 2);
      }
      paths.forEach((p, k) => { ctx.globalAlpha = Math.min(1, ((k + 0.5) / B) * base * 1.9); ctx.fill(p); });
      ctx.globalAlpha = 1;
      if (rings.length && visible) raf = requestAnimationFrame(draw); else raf = 0;
    };

    const touch = (cx: number, cy: number) => {
      const r = wrap.getBoundingClientRect();
      const x = cx - r.left, y = cy - r.top;
      if (y < -60 || y > r.height + 20) return;
      const now = performance.now();
      const moved = Math.hypot(x - last.x, y - last.y);
      if (moved < 26 && now - last.t < 140) return;
      // faster strokes make slightly stronger rings
      const strength = Math.min(1, 0.45 + moved / 160);
      rings.push({ x, y, t0: now, s: strength });
      if (rings.length > 18) rings.shift();
      last = { x, y, t: now };
      if (!raf && visible) raf = requestAnimationFrame(draw);
    };
    const onMove = (e: PointerEvent) => touch(e.clientX, e.clientY);
    const onTouch = (e: TouchEvent) => { const t = e.touches[0]; if (t) touch(t.clientX, t.clientY); };
    foot.addEventListener("pointermove", onMove, { passive: true });
    foot.addEventListener("pointerdown", onMove, { passive: true });
    foot.addEventListener("touchmove", onTouch, { passive: true });

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      // the dot field is only built once the footer comes near, so it costs nothing on page load
      if (visible && !built) { built = true; document.fonts?.ready.then(() => { if (alive) build(); }); }
      if (visible && rings.length && !raf) raf = requestAnimationFrame(draw);
    }, { rootMargin: "300px 0px" });
    io.observe(wrap);
    let rz = 0;
    const ro = new ResizeObserver(() => { if (!built) return; cancelAnimationFrame(rz); rz = requestAnimationFrame(build); });
    ro.observe(wrap);

    return () => {
      alive = false;
      foot.removeEventListener("pointermove", onMove);
      foot.removeEventListener("pointerdown", onMove);
      foot.removeEventListener("touchmove", onTouch);
      io.disconnect(); ro.disconnect();
      cancelAnimationFrame(raf); cancelAnimationFrame(rz);
      delete wrap.dataset.live;
    };
  }, [text]);

  return (
    <div className="rm" ref={box}>
      <span className="rm-text">{text}</span>
      <canvas ref={cv} className="rm-cv" aria-hidden="true" />
    </div>
  );
}
