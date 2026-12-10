"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { projects } from "@/content/projects";
import { isWork, lenses } from "@/content/site";
import { useLens } from "./Lens";
import { Badge } from "./Badge";

// Desktop: the section pins and vertical scroll moves the cards sideways.
// Touch / narrow / reduced motion: a native swipe row with scroll-snap, no scroll-jacking.
export function WorkRail({ group, eyebrow, title, titleId }: { group: "work" | "projects"; eyebrow: string; title: React.ReactNode; titleId: string }) {
  const { lens } = useLens();
  const order = lenses.find((l) => l.id === lens)!.order;
  const list = useMemo(
    () => order.filter((s) => isWork(s) === (group === "work")).map((s) => projects.find((p) => p.slug === s)!),
    [order, group],
  );

  const outer = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  const [pinOk, setPinOk] = useState(false);
  // when every card fits in the content column, drop the carousel and lay them out as a plain grid
  const [fit, setFit] = useState(false);
  const head = useRef<HTMLDivElement>(null);
  const pin = pinOk && !fit;
  const [idx, setIdx] = useState(1);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 900px) and (min-aspect-ratio: 1/1) and (prefers-reduced-motion: no-preference) and (pointer: fine)");
    const apply = () => setPinOk(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  // the grid/carousel switch is a media query (printed below), so the first paint already has the
  // right layout and nothing jumps when the page hydrates; JS only follows it for pinning
  const fitAt = fitWidth(list.length);
  useEffect(() => {
    if (!fitAt) { setFit(false); return; }
    const mq = window.matchMedia(`(min-width: ${fitAt}px)`);
    const apply = () => setFit(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [fitAt]);

  useEffect(() => {
    const o = outer.current, t = track.current;
    if (!o || !t) return;
    if (fit) { o.style.height = ""; t.style.transform = ""; return; }
    const cards = () => Array.from(t.children) as HTMLElement[];

    if (!pin) {
      o.style.height = "";
      t.style.transform = "";
      const onScroll = () => {
        const max = t.scrollWidth - t.clientWidth;
        const p = max > 0 ? t.scrollLeft / max : 0;
        if (bar.current) bar.current.style.width = `${p * 100}%`;
        setIdx(Math.min(list.length, Math.round(p * (list.length - 1)) + 1));
      };
      onScroll();
      t.addEventListener("scroll", onScroll, { passive: true });
      return () => t.removeEventListener("scroll", onScroll);
    }

    let dist = 0;
    const measure = () => {
      dist = Math.max(0, t.scrollWidth - window.innerWidth);
      // only as tall as the pinned content needs, so no empty screen is left after the rail
      const st = t.parentElement as HTMLElement;
      o.style.height = `${Math.min(window.innerHeight, st.offsetHeight + 64) + dist}px`;
      update();
    };
    const update = () => {
      const r = o.getBoundingClientRect();
      const p = dist ? Math.min(1, Math.max(0, (64 - r.top) / dist)) : 0;
      t.style.transform = `translate3d(${-p * dist}px,0,0)`;
      if (bar.current) bar.current.style.width = `${p * 100}%`;
      setIdx(Math.min(list.length, Math.round(p * (list.length - 1)) + 1));
    };
    measure();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", measure);
    // keep focused cards visible when tabbing through a pinned rail
    const onFocus = (e: FocusEvent) => {
      const c = (e.target as HTMLElement).closest(".card") as HTMLElement | null;
      if (!c || !dist) return;
      const i = cards().indexOf(c);
      const top = o.offsetTop - 64 + (dist * i) / Math.max(1, list.length - 1);
      window.scrollTo({ top, behavior: "instant" as ScrollBehavior });
    };
    t.addEventListener("focusin", onFocus);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", measure);
      t.removeEventListener("focusin", onFocus);
    };
  }, [pin, fit, list.length]);

  const step = (d: number) => {
    const t = track.current, o = outer.current;
    if (!t || !o) return;
    const card = t.children[0] as HTMLElement;
    const w = card.offsetWidth + 24;
    if (pin) window.scrollBy({ top: d * w, behavior: "smooth" });
    else t.scrollBy({ left: d * w, behavior: "smooth" });
  };

  return (
    <div className="rail-outer" ref={outer} data-pin={pin} data-fit={fit} data-n={list.length} style={{ ["--n" as string]: list.length }}>
      {fitAt && <style>{gridCss(list.length, fitAt)}</style>}
      <div className="rail-sticky">
        <div className="wrap section-head" ref={head} style={{ marginBottom: 36 }}>
          <span className="eyebrow mono">{eyebrow}</span>
          <h2 id={titleId}>{title}</h2>
        </div>
        <div className="rail-track" ref={track}>
          {list.map((p, i) => (
            <a key={p.slug} href={`/work/${p.slug}/`} className="card" onClick={() => { try { sessionStorage.removeItem("kp-back"); } catch {} }}>
              <div>
                <div className="card-top">
                  <span className="card-idx tnum">{String(i + 1).padStart(2, "0")} / {String(list.length).padStart(2, "0")}</span>
                  <Badge kind={p.status} />
                </div>
                <div className="mono muted" style={{ marginTop: 28 }}>{p.kicker}</div>
                <h3>{p.name}</h3>
                <p className="card-problem">{p.problem}</p>
                <ul className="tags" aria-label="Tags">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
              <div>
                {(p.metric ?? p.outcome) && (
                  <div className="metric" data-kind={p.metric ? "number" : "words"}>
                    <div className="metric-value">{(p.metric ?? p.outcome)!.value}</div>
                    <div className="metric-label">{(p.metric ?? p.outcome)!.label}</div>
                    <div className="metric-scope muted" style={{ fontSize: 14 }}>{(p.metric ?? p.outcome)!.scope}</div>
                  </div>
                )}
                <div className="card-foot" style={{ marginTop: 22 }}>
                  <span className="muted" style={{ fontSize: 14 }}>{p.ownership}</span>
                  <span aria-hidden="true">→</span>
                </div>
              </div>
            </a>
          ))}
        </div>
        <div className="rail-meta">
          <div className="trace" aria-hidden="true"><i ref={bar} /></div>
          <span className="mono muted tnum" aria-hidden="true">{String(idx).padStart(2, "0")} / {String(list.length).padStart(2, "0")}</span>
          <div className="rail-btns">
            <button type="button" className="key" onClick={() => step(-1)} aria-label={`Previous in ${eyebrow}`}>←</button>
            <button type="button" className="key" onClick={() => step(1)} aria-label={`Next in ${eyebrow}`}>→</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// The narrowest viewport at which n cards of at least 340px (24px apart) fit inside the content column:
// .wrap is min(viewport, 1320px) wide with clamp(20px, 5vw, 72px) padding on each side. null if never.
function fitWidth(n: number): number | null {
  const need = n * 340 + (n - 1) * 24;
  for (let w = 320; w <= 4000; w++) {
    const pad = Math.min(72, Math.max(20, w * 0.05));
    if (Math.min(w, 1320) - 2 * pad >= need) return w;
  }
  return null;
}

// the plain-grid layout, used from fitAt up
function gridCss(n: number, at: number) {
  const r = `.rail-outer[data-n="${n}"]`;
  return `@media (min-width: ${at}px) {
${r} .rail-track { display: grid; grid-template-columns: repeat(${n}, minmax(0, 1fr)); max-width: var(--max); margin: 0 auto; padding: 4px var(--pad) 0 !important; overflow: visible; scroll-snap-type: none; transform: none !important; }
${r} .card { min-height: 0; }
${r} .rail-track::after, ${r} .rail-meta { display: none; }
}`;
}
