import { describe, expect, it, vi, beforeEach } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { paintLens, LENS_R } from "@/lib/lens";
import { WordmarkLens } from "@/components/WordmarkLens";
import { FooterReveal, DiveReveal } from "@/components/FooterReveal";
import { RotatingWord, HOLD, Caret } from "@/components/RotatingWord";
import { ModeWave } from "@/components/ModeWave";
import { Cursor } from "@/components/Cursor";
import { StackCard } from "@/components/StackCard";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Room } from "@/components/Room";
import { hero, readNav, stack, readFooterNav, diveFooterNav } from "@/content/site";
import { intersect, setMedia } from "../setup";

vi.mock("@/components/FooterSignal", () => ({ FooterSignal: () => null }));
vi.mock("@/components/RippleMark", () => ({ RippleMark: () => null }));

const rect = (el: Element, r: Partial<DOMRect>) => vi.spyOn(el, "getBoundingClientRect").mockReturnValue({ left: 0, top: 0, right: 100, bottom: 20, width: 100, height: 20, x: 0, y: 0, toJSON() {}, ...r } as DOMRect);
const pointer = (type: string, init: Record<string, unknown>, target: EventTarget = window) => {
  const e = new Event(type, { bubbles: true }) as PointerEvent;
  Object.assign(e, init);
  act(() => { target.dispatchEvent(e); });
};

describe("paintLens", () => {
  it("clips the swapped-colour copy to a circle around the pointer, only near the name", () => {
    document.body.innerHTML = '<span class="wm-lens"></span>';
    const el = document.querySelector<HTMLElement>(".wm-lens")!;
    rect(el, { left: 10, top: 10, right: 110, bottom: 30 });
    paintLens(20, 15, LENS_R);
    expect(el.style.clipPath).toBe("circle(20px at 10px 5px)");
    paintLens(500, 500, LENS_R);
    expect(el.style.clipPath).toBe("");
    paintLens(20, 15, 0);
    expect(el.style.clipPath).toBe("");
  });
});

describe("WordmarkLens", () => {
  beforeEach(() => { document.body.innerHTML = '<a class="wordmark">karthi<span class="wm-lens"></span></a><p id="x"></p>'; });
  it("follows a mouse over the name when there is no dot cursor", () => {
    render(<WordmarkLens />);
    const lens = document.querySelector<HTMLElement>(".wm-lens")!;
    rect(lens, {});
    pointer("pointermove", { pointerType: "mouse", clientX: 5, clientY: 5 }, document.querySelector(".wordmark")!);
    expect(lens.style.clipPath).toContain("circle(20px");
    pointer("pointermove", { pointerType: "touch", clientX: 5, clientY: 5 }, document.getElementById("x")!);
    expect(lens.style.clipPath).toContain("circle"); // touch moves are ignored
    document.documentElement.classList.add("dot-cursor");
    pointer("pointermove", { pointerType: "mouse", clientX: 5, clientY: 5 }, document.getElementById("x")!);
    expect(lens.style.clipPath).toContain("circle"); // the dot cursor owns it then
  });
  it("shows briefly where a finger taps the name", () => {
    vi.useFakeTimers();
    render(<WordmarkLens />);
    const lens = document.querySelector<HTMLElement>(".wm-lens")!;
    rect(lens, {});
    pointer("pointerdown", { pointerType: "touch", clientX: 5, clientY: 5 }, document.getElementById("x")!);
    expect(lens.style.clipPath).toBe("");
    pointer("pointerdown", { pointerType: "mouse", clientX: 5, clientY: 5 }, document.querySelector(".wordmark")!);
    expect(lens.style.clipPath).toBe("");
    pointer("pointerdown", { pointerType: "touch", clientX: 5, clientY: 5 }, document.querySelector(".wordmark")!);
    expect(lens.style.clipPath).toContain("circle(26px");
    vi.advanceTimersByTime(800);
    expect(lens.style.clipPath).toBe("");
    vi.useRealTimers();
  });
});

