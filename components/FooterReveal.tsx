"use client";
import { useEffect } from "react";

// Read mode's footer sits pinned under the page, and the page lifts off it like a sheet.
// Only when the page is a .read-sheet and the whole footer fits on screen; otherwise it stays an ordinary footer so nothing is out of reach.
export function FooterReveal() {
  useEffect(() => {
    const foot = document.querySelector<HTMLElement>(".foot[data-mode='read']");
    // only a page whose content is a sheet (.read-sheet) can lift off the footer; anything else keeps a normal one,
    // or the pinned footer would paint over the page
    if (!foot || !document.querySelector(".read-sheet")) return;
    const root = document.documentElement;
    const check = () => {
      const fits = foot.offsetHeight <= window.innerHeight - 96;
      root.toggleAttribute("data-foot-reveal", fits);
    };
    check();
    const ro = new ResizeObserver(check);
    ro.observe(foot);
    window.addEventListener("resize", check);
    return () => { ro.disconnect(); window.removeEventListener("resize", check); root.removeAttribute("data-foot-reveal"); };
  }, []);
  return null;
}

// The dive's version: the 3D section is the sheet. If the closing card and the footer fit on screen together,
// both wait pinned underneath; if only the footer fits, the closing card rides with the sheet; else no reveal.
export function DiveReveal() {
  useEffect(() => {
    const tail = document.querySelector<HTMLElement>(".dive-tail");
    const foot = tail?.querySelector<HTMLElement>(".foot");
    if (!tail || !foot) return;
    const root = document.documentElement;
    const check = () => {
      const room = window.innerHeight - 96;
      const mode = tail.offsetHeight <= room ? "tail" : foot.offsetHeight <= room ? "foot" : "";
      if (mode) root.dataset.diveReveal = mode; else delete root.dataset.diveReveal;
    };
    check();
    const ro = new ResizeObserver(check);
    ro.observe(tail);
    window.addEventListener("resize", check);
    return () => { ro.disconnect(); window.removeEventListener("resize", check); delete root.dataset.diveReveal; };
  }, []);
  return null;
}
