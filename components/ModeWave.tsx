"use client";
import { useEffect } from "react";

// The site has two modes: the dive (dark, 3D) and read mode (cream, editorial).
// Crossing between them sends a wave of the destination's colour over the page,
// then the new page arrives under the same wave as it leaves. Reduced motion: a short fade.
const modeOf = (path: string) => (path.startsWith("/dive") || path.startsWith("/darkroom") || path.startsWith("/save-points") || path.startsWith("/game-room") ? "dive" : "read");
const KEY = "kp-wave";

export function ModeWave() {
  useEffect(() => {
    // the inline script in <head> sets this first; set it again in case React had to re-render <html> and dropped it
    document.documentElement.classList.add("js");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const make = (color: string, state: string) => {
      const el = document.createElement("div");
      el.className = "wave";
      el.dataset.color = color;
      el.dataset.state = state;
      el.dataset.reduce = String(reduce);
      el.setAttribute("aria-hidden", "true");
      el.innerHTML = '<div class="wave-body"></div>';
      document.body.appendChild(el);
      return el;
    };

    // arriving from the other mode: start covered, then wash away
    let pending: string | null = null;
    try { pending = sessionStorage.getItem(KEY); sessionStorage.removeItem(KEY); } catch {}
    if (pending) {
      const el = make(pending, "cover");
      delete document.documentElement.dataset.wave;
      requestAnimationFrame(() => requestAnimationFrame(() => { el.dataset.state = "out"; }));
      window.setTimeout(() => el.remove(), reduce ? 400 : 1300);
    }

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || /\.(pdf|png|jpe?g|webp|avif)$/i.test(url.pathname)) return;
      const to = modeOf(url.pathname);
      if (to === modeOf(location.pathname)) return;
      e.preventDefault();
      const color = to === "read" ? "cream" : "ink";
      try { sessionStorage.setItem(KEY, color); } catch {}
      const el = make(color, "below");
      requestAnimationFrame(() => requestAnimationFrame(() => { el.dataset.state = "cover"; }));
      window.setTimeout(() => { location.href = url.href; }, reduce ? 180 : 700);
    };
    // coming back with the back button restores a page that may still hold a wave
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) document.querySelectorAll(".wave").forEach((w) => w.remove()); };
    document.addEventListener("click", onClick);
    window.addEventListener("pageshow", onShow);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("pageshow", onShow);
    };
  }, []);
  return null;
}
