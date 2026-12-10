// "Off the page": who I am outside the case studies. A notebook spread: a small index card of facts,
// a few paragraphs in my own voice, and the rabbit holes I'm down right now, sketched in ink.
import { BulbFlicker } from "./BulbFlicker";
import { StackCard } from "./StackCard";
import { about, howIWork, type HabitArt, type HobbyIcon } from "@/content/site";

const ink = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, pathLength: 1 };

function Journal() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path {...ink} d="M15 10.5c9-.6 23-.4 33 .3l.6 43.4c-10 .5-23 .4-33.4-.2z" />
      <path {...ink} d="M21 11v43M26 21c6-.3 12-.2 17 .2M26 28c5-.2 10-.1 15 .1M26 35c4-.1 8 0 11 .2" />
      <path {...ink} d="M44 40l11-14 3 2.4-10.6 14.2-4.5 1.6z" />
      <path {...ink} d="M11 17h5M11 27h5M11 37h5M11 47h5" />
    </svg>
  );
}
function Film() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path {...ink} d="M9 27.5c13-.4 28-.3 40 .1l-.4 23.6c-12 .5-27 .4-39.3-.2z" />
      <path {...ink} d="M9.5 27l37-10.8 1.8 6.6-37 10.5z" />
      <path {...ink} d="M17 24.6l3.5 6.3M26 22l3.6 6.3M35 19.4l3.5 6.3" />
      <path {...ink} d="M49 33.5l8-4.5.4 17-8.2-4.2" />
      <circle {...ink} cx="22" cy="40" r="3.4" />
    </svg>
  );
}
function Chip() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path {...ink} d="M18.5 18.2c9-.4 18-.4 27 .1l.3 27.4c-9 .4-18 .3-27.5-.1z" />
      <path {...ink} d="M25 25h14v14H25z" />
      <path {...ink} d="M24 12v6M32 11.5v6.5M40 12v6M24 46v6M32 46v6.5M40 46v6M12 24h6.5M11.5 32h7M12 40h6.5M46 24h6M46 32h6.5M46 40h6" />
    </svg>
  );
}
function Pencil() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path {...ink} d="M14 50l3.4-11L44 12.3l7.6 7.5L25 46.5z" />
      <path {...ink} d="M17.4 39l7.6 7.5M39.6 16.8l7.5 7.5M14 50l4.6-1.3" />
      <path {...ink} d="M30 55c5-2.4 10-.2 15-2.2 3-1.2 6-.6 8 .2" />
    </svg>
  );
}
function Shuttle() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path {...ink} d="M24 43.5c-3.6 3.4-3 8.8 1.4 10.6 4 1.6 8-1 9-4.4" />
      <path {...ink} d="M24 43.5L12.5 16.8c7-3.6 15-4.8 22.8-3.4L34.4 49.7" />
      <path {...ink} d="M18.8 31c5-2 10-2.8 15.2-2.3M22 39c3.8-1.2 8-1.6 12.2-1.2M18.4 15l9.6 29.4M26.5 13.2l3.4 32" />
    </svg>
  );
}

function Car() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path {...ink} d="M9 39l2-7h12c2-4 6-5.6 10-5l5 5 18 4.4c1.6.4 3 1.6 3.6 3.2L60 41H23" />
      <path {...ink} d="M6 24v14M3.5 24h9M27 29c3-3.4 7-4 10.6-2" />
      <path {...ink} d="M55 45h7" />
      <circle {...ink} cx="16" cy="42" r="6.5" />
      <circle {...ink} cx="48" cy="42.5" r="5.5" />
    </svg>
  );
}

// polaroids pinned to a string: one per thing I'm into, the current obsession marked in pen
// the ink doodle for each hobby icon named in content/profile.ts
const icons: Record<HobbyIcon, () => React.JSX.Element> = { journal: Journal, film: Film, chip: Chip, pencil: Pencil, shuttle: Shuttle, car: Car };

// How I work, as field notes: each habit is an entry with a small ink doodle beside it.
const inkA = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, pathLength: 1 };

