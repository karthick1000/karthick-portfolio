import "@testing-library/jest-dom/vitest";
import { afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";

afterEach(() => { cleanup(); document.documentElement.className = ""; document.documentElement.removeAttribute("style"); });

// jsdom lacks these browser APIs; give each a small, controllable stand-in.
type MQ = { matches: boolean; media: string; listeners: Set<(e: { matches: boolean }) => void> };
const queries = new Map<string, MQ>();
export const media: Record<string, boolean> = {};
export function setMedia(query: string, matches: boolean) {
  media[query] = matches;
  const q = queries.get(query);
  if (q) { q.matches = matches; q.listeners.forEach((l) => l({ matches })); }
}
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => {
    const q = queries.get(query) ?? { matches: !!media[query], media: query, listeners: new Set() };
    q.matches = !!media[query];
    queries.set(query, q);
    return {
      get matches() { return q.matches; }, media: query,
      addEventListener: (_: string, l: (e: { matches: boolean }) => void) => q.listeners.add(l),
      removeEventListener: (_: string, l: (e: { matches: boolean }) => void) => q.listeners.delete(l),
      addListener: (l: (e: { matches: boolean }) => void) => q.listeners.add(l),
      removeListener: (l: (e: { matches: boolean }) => void) => q.listeners.delete(l),
    };
  },
});
afterEach(() => { for (const k of Object.keys(media)) delete media[k]; queries.clear(); });

export const observed: { cb: IntersectionObserverCallback; el: Element[] }[] = [];
class IO { cb: IntersectionObserverCallback; el: Element[] = []; constructor(cb: IntersectionObserverCallback) { this.cb = cb; observed.push(this); } observe(e: Element) { this.el.push(e); } unobserve() {} disconnect() { this.el = []; } takeRecords() { return []; } }
// @ts-expect-error test stand-in
window.IntersectionObserver = IO;
export function intersect(isIntersecting: boolean) {
  for (const o of observed) o.cb(o.el.map((target) => ({ isIntersecting, target, intersectionRatio: isIntersecting ? 1 : 0 })) as unknown as IntersectionObserverEntry[], o as unknown as IntersectionObserver);
}
afterEach(() => { observed.length = 0; });
class RO { observe() {} unobserve() {} disconnect() {} }
window.ResizeObserver = RO as unknown as typeof ResizeObserver;

if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.show = function () { this.setAttribute("open", ""); };
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute("open"); this.dispatchEvent(new Event("close")); };
}
window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
Element.prototype.scrollIntoView = vi.fn();
