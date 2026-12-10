// The name's easter egg: a copy of "karthi." in swapped colours sits on top of the real one, and only the
// part inside the cursor's ring shows through, like a lens. paintLens moves that circle.
const lenses = typeof document !== "undefined" ? document.getElementsByClassName("wm-lens") : null;
export const LENS_R = 20; // the dot cursor's ring when it opens over a link

export function paintLens(x: number, y: number, r: number) {
  if (!lenses) return;
  for (let i = 0; i < lenses.length; i++) {
    const el = lenses[i] as HTMLElement;
    const b = el.getBoundingClientRect();
    const near = r > 0.3 && x > b.left - r && x < b.right + r && y > b.top - r && y < b.bottom + r;
    el.style.clipPath = near ? `circle(${r.toFixed(1)}px at ${(x - b.left).toFixed(1)}px ${(y - b.top).toFixed(1)}px)` : "";
  }
}
