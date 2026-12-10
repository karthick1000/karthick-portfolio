"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { frames } from "@/content/darkroom";

// The back of a full-frame mirrorless camera, drawn in SVG (no brand, no logo).
// Change frames with ← →, by clicking either side of the control wheel or dragging it round,
// by scrolling over the wheel, or by clicking the rear dial up top. DISP toggles the info overlay.
const V = { w: 1000, h: 620 };
const pct = (x: number, y: number, w: number, h: number) => ({ left: `${(x / V.w) * 100}%`, top: `${(y / V.h) * 100}%`, width: `${(w / V.w) * 100}%`, height: `${(h / V.h) * 100}%` });
const WHEEL = { cx: 800, cy: 420, r: 92 };

export function Camera() {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [spin, setSpin] = useState(0); // wheel ring angle
  const [dial, setDial] = useState(0); // rear dial offset
  const [info, setInfo] = useState(true);
  const [note, setNote] = useState("");
  const n = frames.length;
  const f = frames[i];

  const go = useCallback((d: number) => {
    setDir(d);
    setI((v) => (v + d + n) % n);
  }, [n]);

  // ← → anywhere on the page (not while typing)
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as Element | null)?.closest?.("input, textarea, select, [contenteditable='true']")) return;
      if (e.key === "ArrowRight") { e.preventDefault(); go(1); setSpin((s) => s + 30); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); setSpin((s) => s - 30); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [go]);

  // the control wheel: click a side, drag it round, or scroll over it
  const wheel = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const el = wheel.current;
    if (!el) return;
    let drag = false, a0 = 0, acc = 0, moved = false;
    const ang = (e: PointerEvent) => { const r = el.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI; };
    const down = (e: PointerEvent) => { drag = true; moved = false; a0 = ang(e); acc = 0; el.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const a = ang(e);
      let d = a - a0; if (d > 180) d -= 360; if (d < -180) d += 360;
      a0 = a; acc += d;
      setSpin((s) => s + d);
      if (Math.abs(acc) > 4) moved = true;
      while (acc > 32) { acc -= 32; go(1); }
      while (acc < -32) { acc += 32; go(-1); }
    };
    const up = (e: PointerEvent) => {
      if (!drag) return;
      drag = false;
      if (moved) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      if (Math.hypot(x, y) < 0.2) { setInfo((v) => !v); return; } // centre button
      if (Math.abs(y) > Math.abs(x)) { if (y < 0) setInfo((v) => !v); else go(1); return; } // top = DISP
      const d = x > 0 ? 1 : -1;
      go(d); setSpin((s) => s + d * 30);
    };
    const scroll = (e: WheelEvent) => { e.preventDefault(); const d = e.deltaY > 0 ? 1 : -1; go(d); setSpin((s) => s + d * 30); };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("wheel", scroll, { passive: false });
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("wheel", scroll);
    };
  }, [go]);

  const say = (t: string) => { setNote(t); window.setTimeout(() => setNote(""), 2200); };
  const pad = (v: number) => String(v).padStart(2, "0");
  const ticks = Array.from({ length: 48 }, (_, k) => k * 7.5);

  return (
    <figure className="cam" aria-roledescription="camera" aria-label="Camera playback. Use the left and right arrow keys, or the control wheel, to change the photo.">
      <div className="cam-body">
        <svg viewBox={`0 0 ${V.w} ${V.h}`} aria-hidden="true" className="cam-svg">
          <defs>
            <linearGradient id="cb" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#2a2c30" /><stop offset="0.08" stopColor="#1c1e21" /><stop offset="0.92" stopColor="#141518" /><stop offset="1" stopColor="#0b0c0e" />
            </linearGradient>
            <linearGradient id="ct" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3a3d42" /><stop offset="0.25" stopColor="#24262a" /><stop offset="1" stopColor="#17181b" />
            </linearGradient>
            <pattern id="rub" width="6" height="6" patternUnits="userSpaceOnUse">
              <rect width="6" height="6" fill="#151619" /><circle cx="3" cy="3" r="1.1" fill="#1f2125" />
            </pattern>
            <pattern id="knurl" width="8" height="10" patternUnits="userSpaceOnUse">
              <rect width="8" height="10" fill="#1d1f22" /><rect width="3" height="10" fill="#34373c" />
            </pattern>
            <radialGradient id="wg" cx="0.4" cy="0.35" r="0.8">
              <stop offset="0" stopColor="#3a3d42" /><stop offset="1" stopColor="#141518" />
            </radialGradient>
            <filter id="sh" x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx="0" dy="18" stdDeviation="18" floodColor="#000" floodOpacity="0.55" /></filter>
          </defs>

          {/* dials peeking over the top plate */}
          <rect x="640" y="92" width="170" height="52" rx="10" fill="url(#knurl)" />
          <rect x="640" y="92" width="170" height="10" rx="5" fill="#4a4d53" opacity="0.6" />
          <rect x="850" y="104" width="110" height="40" rx="9" fill="url(#knurl)" style={{ transform: `translateX(${(dial % 8)}px)`, transition: "transform .25s" }} />
          <rect x="565" y="112" width="50" height="30" rx="8" fill="#1b1c1f" />

          {/* body with EVF hump on the left */}
          <path filter="url(#sh)" fill="url(#cb)" stroke="#3a3d43" strokeWidth="1.5" d="M40 170 Q40 140 70 138 L120 136 L150 62 Q156 46 174 46 L338 46 Q356 46 362 62 L392 136 L930 136 Q968 136 972 174 L978 548 Q978 590 936 592 L64 592 Q22 590 22 548 Z" />
          <path fill="url(#ct)" opacity="0.9" d="M40 170 Q40 140 70 138 L120 136 L150 62 Q156 46 174 46 L338 46 Q356 46 362 62 L392 136 L930 136 Q968 136 972 174 L972 184 L28 184 Z" />
          <path d="M150 62 Q156 46 174 46 L338 46 Q356 46 362 62" fill="none" stroke="#55585e" strokeWidth="2" />
          <line x1="30" y1="184" x2="972" y2="184" stroke="#0b0c0e" strokeWidth="2" />

          {/* thumb rest */}
          <path d="M850 196 Q962 196 962 250 L962 330 Q962 352 930 352 L870 352 Q842 352 842 320 L842 214 Q842 196 850 196 Z" fill="url(#rub)" />

          {/* eyecup */}
          <rect x="166" y="62" width="180" height="102" rx="26" fill="#0f1012" stroke="#2a2c30" strokeWidth="3" />
          <rect x="196" y="84" width="120" height="62" rx="12" fill="#050607" />
          <rect x="204" y="90" width="44" height="14" rx="6" fill="#ffffff" opacity="0.05" />

          {/* LCD frame (the screen itself is HTML) */}
          <rect x="52" y="196" width="604" height="384" rx="12" fill="#070809" stroke="#2c2e33" strokeWidth="2" />

          {/* buttons */}
          <g fontFamily="ui-monospace, Consolas, monospace" fontSize="15" fill="#9aa0a8" letterSpacing="1">
            <circle cx="410" cy="92" r="18" fill="#1b1c1f" stroke="#3a3d42" /><text x="388" y="132">MENU</text>
            <circle cx="96" cy="92" r="16" fill="#1b1c1f" stroke="#3a3d42" /><text x="84" y="130">C3</text>
            <rect x="700" y="210" width="76" height="40" rx="10" fill="#1b1c1f" stroke="#3a3d42" /><text x="712" y="236" fill="#d9894a">AF-ON</text>
            <circle cx="712" cy="314" r="18" fill="#1b1c1f" stroke="#3a3d42" /><text x="700" y="352">Fn</text>
            <circle cx="706" cy="548" r="18" fill="#1b1c1f" stroke="#3a3d42" /><text x="699" y="553" fill="#c8ccd2">▶</text>
            <circle cx="900" cy="548" r="18" fill="#1b1c1f" stroke="#3a3d42" /><g fill="none" stroke="#c9ccd1" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M892 542.5h16M897.5 542.5v-2.2h5v2.2M894 542.5l1 12h10l1-12M898.3 546v6M901.7 546v6" /></g>
            <text x="776" y="314" fontSize="12">DISP</text>
          </g>

          {/* control wheel */}
          <circle cx={WHEEL.cx} cy={WHEEL.cy} r={WHEEL.r + 10} fill="#0d0e10" />
          <g style={{ transform: `rotate(${spin}deg)`, transformOrigin: `${WHEEL.cx}px ${WHEEL.cy}px`, transition: "transform .3s cubic-bezier(.16,1,.3,1)" }}>
            <circle cx={WHEEL.cx} cy={WHEEL.cy} r={WHEEL.r} fill="url(#wg)" />
            {ticks.map((a) => (
              <line key={a} x1={WHEEL.cx} y1={WHEEL.cy - WHEEL.r + 2} x2={WHEEL.cx} y2={WHEEL.cy - WHEEL.r + 14} stroke="#4a4e55" strokeWidth="2.5" transform={`rotate(${a} ${WHEEL.cx} ${WHEEL.cy})`} />
            ))}
          </g>
          <circle cx={WHEEL.cx} cy={WHEEL.cy} r="70" fill="#17181b" stroke="#2c2e33" strokeWidth="2" />
          <circle cx={WHEEL.cx} cy={WHEEL.cy} r="30" fill="url(#wg)" stroke="#3a3d42" />
          <g fill="#8c919b" fontFamily="ui-monospace, Consolas, monospace" fontSize="14">
            <text x={WHEEL.cx - 6} y={WHEEL.cy - 44}>▲</text>
            <text x={WHEEL.cx - 6} y={WHEEL.cy + 56}>▼</text>
            <text x={WHEEL.cx - 58} y={WHEEL.cy + 5}>◀</text>
            <text x={WHEEL.cx + 46} y={WHEEL.cy + 5}>▶</text>
          </g>
        </svg>

        {/* the rear screen */}
        <div className="cam-lcd" style={pct(62, 206, 584, 364)} aria-live="polite">
          <div key={i} className="cam-frame" data-dir={dir}>
            {f.src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={f.src} alt={f.where ? `${f.title}, ${f.where}` : f.title} />
            ) : (
              <div className="cam-ph" role="img" aria-label={`${f.title}: placeholder, no photo yet`}>
                <span className="cam-af" aria-hidden="true"><i /><i /><i /><i /></span>
                <span className="mono">Placeholder · {f.title}</span>
                <span className="mono cam-ph-sub">My own photo goes here</span>
              </div>
            )}
          </div>
          {info && (
            <div className="cam-osd mono" aria-hidden="true">
              <div className="cam-osd-top"><span>▶ {pad(i + 1)}/{pad(n)}</span><span className="cam-batt"><i /></span></div>
              <div className="cam-osd-bot">
                <span>{f.settings?.f ? `F${f.settings.f}` : "F --"}</span>
                <span>{f.settings?.shutter ?? "--"}</span>
                <span>{f.settings?.iso ? `ISO ${f.settings.iso}` : "ISO --"}</span>
                <span>{f.settings?.mm ? `${f.settings.mm}mm` : ""}</span>
              </div>
            </div>
          )}
          {note && <div className="cam-note mono">{note}</div>}
        </div>

        {/* real controls over the drawing */}
        <button ref={wheel} className="cam-hit cam-wheel" style={pct(WHEEL.cx - WHEEL.r - 10, WHEEL.cy - WHEEL.r - 10, (WHEEL.r + 10) * 2, (WHEEL.r + 10) * 2)} aria-label="Control wheel: left or right side changes the photo, the centre toggles the display" data-cursor="lock" />
        <button className="cam-hit" style={pct(840, 96, 130, 52)} aria-label="Rear dial: next photo" onClick={() => { go(1); setDial((d) => d + 4); }} data-cursor="lock" />
        <button className="cam-hit cam-round" style={pct(688, 530, 36, 36)} aria-label="Playback: toggle the display" onClick={() => setInfo((v) => !v)} data-cursor="lock" />
        <button className="cam-hit cam-round" style={pct(882, 530, 36, 36)} aria-label="Delete photo" onClick={() => say("Can’t delete this one. It’s a keeper.")} data-cursor="lock" />
        <button className="cam-hit cam-round" style={pct(392, 74, 36, 36)} aria-label="Menu" onClick={() => say(`${n} frames · ${frames.filter((x) => x.src).length} developed`)} data-cursor="lock" />
      </div>
      <figcaption className="mono cam-cap">
        <span>{pad(i + 1)} / {pad(n)} · {f.src ? f.title : "placeholder"}</span>
        <span className="hide-touch">← → or the wheel to browse</span>
        <span className="show-touch">Tap either side of the wheel</span>
      </figcaption>
    </figure>
  );
}
