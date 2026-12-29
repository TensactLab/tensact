import { supabaseSelect } from "@/lib/supabase";
import { GITHUB } from "@/config/site";

export interface RepoShare { org: string; name: string; url: string; contributions: number }
/** A commit. For a private repository only `private` and `date` are filled; no name, link, hash or message ever leaves the server. */
export interface CommitInfo { sha: string; message: string; date: string; repo: string; org: string; url: string; private?: boolean }
export interface Contributor { login: string; avatar: string; url: string; /** Public and private commits together. */ contributions: number; /** Commits to private repositories (a number only). */ privateCommits: number; repos: RepoShare[]; commits: CommitInfo[] }
export interface Contributors { people: Contributor[]; total: number; commits: number; orgs: Org[] }
export interface Org { handle: string; name: string; avatar: string; url: string }
export interface RepoInfo { org: string; name: string; description: string; language: string; stars: number; forks: number; issues: number; url: string; topics: string[]; pushed: string; contributors: number; languages: string[]; people: { login: string; avatar: string }[]; ownerAvatar: string }

const API = "https://api.github.com";
/** Cache tag. /api/revalidate clears it so new repositories and contributors can be shown straight away. */
export const GITHUB_TAG = "github-data";
const headers: HeadersInit = {
  Accept: "application/vnd.github+json",
  "User-Agent": "tensact-labs-website",
  // GITHUB_TOKEN (Vercel, server only). Without scopes it lifts the 60 requests/hour limit; with read access to the organisations'
  // repositories it also lets the site COUNT commits to private repositories. The token is never sent to the browser.
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};

/** Same as get() but reports the HTTP status and never caches. Used only by the status check. */
export async function probe(path: string): Promise<{ status: number; body: unknown; limit: string | null; remaining: string | null }> {
  try {
    const res = await fetch(`${API}${path}`, { headers, cache: "no-store" });
    let body: unknown = null;
    try { body = await res.json(); } catch { /* empty */ }
    return { status: res.status, body, limit: res.headers.get("x-ratelimit-limit"), remaining: res.headers.get("x-ratelimit-remaining") };
  } catch {
    return { status: 0, body: null, limit: null, remaining: null };
  }
}

async function get<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API}${path}`, { headers, next: { revalidate: 300, tags: [GITHUB_TAG] } });
    if (!res.ok || res.status === 204) return null; // 204 = empty repository
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

interface ApiRepo { name: string; description: string | null; language: string | null; stargazers_count: number; forks_count: number; open_issues_count: number; fork: boolean; archived: boolean; html_url: string; topics?: string[]; pushed_at: string; owner: { login: string; avatar_url: string }; private?: boolean }
interface ApiUser { login: string; avatar_url: string; html_url: string; type: string; contributions: number }
interface ApiCommit { sha: string; html_url: string; commit: { message: string; author: { date: string } | null }; author: { login: string } | null }

const ghUrl = (h: string) => `https://github.com/${h}`;

/** "owner/name" from a GitHub link, or null. */
export const fullNameOf = (url: string) => {
  const m = /github\.com[/:]([\w.-]+)\/([\w.-]+)/i.exec(url.trim());
  return m ? `${m[1]}/${m[2].replace(/\.git$/i, "")}` : null;
};

/**
 * The repositories shown on the site come ONLY from the database (Supabase table github_repos, one row per repository link).
 * Nothing is hardcoded: add a row to show a repository, set hidden = true to take it off. The site then reads each repository's
 * public details from GitHub (server side; the optional GITHUB_TOKEN never reaches the browser).
 */
export async function repoLinks(): Promise<{ names: string[]; hidden: Set<string>; ok: boolean }> {
  const rows = await supabaseSelect<{ url: string; hidden: boolean }>("github_repos", "select=url,hidden&order=created_at.asc");
  const names: string[] = [];
  const hidden = new Set<string>();
  for (const r of rows ?? []) {
    const n = fullNameOf(r.url);
    if (!n) continue;
    if (r.hidden) hidden.add(n.toLowerCase());
    else if (!names.some((x) => x.toLowerCase() === n.toLowerCase())) names.push(n);
  }
  return { names, hidden, ok: rows !== null };
}

/** Public repositories listed in the database (archived ones only when asked), most recently updated first. */
async function listRepos(includeArchived = false): Promise<ApiRepo[]> {
  const { names, hidden } = await repoLinks();
  const found = await Promise.all(names.filter((n) => !hidden.has(n.toLowerCase())).map((n) => get<ApiRepo>(`/repos/${n}`)));
  return found.filter((r): r is ApiRepo => r !== null && !r.private && (includeArchived || !r.archived));
}


/** GitHub lists at most 500 contributors per repository (5 pages of 100), whatever the real number is. */
const MAX_PAGES = 5;
async function contributorsOf(r: ApiRepo): Promise<ApiUser[]> {
  const base = `/repos/${r.owner.login}/${r.name}/contributors?per_page=100`;
  const first = (await get<ApiUser[]>(`${base}&page=1`)) ?? [];
  if (first.length < 100) return first;
  const rest = await Promise.all(Array.from({ length: MAX_PAGES - 1 }, (_, i) => get<ApiUser[]>(`${base}&page=${i + 2}`)));
  return first.concat(...rest.map((x) => x ?? []));
}

