import { Footer } from "./Footer";

// Shared chrome for the side rooms: wordmark, room name, back to the dive.
export function Room({ name, tone, children }: { name: string; tone?: "safelight" | "ember"; children: React.ReactNode }) {
  return (
    <main id="main" className="world-page room" data-tone={tone}>
      <header className="hud-top room-top">
        <a href="/dive/" className="hud-mark">
          <span className="wordmark-lg">karthi<span>.</span><span className="wm-lens" aria-hidden="true">karthi<span>.</span></span></span>
          <span className="mono hud-sub">Side room · {name}</span>
        </a>
        <nav className="hud-actions mono" aria-label="Main">
          <a href="/dive/" className="hud-btn">↑ Back to the dive</a>
          <a href="/" className="hud-btn hide-sm">Read mode</a>
        </nav>
      </header>
      <div className="room-in">{children}</div>
      <Footer mode="dive" />
    </main>
  );
}
