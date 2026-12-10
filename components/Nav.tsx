"use client";
import { useEffect, useRef, useState } from "react";
import { readNav as items } from "@/content/site";

// Read mode's top bar. Section links on wider screens; on phones, the wordmark, Deep dive and a menu button
// that drops a numbered list of the same links. The links come from content/navigation.ts.
export function Nav({ resume = null }: { resume?: string | null }) {
  const [scrolled, setScrolled] = useState(false);
  const [dark, setDark] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  // the phone menu closes on Esc (focus back to its button), a click outside, or the window growing past phone width
  useEffect(() => {
    if (!menu) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setMenu(false); menuBtn.current?.focus(); } };
    const away = (e: PointerEvent) => { const t = e.target as Node; if (!panel.current?.contains(t) && !menuBtn.current?.contains(t)) setMenu(false); };
    const wide = window.matchMedia("(min-width: 761px)");
    const grow = () => { if (wide.matches) setMenu(false); };
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", away);
    wide.addEventListener("change", grow);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", away); wide.removeEventListener("change", grow); };
  }, [menu]);
  useEffect(() => {
    const on = () => {
      setScrolled(window.scrollY > 8);
      const max = document.documentElement.scrollHeight - innerHeight;
      document.querySelector<HTMLElement>(".nav")?.style.setProperty("--p", String(max > 0 ? Math.min(1, scrollY / max) : 0));
      const d = document.getElementById("dive");
      setDark(!!d && d.getBoundingClientRect().bottom > 64);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className="nav" data-scrolled={scrolled} data-dark={dark}>
      <nav className="wrap nav-in" aria-label="Main">
        <a href="/" className="wordmark" aria-label="Karthi, home">karthi<span>.</span><span className="wm-lens" aria-hidden="true">karthi<span>.</span></span></a>
        <ul>
          {items.map((i) => (
            <li key={i.href} className="hide-sm">
              <a className="navlink" href={i.href}>{i.label}</a>
            </li>
          ))}
          {resume && (
            <li className="hide-sm">
              <a className="navlink" href={resume}>Resume</a>
            </li>
          )}
          <li className="nav-dive-li">
            <a className="nav-dive" href="/dive/" data-switch>
              Deep dive <span aria-hidden="true">↘</span>
            </a>
            {/* an ink arrow curling up at the button, with a note; only at the top of the page */}
            <span className="nav-nudge" aria-hidden="true">
              <svg viewBox="0 0 90 70">
                <path d="M8 62c14 4 30-2 34-14 3-9-4-15-10-11-7 5-1 16 10 16 14 0 28-12 34-36" />
                <path d="M66 26l10-10 4 14" />
              </svg>
              <span>the fun version</span>
            </span>
          </li>
          <li className="show-sm-flex">
            <button ref={menuBtn} type="button" className="nav-menu-btn" aria-label={menu ? "Close menu" : "Menu"} aria-expanded={menu} aria-controls="nav-menu" onClick={() => setMenu((m) => !m)}>
              <span className="nm-ico" aria-hidden="true"><i /><i /></span>
            </button>
          </li>
        </ul>
      </nav>
      <div ref={panel} id="nav-menu" className="nav-menu" data-open={menu} aria-hidden={!menu} inert={!menu}>
        <ol>
          {[...items, ...(resume ? [{ href: resume, label: "Resume (PDF)" }] : [])].map((i, n) => (
            <li key={i.href} style={{ ["--i" as string]: n }}>
              <a href={i.href} onClick={() => setMenu(false)}>
                <span className="mono" aria-hidden="true">{String(n + 1).padStart(2, "0")}</span>
                {i.label}
              </a>
            </li>
          ))}
        </ol>
      </div>
    </header>
  );
}
