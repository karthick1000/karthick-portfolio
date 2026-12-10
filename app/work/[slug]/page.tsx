import type { Metadata } from "next";
import { BackLink } from "@/components/BackLink";
import { notFound } from "next/navigation";
import { Nav } from "@/components/Nav";
import { Badge } from "@/components/Badge";
import { Footer } from "@/components/Footer";
import { AegisDiagram } from "@/components/diagrams/AegisDiagram";
import { KafkaDiagram } from "@/components/diagrams/KafkaDiagram";
import { getProject, projects } from "@/content/projects";
import { isWork } from "@/content/site";
import { resumeHref } from "@/lib/resume";

export const dynamicParams = false;
export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getProject((await params).slug);
  return p ? { title: p.title, description: p.summary } : {};
}

export default async function CaseStudy({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();
  const i = projects.indexOf(p);
  const nextP = projects[(i + 1) % projects.length];
  const Diagram = p.diagram === "aegis" ? AegisDiagram : p.diagram === "kafka" ? KafkaDiagram : null;

  return (
    <>
      <Nav resume={resumeHref} />
      <main id="main" className="read-sheet">
        <article>
          <header className="cs-hero wrap">
            <BackLink project={!isWork(slug)} className="mono muted" style={{ textDecoration: "none" }} />
            <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap", marginTop: 36 }}>
              <span className="eyebrow mono">{p.kicker}</span>
              <Badge kind={p.status} />
            </div>
            <h1>{p.title}</h1>
            <p className="cs-problem"><span className="mono">The problem</span>{p.problem}</p>
            <p className="summary">{p.summary}</p>
            <dl className="facts">
              <div><dt className="mono muted">Role</dt><dd>{p.ownership}</dd></div>
              {p.period && <div><dt className="mono muted">When</dt><dd className="tnum">{p.period}</dd></div>}
              <div><dt className="mono muted">Stack</dt><dd>{p.stack.join(", ")}</dd></div>
              {p.link && (
                <div><dt className="mono muted">Live</dt><dd><a href={p.link.href} target="_blank" rel="noopener">{p.link.label} ↗</a></dd></div>
              )}
            </dl>
          </header>

          <div className="cs-body wrap">
            {p.sections.map((s) => (
              <section key={s.heading} className="cs-sec">
                <h2>{s.heading}</h2>
                <div className="prose">
                  {s.body.map((b, k) => <p key={k}>{b}</p>)}
                  {s.heading === "Architecture" && Diagram && <Diagram />}
                </div>
              </section>
            ))}

            {p.results && (
              <section className="cs-sec">
                <h2>Results</h2>
                <div style={{ display: "grid", gap: 16 }}>
                  <p className="muted" style={{ maxWidth: "62ch" }}>Each number keeps the conditions it was measured under. They come from different tests and aren&rsquo;t comparable with each other.</p>
                  <div className="results">
                    {p.results.map((r) => (
                      <div key={r.label} className="result">
                        <div className="metric-value">{r.value}</div>
                        <div>{r.label}</div>
                        <div className="metric-scope muted" style={{ fontSize: 14 }}>{r.scope}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {p.next && (
              <section className="cs-sec">
                <h2>Next</h2>
                <div style={{ display: "grid", gap: 16 }}>
                  <p className="muted">Planned directions. None of these are implemented yet.</p>
                  <ul className="next-list">{p.next.map((n) => <li key={n}>{n}</li>)}</ul>
                </div>
              </section>
            )}
          </div>

          <nav className="cs-nav wrap" aria-label="More work">
            <BackLink project={!isWork(slug)} className="btn btn-ghost" />
            <a className="btn btn-solid" href={`/work/${nextP.slug}/`}>
              Next: {nextP.title} <span className="arrow" aria-hidden="true">→</span>
            </a>
          </nav>
        </article>
      </main>
      <Footer mode="read" />
    </>
  );
}
