"use client";
import { useEffect, useRef, useState } from "react";
import type { CommitLog } from "@/lib/commits";

// The footer's little laptop is a button: it opens a terminal showing `git log` of my latest public commits,
// fetched from GitHub when the site was built (lib/commits.ts). Esc, the close button or a click outside closes it.
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function GitLog({ log, tone }: { log: CommitLog; tone: "dark" | "light" }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    const onClose = () => { setOpen(false); btn.current?.focus(); };
    const onDown = (e: MouseEvent) => { if (e.target === d) d.close(); }; // the backdrop
    d.addEventListener("close", onClose);
    d.addEventListener("mousedown", onDown);
    return () => { d.removeEventListener("close", onClose); d.removeEventListener("mousedown", onDown); };
  }, []);

  const show = () => { dlg.current?.showModal(); setOpen(true); };
  const profile = `https://github.com/${log.user}`;

  return (
    <>
      <button ref={btn} type="button" className="foot-log-btn" aria-haspopup="dialog" aria-expanded={open} onClick={show} data-cursor="lock">
        <span className="sr-only">git log: my latest public commits</span>
      </button>
      <dialog ref={dlg} className="gitlog" data-tone={tone} aria-labelledby="gitlog-title">
        <div className="gitlog-bar mono">
          <span className="gitlog-dots" aria-hidden="true"><i /><i /><i /></span>
          <h2 id="gitlog-title">karthi@github:~$ git log --oneline</h2>
          <button type="button" className="gitlog-x" aria-label="Close git log" onClick={() => dlg.current?.close()}>×</button>
        </div>
        <div className="gitlog-body mono">
          {log.commits.length ? (
            <ol className="gitlog-list">
              {log.commits.map((c, i) => (
                <li key={c.url} style={{ ["--i" as string]: i }}>
                  <a href={c.url} target="_blank" rel="noopener" className="gitlog-sha">{c.sha}</a>
                  <span className="gitlog-repo">({c.repo})</span>
                  <span className="gitlog-msg">{c.message}</span>
                  <time dateTime={c.date} className="gitlog-date">{day(c.date)}</time>
                </li>
              ))}
            </ol>
          ) : (
            <p className="gitlog-empty">fatal: couldn&rsquo;t reach GitHub when this site was built. My commits are on my profile.</p>
          )}
          <p className="gitlog-foot">
            <span aria-hidden="true">$ </span>
            <a href={profile} target="_blank" rel="me noopener">open github.com/{log.user} ↗</a>
            {log.fetched && <span className="gitlog-when"> · public repos, as of {day(log.fetched)}</span>}
            <span className="gitlog-caret" aria-hidden="true">▍</span>
          </p>
        </div>
      </dialog>
    </>
  );
}