describe("FooterReveal", () => {
  it("pins the footer under the page only when it fits", () => {
    document.body.innerHTML = '<main class="read-sheet"></main><footer class="foot" data-mode="read"></footer>';
    const foot = document.querySelector<HTMLElement>(".foot")!;
    Object.defineProperty(foot, "offsetHeight", { value: 300, configurable: true });
    Object.defineProperty(window, "innerHeight", { value: 800, configurable: true });
    const { unmount } = render(<FooterReveal />);
    expect(document.documentElement).toHaveAttribute("data-foot-reveal");
    Object.defineProperty(window, "innerHeight", { value: 300, configurable: true });
    fireEvent(window, new Event("resize"));
    expect(document.documentElement).not.toHaveAttribute("data-foot-reveal");
    unmount();
    document.body.innerHTML = "";
    render(<FooterReveal />); // no footer: nothing to do
    // a page that isn't a sheet never pins its footer (it would paint over the content)
    document.body.innerHTML = '<main></main><footer class="foot" data-mode="read"></footer>';
    Object.defineProperty(window, "innerHeight", { value: 800, configurable: true });
    render(<FooterReveal />);
    expect(document.documentElement).not.toHaveAttribute("data-foot-reveal");
  });
  it("the dive picks tail, foot or nothing", () => {
    document.body.innerHTML = '<div class="dive-tail"><footer class="foot"></footer></div>';
    const tail = document.querySelector<HTMLElement>(".dive-tail")!, foot = document.querySelector<HTMLElement>(".foot")!;
    Object.defineProperty(tail, "offsetHeight", { value: 600, configurable: true });
    Object.defineProperty(foot, "offsetHeight", { value: 300, configurable: true });
    Object.defineProperty(window, "innerHeight", { value: 800, configurable: true });
    const { unmount } = render(<DiveReveal />);
    expect(document.documentElement.dataset.diveReveal).toBe("tail");
    Object.defineProperty(window, "innerHeight", { value: 500, configurable: true });
    fireEvent(window, new Event("resize"));
    expect(document.documentElement.dataset.diveReveal).toBe("foot");
    Object.defineProperty(window, "innerHeight", { value: 200, configurable: true });
    fireEvent(window, new Event("resize"));
    expect(document.documentElement.dataset.diveReveal).toBeUndefined();
    unmount();
    document.body.innerHTML = "";
    render(<DiveReveal />);
  });
});

describe("RotatingWord", () => {
  it("screen readers get the first word; on screen it turns through the rest and wraps", () => {
    vi.useFakeTimers();
    const { container } = render(<RotatingWord />);
    expect(screen.getByText(`${hero.words[0]}.`)).toHaveClass("sr-only");
    const on = () => container.querySelector('[data-s="on"]')!.textContent;
    expect(on()).toBe(`${hero.words[0]}.`);
    act(() => { vi.advanceTimersByTime(HOLD * 2); });
    expect(on()).toBe(`${hero.words[0]}.`); // not on screen yet
    act(() => intersect(true));
    act(() => { vi.advanceTimersByTime(HOLD); });
    expect(on()).toBe(`${hero.words[1]}.`);
    expect(container.querySelector('[data-s="out"]')!.textContent).toBe(`${hero.words[0]}.`);
    Object.defineProperty(document, "hidden", { value: true, configurable: true });
    act(() => { document.dispatchEvent(new Event("visibilitychange")); vi.advanceTimersByTime(HOLD * 3); });
    expect(on()).toBe(`${hero.words[1]}.`); // paused in a hidden tab
    Object.defineProperty(document, "hidden", { value: false, configurable: true });
    act(() => { document.dispatchEvent(new Event("visibilitychange")); vi.advanceTimersByTime(HOLD * (hero.words.length - 1)); });
    expect(on()).toBe(`${hero.words[0]}.`);
    vi.useRealTimers();
  });
  it("holds still with reduced motion", () => {
    vi.useFakeTimers();
    setMedia("(prefers-reduced-motion: reduce)", true);
    const { container } = render(<RotatingWord words={["a", "b"]} />);
    act(() => intersect(true));
    act(() => { vi.advanceTimersByTime(HOLD * 2); });
    expect(container.querySelector('[data-s="on"]')!.textContent).toBe("a.");
    vi.useRealTimers();
  });
});

