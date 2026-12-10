// Runs before every build (npm "prebuild"): fetches my latest public commits from GitHub and saves them to
// lib/generated/commits.json, which the footer's `git log` reads. Only public data from public, non-fork repos.
// Set GITHUB_TOKEN to lift the API's rate limit; without one it still works for a few builds an hour.
// If GitHub can't be reached, the last saved file is kept (or an empty list), so the build never fails here.
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const USER = "karthick1000";
const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "lib", "generated", "commits.json");
const headers = { Accept: "application/vnd.github+json", "User-Agent": "portfolio-build", ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}) };
const get = async (path) => {
  const res = await fetch(`https://api.github.com${path}`, { headers, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`${res.status} ${path}`);
  return res.json();
};

try {
  const repos = (await get(`/users/${USER}/repos?sort=pushed&per_page=20&type=owner`)).filter((r) => !r.fork && !r.private && !r.archived).slice(0, 6);
  const lists = await Promise.all(repos.map((r) => get(`/repos/${r.full_name}/commits?author=${USER}&per_page=12`).catch(() => [])));
  const commits = lists.flat()
    .map((c, i) => ({ c, repo: repos.find((r) => c.html_url.includes(`/${r.full_name}/`))?.name ?? "" }))
    .filter(({ c }) => c.commit.message && !/^Merge (pull request|branch)/.test(c.commit.message) && c.parents?.length < 2)
    .map(({ c, repo }) => ({ sha: c.sha.slice(0, 7), repo, message: c.commit.message.split("\n")[0].slice(0, 90), date: c.commit.author.date, url: c.html_url }))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 12);
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, JSON.stringify({ user: USER, fetched: new Date().toISOString(), commits }, null, 2));
  console.log(`git log: saved ${commits.length} public commits`);
} catch (e) {
  console.warn(`git log: couldn't reach GitHub (${e.message}); ${existsSync(OUT) ? "keeping the last saved list" : "showing an empty log"}`);
}