function Sticky() {
  // a sticky note: the questions I ask first
  return (
    <span className="fn-sticky">
      <span className="fn-hand">who&rsquo;s waiting on this? and why?</span>
      <svg viewBox="0 0 120 40" aria-hidden="true">
        <path {...inkA} d="M6 12h22M6 22h40M6 32h30" />
        <path {...inkA} d="M84 14c0-6 5-9 10-9s9 3 9 8c0 6-9 7-9 13" /><path {...inkA} d="M94 33v1" />
        <path {...inkA} d="M74 22c0-12 8-20 20-20s22 8 22 20-10 18-22 18-20-6-20-18z" />
      </svg>
    </span>
  );
}
function Label() {
  // a checklist: what "done" means
  return (
    <span className="fn-label">
      <span className="mono fn-label-top"><span>DONE MEANS</span><span>&nbsp;</span></span>
      {["it works", "it's in someone's hands", "they keep using it"].map((t) => (
        <span key={t} className="fn-check">
          <svg viewBox="0 0 16 16" aria-hidden="true"><rect {...inkA} x="1.5" y="1.5" width="13" height="13" rx="2" /><path {...inkA} d="M4.5 8.5l2.5 2.5 5-6" /></svg>
          <span className="fn-hand">{t}</span>
        </span>
      ))}
    </span>
  );
}
function Board() {
  // a whiteboard sketch: boxes and arrows before code
  return (
    <span className="fn-board">
      <svg viewBox="0 0 170 92" aria-hidden="true">
        <rect {...inkA} x="6" y="10" width="38" height="22" rx="3" />
        <rect {...inkA} x="6" y="58" width="38" height="22" rx="3" />
        <path {...inkA} d="M66 46h44" />
        <path {...inkA} d="M70 38c12-2 24-2 36 0M70 54c12 2 24 2 36 0" />
        <rect {...inkA} x="126" y="10" width="38" height="22" rx="3" />
        <rect {...inkA} x="126" y="58" width="38" height="22" rx="3" />
        <path {...inkA} d="M44 21c10 2 16 10 22 20M44 69c10-2 16-10 22-20M110 44c6-10 10-18 16-22M110 48c6 10 10 18 16 22" />
        <path {...inkA} d="M120 18l6 3-5 4M120 72l6-2-4-5" />
      </svg>
      <span className="fn-hand fn-board-note">draw it first</span>
    </span>
  );
}
function Doodle() {
  // a margin doodle: the loop I learn in
  return (
    <span className="fn-doodle">
      <svg viewBox="0 0 120 90" aria-hidden="true">
        <path {...inkA} d="M60 12c22 0 38 14 38 32" /><path {...inkA} d="M92 38l6 8 6-8" />
        <path {...inkA} d="M96 58c-6 14-20 22-36 22" /><path {...inkA} d="M66 74l-7 6 8 4" />
        <path {...inkA} d="M30 76C18 68 14 54 18 40" /><path {...inkA} d="M12 46l6-8 6 8" />
        <path {...inkA} d="M26 26c8-9 20-14 30-14" />
      </svg>
      <span className="fn-hand fn-doodle-note">build small,<br />break it,<br />learn why</span>
    </span>
  );
}

// the margin doodle for each habit named in content/profile.ts (howIWork)
const arts: Record<HabitArt, () => React.JSX.Element> = { sticky: Sticky, label: Label, board: Board, doodle: Doodle };

