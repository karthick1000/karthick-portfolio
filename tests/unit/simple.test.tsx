import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Badge } from "@/components/Badge";
import { HeroStack } from "@/components/HeroStack";
import { ReadRedirect } from "@/components/ReadRedirect";
import { Reveal } from "@/components/Reveal";
import { BackLink } from "@/components/BackLink";
import { BulbFlicker } from "@/components/BulbFlicker";
import { LensProvider, LensKeys, LensLine } from "@/components/Lens";
import { depths, lenses } from "@/content/site";
import { intersect, setMedia } from "../setup";

describe("Badge", () => {
  it("names the status in words and by shape class", () => {
    render(<><Badge kind="production" /><Badge kind="learning" /><Badge kind="custom" /></>);
    expect(screen.getByText("Production").parentElement).toHaveClass("badge-production");
    expect(screen.getByText("In progress")).toBeInTheDocument();
    expect(screen.getByText("custom")).toBeInTheDocument();
  });
});

describe("HeroStack", () => {
  it("lists every dive layer", () => {
    render(<HeroStack />);
    for (const d of depths) expect(screen.getByText(d.nav)).toBeInTheDocument();
    expect(screen.getByRole("figure")).toHaveAccessibleName(/five layers/);
  });
});

describe("ReadRedirect", () => {
  it("replaces /read with the home page, keeping query and hash", () => {
    const replace = vi.fn();
    vi.stubGlobal("location", { ...window.location, search: "?lens=ml", hash: "#work", replace });
    render(<ReadRedirect />);
    expect(replace).toHaveBeenCalledWith("/?lens=ml#work");
    vi.unstubAllGlobals();
  });
});

describe("Reveal", () => {
  it("marks html as scripted and reveals elements as they scroll in", () => {
    document.body.innerHTML = '<div class="reveal" id="a"></div>';
    render(<Reveal />);
    expect(document.documentElement).toHaveClass("js");
    act(() => intersect(false));
    expect(document.getElementById("a")!.dataset.in).toBeUndefined();
    act(() => intersect(true));
    expect(document.getElementById("a")!.dataset.in).toBe("true");
  });
});

describe("BackLink", () => {
  const ref = (url: string) => Object.defineProperty(document, "referrer", { value: url, configurable: true });
  it("defaults to read mode's work or projects", () => {
    ref("");
    const { rerender } = render(<BackLink />);
    expect(screen.getByRole("link")).toHaveAttribute("href", "/#work");
    rerender(<BackLink project />);
    expect(screen.getByRole("link")).toHaveTextContent("All projects");
  });
  it("goes back to the dive spot the visitor left", () => {
    ref("");
    sessionStorage.setItem("kp-back", JSON.stringify({ href: "/dive/#d-03", label: "Back to the dive", path: "/dive/" }));
    render(<BackLink />);
    expect(screen.getByRole("link")).toHaveAttribute("href", "/dive/#d-03");
    sessionStorage.clear();
  });
  it("prefers read mode when the visitor came straight from it, even with an old dive spot stored", () => {
    ref(location.origin + "/");
    sessionStorage.setItem("kp-back", JSON.stringify({ href: "/dive/", label: "dive", path: "/dive/" }));
    render(<BackLink />);
    expect(screen.getByRole("link")).toHaveAttribute("href", "/#work");
    sessionStorage.clear();
  });
  it("uses history.back when the previous page is the target, so scroll comes back", () => {
    ref(location.origin + "/");
    const back = vi.spyOn(history, "back").mockImplementation(() => {});
    Object.defineProperty(history, "length", { value: 3, configurable: true });
    render(<BackLink />);
    fireEvent.click(screen.getByRole("link"));
    expect(back).toHaveBeenCalled();
    back.mockClear();
    fireEvent.click(screen.getByRole("link"), { ctrlKey: true });
    expect(back).not.toHaveBeenCalled();
  });
  it("ignores a broken stored value or referrer", () => {
    ref("not a url");
    render(<BackLink />);
    fireEvent.click(screen.getByRole("link"));
    expect(screen.getByRole("link")).toHaveAttribute("href", "/#work");
  });
});

describe("BulbFlicker", () => {
  it("flickers while scrolling once lit, at most every ~0.9 s", () => {
    vi.useFakeTimers();
    vi.spyOn(Math, "random").mockReturnValue(0.1);
    const fig = document.createElement("figure");
    fig.className = "b-portrait";
    document.body.appendChild(fig);
    render(<BulbFlicker />, { container: fig });
    fireEvent.scroll(window);
    expect(fig.dataset.flick).toBeUndefined(); // not on screen yet
    act(() => intersect(true));
    fig.dataset.in = "true";
    vi.spyOn(performance, "now").mockReturnValue(5000);
    fireEvent.scroll(window);
    expect(fig.dataset.flick).toBe("");
    act(() => { vi.advanceTimersByTime(20); });
    expect(fig.dataset.flick).toBe("1");
    fireEvent.scroll(window); // too soon
    expect(fig.dataset.flick).toBe("1");
    vi.useRealTimers();
    fig.remove();
  });
  it("does nothing with reduced motion or outside a portrait", () => {
    setMedia("(prefers-reduced-motion: reduce)", true);
    const fig = document.createElement("figure"); fig.className = "b-portrait"; document.body.appendChild(fig);
    render(<BulbFlicker />, { container: fig });
    fireEvent.scroll(window);
    expect(fig.dataset.flick).toBeUndefined();
    fig.remove();
    render(<BulbFlicker />);
  });
});

describe("Lens", () => {
  it("switches the line and the URL, and reads ?lens= on load", () => {
    history.replaceState(null, "", "/?lens=ml");
    render(<LensProvider><LensLine /><LensKeys /></LensProvider>);
    const ml = lenses.find((l) => l.id === "ml")!;
    expect(screen.getByText(ml.line)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "SWE" }));
    expect(location.search).toBe("?lens=swe");
    expect(screen.getByRole("button", { name: "SWE" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "All" }));
    expect(location.search).toBe("");
  });
  it("ignores an unknown ?lens=", () => {
    history.replaceState(null, "", "/?lens=nope");
    render(<LensProvider><LensLine /></LensProvider>);
    expect(screen.getByText(lenses.find((l) => l.id === "all")!.line)).toBeInTheDocument();
    history.replaceState(null, "", "/");
  });
});
