"use client";
import { useEffect, useRef, useState } from "react";
import { offClock, site } from "@/content/site";

// Small things for people who poke around. None of them block content or move focus:
// messages go to a polite live region that ignores the pointer, and reduced motion
// skips the flash and the film grain.
//
//   ↑↑↓↓←→←→ B A   film mode: the page turns black-and-white with grain (toggle)
//   type "photo"     a shutter click
//   type "quest"     loads a save slot from the games I've played
//   type "ping"      pong, with the real round trip to this site's server
//   the dive         click the chip ten times at depth 05
//   read mode        click the layer stack in the hero five times (with a link into the dive)
const KONAMI = ["arrowup", "arrowup", "arrowdown", "arrowdown", "arrowleft", "arrowright", "arrowleft", "arrowright", "b", "a"];
const WORDS = ["photo", "quest", "ping"];

export function EasterEggs() {
  const [msg, setMsg] = useState<{ text: string; id: number; link?: { href: string; label: string } } | null>(null);
  const hide = useRef(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const say = (text: string, link?: { href: string; label: string }) => {
      setMsg({ text, id: Date.now(), link });
      window.clearTimeout(hide.current);
      // a message with a link stays a little longer, so there's time to reach it
      hide.current = window.setTimeout(() => setMsg(null), link ? 7000 : 4200);
    };

    console.log(
      "%ckarthi.%c\n\nYou opened the console, so you're my kind of person.\nThis site is hand-built: Next.js, a procedural three.js scene, plain CSS. No template.\nThere are a few things hidden here. The Konami code is a good start.\n\n%s",
      "font: 700 28px system-ui; letter-spacing: -1px",
      "font: 13px ui-monospace, monospace",
      site.email ? `Say hi: ${site.email}` : ""
    );

    let keys: string[] = [];
    let typed = "";
    let slot = Math.floor(Math.random() * offClock.games.length);

    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (document.documentElement.classList.contains("gate-on") || document.documentElement.classList.contains("arcade-on")) return;
      if ((e.target as Element | null)?.closest?.("input, textarea, select, [contenteditable='true']")) return;
      const k = e.key.toLowerCase();

      keys = [...keys, k].slice(-KONAMI.length);
      if (keys.join() === KONAMI.join()) {
        keys = [];
        const on = document.documentElement.classList.toggle("film");
        say(on ? "Film mode. Shot on imaginary 35 mm. Enter the code again to develop back to colour." : "Back to colour.");
        return;
      }

      if (k.length !== 1) return;
      typed = (typed + k).slice(-8);
      const word = WORDS.find((w) => typed.endsWith(w));
      if (!word) return;
      typed = "";
      if (word === "photo") {
        if (!reduce) {
          const f = document.createElement("div");
          f.className = "egg-flash";
          document.body.appendChild(f);
          window.setTimeout(() => f.remove(), 600);
        }
        say("Click. Most of my frames are still in the darkroom, waiting to be developed.");
      } else if (word === "quest") {
        slot = (slot + 1) % offClock.games.length;
        say(`Loading save slot ${String(slot + 1).padStart(2, "0")} · ${offClock.games[slot]}`);
      } else if (word === "ping") {
        const t0 = performance.now();
        fetch(`/icon.svg?ping=${Date.now()}`, { cache: "no-store" })
          .then(() => say(`pong · ${Math.round(performance.now() - t0)} ms round trip to this site's server`))
          .catch(() => say("ping timed out. Even I can't keep everything up."));
      }
    };

    // click counters: the chip at the deepest layer of the dive, and the stack in read mode
    let chip = 0, stack = 0, chipT = 0, stackT = 0;
    const onClick = (e: MouseEvent) => {
      const t = e.target as Element | null;
      if (t?.closest?.(".world-stage, .world-ch")) {
        const atBottom = document.querySelector('.hud-depth [aria-current="step"]')?.textContent?.includes("05");
        if (!atBottom || t.closest("a, button")) return;
        window.clearTimeout(chipT);
        chipT = window.setTimeout(() => (chip = 0), 2500);
        if (++chip === 10) { chip = 0; say("Ten switches. A real chip does billions every second, and that's all it ever does."); }
      } else if (t?.closest?.(".stack")) {
        window.clearTimeout(stackT);
        stackT = window.setTimeout(() => (stack = 0), 2500);
        const s = document.querySelector<HTMLElement>(".stack");
        s?.setAttribute("data-poke", String(stack % 2));
        if (++stack === 5) { stack = 0; say("Five layers deep. The dive goes further.", { href: "/dive/", label: "Take the dive →" }); }
      }
    };

    window.addEventListener("keydown", onKey, true);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      document.removeEventListener("click", onClick);
      window.clearTimeout(hide.current);
    };
  }, []);

  const hold = () => window.clearTimeout(hide.current);
  const release = () => { window.clearTimeout(hide.current); hide.current = window.setTimeout(() => setMsg(null), 2500); };

  return (
    <div className="egg-toast mono" role="status" aria-live="polite" data-on={!!msg}>
      {msg && (
        // a message with a link holds still while the pointer or focus is on it, then leaves 2.5 s after
        <span key={msg.id} data-link={!!msg.link}
          onPointerEnter={msg.link ? hold : undefined} onPointerLeave={msg.link ? release : undefined}
          onFocus={msg.link ? hold : undefined} onBlur={msg.link ? release : undefined}>
          {msg.text}{msg.link && <> <a href={msg.link.href}>{msg.link.label}</a></>}
        </span>
      )}
    </div>
  );
}
