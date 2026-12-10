import { describe, expect, it, vi, beforeEach } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WorkRail } from "@/components/WorkRail";
import { LensProvider, LensKeys } from "@/components/Lens";
import { projects } from "@/content/projects";
import { isWork, lenses, site } from "@/content/site";
import { setMedia } from "../setup";

const PIN = "(min-width: 900px) and (min-aspect-ratio: 1/1) and (prefers-reduced-motion: no-preference) and (pointer: fine)";
const rail = (group: "work" | "projects" = "projects") =>
  render(<LensProvider><LensKeys /><WorkRail group={group} eyebrow="Projects" titleId="t" title="Things" /></LensProvider>);
const titles = () => screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
const order = (id: string, work: boolean) => lenses.find((l) => l.id === id)!.order.filter((s) => isWork(s) === work).map((s) => projects.find((p) => p.slug === s)!.name);

describe("WorkRail", () => {
  beforeEach(() => history.replaceState(null, "", "/"));

  it("shows the group's cards in the lens's order, and re-orders when the lens changes", () => {
    rail("projects");
    expect(titles()).toEqual(order("all", false));
    fireEvent.click(screen.getByRole("button", { name: "ML" }));
    expect(titles()).toEqual(order("ml", false));
    const first = projects.find((p) => p.name === order("ml", false)[0])!;
    expect(screen.getAllByRole("link")[0]).toHaveAttribute("href", `/work/${first.slug}/`);
  });

  it("every card says its status in words and keeps its metric's scope", () => {
    rail("work");
    for (const name of order("all", true)) {
      const p = projects.find((x) => x.name === name)!;
      const m = p.metric ?? p.outcome;
      if (m) expect(screen.getByText(m.scope)).toBeInTheDocument();
    }
    expect(titles()).toEqual(order("all", true));
  });

  it("a card click forgets the dive's back spot", () => {
    sessionStorage.setItem("kp-back", "x");
    rail();
    fireEvent.click(screen.getAllByRole("link")[0]);
    expect(sessionStorage.getItem("kp-back")).toBeNull();
  });

  it("swipe row: the arrows scroll the track and the counter follows", () => {
    const { container } = rail();
    const track = container.querySelector<HTMLElement>(".rail-track")!;
    track.scrollBy = vi.fn();
    Object.defineProperty(track.children[0], "offsetWidth", { value: 340 });
    fireEvent.click(screen.getByRole("button", { name: "Next in Projects" }));
    expect(track.scrollBy).toHaveBeenCalledWith({ left: 364, behavior: "smooth" });
    fireEvent.click(screen.getByRole("button", { name: "Previous in Projects" }));
    expect(track.scrollBy).toHaveBeenLastCalledWith({ left: -364, behavior: "smooth" });
    Object.defineProperty(track, "scrollWidth", { value: 2000, configurable: true });
    Object.defineProperty(track, "clientWidth", { value: 500, configurable: true });
    track.scrollLeft = 1500;
    fireEvent.scroll(track);
    const n = order("all", false).length;
    expect(container.querySelector(".rail-meta .mono")!.textContent).toBe(`${String(n).padStart(2, "0")} / ${String(n).padStart(2, "0")}`);
    expect(container.querySelector<HTMLElement>(".trace i")!.style.width).toBe("100%");
  });

  it("pinned on wide desktops: vertical scroll moves the cards, arrows scroll the page, focus keeps a card in view", () => {
    setMedia(PIN, true);
    Object.defineProperty(window, "innerWidth", { value: 1200, configurable: true });
    Object.defineProperty(window, "innerHeight", { value: 800, configurable: true });
    const proto = HTMLElement.prototype;
    const sw = Object.getOwnPropertyDescriptor(proto, "scrollWidth");
    Object.defineProperty(proto, "scrollWidth", { configurable: true, get() { return (this as HTMLElement).classList.contains("rail-track") ? 2400 : 0; } });
    window.scrollBy = vi.fn() as never;
    const { container } = rail();
    const outer = container.querySelector<HTMLElement>(".rail-outer")!;
    expect(outer.dataset.pin).toBe("true");
    expect(outer.style.height).toBe(`${64 + 1200}px`);
    vi.spyOn(outer, "getBoundingClientRect").mockReturnValue({ top: -1136 } as DOMRect);
    fireEvent.scroll(window);
    const track = container.querySelector<HTMLElement>(".rail-track")!;
    expect(track.style.transform).toBe("translate3d(-1200px, 0px, 0px)");
    Object.defineProperty(track.children[0], "offsetWidth", { value: 340 });
    fireEvent.click(screen.getByRole("button", { name: "Next in Projects" }));
    expect(window.scrollBy).toHaveBeenCalledWith({ top: 364, behavior: "smooth" });
    fireEvent.focusIn(track.children[1]);
    expect(window.scrollTo).toHaveBeenCalled();
    fireEvent.focusIn(track);
    fireEvent(window, new Event("resize"));
    if (sw) Object.defineProperty(proto, "scrollWidth", sw);
  });

  it("drops the carousel for a plain grid once every card fits", () => {
    setMedia(PIN, true);
    const { container } = rail("work");
    const n = order("all", true).length;
    const style = container.querySelector("style")!.textContent!;
    const at = Number(/min-width: (\d+)px/.exec(style)![1]);
    act(() => setMedia(`(min-width: ${at}px)`, true));
    const outer = container.querySelector<HTMLElement>(".rail-outer")!;
    expect(outer.dataset.fit).toBe("true");
    expect(outer.dataset.pin).toBe("false");
    expect(style).toContain(`repeat(${n}, minmax(0, 1fr))`);
    act(() => setMedia(PIN, false));
  });
});