/** The real number of contributors of a repository (it can be far more than the 500 GitHub will list), from the pager of a one-per-page request. */
async function contributorTotal(r: ApiRepo, listed: number): Promise<number> {
  try {
    const res = await fetch(`${API}/repos/${r.owner.login}/${r.name}/contributors?per_page=1&anon=true`, { headers, next: { revalidate: 3600, tags: [GITHUB_TAG] } });
    if (!res.ok) return listed;
    const last = /[?&]page=(\d+)>;\s*rel="last"/.exec(res.headers.get("link") ?? "");
    const n = last ? Number(last[1]) : ((await res.json()) as unknown[]).length;
    return Math.max(listed, n);
  } catch { return listed; }
}

/** Repositories people can find and contribute to, with how many contributors each has. Empty list on any failure. */
export async function getRepos(): Promise<RepoInfo[]> {
  const repos = await listRepos();
  const [counts, langs] = await Promise.all([
    Promise.all(repos.map((r) => contributorsOf(r))),
    Promise.all(repos.map((r) => get<Record<string, number>>(`/repos/${r.owner.login}/${r.name}/languages`))),
  ]);
  const totals = await Promise.all(repos.map((r, i) => contributorTotal(r, (counts[i] ?? []).filter((u) => u.type === "User").length)));
  return repos
    .map((r, i) => ({ org: r.owner.login, ownerAvatar: `${r.owner.avatar_url}${r.owner.avatar_url.includes("?") ? "&" : "?"}s=96`, name: r.name, description: r.description ?? "", language: r.language ?? "", stars: r.stargazers_count, forks: r.forks_count ?? 0, issues: r.open_issues_count, url: r.html_url, topics: r.topics ?? [], pushed: r.pushed_at, contributors: totals[i], languages: Object.entries(langs[i] ?? (r.language ? { [r.language]: 1 } : {})).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([n]) => n), people: (counts[i] ?? []).filter((u) => u.type === "User" && !GITHUB.exclude.map((x) => x.toLowerCase()).includes(u.login.toLowerCase())).map((u) => ({ login: u.login, avatar: `${u.avatar_url}${u.avatar_url.includes("?") ? "&" : "?"}s=64` })) }))
    .sort((a, b) => b.pushed.localeCompare(a.pushed));
}

/** Contributors across the repositories in the database, merged by login and sorted by contributions. Empty on any failure. */
export async function getContributors(): Promise<Contributors> {
  // Archived repositories still count: they are public work people did.
  const repos = await listRepos(true);
  const [lists, histories] = await Promise.all([
    Promise.all(repos.map((r) => contributorsOf(r))),
    // One request per repository for recent commits; they are grouped by author below (cheaper than one request per person).
    Promise.all(repos.map((r) => get<ApiCommit[]>(`/repos/${r.owner.login}/${r.name}/commits?per_page=100`))),
  ]);
  const hiddenLogins = new Set(GITHUB.exclude.map((l) => l.toLowerCase()));
  const byLogin = new Map<string, Contributor>();
  lists.forEach((list, idx) => {
    const r = repos[idx];
    for (const u of list ?? []) {
      if (u.type !== "User" || hiddenLogins.has(u.login.toLowerCase())) continue;
      const share: RepoShare = { org: r.owner.login, name: r.name, url: r.html_url, contributions: u.contributions };
      const have = byLogin.get(u.login);
      if (have) { have.contributions += u.contributions; have.repos.push(share); }
      else byLogin.set(u.login, { login: u.login, avatar: `${u.avatar_url}${u.avatar_url.includes("?") ? "&" : "?"}s=200`, url: u.html_url, contributions: u.contributions, privateCommits: 0, repos: [share], commits: [] });
    }
  });
  histories.forEach((list, idx) => {
    const r = repos[idx];
    for (const c of list ?? []) {
      const who = c.author && byLogin.get(c.author.login);
      if (!who || who.commits.length >= 6) continue;
      who.commits.push({ sha: c.sha.slice(0, 7), message: c.commit.message.split("\n")[0].slice(0, 120), date: c.commit.author?.date ?? "", repo: r.name, org: r.owner.login, url: c.html_url });
    }
  });
  for (const p of byLogin.values()) {
    p.repos.sort((a, b) => b.contributions - a.contributions);
    p.commits.sort((a, b) => b.date.localeCompare(a.date));
    p.commits = p.commits.slice(0, 6);
  }
  const people = [...byLogin.values()].sort((a, b) => b.contributions - a.contributions);
  const owners = new Map<string, Org>();
  for (const r of repos) if (!owners.has(r.owner.login)) owners.set(r.owner.login, { handle: r.owner.login, name: r.owner.login, avatar: `${r.owner.avatar_url}${r.owner.avatar_url.includes("?") ? "&" : "?"}s=160`, url: `https://github.com/${r.owner.login}` });
  // People beyond the 500 GitHub lists per repository cannot be named, but they can be counted.
  const totals = await Promise.all(repos.map((r, i) => contributorTotal(r, (lists[i] ?? []).filter((u) => u.type === "User").length)));
  const unlisted = totals.reduce((n, t, i) => n + Math.max(0, t - (lists[i] ?? []).filter((u) => u.type === "User").length), 0);
  return { people, total: people.length + unlisted, commits: people.reduce((n, p) => n + p.contributions, 0), orgs: [...owners.values()] };
}
