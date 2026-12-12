"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { site } from "@/content/site";

// Contact, as a page torn from my notebook: you write on the ruled lines, sign it, and it folds
// into a paper plane and flies off. Sent through Web3Forms when NEXT_PUBLIC_WEB3FORMS_KEY is set;
// without a key (or if sending fails) it falls back to opening your mail app with the note filled in.
// Opened by any mail link ("Email me", "Talk to me", the footer's Email); those stay real mailto links if JS is off.
// The nav's "Contact" just scrolls to the Contact section.

const KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY ?? "";
type State = "write" | "sending" | "fold" | "sent" | "error";
type Skin = "note" | "tablet";
// the dive and its side rooms are dark and technical: there the note becomes a tablet with a mail app
const diveMode = (path: string) => /^\/(dive|darkroom|save-points|game-room)(\/|$)/.test(path);
type Errors = Partial<Record<"message" | "name" | "email", string>>;

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

// a torn top edge: a fixed jagged line, the same on every open
function tornEdge() {
  const pts: string[] = ["0% 100%", "0% 14px"];
  let seed = 7;
  for (let i = 1; i < 48; i++) {
    seed = (seed * 9301 + 49297) % 233280;
    const y = 2 + (seed / 233280) * 12;
    pts.push(`${((i / 48) * 100).toFixed(2)}% ${y.toFixed(1)}px`);
  }
  pts.push("100% 12px", "100% 100%");
  return `polygon(${pts.join(",")})`;
}

