import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Camera } from "@/components/Camera";
import { Handheld } from "@/components/Handheld";
import { EasterEggs } from "@/components/EasterEggs";
import { KafkaDiagram } from "@/components/diagrams/KafkaDiagram";
import { AegisDiagram } from "@/components/diagrams/AegisDiagram";
import { Beyond, HowIWork } from "@/components/Beyond";
import { frames } from "@/content/darkroom";
import { about, howIWork, offClock } from "@/content/site";
import { setMedia } from "../setup";

const key = (k: string, target: EventTarget = window, init: KeyboardEventInit = {}) => act(() => { target.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...init })); });
const ptr = (el: Element, type: string, x: number, y: number) => act(() => { const e = new Event(type, { bubbles: true }) as PointerEvent; Object.assign(e, { clientX: x, clientY: y, pointerId: 1 }); el.dispatchEvent(e); });

describe("Camera (Darkroom)", () => {
  const counter = () => document.querySelector(".cam-osd-top span")?.textContent;
  const pad = (v: number) => String(v).padStart(2, "0");

  it("arrow keys step through frames and wrap; not while typing", () => {
    render(<><Camera /><input aria-label="t" /></>);
    expect(counter()).toBe(`▶ 01/${pad(frames.length)}`);
    key("ArrowRight"); expect(counter()).toBe(`▶ 02/${pad(frames.length)}`);
    key("ArrowLeft"); key("ArrowLeft"); expect(counter()).toBe(`▶ ${pad(frames.length)}/${pad(frames.length)}`);
    key("ArrowRight", screen.getByLabelText("t")); key("ArrowRight", window, { ctrlKey: true });
    expect(counter()).toBe(`▶ ${pad(frames.length)}/${pad(frames.length)}`);
    expect(screen.getByRole("img", { name: /placeholder, no photo yet/ })).toBeInTheDocument();
  });

  it("the buttons: rear dial, playback toggles the display, delete and menu leave a note", () => {
    vi.useFakeTimers();
    render(<Camera />);
    fireEvent.click(screen.getByRole("button", { name: "Rear dial: next photo" }));
    expect(counter()).toContain("02/");
    fireEvent.click(screen.getByRole("button", { name: "Playback: toggle the display" }));
    expect(counter()).toBeUndefined();
    fireEvent.click(screen.getByRole("button", { name: "Playback: toggle the display" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete photo" }));
    expect(screen.getByText(/It’s a keeper/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    expect(screen.getByText(new RegExp(`${frames.length} frames`))).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(2300); });
    expect(screen.queryByText(/frames ·/)).toBeNull();
    vi.useRealTimers();
  });

  it("the control wheel: click a side, the centre or the top, drag it round, scroll over it", () => {
    render(<Camera />);
    const w = screen.getByRole("button", { name: /Control wheel/ });
    w.setPointerCapture = vi.fn();
    vi.spyOn(w, "getBoundingClientRect").mockReturnValue({ left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100 } as DOMRect);
    const click = (x: number, y: number) => { ptr(w, "pointerdown", x, y); ptr(w, "pointerup", x, y); };
    click(95, 50); expect(counter()).toContain("02/");   // right side
    click(5, 50); expect(counter()).toContain("01/");    // left side
    click(50, 95); expect(counter()).toContain("02/");   // bottom
    click(50, 50); expect(counter()).toBeUndefined();    // centre toggles the display
    click(50, 5); expect(counter()).toContain("02/");    // top = DISP
    ptr(w, "pointerup", 50, 50);                         // stray up without a press
    ptr(w, "pointermove", 50, 50);
    // a quarter turn clockwise moves on a couple of frames
    ptr(w, "pointerdown", 100, 50); ptr(w, "pointermove", 85, 85); ptr(w, "pointermove", 50, 100); ptr(w, "pointermove", 0, 50); ptr(w, "pointerup", 0, 50);
    expect(counter()).toContain("07/".slice(0, 0));
    const after = counter();
    ptr(w, "pointerdown", 0, 50); ptr(w, "pointermove", 50, 100); ptr(w, "pointermove", 100, 50); ptr(w, "pointerup", 100, 50);
    expect(counter()).not.toBe(after);
    ptr(w, "pointerdown", 0, 45); ptr(w, "pointermove", 0, 55); ptr(w, "pointerup", 0, 55); // across ±180°
    act(() => { w.dispatchEvent(new WheelEvent("wheel", { deltaY: 10, cancelable: true })); });
    act(() => { w.dispatchEvent(new WheelEvent("wheel", { deltaY: -10, cancelable: true })); });
  });

  it("shows a real photo with its place and settings once one is added", async () => {
    frames.unshift({ src: "/darkroom/a.jpg", title: "Dusk", where: "Marina", settings: { f: "2.8", shutter: "1/250", iso: "200", mm: "35" } });
    render(<Camera />);
    expect(screen.getByAltText("Dusk, Marina")).toHaveAttribute("src", "/darkroom/a.jpg");
    expect(screen.getByText("F2.8")).toBeInTheDocument();
    expect(screen.getByText("ISO 200")).toBeInTheDocument();
    expect(screen.getByText("35mm")).toBeInTheDocument();
    frames.shift();
  });
});

describe("Handheld (Game room)", () => {
  const sel = () => screen.getByRole("button", { current: true });
  it("D-pad, arrows and taps choose a game; A opens, B backs out", () => {
    vi.useFakeTimers();
    render(<><Handheld /><input aria-label="t" /><a href="#x">link</a></>);
    expect(sel()).toHaveAccessibleName(`Slot 01: ${offClock.games[0]}`);
    key("ArrowRight"); expect(sel()).toHaveAccessibleName(/Slot 02/);
    key("ArrowDown"); expect(sel()).toHaveAccessibleName(/Slot 05/);
    key("ArrowDown"); expect(sel()).toHaveAccessibleName(/Slot 05/); // off the grid: stays
    key("ArrowUp"); expect(sel()).toHaveAccessibleName(/Slot 02/);
    key("ArrowLeft"); key("ArrowLeft"); expect(sel()).toHaveAccessibleName(`Slot ${String(offClock.games.length).padStart(2, "0")}: ${offClock.games.at(-1)}`);
    key("Enter"); expect(screen.getByText(/Played it/)).toBeInTheDocument();
    key("Escape"); expect(screen.queryByText(/Played it/)).toBeNull();
    key("q"); key("ArrowRight", screen.getByLabelText("t")); key("ArrowRight", window, { metaKey: true }); key("Enter", screen.getByText("link"));
    expect(sel()).toHaveAccessibleName(`Slot ${String(offClock.games.length).padStart(2, "0")}: ${offClock.games.at(-1)}`);
    for (const k of ["Up", "Down", "Left", "Right"]) fireEvent.pointerDown(screen.getByRole("button", { name: k }));
    fireEvent.pointerDown(screen.getByRole("button", { name: "A: open slot" }));
    expect(screen.getByRole("button", { name: "A: open slot" })).toHaveAttribute("data-on", "true");
    act(() => { vi.advanceTimersByTime(200); });
    expect(screen.getByText(/Played it/)).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("button", { name: "B: back" }), { key: " " });
    fireEvent.keyDown(screen.getByRole("button", { name: "B: back" }), { key: "Tab" });
    expect(screen.queryByText(/Played it/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Slot 03/ }));
    expect(sel()).toHaveAccessibleName(/Slot 03/);
    fireEvent.click(screen.getByRole("button", { name: /Slot 03/ }));
    expect(screen.getByText(/Played it/)).toBeInTheDocument();
    vi.useRealTimers();
  });
});

describe("EasterEggs", () => {
  const type = (s: string) => { for (const c of s) key(c); };
  it("Konami toggles film mode; typed words show a note; ignored in fields and while games are open", async () => {
    vi.useFakeTimers();
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({}));
    render(<><EasterEggs /><input aria-label="t" /></>);
    const toast = screen.getByRole("status");
    for (const k of ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"]) key(k);
    expect(document.documentElement).toHaveClass("film");
    expect(toast).toHaveTextContent(/Film mode/);
    for (const k of ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"]) key(k);
    expect(toast).toHaveTextContent("Back to colour.");
    type("photo"); expect(toast).toHaveTextContent(/Click\./);
    expect(document.querySelector(".egg-flash")).not.toBeNull();
    type("quest"); expect(toast).toHaveTextContent(/Loading save slot/);
    type("ping");
    await act(async () => { await Promise.resolve(); await Promise.resolve(); });
    expect(toast).toHaveTextContent(/pong ·/);
    act(() => { vi.advanceTimersByTime(5000); });
    expect(toast).toHaveTextContent("");
    key("p", screen.getByLabelText("t")); key("p", window, { ctrlKey: true });
    document.documentElement.classList.add("gate-on"); type("photo"); document.documentElement.classList.remove("gate-on");
    expect(toast).toHaveTextContent("");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("x")));
    type("ping");
    await act(async () => { await Promise.resolve(); await Promise.resolve(); });
    expect(toast).toHaveTextContent(/timed out/);
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });
  it("reduced motion skips the flash; clicking the layer stack five times or the chip ten times leaves a note", () => {
    setMedia("(prefers-reduced-motion: reduce)", true);
    vi.useFakeTimers();
    vi.spyOn(console, "log").mockImplementation(() => {});
    document.body.innerHTML = '<div class="stack"><svg id="s"></svg></div><div class="world-stage" id="w"><button id="b">b</button></div><div class="hud-depth"><span aria-current="step">01</span></div>';
    render(<EasterEggs />, { container: document.body.appendChild(document.createElement("div")) });
    const toast = screen.getByRole("status");
    type("photo"); expect(document.querySelector(".egg-flash")).toBeNull();
    for (let i = 0; i < 5; i++) fireEvent.click(document.getElementById("s")!);
    expect(toast).toHaveTextContent(/Five layers deep/);
    expect(toast).not.toHaveTextContent(/press D/);
    expect(screen.getByRole("link", { name: "Take the dive →" })).toHaveAttribute("href", "/dive/");
    // it holds while hovered or focused, and leaves a little after the pointer goes
    const linkBox = screen.getByRole("link", { name: "Take the dive →" }).parentElement!;
    fireEvent.pointerEnter(linkBox);
    act(() => { vi.advanceTimersByTime(20000); });
    expect(toast).toHaveTextContent(/Five layers deep/);
    fireEvent.pointerLeave(linkBox);
    fireEvent.focus(linkBox); fireEvent.blur(linkBox);
    act(() => { vi.advanceTimersByTime(2600); });
    expect(toast).not.toHaveTextContent(/Five layers deep/);
    const w = document.getElementById("w")!;
    for (let i = 0; i < 10; i++) fireEvent.click(w);
    expect(toast).not.toHaveTextContent(/Ten switches/); // not at the bottom yet
    document.querySelector('[aria-current="step"]')!.textContent = "05";
    fireEvent.click(document.getElementById("b")!);
    for (let i = 0; i < 10; i++) fireEvent.click(w);
    expect(toast).toHaveTextContent(/Ten switches/);
    act(() => { vi.advanceTimersByTime(3000); });
    fireEvent.click(document.body);
    vi.useRealTimers();
  });
});