export function Beyond() {
  return (
    <section id="about" className="section wrap beyond" aria-labelledby="about-title">
      <div className="beyond-grid">
        <figure className="b-portrait reveal">
          <div className="bp-frame">
          <div className="bp-polaroid" aria-hidden="true"><span className="bp-note">me, mid-idea</span></div>
          <picture>
            <source type="image/avif" srcSet="/me/karthi-320.avif 320w, /me/karthi-560.avif 560w, /me/karthi-840.avif 840w" sizes="(min-width: 1180px) 250px, (min-width: 760px) 34vw, 72vw" />
            <img className="bp-img" src="/me/karthi-560.webp" srcSet="/me/karthi-320.webp 320w, /me/karthi-560.webp 560w, /me/karthi-840.webp 840w" sizes="(min-width: 1180px) 250px, (min-width: 760px) 34vw, 72vw" width={1077} height={1299} loading="lazy" decoding="async" alt="Illustrated portrait of Karthi: curly hair, round glasses and a yellow shirt, smiling." />
          </picture>
          </div>
          <svg className="bp-bulb" viewBox="0 0 80 100" aria-hidden="true">
            <g className="bp-flick"><path className="bp-glow" d="M40 14c-13 0-22 9.5-22 21.5 0 8 4 13 8.4 17.6 2.6 2.7 3.6 5.3 3.6 8.9h20c0-3.6 1-6.2 3.6-8.9C58 48.5 62 43.5 62 35.5 62 23.5 53 14 40 14z" /></g>
            <path className="bp-ink" pathLength={1} d="M40 14.5c-13.2-.4-22.4 9.6-22 21.4.3 8 4.2 12.6 8.6 17.3 2.6 2.7 3.5 5.4 3.6 8.8l19.6-.3c.2-3.4 1.1-6 3.8-8.7 4.6-4.7 8.4-9.6 8.3-17.4C61.7 23.6 52.8 14.9 40 14.5z" />
            <path className="bp-ink" pathLength={1} d="M31 68.5c6 .8 12.4.7 18.4-.3M32 75c5.4.7 10.8.6 16-.2M36 81.5c2.6.8 5.6.8 8.2 0" />
            <path className="bp-ink" pathLength={1} d="M35 50c1.6-5.6 3.2-8.4 5-8.6 1.9.2 3.3 3 5 8.6M40 41.5V62" />
            <g className="bp-flick"><path className="bp-ray" pathLength={1} d="M40 2v6M12 10l4.4 4.6M68 10l-4.4 4.6M3 34h6.5M71 34h6" /></g>
          </svg>
          <figcaption className="sr-only">Self-portrait, mid-idea</figcaption>
          <BulbFlicker />
        </figure>

        <aside className="b-card reveal" aria-label="At a glance">
          <span className="b-tape" aria-hidden="true" />
          {about.openToRoles && <p className="b-open"><span className="b-dot" aria-hidden="true" /> Open to new roles</p>}
          <dl>
            {about.facts.map((f) => <div key={f.label}><dt className="mono">{f.label}</dt><dd>{f.value}</dd></div>)}
          </dl>
          <StackCard />
        </aside>

        <div className="b-main reveal" style={{ ["--d" as string]: "80ms" }}>
          <span className="eyebrow mono">Off the page</span>
          <h2 id="about-title">I&rsquo;m {about.name}.</h2>
          <p className="b-tag"><em className="it">{about.tagline}</em></p>
          <div className="b-prose">
            {about.paragraphs.map((p) => <p key={p.lead}><strong>{p.lead}</strong> {p.body}</p>)}
          </div>
        </div>

        <figure className="b-holes reveal" style={{ ["--d" as string]: "160ms" }}>
          <figcaption className="b-sheet-head mono">
            <span>Off-hours</span><span aria-hidden="true">pinned up · {about.hobbies.length}</span>
          </figcaption>
          <ol className="b-line" aria-label="What I'm into outside work">
            {about.hobbies.map(({ label, icon, current: pick }, i) => {
              const Icon = icons[icon];
              return (
              <li key={label} data-pick={pick || undefined} style={{ ["--i" as string]: i }}>
                <span className="b-pin" aria-hidden="true" />
                <span className="b-pol">
                  <span className="b-shot"><Icon /></span>
                  <span className="b-cap">{label}</span>
                  {pick && <span className="b-pick">on it right now</span>}
                </span>
              </li>
              );
            })}
          </ol>
        </figure>
      </div>

    </section>
  );
}

// How I work: an open notebook of field notes. Four habits, each with a margin doodle.
export function HowIWork() {
  return (
    <section id="how" className="wrap fn" aria-labelledby="how-title">
      <div className="section-head fn-head reveal">
        <span className="eyebrow mono">How I work</span>
        <h2 id="how-title">
          Field notes on <em className="it">how</em> I work.
        </h2>
      </div>
      <div className="fn-book reveal">
        <ol className="fn-list">
          {howIWork.map(({ title: t, body: d, art }, i) => {
            const Art = arts[art];
            return (
            <li key={t} className="fn-entry" style={{ ["--i" as string]: i }}>
              <span className="fn-n mono" aria-hidden="true">no. {String(i + 1).padStart(2, "0")}</span>
              <div className="fn-text">
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
              <div className="fn-art" aria-hidden="true"><Art /></div>
            </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
