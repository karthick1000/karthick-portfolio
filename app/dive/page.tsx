import type { Metadata } from "next";
import { RotatingWord, Caret } from "@/components/RotatingWord";
import { World } from "@/components/World";
import { Footer } from "@/components/Footer";
import { DiveReveal } from "@/components/FooterReveal";
import { hero, site } from "@/content/site";
import { resumeHref } from "@/lib/resume";

export const metadata: Metadata = {
  title: "The dive",
  description: "Scroll from a laptop down to its transistors. Each layer is a chapter of my work.",
  alternates: { canonical: "/dive/" },
};

export default function Dive() {
  return (
    <main id="main" className="world-page">
      <World
        resume={resumeHref}
        intro={
          <div className="world-hero">
            <p className="mono hud-code">00 · {site.role} · {site.city}</p>
            <h1>
              <Caret text={hero.lines.join(" ")} /> <RotatingWord />
            </h1>
            <p className="hud-lede">
              Software engineer from India. I design event-driven integrations, ship full-stack products, and I&rsquo;m
              building toward ML systems infrastructure. Scroll down through a laptop to its transistors: each layer is a
              chapter of my work.
            </p>
            <div className="world-cta">
              <a className="hud-btn hud-btn-solid mono" href="#d-01">Start the dive ↓</a>
              <a className="hud-btn mono" href="/">Read mode</a>
            </div>
          </div>
        }
      />
      <div className="dive-tail">
      <section className="world-end" aria-label="Get in touch">
        <p className="mono hud-code">End of the dive</p>
        <h2>
          Building something that has to <em className="it">stay up?</em>
        </h2>
        <div className="world-cta">
          {site.email && <a className="hud-btn hud-btn-solid mono" href={`mailto:${site.email}`}>Talk to me →</a>}
          <a className="hud-btn mono" href={site.links.linkedin} rel="me noopener" target="_blank">LinkedIn ↗</a>
          <a className="hud-btn mono" href={site.links.github} rel="me noopener" target="_blank">GitHub ↗</a>
          <a className="hud-btn mono" href={site.links.x} rel="me noopener" target="_blank" aria-label="X (Twitter)">X ↗</a>
          <a className="hud-btn mono" href="/">Everything in read mode</a>
        </div>
      </section>
      <Footer mode="dive" />
      </div>
      <DiveReveal />
    </main>
  );
}
