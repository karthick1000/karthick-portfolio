import { depths } from "@/content/site";

// Read mode's quiet echo of the dive: the same five layers as flat isometric plates.
// They open out on load, then a packet drops through them on a slow loop. CSS only.
// Shape and the label weight mark the active plate, never colour alone.
export function HeroStack() {
  const gap = 46;
  return (
    <figure className="stack" aria-label="The five layers of the dive, from laptop down to transistors">
      <svg viewBox="0 0 300 330" role="presentation">
        {depths.map((d, i) => (
          <g key={d.n} className="stack-plate" style={{ ["--i" as string]: i }} transform={`translate(0 ${40 + i * gap})`}>
            <g className="stack-lift">
              <path d="M150 0 L262 34 L150 68 L38 34 Z" className="stack-face" />
              <path d="M38 34 L38 40 L150 74 L262 40 L262 34" className="stack-edge" />
              {i === 1 && <path d="M118 24 L150 14 L182 24 L150 34 Z M150 34 L150 54" className="stack-detail" />}
              {i === 2 && <path d="M80 34 H220 M150 12 V56" className="stack-detail" />}
              {i === 3 && <path d="M120 34 L150 25 L180 34 L150 43 Z" className="stack-detail" />}
              {i === 4 && <path d="M100 30 H200 M110 38 H190" className="stack-detail dotted" />}
              {i === 0 && <path d="M98 22 L150 8 L202 22 M82 34 L150 54 L218 34" className="stack-detail" />}
            </g>
          </g>
        ))}
        <rect className="stack-packet" x="146" y="0" width="8" height="18" rx="4" />
      </svg>
      <figcaption>
        <ol>
          {depths.map((d, i) => (
            <li key={d.n} style={{ ["--i" as string]: i }} title={`Layer: ${d.part}`}>
              <span className="stack-n mono tnum">{d.n}</span>
              <span className="stack-name">{d.nav}</span>
            </li>
          ))}
        </ol>
      </figcaption>
    </figure>
  );
}
