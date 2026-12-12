"use client";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { depths, rooms, site } from "@/content/site";
import { Badge } from "./Badge";
import { BootLog, type BootStep } from "./BootLog";

type Mode = "pending" | "live" | "poster";
const Arcade = lazy(() => import("./Arcade"));
type Scene = ReturnType<typeof import("@/lib/chip-scene").createChipScene>;


function useIndiaTime() {
  const [t, setT] = useState("");
  useEffect(() => {
    const f = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: false });
    const tick = () => setT(f.format(new Date()));
    tick();
    const id = setInterval(tick, 20_000);
    return () => clearInterval(id);
  }, []);
  return t;
}

// "Beneath": the site opens on a shut laptop. Click, tap or press a key and the lid opens, the laptop
// glides aside and the dive begins: one continuous descent from a laptop down to its transistors.
// All copy is real HTML (server-rendered, readable without WebGL). The 3D loads after first paint.
// Reduced motion, no WebGL or a weak device → no loader, a still render behind the same HUD.
// the laptop starts shut the first time in a tab (also when coming over from read mode); a link straight to a
// depth (/dive/#d-03), or having opened it already in this tab, goes straight in (and keeps the browser's restored scroll)
function skipIntro() {
  if (/^#d-/.test(location.hash)) return true;
  // the "already opened" mark lasts 30 minutes: browsers restore and duplicate tabs with their
  // sessionStorage, so an old mark from a past visit must not skip the closed laptop
  try { return Date.now() - Number(sessionStorage.getItem("kp-open") || 0) < OPEN_TTL; } catch { return false; }
}
const OPEN_TTL = 30 * 60 * 1000;
const markOpen = () => { try { sessionStorage.setItem("kp-open", String(Date.now())); } catch {} };

// when a case study opens from the dive, remember the section so its Back link returns there
function rememberSpot(n: string) {
  try { sessionStorage.setItem("kp-back", JSON.stringify({ href: `/dive/#d-${n}`, label: "Back to the dive", path: "/dive/" })); } catch {}
}

export function World({ intro, resume }: { intro: React.ReactNode; resume: string | null }) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<Scene | null>(null);
  const [mode, setMode] = useState<Mode>("pending");
  const [depth, setDepth] = useState(0);
  const [tier, setTier] = useState("—");
  const [ready, setReady] = useState(false);
  const [gate, setGate] = useState<"closed" | "opening" | "off">("closed");
  const gateRef = useRef(gate);
  gateRef.current = gate;
  const readyRef = useRef(false);
  readyRef.current = ready;
  const [arcade, setArcade] = useState<"closed" | "opening" | "open" | "playing">("closed");
  const [hover, setHover] = useState(false);
  const [menu, setMenu] = useState(false);
  // the boot log's steps, each flipped to ok by the real thing it names (see BootLog)
  const [boot, setBoot] = useState<BootStep[]>([
    { key: "fonts", label: "loading fonts", state: "wait" },
    { key: "mount", label: "mounting /laptop", state: "wait" },
    { key: "shaders", label: "compiling shaders", state: "wait" },
    { key: "gpu", label: "warming GPU", state: "wait" },
  ]);
  const step = useCallback((key: string, state: BootStep["state"] = "ok") => setBoot((b) => b.map((x) => (x.key === key && x.state === "wait" ? { ...x, state } : x))), []);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const askTilt = useRef<(() => void) | null>(null); // iOS motion permission, asked on the tap that opens the lid
  const menuBox = useRef<HTMLDivElement>(null);
  // the phone menu closes on Esc from anywhere (focus goes back to its button) and on a tap outside it
  useEffect(() => {
    if (!menu) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setMenu(false); menuBtn.current?.focus(); } };
    const away = (e: PointerEvent) => { const t = e.target as Node; if (!menuBox.current?.contains(t) && !menuBtn.current?.contains(t)) setMenu(false); };
    document.addEventListener("keydown", key);
    // the header leaves with the dive's last screen: the menu goes with it
    const gone = () => { if ((section.current?.getBoundingClientRect().bottom ?? 0) < 64) setMenu(false); };
    document.addEventListener("pointerdown", away);
    window.addEventListener("scroll", gone, { passive: true });
    // the menu sits after the dive in the page, so hand focus to it
    menuBox.current?.querySelector("a")?.focus({ preventScroll: true });
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", away); window.removeEventListener("scroll", gone); };
  }, [menu]);
  const time = useIndiaTime();

  const progress = useCallback(() => {
    const sec = section.current;
    if (!sec) return 0;
    const r = sec.getBoundingClientRect();
    const range = r.height - window.innerHeight;
    return range > 0 ? Math.min(1, Math.max(0, -r.top / range)) : 0;
  }, []);

  useEffect(() => {
    const sec = section.current, cv = canvas.current;
    if (!sec || !cv) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const gl = (() => {
      try { return !!(cv.getContext("webgl2") || cv.getContext("webgl")); } catch { return false; }
    })();
    const nav = navigator as Navigator & { deviceMemory?: number };
    const weak = (nav.hardwareConcurrency ?? 8) <= 2 || (nav.deviceMemory ?? 8) <= 2;

    const onScrollDepth = () => setDepth(Math.min(depths.length, Math.round(progress() * depths.length)));
    onScrollDepth();
    window.addEventListener("scroll", onScrollDepth, { passive: true });
    const cleanups: (() => void)[] = [() => window.removeEventListener("scroll", onScrollDepth)];

    if (skipIntro()) { setGate("off"); markOpen(); }
    const onHide = () => { if (gateRef.current === "off") markOpen(); };
    window.addEventListener("pagehide", onHide);
    cleanups.push(() => window.removeEventListener("pagehide", onHide));

    // fonts: a real step, but never allowed to hold the log up for long
    const fontsDone = () => step("fonts");
    (document.fonts?.ready ?? Promise.resolve()).then(fontsDone, fontsDone);
    const fontsCap = window.setTimeout(fontsDone, 2500);
    // whatever happens, the log finishes: anything still waiting after 9 s is marked skipped
    const cap = window.setTimeout(() => ["fonts", "mount", "shaders", "gpu"].forEach((k) => step(k, "skip")), 9000);
    cleanups.push(() => { clearTimeout(fontsCap); clearTimeout(cap); });

    if (reduce || !gl || weak) {
      setMode("poster");
      setTier("still");
      setGate("off");
      return () => cleanups.forEach((c) => c());
    }

    let disposed = false;
    const mobile = window.matchMedia("(pointer: coarse), (max-width: 760px)").matches;
    const tierName = mobile ? "low" : "high";
    setTier(tierName);

    const boot = async () => {
      const { createChipScene } = await import("@/lib/chip-scene");
      if (disposed) return;
      let s: Scene;
      try {
        s = createChipScene(cv, tierName);
      } catch {
        ["mount", "shaders", "gpu"].forEach((k) => step(k, "skip"));
        setMode("poster");
        setGate("off");
        return;
      }
      sceneRef.current = s;
      step("mount");
      if (gateRef.current === "closed") s.setWake(0, true);
      // give the main thread back between building the scene and compiling its shaders
      await new Promise((r) => setTimeout(r, 0));
      if (disposed) return;
      s.compile();
      step("shaders");
      setMode("live");
      setReady(true);
      // the first frames have been drawn on the GPU
      requestAnimationFrame(() => requestAnimationFrame(() => { if (!disposed) step("gpu"); }));
      s.setProgress(progress());

      const onScroll = () => s.setProgress(progress());
      const onResize = () => s.resize();
      const onPointer = (e: PointerEvent) => s.setPointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
      // phones and tablets: tilting the device sways the laptop, like a parallax wallpaper. Measured from
      // wherever the phone is resting (that slowly re-centres), a few degrees at most; the scene smooths it.
      let rest: { x: number; y: number } | null = null;
      const onTilt = (e: DeviceOrientationEvent) => {
        if (e.gamma == null || e.beta == null) return;
        const turn = (screen.orientation?.angle ?? 0) % 360;
        const x = turn === 90 ? e.beta : turn === 270 ? -e.beta : e.gamma;
        const y = turn === 90 ? -e.gamma : turn === 270 ? e.gamma : e.beta;
        if (!rest) rest = { x, y };
        rest.x += (x - rest.x) * 0.01;
        rest.y += (y - rest.y) * 0.01;
        const clamp = (v: number) => Math.max(-1, Math.min(1, v / 18));
        s.setPointer(clamp(x - rest.x), clamp(y - rest.y));
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onResize);
      window.addEventListener("pointermove", onPointer, { passive: true });
      const DOE = window.DeviceOrientationEvent as unknown as { requestPermission?: unknown } | undefined;
      if (mobile && DOE) {
        if (typeof DOE.requestPermission !== "function") window.addEventListener("deviceorientation", onTilt);
        else {
          // newer browsers gate motion behind requestPermission. Chrome on Android grants it straight away;
          // iOS only answers from a tap, so if this first try fails, the tap that opens the laptop asks again.
          const ask = () => (DOE.requestPermission as () => Promise<string>)().then((r) => r === "granted");
          let on = false;
          const listen = (ok: boolean) => { if (ok && !on && !disposed) { on = true; window.addEventListener("deviceorientation", onTilt); } };
          ask().then(listen, () => {});
          askTilt.current = () => { if (!on) ask().then(listen, () => {}); };
        }
      }
      const io = new IntersectionObserver(([e]) => (e.isIntersecting && !document.hidden ? s.start() : s.stop()));
      io.observe(sec);
      const onVis = () => (document.hidden ? s.stop() : s.start());
      document.addEventListener("visibilitychange", onVis);
      cleanups.push(() => {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onResize);
        window.removeEventListener("pointermove", onPointer);
        window.removeEventListener("deviceorientation", onTilt);
        document.removeEventListener("visibilitychange", onVis);
        io.disconnect();
      });
    };

    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const h = idle ? idle(() => void boot(), { timeout: 600 }) : window.setTimeout(() => void boot(), 100);
    return () => {
      disposed = true;
      if (!idle) clearTimeout(h);
      cleanups.forEach((c) => c());
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [progress, step]);

  // turn the shut laptop over to read the label underneath, and back
  const [flipped, setFlipped] = useState(false);
  const flipLaptop = useCallback(() => {
    const s = sceneRef.current;
    if (!s || gateRef.current !== "closed") return;
    const next = !s.flipped;
    setFlipped(next);
    s.start();
    void s.setFlip(next);
  }, []);

  // open the lid: any click or tap (not on a link), Enter, Space or any other key
  const openLid = useCallback(async () => {
    if (gateRef.current !== "closed") return;
    // still inside the tap: the one moment iOS lets us ask for motion access (no answer, no tilt, nothing else changes)
    askTilt.current?.();
    askTilt.current = null;
    setGate("opening");
    markOpen();
    const s = sceneRef.current;
    if (s) { s.start(); await s.setWake(1); }
    setGate("off");
  }, []);
  useEffect(() => {
    if (gate !== "closed" || skipIntro()) return;
    document.documentElement.classList.add("gate-on");
    window.scrollTo(0, 0);
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.key === "Tab" || e.key === "Shift") return;
      if ((e.target as Element | null)?.closest?.("a, button:not(.lid-open)")) return;
      e.preventDefault();
      if (readyRef.current) void openLid();
    };
    const click = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.("a, button:not(.lid-open)")) return;
      if (readyRef.current) void openLid();
    };
    window.addEventListener("keydown", key);
    window.addEventListener("click", click);
    return () => {
      document.documentElement.classList.remove("gate-on");
      window.removeEventListener("keydown", key);
      window.removeEventListener("click", click);
    };
  }, [gate, openLid]);

  const jump = (i: number) => {
    const el = document.getElementById(i === 0 ? "d-intro" : `d-${depths[i - 1].n}`);
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: el.offsetTop + (section.current?.offsetTop ?? 0), behavior: reduce ? "auto" : "smooth" });
  };

  // The laptop is playable: click it (or the Play button) and the camera flies onto its screen.
  // The laptop is playable. With the 3D scene, the camera glides to the open laptop and the games run
  // on its own screen (a canvas used as the screen texture). Without it, a flat screen opens instead.
  const os = useRef<import("@/lib/games/screen-os").ScreenOS | null>(null);
  const [say, setSay] = useState("");
  const closedAt = useRef(0);
  const closeArcade = useCallback(() => {
    closedAt.current = performance.now();
    const s = sceneRef.current;
    os.current?.dispose();
    os.current = null;
    document.documentElement.classList.remove("arcade-on");
    if (s) { s.setScreen(null); s.start(); void s.focusScreen(false); }
    setArcade("closed");
    setSay("Laptop closed.");
  }, []);
  const openArcade = useCallback(async () => {
    if (arcade !== "closed" || gateRef.current !== "off") return; // the lid has to be open first
    const s = sceneRef.current;
    if (!s) { setArcade("open"); return; } // flat fallback (Arcade overlay)
    setArcade("opening");
    document.documentElement.classList.add("arcade-on");
    const { createScreenOS } = await import("@/lib/games/screen-os");
    const o = createScreenOS(closeArcade, setSay);
    o.setCompact(window.innerWidth < 600);
    os.current = o;
    s.setScreen(o.canvas, o.draw);
    s.start();
    await s.focusScreen(true);
    setArcade("playing");
    setSay("Laptop open. Left and right to choose a game, Enter to play, Escape to close.");
  }, [arcade, closeArcade]);

  // while playing: keys, taps and swipes go to the laptop screen; a tap off the laptop closes it
  useEffect(() => {
    if (arcade !== "playing") return;
    const map: Record<string, import("@/lib/games/screen-os").OsAction> = {
      ArrowUp: "up", w: "up", " ": "up", ArrowDown: "down", s: "down", ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right", Enter: "start", Escape: "back", Backspace: "back",
    };
    const down = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.key === "Tab") return;
      const a = map[e.key.length === 1 ? e.key.toLowerCase() : e.key];
      e.stopImmediatePropagation();
      if (!a) return;
      e.preventDefault();
      if (a === "up" && e.key === " " && os.current?.view === "menu") { os.current.key("start"); return; }
      os.current?.key(a);
    };
    const up = (e: KeyboardEvent) => { if (e.key === "ArrowDown" || e.key.toLowerCase() === "s") os.current?.key("downEnd"); };
    let sx = 0, sy = 0, st = 0;
    const pd = (e: PointerEvent) => { sx = e.clientX; sy = e.clientY; st = performance.now(); };
    const pu = (e: PointerEvent) => {
      const s = sceneRef.current, o = os.current;
      if (!s || !o) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.hypot(dx, dy) > 28 && performance.now() - st < 600) { o.swipe(dx, dy); return; }
      const p = s.screenPoint(e.clientX, e.clientY);
      if (p) o.tap(p.x * 930, p.y * 600);
      else if (!s.hitLaptop(e.clientX, e.clientY, true)) closeArcade();
    };
    const wheel = (e: WheelEvent) => e.preventDefault();
    const touchmove = (e: TouchEvent) => e.preventDefault();
    window.addEventListener("keydown", down, true);
    window.addEventListener("keyup", up, true);
    window.addEventListener("pointerdown", pd);
    window.addEventListener("pointerup", pu);
    window.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("touchmove", touchmove, { passive: false });
    return () => {
      window.removeEventListener("keydown", down, true);
      window.removeEventListener("keyup", up, true);
      window.removeEventListener("pointerdown", pd);
      window.removeEventListener("pointerup", pu);
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("touchmove", touchmove);
    };
  }, [arcade, closeArcade]);

  useEffect(() => {
    const sec = section.current;
    if (!sec) return;
    const skip = (t: EventTarget | null) => !!(t as Element | null)?.closest?.("a, button, input, .hud-panel, .arcade");
    const click = (e: MouseEvent) => {
      if (skip(e.target) || gate !== "off" || arcade !== "closed" || performance.now() - closedAt.current < 500) return;
      const s = sceneRef.current;
      // still render (no WebGL / reduced motion): the laptop sits in the right half of the first screen
      const onPoster = !s && window.scrollY < innerHeight * 0.5 && e.clientX > innerWidth * (innerWidth > innerHeight ? 0.55 : 0) && e.clientY < innerHeight * 0.75;
      if (s ? s.hitLaptop(e.clientX, e.clientY) : onPoster) void openArcade();
    };
    let rq = 0;
    const move = (e: PointerEvent) => {
      if (rq || e.pointerType !== "mouse") return;
      rq = requestAnimationFrame(() => {
        rq = 0;
        const s = sceneRef.current;
        const on = arcade === "playing" ? !!s?.screenPoint(e.clientX, e.clientY) : arcade === "closed" && !skip(e.target) && !!s?.hitLaptop(e.clientX, e.clientY);
        setHover(on);
      });
    };
    sec.addEventListener("click", click);
    window.addEventListener("pointermove", move, { passive: true });
    return () => { sec.removeEventListener("click", click); window.removeEventListener("pointermove", move); cancelAnimationFrame(rq); };
  }, [gate, openArcade, arcade]);

  const cur = depth > 0 ? depths[depth - 1] : null;
  // section names lead; the hardware layer is only a small hint beside the active one
  const navList = [{ name: "Overview", hint: "" }, ...depths.map((d) => ({ name: d.nav, hint: `${d.part} · ${d.field}` }))];

  return (
    <>
      {gate !== "off" && (
        <div className="lid-intro" data-state={gate} data-ready={ready}>
          <BootLog steps={boot} />
          <a href="/dive/" className="lid-mark wordmark-lg" aria-label="karthi. home">karthi<span>.</span><span className="wm-lens" aria-hidden="true">karthi<span>.</span></span></a>
          <a href="/" className="lid-skip mono" data-switch>Read mode ↗</a>
          <button type="button" className="lid-open mono" onClick={() => ready && void openLid()} aria-label={ready ? "Click anywhere to open the laptop and start the dive" : "Warming up"}>
            <span className="lid-dot" aria-hidden="true" />
            {ready ? <>Click anywhere to open <span className="lid-key">↵</span></> : "Warming up"}
          </button>
          {/* rendered from the first paint (disabled until the scene is ready) so it doesn't pop in late */}
          <button type="button" className="lid-flip" onClick={() => ready && flipLaptop()} aria-pressed={flipped} disabled={!ready}>
            {flipped ? "turn it back ↺" : "psst, flip it over ↻"}
          </button>
        </div>
      )}

      {/* outside the dive's section, which clips whatever reaches past its bottom edge */}
      {menu && (
        <div id="hud-menu" ref={menuBox} className="hud-menu mono">
          <p className="hm-cmd" aria-hidden="true"><span>karthi@dive</span>:~$ ls</p>
          <a href="/" data-switch>Read mode</a>
          {resume && <a href={resume}>Resume (PDF)</a>}
          {site.email && <a href={`mailto:${site.email}`}>Talk to me</a>}
          {rooms.map((r) => <a key={r.href} href={r.href}>{r.label}</a>)}
        </div>
      )}

      <section ref={section} id="dive" className="world dark" data-mode={mode} data-gate={gate} data-hover-laptop={hover} data-arcade={arcade} aria-label="The dive, from a laptop down to its transistors">
        <div className="world-stage">
          <picture className="world-poster" aria-hidden="true">
            <source type="image/avif" srcSet="/media/hero-poster-900.avif 900w, /media/hero-poster-1800.avif 1800w" sizes="100vw" />
            <img src="/media/hero-poster-1800.webp" srcSet="/media/hero-poster-900.webp 900w, /media/hero-poster-1800.webp 1800w" sizes="100vw" alt="" width={1800} height={1125} decoding="async" />
          </picture>
          <canvas ref={canvas} className="world-canvas" aria-hidden="true" />
          <div className="world-scrim" aria-hidden="true" />
        </div>

        {/* HUD: its own sticky layer above the chapters */}
        <div className="world-hud">
          <div className="world-frame" aria-hidden="true"><i /><i /><i /><i /></div>
          <header className="hud-top">
            <a href="/dive/" className="hud-mark" aria-label="Karthi, top of the dive">
              <span className="wordmark-lg">karthi<span>.</span><span className="wm-lens" aria-hidden="true">karthi<span>.</span></span></span>
            </a>
            <nav className="hud-actions mono" aria-label="Main">
              {site.email && <a href={`mailto:${site.email}`} className="hud-btn hide-sm">Talk to me →</a>}
              {resume && <a href={resume} className="hud-btn hide-sm">Resume ↓</a>}
              <a href="/" className="hud-btn hud-btn-solid hud-read" data-switch>Read mode</a>
              <button ref={menuBtn} className="hud-btn hud-term show-sm" aria-label={menu ? "Close menu" : "Menu"} aria-expanded={menu} aria-controls="hud-menu" onClick={() => setMenu((m) => !m)}>
                <span className="tm" aria-hidden="true"><i className="tm-a" /><i className="tm-b" /><i className="tm-u" /></span>
              </button>
            </nav>
          </header>
          <nav className="hud-depth" aria-label="Sections" data-cursor="free" style={{ ["--dp" as string]: depth / depths.length }}>
            <span className="hud-label mono" aria-hidden="true">Sections</span>
            <div className="hud-rail">
              <span className="hud-track" aria-hidden="true"><i /></span>
              <ol>
                {navList.map((p, i) => (
                  <li key={p.name}>
                    <button onClick={() => jump(i)} aria-label={p.name} aria-current={i === depth ? "step" : undefined} data-on={i === depth} data-past={i < depth}>
                      <span className="hud-n mono tnum" aria-hidden="true">{String(i).padStart(2, "0")}</span>
                      <span className="hud-p">{p.name}</span>
                      {p.hint && <span className="hud-hint mono" aria-hidden="true">{p.hint}</span>}
                    </button>
                  </li>
                ))}
              </ol>
            </div>
            <span className="hud-label hud-rooms mono" aria-hidden="true">Rooms</span>
            <ul>
              {rooms.map((r) => (
                <li key={r.href}><a href={r.href}><span className="hud-p">{r.label}</span><span className="hud-go" aria-hidden="true">↗</span></a></li>
              ))}
            </ul>
          </nav>

          {depth === 0 && (
            // no visible button: the laptop itself is the way in. This one appears only for keyboard focus.
            <button className="hud-play" onClick={() => void openArcade()}>Play on the laptop</button>
          )}

          <div className="hud-bottom mono tnum" aria-hidden="true">
            <span className="hide-sm">Scroll / swipe / ↑↓ to descend · move to stir</span>
            <span>
              {cur ? `${cur.n} / 05 · ${cur.nav} · ${cur.part.toLowerCase()} · field ≈ ${cur.field}` : "00 / 05 · Overview"}
            </span>
            <span className="hide-sm">India · {time || "--:--"} IST · tier {tier}</span>
          </div>
        </div>

        <p className="sr-only" aria-live="polite">{say}</p>
        {arcade === "open" && createPortal(
          <Suspense fallback={null}>
            <Arcade onClose={closeArcade} />
          </Suspense>,
          document.body
        )}

        {/* Chapters: real content, scrolled past the fixed stage */}
        <div id="d-intro" className="world-ch world-intro">{intro}</div>
        {depths.map((d) => (
          <article key={d.n} id={`d-${d.n}`} className="world-ch" aria-labelledby={`t-${d.n}`}>
            <div className="hud-panel">
              <p className="mono hud-code">
                <span className="tnum">{d.n}</span> · {d.part}
              </p>
              <h2 id={`t-${d.n}`}>{d.title}</h2>
              <p className="hud-lede">{d.lede}</p>
              <ul className="hud-items">
                {d.items.map((it) => (
                  <li key={it.name}>
                    <div>
                      {it.href ? <a href={it.href} onClick={() => rememberSpot(d.n)}>{it.name}</a> : <b>{it.name}</b>}
                      <span className="mono">{it.scope}</span>
                    </div>
                    <Badge kind={it.status} />
                  </li>
                ))}
              </ul>
              {d.href && (
                <a href={d.href} className="mono hud-open" onClick={() => rememberSpot(d.n)}>
                  → Open case study
                </a>
              )}
            </div>
          </article>
        ))}
      </section>
    </>
  );
}