// The contact note. Web3Forms is mocked: nothing leaves the test.
describe("ContactNote", () => {
  async function load(key: string) {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_WEB3FORMS_KEY", key);
    const { ContactNote } = await import("@/components/ContactNote");
    vi.unstubAllEnvs();
    return ContactNote;
  }
  const raf = () => vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => setTimeout(() => cb(0), 0));

  async function openAndFill(user: ReturnType<typeof userEvent.setup>, msg = "I'm building something that has to stay up.", name = "Dana", email = "dana@example.com") {
    fireEvent.click(screen.getByRole("link", { name: "Email me" }));
    const dlg = await screen.findByRole("dialog");
    if (msg) await user.type(screen.getByLabelText("Your message"), msg);
    if (name) await user.type(screen.getByLabelText(/Signed,|From/), name);
    if (email) await user.type(screen.getByLabelText(/Write back to|Reply to/), email);
    return dlg;
  }

  it("any mail link opens the note; it checks the fields and focuses the first problem", async () => {
    raf();
    const ContactNote = await load("test-key");
    const user = userEvent.setup();
    render(<><a href={`mailto:${site.email}`}>Email me</a><a href="/x" data-contact>Talk</a><ContactNote /></>);
    const dlg = await openAndFill(user, "short", "", "nope");
    expect(document.documentElement).toHaveClass("cn-open");
    fireEvent.click(screen.getByRole("button", { name: /Fold it/ }));
    expect(screen.getByLabelText("Your message")).toHaveFocus();
    expect(screen.getByText(/at least a sentence/)).toBeInTheDocument();
    expect(screen.getByText(/Sign it with your name/)).toBeInTheDocument();
    expect(screen.getByText(/email address to write back/)).toBeInTheDocument();
    expect(screen.getByLabelText("Your message")).toHaveAttribute("aria-invalid", "true");
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(dlg).not.toHaveAttribute("open");
    expect(document.documentElement).not.toHaveClass("cn-open");
    fireEvent.click(screen.getByText("Talk"));
    expect(dlg).toHaveAttribute("open");
    fireEvent.mouseDown(dlg);
    expect(dlg).not.toHaveAttribute("open");
    // modifier clicks and direct links are left alone
    fireEvent.click(screen.getByText("Talk"), { metaKey: true });
    expect(dlg).not.toHaveAttribute("open");
    vi.unstubAllGlobals();
  });

  it("sends through Web3Forms, folds, and shows who I'll reply to", async () => {
    raf();
    const ContactNote = await load("test-key");
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ success: true }) });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<><a href={`mailto:${site.email}`}>Email me</a><ContactNote /></>);
    const dlg = await openAndFill(user);
    fireEvent.click(screen.getByRole("button", { name: /Fold it/ }));
    await waitFor(() => expect(dlg).toHaveAttribute("data-state", "fold"));
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.web3forms.com/submit");
    const body = init.body as FormData;
    expect(body.get("access_key")).toBe("test-key");
    expect(body.get("email")).toBe("dana@example.com");
    expect(body.get("message")).toMatch(/stay up/);
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("dana@example.com"), { timeout: 3000 });
    fireEvent.click(screen.getByRole("button", { name: "Back to the page" }));
    expect(dlg).not.toHaveAttribute("open");
    fireEvent.click(screen.getByRole("link", { name: "Email me" }));
    expect(dlg).toHaveAttribute("data-state", "write"); // a fresh page next time
    vi.unstubAllGlobals();
  });

  it("reduced motion skips the fold", async () => {
    raf();
    setMedia("(prefers-reduced-motion: reduce)", true);
    const ContactNote = await load("test-key");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) }));
    const user = userEvent.setup();
    render(<><a href={`mailto:${site.email}`}>Email me</a><ContactNote /></>);
    const dlg = await openAndFill(user);
    fireEvent.click(screen.getByRole("button", { name: /Fold it/ }));
    await waitFor(() => expect(dlg).toHaveAttribute("data-state", "sent"));
    vi.unstubAllGlobals();
  });

  it("a failed send says so and offers a direct email with the note filled in", async () => {
    raf();
    const ContactNote = await load("test-key");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, json: async () => { throw new Error("x"); } }));
    const user = userEvent.setup();
    render(<><a href={`mailto:${site.email}`}>Email me</a><ContactNote /></>);
    await openAndFill(user);
    fireEvent.click(screen.getByRole("button", { name: /Fold it/ }));
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("That didn't send");
    expect(screen.getByRole("link", { name: "email it to me directly" }).getAttribute("href")).toMatch(/^mailto:.*subject=Hello%20from%20Dana/);
    vi.unstubAllGlobals();
  });

  it("without a key it hands the note to the mail app", async () => {
    raf();
    const ContactNote = await load("");
    const user = userEvent.setup();
    render(<><a href={`mailto:${site.email}`}>Email me</a><ContactNote /></>);
    const loc = window.location;
    let went = "";
    vi.stubGlobal("location", { ...loc, pathname: "/", set href(v: string) { went = v; }, get href() { return loc.href; } });
    await openAndFill(user);
    fireEvent.click(screen.getByRole("button", { name: /Fold it/ }));
    expect(went).toMatch(/^mailto:/);
    expect(await screen.findByRole("alert")).toHaveTextContent("Your mail app should have opened");
    vi.unstubAllGlobals();
  });

  it("the spam trap pretends to send", async () => {
    raf();
    const ContactNote = await load("test-key");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<><a href={`mailto:${site.email}`}>Email me</a><ContactNote /></>);
    const dlg = await openAndFill(user);
    (dlg.querySelector('[name="botcheck"]') as HTMLInputElement).checked = true;
    fireEvent.click(screen.getByRole("button", { name: /Fold it/ }));
    expect(dlg).toHaveAttribute("data-state", "sent");
    expect(fetchMock).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it("in the dive it's a tablet mail app that starts at the name field", async () => {
    raf();
    history.replaceState(null, "", "/dive/");
    const ContactNote = await load("test-key");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ success: true }) }));
    const user = userEvent.setup();
    render(<><a href={`mailto:${site.email}`}>Email me</a><ContactNote /></>);
    fireEvent.click(screen.getByRole("link", { name: "Email me" }));
    const dlg = await screen.findByRole("dialog");
    expect(dlg).toHaveAttribute("data-skin", "tablet");
    await waitFor(() => expect(screen.getByLabelText("From")).toHaveFocus());
    expect(screen.getByText(site.name, { exact: false })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Send/ }));
    expect(screen.getByText("Add your name.")).toBeInTheDocument();
    await user.type(screen.getByLabelText("From"), "Dana");
    await user.type(screen.getByLabelText("Reply to"), "dana@example.com");
    await user.type(screen.getByLabelText("Your message"), "Hello there, a whole sentence.");
    fireEvent.click(screen.getByRole("button", { name: /Send/ }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "Sent" })).toBeInTheDocument(), { timeout: 3000 });
    fireEvent.click(screen.getByRole("button", { name: "Back to the dive" }));
    fireEvent.click(screen.getByRole("link", { name: "Email me" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(dlg).not.toHaveAttribute("open");
    history.replaceState(null, "", "/");
    vi.unstubAllGlobals();
  });
});
