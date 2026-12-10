"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { lenses, type Lens } from "@/content/site";

const Ctx = createContext<{ lens: Lens; setLens: (l: Lens) => void }>({ lens: "all", setLens: () => {} });

// "View as" lens. Reorders the same work for a role and writes ?lens= so a link can be tailored.
// It never hides projects.
export function LensProvider({ children }: { children: React.ReactNode }) {
  const [lens, set] = useState<Lens>("all");

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("lens") as Lens | null;
    if (q && lenses.some((l) => l.id === q)) set(q);
  }, []);

  const setLens = useCallback((l: Lens) => {
    set(l);
    const url = new URL(window.location.href);
    if (l === "all") url.searchParams.delete("lens");
    else url.searchParams.set("lens", l);
    history.replaceState(null, "", url);
  }, []);

  return <Ctx.Provider value={{ lens, setLens }}>{children}</Ctx.Provider>;
}

export const useLens = () => useContext(Ctx);

export function LensLine() {
  const { lens } = useLens();
  const l = lenses.find((x) => x.id === lens)!;
  return (
    <p className="hero-line" aria-live="polite">
      {l.line}
    </p>
  );
}

// A quiet one-line switch: plain text tabs, the active one is bold and underlined (not colour alone).
// It scrolls sideways on very narrow screens instead of wrapping.
export function LensKeys() {
  const { lens, setLens } = useLens();
  return (
    <div className="lens" role="group" aria-label="View my work as">
      <span className="lens-label mono">Viewing as</span>
      <span className="lens-tabs">
        {lenses.map((l) => (
          <button key={l.id} type="button" className="lens-tab" aria-pressed={lens === l.id} onClick={() => setLens(l.id)}>
            {l.label}
          </button>
        ))}
      </span>
    </div>
  );
}