describe("ModeWave", () => {
  beforeEach(() => { document.body.innerHTML = ""; sessionStorage.clear(); history.replaceState(null, "", "/"); });
  const link = (href: string, attrs = "") => { document.body.insertAdjacentHTML("beforeend", `<a href="${href}" ${attrs}>go</a>`); return document.body.lastElementChild as HTMLElement; };

  it("covers the page in the other mode's colour before crossing over", () => {
    vi.useFakeTimers();
    const assign = vi.fn();
    const loc = window.location;
    render(<ModeWave />);
    const a = link("/dive/");
    vi.stubGlobal("location", { ...loc, origin: loc.origin, pathname: "/", get href() { return loc.href; }, set href(v: string) { assign(v); } });
    fireEvent.click(a);
    const wave = document.querySelector<HTMLElement>(".wave")!;
    expect(wave.dataset.color).toBe("ink");
    expect(sessionStorage.getItem("kp-wave")).toBe("ink");
    vi.advanceTimersByTime(800);
    expect(assign).toHaveBeenCalledWith(expect.stringContaining("/dive/"));
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });
  it("leaves same-mode, new-tab, file, modified and outside links alone", () => {
    render(<ModeWave />);
    for (const a of [link("/#work"), link("/dive/", 'target="_blank"'), link("/resume.pdf"), link("https://example.com/dive/"), link("/dive/", "download")]) {
      fireEvent.click(a);
    }
    fireEvent.click(link("/dive/"), { ctrlKey: true });
    fireEvent.click(document.body);
    expect(document.querySelector(".wave")).toBeNull();
  });
  it("washes away on arrival, and clears a wave restored by the back button", () => {
    vi.useFakeTimers();
    setMedia("(prefers-reduced-motion: reduce)", true);
    sessionStorage.setItem("kp-wave", "cream");
    render(<ModeWave />);
    const wave = document.querySelector<HTMLElement>(".wave")!;
    expect(wave.dataset.state).toBe("cover");
    expect(sessionStorage.getItem("kp-wave")).toBeNull();
    vi.advanceTimersByTime(500);
    expect(document.querySelector(".wave")).toBeNull();
    document.body.insertAdjacentHTML("beforeend", '<div class="wave"></div>');
    const ev = new Event("pageshow") as PageTransitionEvent;
    Object.defineProperty(ev, "persisted", { value: true });
    window.dispatchEvent(ev);
    expect(document.querySelector(".wave")).toBeNull();
    window.dispatchEvent(new Event("pageshow"));
    vi.useRealTimers();
  });
});

describe("Cursor", () => {
  it("is off on touch screens and with reduced motion", () => {
    render(<Cursor />);
    expect(document.documentElement).not.toHaveClass("dot-cursor");
  });
  it("trails a mouse, opens over links, hides over text fields, shrinks on press", () => {
    setMedia("(hover: hover) and (pointer: fine)", true);
    const frames: FrameRequestCallback[] = [];
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => { frames.push(cb); return frames.length; });
    vi.stubGlobal("cancelAnimationFrame", () => {});
    document.body.innerHTML = '<a id="l" class="wordmark">x</a><input id="i" /><p id="p"></p>';
    const { container, unmount } = render(<Cursor />);
    const dot = container.querySelector<HTMLElement>(".cursor")!;
    expect(document.documentElement).toHaveClass("dot-cursor");
    pointer("pointermove", { pointerType: "touch", clientX: 1, clientY: 1 });
    expect(dot.dataset.on).toBeUndefined();
    pointer("pointermove", { pointerType: "mouse", clientX: 50, clientY: 60 }, document.getElementById("l")!);
    expect(dot.dataset.hot).toBe("true");
    expect(dot.dataset.on).toBe("true");
    for (let k = 0; k < 400 && frames.length; k++) frames.shift()!(0);
    expect(dot.style.transform).toBe("translate3d(50px, 60px, 0px)");
    pointer("pointermove", { pointerType: "mouse", clientX: 80, clientY: 60 }, document.getElementById("i")!);
    expect(dot.dataset.on).toBe("false");
    pointer("pointermove", { pointerType: "mouse", clientX: 80, clientY: 60 }, document.getElementById("p")!);
    expect(dot.dataset.hot).toBe("false");
    pointer("pointerdown", {}); expect(dot.dataset.press).toBe("true");
    pointer("pointerup", {}); expect(dot.dataset.press).toBe("false");
    fireEvent(window, new Event("blur")); expect(dot.dataset.on).toBe("false");
    unmount();
    expect(document.documentElement).not.toHaveClass("dot-cursor");
    vi.unstubAllGlobals();
  });
});