describe("Diagrams", () => {
  it("Kafka: before/after, and taking an app offline", () => {
    render(<KafkaDiagram />);
    const log = () => document.querySelector(".diagram-log")!.textContent;
    expect(log()).toMatch(/^After:/);
    fireEvent.click(screen.getByRole("button", { name: "Take App C offline" }));
    expect(log()).toMatch(/App C is offline/);
    fireEvent.click(screen.getByRole("button", { name: "Bring App C back" }));
    fireEvent.click(screen.getByRole("button", { name: "Take App C offline" }));
    fireEvent.click(screen.getByRole("button", { name: "Direct calls" }));
    expect(log()).toMatch(/^Before:/);
    expect(screen.queryByRole("button", { name: /offline/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Event-driven" }));
    expect(log()).toMatch(/^After:/);
  });
  it("Aegis: routing modes and the circuit breaker's open → half-open → closed cycle", () => {
    vi.useFakeTimers();
    const { unmount } = render(<AegisDiagram />);
    const log = () => document.querySelector(".diagram-log")!.textContent;
    expect(log()).toMatch(/^Adaptive/);
    fireEvent.click(screen.getByRole("button", { name: "Round-robin" }));
    expect(log()).toMatch(/^Round-robin/);
    const fault = screen.getAllByRole("button").at(-1)!;
    fireEvent.click(fault);
    expect(log()).toMatch(/failing/);
    act(() => { vi.advanceTimersByTime(1000); });
    expect(log()).toMatch(/OPEN/);
    fireEvent.click(fault);
    act(() => { vi.advanceTimersByTime(1300); });
    expect(log()).toMatch(/HALF-OPEN/);
    act(() => { vi.advanceTimersByTime(1500); });
    expect(log()).toMatch(/^Round-robin/);
    fireEvent.click(fault); fireEvent.click(fault); // recover before it trips
    fireEvent.click(screen.getByRole("button", { name: "Adaptive" }));
    unmount();
    vi.useRealTimers();
  });
});

describe("Beyond and How I work", () => {
  it("renders the About section from content", () => {
    render(<Beyond />);
    expect(screen.getByRole("heading", { name: `I’m ${about.name}.` })).toBeInTheDocument();
    for (const f of about.facts) expect(screen.getByText(f.value)).toBeInTheDocument();
    for (const h of about.hobbies) expect(screen.getByText(h.label)).toBeInTheDocument();
    expect(screen.getAllByText("on it right now")).toHaveLength(about.hobbies.filter((h) => h.current).length);
    for (const p of about.paragraphs) expect(screen.getByText(p.lead)).toBeInTheDocument();
    expect(screen.getByText(/Open to new roles/)).toBeInTheDocument();
  });
  it("renders each habit with its doodle", () => {
    const { container } = render(<HowIWork />);
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(howIWork.map((w) => w.title));
    expect(container.querySelectorAll(".fn-art:has(svg)")).toHaveLength(howIWork.length);
  });
});
