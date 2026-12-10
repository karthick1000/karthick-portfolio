"use client";
import { useEffect, useRef, useState } from "react";
import { stack } from "@/content/site";

// "my stack": a stamp on the About card. Pressing it pulls an index card out from behind the About card,
// into the space beside it, over the page, so nothing around it moves. On phones the same card rises
// as a bottom sheet. It's a <dialog>, so the list is always in the page's HTML for anyone (or any parser)
// reading it; pressing the stamp again, Esc, the close button or a click outside tucks it back.
export function StackCard() {
  const dlg = useRef<HTMLDialogElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const closing = useRef(0);

  const show = () => {
    const d = dlg.current; if (!d) return;
    clearTimeout(closing.current); delete d.dataset.closing;
    if (d.open) d.close();
    if (window.matchMedia("(max-width: 759px)").matches) d.showModal(); else d.show();
    setOpen(true);
    d.focus();
  };
  const hide = (refocus = true) => {
    const d = dlg.current; if (!d || !d.open || d.dataset.closing) return;
    setOpen(false);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    d.dataset.closing = "true";
    closing.current = window.setTimeout(() => { d.close(); delete d.dataset.closing; }, reduce ? 0 : 320);
    if (refocus) btn.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); hide(); } };
    const away = (e: PointerEvent) => {
      const t = e.target as Node;
      if (btn.current?.contains(t)) return;
      const d = dlg.current;
      if (d && d.contains(t)) {
        // a click on a modal sheet's backdrop also lands on the dialog itself: only a point inside its box counts as inside
        const r = d.getBoundingClientRect();
        if (t !== d || (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom)) return;
      }
      hide(false);
    };
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", away);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", away); };
  }, [open]);

  return (
    <div className="b-stack">
      <button ref={btn} type="button" className="b-stack-stamp" aria-expanded={open} aria-controls="b-stack-card" onClick={() => (open ? hide() : show())}>
        <span className="b-stack-ico" aria-hidden="true"><i /><i /></span> my stack <span className="b-stack-hint" aria-hidden="true">← open me</span>
      </button>
      <dialog ref={dlg} id="b-stack-card" className="b-stack-sheet" aria-label="My stack" tabIndex={-1} onCancel={(e) => { e.preventDefault(); hide(); }}>
        <div className="b-stack-top">
          <span className="mono">my stack</span>
          <button type="button" className="b-stack-x" aria-label="Close my stack" onClick={() => hide()}>×</button>
        </div>
        {stack.map((g, gi) => (
          <div key={g.area} className="b-stack-group">
            <h4>{g.area}</h4>
            <ul>
              {g.items.map((t, i) => {
                const n = stack.slice(0, gi).reduce((a, x) => a + x.items.length, 0) + i;
                return (
                  <li key={t.name} data-note={t.note ? "" : undefined} style={{ ["--n" as string]: n, ["--r" as string]: `${[-2, 1.5, -1, 2, 0.5, -1.5][n % 6]}deg` }}>
                    {t.name}
                    {t.note && <small> {t.note}</small>}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </dialog>
    </div>
  );
}
