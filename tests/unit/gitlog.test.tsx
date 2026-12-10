import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { GitLog } from "@/components/GitLog";
import { readCommits, type CommitLog } from "@/lib/commits";

const log: CommitLog = {
  user: "karthick1000", fetched: "2026-12-10T10:00:00Z",
  commits: [{ sha: "345d90c", repo: "Bottle-Moodi", message: "fix: make qty optional", date: "2026-08-27T12:02:16Z", url: "https://github.com/karthick1000/Bottle-Moodi/commit/345d90c" }],
};

describe("readCommits", () => {
  it("reads the saved file, and falls back to an empty log when it's missing or broken", () => {
    const dir = mkdtempSync(join(tmpdir(), "gl-"));
    const f = join(dir, "c.json");
    writeFileSync(f, JSON.stringify(log));
    expect(readCommits(f)).toEqual(log);
    writeFileSync(f, JSON.stringify({ user: "x" }));
    expect(readCommits(f)).toEqual({ user: "x", fetched: null, commits: [] });
    expect(readCommits(join(dir, "nope.json"))).toEqual({ user: "karthick1000", fetched: null, commits: [] });
  });
});

describe("GitLog", () => {
  it("the laptop opens a terminal listing the commits, each linking to GitHub; closing returns focus", () => {
    render(<GitLog log={log} tone="light" />);
    const btn = screen.getByRole("button", { name: /git log/ });
    fireEvent.click(btn);
    expect(btn).toHaveAttribute("aria-expanded", "true");
    const dlg = screen.getByRole("dialog", { name: /git log --oneline/ });
    expect(dlg).toHaveAttribute("open");
    expect(screen.getByRole("link", { name: "345d90c" })).toHaveAttribute("href", log.commits[0].url);
    expect(screen.getByText("fix: make qty optional")).toBeInTheDocument();
    expect(screen.getByText("27 Aug 2026")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /github.com\/karthick1000/ })).toHaveAttribute("href", "https://github.com/karthick1000");
    fireEvent.click(screen.getByRole("button", { name: "Close git log" }));
    expect(dlg).not.toHaveAttribute("open");
    expect(btn).toHaveFocus();
    fireEvent.click(btn);
    fireEvent.mouseDown(screen.getByText("fix: make qty optional"));
    expect(dlg).toHaveAttribute("open");
    fireEvent.mouseDown(dlg);
    expect(dlg).not.toHaveAttribute("open");
  });
  it("says so when GitHub couldn't be reached at build time", () => {
    render(<GitLog log={{ user: "karthick1000", fetched: null, commits: [] }} tone="dark" />);
    fireEvent.click(screen.getByRole("button", { name: /git log/ }));
    expect(screen.getByText(/couldn.t reach GitHub/)).toBeInTheDocument();
    expect(screen.queryByText(/as of/)).toBeNull();
  });
});
