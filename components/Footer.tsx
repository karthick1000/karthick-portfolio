import { diveFooterNav, readFooterNav, site } from "@/content/site";
import { resumeHref } from "@/lib/resume";
import { FooterSignal } from "./FooterSignal";
import { FooterReveal } from "./FooterReveal";
import { RippleMark } from "./RippleMark";
import { GitLog } from "./GitLog";
import { readCommits } from "@/lib/commits";

type Mode = "dive" | "read";

// Links stay inside the current mode. The only way across is the labelled mode switch.
const navs: Record<Mode, { label: string; href: string }[]> = { dive: diveFooterNav, read: readFooterNav };

// The bottom layer: a compact row of links, a small animated signal, and a wordmark that dissolves into dots.
export function Footer({ mode }: { mode: Mode }) {
  const tone = mode === "read" ? "light" : "dark";
  return (
    <footer className="foot" data-tone={tone} data-mode={mode}>
      {mode === "read" && <FooterReveal />}
      <div className="foot-row">
        <nav aria-label="Footer" className="foot-links">
          {navs[mode].map((n) => <a key={n.href} href={n.href}>{n.label}</a>)}
          {resumeHref && <a href={resumeHref}>Resume (PDF)</a>}
          <a href={mode === "dive" ? "/" : "/dive/"} className="foot-switch" data-switch>
            {mode === "dive" ? "Switch to read mode →" : "Enter the dive →"}
          </a>
        </nav>
        <div className="foot-links foot-contact">
          {site.email && <a href={`mailto:${site.email}`}>Email</a>}
          <a href={site.links.linkedin} rel="me noopener" target="_blank">LinkedIn ↗</a>
          <a href={site.links.github} rel="me noopener" target="_blank">GitHub ↗</a>
          <a href={site.links.x} rel="me noopener" target="_blank" aria-label="X (Twitter)">X ↗</a>
        </div>
      </div>
      {/* the laptop at the left of the signal opens my git log */}
      <div className="foot-signal-wrap">
        <FooterSignal tone={tone} />
        <GitLog log={readCommits()} tone={tone} />
      </div>
      <div className="foot-base">
        <div className="foot-mark" aria-hidden="true">
<RippleMark text="Karthick" />
        </div>
        <p className="mono foot-copy">
          <span>© {new Date().getFullYear()} {site.name} · {site.city}</span>
        </p>
      </div>
    </footer>
  );
}