export function ContactNote() {
  const dlg = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [state, setState] = useState<State>("write");
  const [errors, setErrors] = useState<Errors>({});
  const [sentTo, setSentTo] = useState("");
  const [mailHref, setMailHref] = useState("");
  const [skin, setSkin] = useState<Skin>("note");
  const clip = useMemo(tornEdge, []);
  // filled in when the note opens, never during render: the pages are built ahead of time, so a date in the HTML
  // would differ from the visitor's on any later day and make React throw the server-rendered page away
  const [today, setToday] = useState("");

  const open = useCallback(() => {
    const d = dlg.current;
    if (!d || d.open) return;
    setState((s) => (s === "sent" || s === "error" ? "write" : s));
    setErrors({});
    setToday(new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }));
    setSkin(diveMode(location.pathname) ? "tablet" : "note");
    d.showModal();
    document.documentElement.classList.add("cn-open");
    // the notebook starts at the letter; the tablet's mail app starts at its first field
    requestAnimationFrame(() => d.querySelector<HTMLElement>(diveMode(location.pathname) ? "#cn-name" : "textarea")?.focus());
  }, []);

  const close = useCallback(() => {
    dlg.current?.close();
  }, []);

  // any mail link opens the note (modifier clicks still go to the link)
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a") as HTMLAnchorElement | null;
      if (!a || a.closest(".cn") || a.dataset.direct !== undefined) return;
      const href = a.getAttribute("href") ?? "";
      if (a.dataset.contact !== undefined || href.startsWith("mailto:")) {
        e.preventDefault();
        open();
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [open]);

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    const onClose = () => document.documentElement.classList.remove("cn-open");
    // click on the dimmed backdrop (outside the page) closes
    const onDown = (e: MouseEvent) => { if (e.target === d) close(); };
    d.addEventListener("close", onClose);
    d.addEventListener("mousedown", onDown);
    return () => { d.removeEventListener("close", onClose); d.removeEventListener("mousedown", onDown); };
  }, [close]);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const message = String(f.get("message") ?? "").trim();
    const name = String(f.get("name") ?? "").trim();
    const email = String(f.get("email") ?? "").trim();
    const errs: Errors = {};
    if (message.length < 10) errs.message = "Write a little more, at least a sentence.";
    if (!name) errs.name = skin === "tablet" ? "Add your name." : "Sign it with your name.";
    if (!isEmail(email)) errs.email = "I need an email address to write back to.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = (["message", "name", "email"] as const).find((k) => errs[k]);
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (f.get("botcheck")) { setState("sent"); return; } // honeypot: pretend it worked

    const mail = `mailto:${site.email}?subject=${encodeURIComponent(`Hello from ${name}`)}&body=${encodeURIComponent(`${message}\n\n${name}\n${email}`)}`;
    setMailHref(mail);
    setSentTo(email);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!KEY) {
      // no form service configured: hand the note to the visitor's mail app
      window.location.href = mail;
      setState("error");
      return;
    }
    setState("sending");
    try {
      // form data, not JSON: a "simple" request needs no CORS preflight, which Web3Forms' edge rejects
      const body = new FormData();
      Object.entries({ access_key: KEY, subject: `Portfolio note from ${name}`, from_name: "karthi. portfolio", name, email, message }).forEach(([k, v]) => body.append(k, v));
      const res = await fetch("https://api.web3forms.com/submit", { method: "POST", headers: { Accept: "application/json" }, body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === false) throw new Error("send failed");
      if (reduce) { setState("sent"); form.current?.reset(); return; }
      setState("fold");
      window.setTimeout(() => { setState("sent"); form.current?.reset(); }, skin === "tablet" ? 1100 : 1500);
    } catch {
      setState("error");
    }
  };

  const err = (k: keyof Errors) => errors[k] ? (
    <span className="cn-err" id={`cn-${k}-err`}><span aria-hidden="true">⚠ </span>{errors[k]}</span>
  ) : null;

  const failNote = state === "error" && (
    <p className="cn-fail" role="alert">
      {KEY ? "That didn't send. Try again, or " : "Your mail app should have opened with this message. If it didn't, "}
      <a href={mailHref || `mailto:${site.email}`} data-direct>email it to me directly</a>.
    </p>
  );
  const trap = <input type="checkbox" name="botcheck" className="cn-trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />;

  const tablet = (
      <div className="tb">
        <span className="tb-cam" aria-hidden="true" />
        <div className="tb-screen">
          <div className="tb-status mono" aria-hidden="true"><span>{today}</span><span>karthi.os</span><span className="tb-bat"><i /></span></div>
          {state === "sent" ? (
            <div className="tb-done" role="status">
              <span className="tb-check" aria-hidden="true">✓</span>
              <h2 id="cn-title">Sent</h2>
              <p>Your message is in my inbox. I&rsquo;ll reply to <b>{sentTo || "you"}</b>.</p>
              <button type="button" className="hud-btn" onClick={close}>Back to the dive</button>
            </div>
          ) : (
            <form ref={form} className="tb-app" onSubmit={submit} noValidate>
              <div className="tb-head">
                <button type="button" className="tb-link" onClick={close}>Cancel</button>
                <h2 id="cn-title">New message</h2>
                <button type="submit" className="tb-send" disabled={state === "sending" || state === "fold"}>
                  {state === "sending" ? "Sending…" : <>Send <span aria-hidden="true">↑</span></>}
                </button>
              </div>
              <div className="tb-sheet">
                <div className="tb-row"><span className="tb-k">To</span><span className="tb-to">{site.name} <span className="mono">&lt;{site.email}&gt;</span></span></div>
                <div className="tb-row">
                  <label className="tb-k" htmlFor="cn-name">From</label>
                  <input id="cn-name" name="name" autoComplete="name" placeholder="Your name" aria-invalid={!!errors.name} aria-describedby={errors.name ? "cn-name-err" : undefined} required />
                </div>
                {err("name")}
                <div className="tb-row">
                  <label className="tb-k" htmlFor="cn-email">Reply to</label>
                  <input id="cn-email" name="email" type="email" autoComplete="email" inputMode="email" placeholder="you@example.com" aria-invalid={!!errors.email} aria-describedby={errors.email ? "cn-email-err" : undefined} required />
                </div>
                {err("email")}
                <label className="sr-only" htmlFor="cn-message">Your message</label>
                <textarea id="cn-message" name="message" rows={7} placeholder="I'm building something that has to stay up, and…" aria-invalid={!!errors.message} aria-describedby={errors.message ? "cn-message-err" : undefined} required />
                {err("message")}
                {trap}
                {failNote}
              </div>
              <p className="tb-foot mono">Sent from the dive · <a href={`mailto:${site.email}`} data-direct>or use your mail app</a></p>
            </form>
          )}
        </div>
      </div>
  );

  return (
    <dialog ref={dlg} className="cn" data-skin={skin} aria-labelledby="cn-title" data-state={state}>
      {skin === "tablet" ? tablet : (<>
      <div className="cn-page" style={{ clipPath: clip }}>
        <button type="button" className="cn-x" onClick={close} aria-label="Close">×</button>
        {state === "sent" ? (
          <div className="cn-done" role="status">
            <svg viewBox="0 0 64 40" aria-hidden="true" className="cn-plane-sm"><path d="M2 20 62 2 40 38 30 24Z M30 24 62 2" /></svg>
            <h2 id="cn-title" className="cn-hand">Sent. Thanks for writing.</h2>
            <p>Your note is on its way to me. I&rsquo;ll reply to <b>{sentTo || "you"}</b>.</p>
            <button type="button" className="btn btn-ghost" onClick={close}>Back to the page</button>
          </div>
        ) : (
          <form ref={form} className="cn-form" onSubmit={submit} noValidate>
            <div className="cn-top mono"><span>A page from my notebook</span><span>{today}</span></div>
            <h2 id="cn-title" className="cn-hand">Dear {site.short},</h2>
            <label className="sr-only" htmlFor="cn-message">Your message</label>
            <textarea id="cn-message" name="message" rows={6} placeholder="I'm building something that has to stay up, and…" aria-invalid={!!errors.message} aria-describedby={errors.message ? "cn-message-err" : undefined} required />
            {err("message")}
            <div className="cn-sign">
              <div className="cn-field">
                <label htmlFor="cn-name" className="mono">Signed,</label>
                <input id="cn-name" name="name" autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? "cn-name-err" : undefined} required />
                {err("name")}
              </div>
              <div className="cn-field">
                <label htmlFor="cn-email" className="mono">Write back to</label>
                <input id="cn-email" name="email" type="email" autoComplete="email" inputMode="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? "cn-email-err" : undefined} required />
                {err("email")}
              </div>
            </div>
            {/* spam trap: hidden from people, filled in by bots */}
            {trap}
            {failNote}
            <div className="cn-foot">
              <a className="cn-direct mono" href={`mailto:${site.email}`} data-direct>or email {site.email}</a>
              <button type="submit" className="btn btn-solid cn-send" disabled={state === "sending" || state === "fold"}>
                {state === "sending" ? "Folding…" : <>Fold it &amp; send <span aria-hidden="true">✈</span></>}
              </button>
            </div>
          </form>
        )}
      </div>
      <svg className="cn-plane" viewBox="0 0 64 40" aria-hidden="true"><path d="M2 20 62 2 40 38 30 24Z" /><path d="M30 24 62 2" /></svg>
      </>)}
    </dialog>
  );
}
