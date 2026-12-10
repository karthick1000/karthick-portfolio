"use client";
import { useState } from "react";

// Generalised pattern only: no Citi system names or internal architecture.
export function KafkaDiagram() {
  const [view, setView] = useState<"before" | "after">("after");
  const [down, setDown] = useState(false);
  const apps = ["App A", "App B", "App C", "App D"];
  const xs = [40, 225, 410, 595];

  const log =
    view === "before"
      ? "Before: each application calls the next and waits. One slow system holds up the whole workflow."
      : down
      ? "App C is offline. Its events wait in the log; A, B and D carry on. When C returns, it catches up from where it stopped."
      : "After: applications publish changes as events and consume what they need, on their own schedule.";

  return (
    <figure className="diagram" style={{ margin: 0 }}>
      <div className="diagram-controls">
        <button type="button" className="key" aria-pressed={view === "before"} onClick={() => { setView("before"); setDown(false); }}>Direct calls</button>
        <button type="button" className="key" aria-pressed={view === "after"} onClick={() => setView("after")}>Event-driven</button>
        {view === "after" && (
          <>
            <span style={{ width: 12 }} />
            <button type="button" className="key" aria-pressed={down} onClick={() => setDown((d) => !d)}>
              {down ? "Bring App C back" : "Take App C offline"}
            </button>
          </>
        )}
      </div>
      <div className="diagram-scroll" tabIndex={0} role="region" aria-label="Diagram, scrolls sideways on small screens"><svg viewBox="0 0 760 280" role="img" aria-labelledby="kafka-t kafka-d">
        <title id="kafka-t">Direct calls compared with event-driven integration</title>
        <desc id="kafka-d">Four generic applications. With direct calls they form a waiting chain. With events, each publishes to and consumes from a shared event log.</desc>
        <defs>
          <marker id="kh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="currentColor" />
          </marker>
        </defs>
        <g fill="none" stroke="currentColor" strokeWidth="1.5">
          {apps.map((a, i) => (
            <rect key={a} x={xs[i]} y={view === "before" ? 105 : 30} width="125" height="60" rx="8"
              strokeDasharray={down && i === 2 ? "5 5" : undefined} />
          ))}
          {view === "before" ? (
            xs.slice(0, 3).map((x, i) => (
              <path key={i} className="flow" d={`M${x + 125} 135 H${xs[i + 1] - 2}`} markerEnd="url(#kh)" />
            ))
          ) : (
            <>
              <rect x="40" y="200" width="680" height="54" rx="8" />
              {xs.map((x, i) => (
                <g key={i} opacity={down && i === 2 ? 0.35 : 1}>
                  <path className={down && i === 2 ? "" : "flow"} d={`M${x + 40} 90 V198`} markerEnd="url(#kh)" />
                  <path className={down && i === 2 ? "" : "flow"} d={`M${x + 85} 198 V92`} markerEnd="url(#kh)" strokeDasharray={down && i === 2 ? "2 6" : undefined} />
                </g>
              ))}
            </>
          )}
        </g>
        <g fill="currentColor" fontFamily="var(--f-code)" fontSize="12" letterSpacing="0.04em">
          {apps.map((a, i) => (
            <text key={a} x={xs[i] + 62} y={(view === "before" ? 105 : 30) + 35} textAnchor="middle">
              {a.toUpperCase()}{down && i === 2 ? " ✕" : ""}
            </text>
          ))}
          {view === "before" ? (
            <text x="380" y="215" textAnchor="middle" opacity="0.65">each step waits for the one before it</text>
          ) : (
            <>
              <text x="380" y="224" textAnchor="middle">EVENT LOG · KAFKA TOPICS</text>
              <text x="380" y="242" textAnchor="middle" opacity="0.6">{down ? "events for App C are retained until it reads them" : "publish ↓   consume ↑"}</text>
            </>
          )}
        </g>
      </svg></div>
      <figcaption className="diagram-log" aria-live="polite">{log}</figcaption>
    </figure>
  );
}
