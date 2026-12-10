import fs from "node:fs";
import path from "node:path";

// My latest public GitHub commits, saved at build time by scripts/fetch-commits.mjs. Read on the server only.
export type Commit = { sha: string; repo: string; message: string; date: string; url: string };
export type CommitLog = { user: string; fetched: string | null; commits: Commit[] };

export function readCommits(file = path.join(process.cwd(), "lib", "generated", "commits.json")): CommitLog {
  try {
    const j = JSON.parse(fs.readFileSync(file, "utf8"));
    return { user: String(j.user), fetched: j.fetched ?? null, commits: Array.isArray(j.commits) ? j.commits : [] };
  } catch {
    return { user: "karthick1000", fetched: null, commits: [] };
  }
}
