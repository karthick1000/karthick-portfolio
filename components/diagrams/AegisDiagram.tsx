"use client";
import { useEffect, useRef, useState } from "react";

type Breaker = "closed" | "open" | "half-open";

// Simplified, interactive view of AegisML's request path. Illustrative behaviour only:
// it shows how the pieces react, not measured numbers. States use text + line style, not colour.
export function AegisDiagram() {
  const [mode, setMode] = useState<"rr" | "adaptive">("adaptive");
  const [fault, setFault] = useState(false);
  const [breaker, setBreaker] = useState<Breaker>("closed");
  const timers = useRef<number[]>([]);

  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => clear, []);

  const toggleFault = () => {
    clear();
    if (!fault) {
      setFault(true);
      timers.current.push(window.setTimeout(() => setBreaker("open"), 900));
    } else {
      setFault(false);
      setBreaker((b) => (b === "closed" ? "closed" : "open"));
      timers.current.push(window.setTimeout(() => setBreaker("half-open"), 1200));
      timers.current.push(window.setTimeout(() => setBreaker("closed"), 2600));
    }
  };

  const simUsed = breaker === "closed" || breaker === "half-open";
  const simFailing = fault && breaker === "closed";
  const log =
    breaker === "open"
      ? "Breaker OPEN on the simulated backend. The gateway stops sending it traffic and routes everything to Ollama while it waits to probe."
      : breaker === "half-open"
      ? "Breaker HALF-OPEN: a few probe requests test whether the simulated backend has recovered."
      : simFailing
      ? "Simulated backend is failing. Failures are being counted; the breaker is about to trip."
      : mode === "rr"
      ? "Round-robin: requests alternate between backends, whatever their latency."
      : "Adaptive: each request goes to the backend with the best recent latency, failure count and availability.";

  return (
    <figure className="diagram" style={{ margin: 0 }}>
      <div className="diagram-controls">
        <span className="mono" style={{ color: "var(--on-dark-muted)", marginRight: 4 }}>Routing</span>
        <button type="button" className="key" aria-pressed={mode === "rr"} onClick={() => setMode("rr")}>Round-robin</button>
        <button type="button" className="key" aria-pressed={mode === "adaptive"} onClick={() => setMode("adaptive")}>Adaptive</button>
        <span style={{ width: 12 }} />
        <button type="button" className="key" aria-pressed={fault} onClick={toggleFault}>
          {fault ? "Heal backend" : "Inject faults"}
        </button>
      </div>
      <div className="diagram-scroll" tabIndex={0} role="region" aria-label="Diagram, scrolls sideways on small screens"><svg viewBox="0 0 760 300" role="img" aria-labelledby="aegis-t aegis-d">
        <title id="aegis-t">AegisML request path</title>
        <desc id="aegis-d">Client requests go to a FastAPI gateway, then a routing and reliability layer with a circuit breaker, then to two inference backends: Ollama running Llama 3.2 1B, and a simulated backend.</desc>
        <defs>
          <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="currentColor" />
          </marker>
        </defs>
        <g fill="none" stroke="currentColor" strokeWidth="1.5" fontFamily="var(--f-code)" fontSize="12">
          {/* nodes */}
          <rect x="10" y="120" width="110" height="60" rx="8" />
          <rect x="170" y="120" width="130" height="60" rx="8" />
          <rect x="335" y="100" width="200" height="100" rx="8" />
          <rect x="580" y="40" width="170" height="70" rx="8" />
          <rect x="580" y="190" width="170" height="70" rx="8" strokeDasharray={breaker === "open" ? "5 5" : undefined} />
          {/* edges */}
          <path className="flow" d="M120 150 H168" markerEnd="url(#ah)" />
          <path className="flow" d="M300 150 H333" markerEnd="url(#ah)" />
          <path className={mode === "adaptive" && fault ? "flow flow-strong" : "flow"} d="M535 130 C560 130 555 75 578 75" markerEnd="url(#ah)" />
          <path
            className={simUsed ? (simFailing ? "flow flow-bad" : "flow") : "flow-off"}
            d="M535 170 C560 170 555 225 578 225"
            markerEnd="url(#ah)"
            strokeDasharray={simUsed ? undefined : "2 6"}
          />
        </g>
        <g fill="currentColor" fontFamily="var(--f-code)" fontSize="12" letterSpacing="0.04em">
          <text x="65" y="155" textAnchor="middle">CLIENTS</text>
          <text x="235" y="148" textAnchor="middle">FASTAPI</text>
          <text x="235" y="165" textAnchor="middle" opacity="0.6">gateway</text>
          <text x="435" y="128" textAnchor="middle">ROUTER</text>
          <text x="435" y="146" textAnchor="middle" opacity="0.6">{mode === "rr" ? "round-robin" : "latency + failure aware"}</text>
          <text x="435" y="170" textAnchor="middle">BREAKER: {breaker.toUpperCase()}</text>
          <text x="435" y="188" textAnchor="middle" opacity="0.6">timeouts · concurrency caps</text>
          <text x="665" y="70" textAnchor="middle">OLLAMA</text>
          <text x="665" y="88" textAnchor="middle" opacity="0.6">Llama 3.2 1B</text>
          <text x="665" y="220" textAnchor="middle">SIMULATED</text>
          <text x="665" y="238" textAnchor="middle" opacity="0.6">
            {breaker === "open" ? "✕ cut off" : fault ? "! failing" : "✓ healthy"}
          </text>
          <text x="435" y="240" textAnchor="middle" opacity="0.6">Prometheus metrics · k6 load tests</text>
        </g>
      </svg></div>
      <figcaption className="diagram-log" aria-live="polite">{log}</figcaption>
    </figure>
  );
}
