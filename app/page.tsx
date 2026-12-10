import { Nav } from "@/components/Nav";
import { RotatingWord, Caret } from "@/components/RotatingWord";
import { LensProvider, LensKeys, LensLine } from "@/components/Lens";
import { WorkRail } from "@/components/WorkRail";
import { Reveal } from "@/components/Reveal";
import { HeroStack } from "@/components/HeroStack";
import { Footer } from "@/components/Footer";
import { Beyond, HowIWork } from "@/components/Beyond";
import { about, awards, hero, site, timeline } from "@/content/site";
import { resumeHref } from "@/lib/resume";

import { Fragment } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  // the home page: read mode is the default; the dive is the alternate at /dive/
  title: { absolute: `${site.title} · ${site.tagline}` },
  description: site.description,
  alternates: { canonical: "/" },
};

export default function ReadMode() {
  return (
    <>
      <Nav resume={resumeHref} />
      <Reveal />
      <main id="main" className="read-sheet">
        <LensProvider>
          <section className="hero wrap" aria-labelledby="hero-title">
            <p className="eyebrow mono">
              {site.role} · {site.city}
            </p>
            <h1 id="hero-title">
              {hero.lines.map((l, i) => (
                <Fragment key={l}>
                  <span className="ln"><span>{i === 0 ? <Caret text={l} /> : l}{i === hero.lines.length - 1 && <> <RotatingWord /></>}</span></span>{" "}
                </Fragment>
              ))}
            </h1>
            <div className="hero-sub">
              <LensLine />
              <div style={{ display: "grid", gap: 22 }}>
                <LensKeys />
                <div className="hero-cta">
                  <a className="btn btn-solid" href="#work">
                    See selected work <span className="arrow" aria-hidden="true">→</span>
                  </a>
                  {resumeHref ? (
                    <a className="btn btn-ghost" href={resumeHref}>Resume (PDF)</a>
                  ) : (
                    <a className="btn btn-ghost" href="#contact">Get in touch</a>
                  )}
                </div>
              </div>
              <HeroStack />
            </div>
          </section>

          {/* Where I am now: the one place the site names my employer (set in content/site.ts) */}
          <section className="wrap now-strip reveal" aria-label="Where I work now">
            <p className="now-k mono"><span className="now-dot" aria-hidden="true" />Currently shipping at</p>
            <p className="now-co"><img src={site.employer.logo} alt={site.employer.name} width={site.employer.logoWidth} height={site.employer.logoHeight} /></p>
            <p className="now-meta">
              <span>{site.role}</span>
              <span className="mono muted">Since {site.employer.since} · {site.city}</span>
            </p>
          </section>

          {/* Work */}
          <section id="work" className="section" style={{ ["--pt" as string]: "clamp(48px, 6vw, 80px)", paddingBottom: 0 }} aria-labelledby="work-title">
            <WorkRail
              group="work"
              eyebrow="Work"
              titleId="work-title"
              title={<>Problems I&rsquo;ve <em className="it">solved</em> on the job.</>}
            />
          </section>

          {/* Projects: built on my own or at college */}
          <section id="projects" className="section rail-next" style={{ paddingBottom: 0 }} aria-labelledby="projects-title">
            <WorkRail
              group="projects"
              eyebrow="Projects"
              titleId="projects-title"
              title={<>Things I&rsquo;ve <em className="it">built</em>, on my own and at college.</>}
            />
          </section>
        </LensProvider>

        {/* Log */}
        <section id="log" className="section wrap" style={{ paddingBottom: "clamp(56px, 7vw, 96px)" }} aria-labelledby="log-title">
          <div className="section-head reveal">
            <span className="eyebrow mono">git log --me</span>
            <h2 id="log-title">
              How I <em className="it">got</em> here.
            </h2>
          </div>
          <ol className="log">
            {timeline.map((t) => (
              <li key={t.title} className="reveal" style={{ ["--d" as string]: `${(timeline.indexOf(t) % 4) * 70}ms` }}>
                <span className="when tnum">{t.when}</span>
                <div>
                  <h3>{t.title}</h3>
                  <p>{t.body}</p>
                </div>
                <span className="tag mono muted">{t.tag}</span>
              </li>
            ))}
          </ol>
        </section>

        <HowIWork />

        {/* Recognition */}
        <section id="recognition" className="section wrap" aria-labelledby="rec-title">
          <div className="section-head reveal">
            <span className="eyebrow mono">Recognition</span>
            <h2 id="rec-title">
              Noticed <em className="it">along</em> the way.
            </h2>
          </div>
          <ul className="awards">
            {awards.map((a) => (
              <li key={a.title + a.from} className="award reveal" style={{ ["--d" as string]: `${(awards.indexOf(a) % 3) * 70}ms` }}>
                <span className="mono muted">{a.from}</span>
                <div>
                  <h3>{a.title}</h3>
                  {a.note && <p className="muted" style={{ marginTop: 6, fontSize: 15 }}>{a.note}</p>}
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Off the page: who I am outside the work */}
        <Beyond />

        {/* Contact */}
        <section id="contact" className="dark contact section" aria-labelledby="contact-title">
          <div className="wrap">
            <span className="eyebrow mono">Contact</span>
            <h2 id="contact-title" style={{ marginTop: 28 }}>
              Building something that has to <em className="it">stay up?</em>
            </h2>
            <p className="muted" style={{ marginTop: 28, maxWidth: "52ch", fontSize: 19 }}>
              {about.contactLine}
            </p>
            <div className="contact-links">
              {site.email && (
                <a className="btn btn-solid" href={`mailto:${site.email}`}>Email me</a>
              )}
              <a className={site.email ? "btn btn-ghost" : "btn btn-solid"} href={site.links.linkedin} rel="me noopener" target="_blank">
                LinkedIn <span className="arrow" aria-hidden="true">↗</span>
              </a>
              <a className="btn btn-ghost" href={site.links.github} rel="me noopener" target="_blank">
                GitHub <span className="arrow" aria-hidden="true">↗</span>
              </a>
              <a className="btn btn-ghost" href={site.links.x} rel="me noopener" target="_blank" aria-label="X (Twitter)">
                X <span className="arrow" aria-hidden="true">↗</span>
              </a>
              {resumeHref && (
                <a className="btn btn-ghost" href={resumeHref}>Resume (PDF)</a>
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer mode="read" />
    </>
  );
}
