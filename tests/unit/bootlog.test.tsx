import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { BootLog, type BootStep, SKIP, MIN_ON, LEAVE } from "@/components/BootLog";

const steps = (s: BootStep["state"][]): BootStep[] => ["fonts", "mount", "shaders", "gpu"].map((k, i) => ({ key: k, label: `step ${k}`, state: s[i] }));
// small steps, so effects scheduled by one step get their timers run by the next
const tick = (ms: number) => { for (let t = 0; t < ms; t += 20) act(() => { vi.advanceTimersByTime(Math.min(20, ms - t)); }); };

describe("BootLog", () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "performance"] }));
  afterEach(() => vi.useRealTimers());

  it("never appears when everything is ready before the skip window", () => {
    const { rerender } = render(<BootLog steps={steps(["wait", "wait", "wait", "wait"])} />);
    tick(SKIP / 2);
    rerender(<BootLog steps={steps(["ok", "ok", "ok", "ok"])} />);
    tick(SKIP * 3);
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("prints each line only once its step is ok, ends on ready, then fades away", () => {
    const { rerender } = render(<BootLog steps={steps(["wait", "wait", "wait", "wait"])} />);
    tick(SKIP + 10);
    const box = screen.getByRole("status");
    expect(box).toHaveAttribute("aria-busy", "true");
    tick(400);
    expect(box.querySelectorAll("li")).toHaveLength(1);
    expect(screen.getByLabelText("working")).toBeInTheDocument();
    rerender(<BootLog steps={steps(["ok", "ok", "wait", "wait"])} />);
    tick(1000);
    expect(box.querySelectorAll("li")).toHaveLength(3);
    rerender(<BootLog steps={steps(["ok", "ok", "ok", "skip"])} />);
    tick(1000);
    expect(screen.getByText("skipped")).toBeInTheDocument();
    expect(screen.getByText(/ready/)).toBeInTheDocument();
    tick(MIN_ON);
    expect(box).toHaveAttribute("data-phase", "leave");
    tick(LEAVE + 10);
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("stays at least the minimum time once it has appeared", () => {
    const { rerender } = render(<BootLog steps={steps(["wait", "ok", "ok", "ok"])} />);
    tick(SKIP + 10);
    rerender(<BootLog steps={steps(["ok", "ok", "ok", "ok"])} />);
    tick(MIN_ON - 300);
    expect(screen.getByRole("status")).not.toHaveAttribute("data-phase", "leave");
    tick(2000);
    expect(screen.queryByRole("status")).toBeNull();
  });
});