describe("StackCard", () => {
  it("opens beside the card on wide screens, lists the stack, and tucks back on Esc with focus returned", () => {
    vi.useFakeTimers();
    render(<StackCard />);
    const stamp = screen.getByRole("button", { name: /my stack/ });
    const show = vi.spyOn(HTMLDialogElement.prototype, "show");
    fireEvent.click(stamp);
    expect(show).toHaveBeenCalled();
    expect(stamp).toHaveAttribute("aria-expanded", "true");
    const listed = [...document.querySelectorAll("#b-stack-card li")].map((li) => li.firstChild!.textContent);
    expect(listed).toEqual(stack.flatMap((g) => g.items.map((i) => i.name)));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(stamp).toHaveAttribute("aria-expanded", "false");
    expect(document.activeElement).toBe(stamp);
    act(() => { vi.advanceTimersByTime(400); });
    expect(document.getElementById("b-stack-card")).not.toHaveAttribute("open");
    vi.useRealTimers();
  });
  it("is a modal bottom sheet on phones; closes from the × , the stamp, a click outside and the cancel event", () => {
    setMedia("(max-width: 759px)", true);
    setMedia("(prefers-reduced-motion: reduce)", true);
    vi.useFakeTimers();
    render(<><StackCard /><p>outside</p></>);
    const stamp = screen.getByRole("button", { name: /my stack/ });
    const modal = vi.spyOn(HTMLDialogElement.prototype, "showModal");
    const dlg = document.getElementById("b-stack-card") as HTMLDialogElement;
    const tick = () => act(() => { vi.advanceTimersByTime(1); });

    fireEvent.click(stamp); expect(modal).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Close my stack", hidden: true })); tick();
    expect(dlg).not.toHaveAttribute("open");

    fireEvent.click(stamp); fireEvent.click(stamp); tick();
    expect(dlg).not.toHaveAttribute("open");

    fireEvent.click(stamp);
    rect(dlg, { left: 0, top: 500, right: 390, bottom: 844 });
    pointer("pointerdown", { clientX: 10, clientY: 600 }, dlg); // inside the sheet's box
    pointer("pointerdown", {}, dlg.querySelector("h4")!);
    pointer("pointerdown", {}, stamp);
    expect(stamp).toHaveAttribute("aria-expanded", "true");
    pointer("pointerdown", { clientX: 10, clientY: 100 }, dlg); // the backdrop
    tick();
    expect(dlg).not.toHaveAttribute("open");

    fireEvent.click(stamp);
    pointer("pointerdown", {}, screen.getByText("outside")); tick();
    expect(dlg).not.toHaveAttribute("open");

    fireEvent.click(stamp);
    fireEvent.keyDown(document, { key: "a" });
    fireEvent(dlg, new Event("cancel", { cancelable: true })); tick();
    expect(dlg).not.toHaveAttribute("open");
    vi.useRealTimers();
  });
});

describe("Nav", () => {
  it("lists the sections, adds Resume when there is one, and reacts to scroll", () => {
    document.body.innerHTML = '<div id="dive"></div>';
    rect(document.getElementById("dive")!, { bottom: 400 });
    const { container } = render(<Nav resume="/resume.pdf" />, { container: document.body.appendChild(document.createElement("div")) });
    const header = container.querySelector("header")!;
    for (const n of readNav) expect(screen.getAllByRole("link", { name: n.label, hidden: true }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: /Resume/, hidden: true })).toHaveLength(2);
    expect(header).toHaveAttribute("data-dark", "true");
    Object.defineProperty(window, "scrollY", { value: 200, configurable: true });
    fireEvent.scroll(window);
    expect(header).toHaveAttribute("data-scrolled", "true");
    Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
  });
  it("the phone menu opens, closes on a link, Esc, outside, and growing wide", () => {
    render(<><Nav /><p>page</p></>);
    const btn = screen.getByRole("button", { name: "Menu" });
    const panel = document.getElementById("nav-menu")!;
    const open = () => { fireEvent.click(screen.getByRole("button", { name: /menu/i })); expect(panel).toHaveAttribute("data-open", "true"); };
    open();
    expect(btn).toHaveAccessibleName("Close menu");
    fireEvent.click(panel.querySelector("a")!);
    expect(panel).toHaveAttribute("data-open", "false");
    open(); fireEvent.keyDown(document, { key: "Escape" });
    expect(panel).toHaveAttribute("data-open", "false");
    expect(document.activeElement).toBe(btn);
    open(); fireEvent.keyDown(document, { key: "x" }); pointer("pointerdown", {}, panel); pointer("pointerdown", {}, screen.getByText("page"));
    expect(panel).toHaveAttribute("data-open", "false");
    open(); act(() => setMedia("(min-width: 761px)", false)); expect(panel).toHaveAttribute("data-open", "true");
    act(() => setMedia("(min-width: 761px)", true)); expect(panel).toHaveAttribute("data-open", "false");
  });
});

describe("Footer and Room", () => {
  it("read mode footer links its sections and offers the dive", () => {
    render(<Footer mode="read" />);
    for (const n of readFooterNav) expect(screen.getByRole("link", { name: n.label })).toHaveAttribute("href", n.href);
    expect(screen.getByRole("link", { name: /Enter the dive/ })).toHaveAttribute("href", "/dive/");
  });
  it("a side room has its name, the way back, and the dive footer", () => {
    render(<Room name="Darkroom" tone="safelight"><p>inside</p></Room>);
    expect(screen.getByText(/Side room · Darkroom/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Back to the dive/ })).toHaveAttribute("href", "/dive/");
    for (const n of diveFooterNav) expect(screen.getAllByRole("link", { name: n.label }).length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: /Switch to read mode/ })).toHaveAttribute("href", "/");
  });
});

describe("Caret", () => {
  it("wraps only the first letter, so the line still reads as one", () => {
    const { container } = render(<p><Caret text="I build what" /></p>);
    expect(container.querySelector(".hero-caret")!.textContent).toBe("I");
    expect(container.textContent).toBe("I build what");
  });
});
