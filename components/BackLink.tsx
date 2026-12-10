"use client";
import { useEffect, useState } from "react";

// "Back" on a case study goes where the visitor came from: the dive (at the section they left) or read mode.
// The dive stores its spot in sessionStorage when a case study is opened from it.
type From = { href: string; label: string; path: string };
const workBack: From = { href: "/#work", label: "All work", path: "/" };

const projectsBack: From = { href: "/#projects", label: "All projects", path: "/" };

export function BackLink({ className, style, project = false }: { className?: string; style?: React.CSSProperties; project?: boolean }) {
  const home = project ? projectsBack : workBack;
  const [from, setFrom] = useState<From>(home);
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("kp-back");
      const ref = document.referrer ? new URL(document.referrer) : null;
      // came straight from read mode: back is read mode, whatever an older visit stored
      if (ref && ref.origin === location.origin && (ref.pathname === "/" || ref.pathname.startsWith("/read"))) return setFrom(home);
      setFrom(raw ? JSON.parse(raw) : home);
    } catch { setFrom(home); }
  }, [home]);
  const go = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    let ref: URL | null = null;
    try { ref = document.referrer ? new URL(document.referrer) : null; } catch {}
    // the previous page is the one we're going back to: use history so its scroll position comes back too
    if (ref && ref.origin === location.origin && ref.pathname === from.path && history.length > 1) {
      e.preventDefault();
      history.back();
    }
  };
  return (
    <a href={from.href} className={className} style={style} onClick={go}>
      ← {from.label}
    </a>
  );
}
