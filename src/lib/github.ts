import { supabaseSelect } from "@/lib/supabase";
import { GITHUB } from "@/config/site";

export interface RepoShare { org: string; name: string; url: string; contributions: number }
/** A commit. For a private repository only `private` and `date` are filled; no name, link, hash or message ever leaves the server. */
export interface CommitInfo { sha: string; message: string; date: string; repo: string; org: string; url: string; private?: boolean }
export interface Contributor { login: string; avatar: string; url: string; /** Public and private commits together. */ contributions: number; /** Commits to private repositories (a number only). */ privateCommits: number; repos: RepoShare[]; commits: CommitInfo[] }
export interface Contributors { people: Contributor[]; total: number; commits: number; orgs: Org[] }
export interface Org { handle: string; name: string; avatar: string; url: string }
export interface RepoInfo { org: string; name: string; description: string; language: string; stars: number; issues: number; url: string; topics: string[]; pushed: string; contributors: number; languages: string[]; people: { login: string; avatar: string }[]; ownerAvatar: string }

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

interface ApiRepo { name: string; description: string | null; language: string | null; stargazers_count: number; open_issues_count: number; fork: boolean; archived: boolean; html_url: string; topics?: string[]; pushed_at: string; owner: { login: string; avatar_url: string }; private?: boolean }
interface ApiOrg { login: string; name: string | null; avatar_url: string; html_url: string }
interface ApiUser { login: string; avatar_url: string; html_url: string; type: string; contributions: number }
interface ApiCommit { sha: string; html_url: string; commit: { message: string; author: { date: string } | null }; author: { login: string } | null }

const ghUrl = (h: string) => `https://github.com/${h}`;

/** Name, logo and link of each configured organisation. Falls back to the handle and github.com/<handle>.png. */
export async function getOrgs(): Promise<Org[]> {
  return Promise.all(
    GITHUB.orgs.map(async (handle) => {
      const o = (await get<ApiOrg>(`/orgs/${handle}`)) ?? (await get<ApiOrg>(`/users/${handle}`));
      return { handle, name: o?.name || o?.login || handle, avatar: o?.avatar_url ? `${o.avatar_url}${o.avatar_url.includes("?") ? "&" : "?"}s=160` : `${ghUrl(handle)}.png?size=160`, url: o?.html_url ?? ghUrl(handle) };
    }),
  );
}

/** "owner/name" from a GitHub link, or null. */
export const fullNameOf = (url: string) => {
  const m = /github\.com[/:]([\w.-]+)\/([\w.-]+)/i.exec(url.trim());
  return m ? `${m[1]}/${m[2].replace(/\.git$/i, "")}` : null;
};

/** Repository links kept in the database (Supabase table github_repos): extra repositories to add, and ones to hide. */
async function configuredRepos(): Promise<{ add: string[]; hide: Set<string> }> {
  const rows = (await supabaseSelect<{ url: string; hidden: boolean }>("github_repos", "select=url,hidden")) ?? [];
  const add: string[] = [];
  const hide = new Set<string>();
  for (const r of rows) {
    const n = fullNameOf(r.url);
    if (!n) continue;
    if (r.hidden) hide.add(n.toLowerCase()); else add.push(n);
  }
  return { add, hide };
}

/** Public repositories (non-archived unless asked) across the configured organisations plus the ones added in the database, most recently updated first. Forks only when added by hand. */
async function listRepos(includeArchived = false): Promise<ApiRepo[]> {
  const only = new Set(GITHUB.repos.map((r) => r.toLowerCase()));
  const [{ add, hide }, ...lists] = await Promise.all([
    configuredRepos(),
    ...GITHUB.orgs.map(async (o) => (await get<ApiRepo[]>(`/orgs/${o}/repos?type=public&per_page=100`)) ?? (await get<ApiRepo[]>(`/users/${o}/repos?type=owner&per_page=100`)) ?? []),
  ]);
  const auto = lists.flat().filter((r) => !r.fork && (!only.size || only.has(`${r.owner.login}/${r.name}`.toLowerCase())));
  const have = new Set(auto.map((r) => `${r.owner.login}/${r.name}`.toLowerCase()));
  const extra = (await Promise.all(add.filter((n) => !have.has(n.toLowerCase())).map((n) => get<ApiRepo>(`/repos/${n}`)))).filter((r): r is ApiRepo => r !== null && !r.private);
  return [...auto, ...extra].filter((r) => (includeArchived || !r.archived) && !hide.has(`${r.owner.login}/${r.name}`.toLowerCase()));
}

/** Private, non-fork repositories of the configured organisations. Needs a token with read access, else empty. Used only for counting. */
async function listPrivateRepos(): Promise<ApiRepo[]> {
  // Off by default: the site shows public contributions only. Set GITHUB_INCLUDE_PRIVATE=true (and give the token read access) to count private commits as numbers.
  if (process.env.GITHUB_INCLUDE_PRIVATE !== "true" || !process.env.GITHUB_TOKEN) return [];
  const lists = await Promise.all(
    GITHUB.orgs.map(async (o) => (await get<ApiRepo[]>(`/orgs/${o}/repos?type=private&per_page=100`)) ?? ((await get<ApiRepo[]>(`/user/repos?visibility=private&affiliation=owner&per_page=100`)) ?? []).filter((r) => r.owner.login.toLowerCase() === o.toLowerCase())),
  );
  return lists.flat().filter((r) => !r.fork);
}

/** Repositories people can find and contribute to, with how many contributors each has. Empty list on any failure. */
export async function getRepos(): Promise<RepoInfo[]> {
  const repos = await listRepos();
  const [counts, langs] = await Promise.all([
    Promise.all(repos.map((r) => get<ApiUser[]>(`/repos/${r.owner.login}/${r.name}/contributors?per_page=100`))),
    Promise.all(repos.map((r) => get<Record<string, number>>(`/repos/${r.owner.login}/${r.name}/languages`))),
  ]);
  return repos
    .map((r, i) => ({ org: r.owner.login, ownerAvatar: `${r.owner.avatar_url}${r.owner.avatar_url.includes("?") ? "&" : "?"}s=96`, name: r.name, description: r.description ?? "", language: r.language ?? "", stars: r.stargazers_count, issues: r.open_issues_count, url: r.html_url, topics: r.topics ?? [], pushed: r.pushed_at, contributors: (counts[i] ?? []).filter((u) => u.type === "User").length, languages: Object.entries(langs[i] ?? (r.language ? { [r.language]: 1 } : {})).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([n]) => n), people: (counts[i] ?? []).filter((u) => u.type === "User" && !GITHUB.exclude.map((x) => x.toLowerCase()).includes(u.login.toLowerCase())).map((u) => ({ login: u.login, avatar: `${u.avatar_url}${u.avatar_url.includes("?") ? "&" : "?"}s=64` })) }))
    .sort((a, b) => b.pushed.localeCompare(a.pushed));
}

/** Contributors across every configured organisation, merged by login and sorted by contributions. Empty on any failure. */
export async function getContributors(): Promise<Contributors> {
  // Archived repositories still count: they are public work people did.
  const [orgs, repos, privateRepos] = await Promise.all([getOrgs(), listRepos(true), listPrivateRepos()]);
  const [lists, histories, privLists, privHistories] = await Promise.all([
    Promise.all(repos.map((r) => get<ApiUser[]>(`/repos/${r.owner.login}/${r.name}/contributors?per_page=100`))),
    // One request per repository for recent commits; they are grouped by author below (cheaper than one request per person).
    Promise.all(repos.map((r) => get<ApiCommit[]>(`/repos/${r.owner.login}/${r.name}/commits?per_page=100`))),
    Promise.all(privateRepos.map((r) => get<ApiUser[]>(`/repos/${r.owner.login}/${r.name}/contributors?per_page=100`))),
    Promise.all(privateRepos.map((r) => get<ApiCommit[]>(`/repos/${r.owner.login}/${r.name}/commits?per_page=30`))),
  ]);
  const hidden = new Set(GITHUB.exclude.map((l) => l.toLowerCase()));
  const byLogin = new Map<string, Contributor>();
  lists.forEach((list, idx) => {
    const r = repos[idx];
    for (const u of list ?? []) {
      if (u.type !== "User" || hidden.has(u.login.toLowerCase())) continue;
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
  // Private repositories: only numbers and dates are kept. Names, links, hashes and messages are dropped right here.
  const avatarOf = (u: ApiUser) => `${u.avatar_url}${u.avatar_url.includes("?") ? "&" : "?"}s=200`;
  privLists.forEach((list) => {
    for (const u of list ?? []) {
      if (u.type !== "User" || hidden.has(u.login.toLowerCase())) continue;
      const who = byLogin.get(u.login) ?? { login: u.login, avatar: avatarOf(u), url: u.html_url, contributions: 0, privateCommits: 0, repos: [], commits: [] };
      who.contributions += u.contributions;
      who.privateCommits += u.contributions;
      byLogin.set(u.login, who);
    }
  });
  privHistories.forEach((list) => {
    for (const c of list ?? []) {
      const who = c.author && byLogin.get(c.author.login);
      const date = c.commit.author?.date;
      if (!who || !date) continue;
      who.commits.push({ sha: "", message: "", date, repo: "", org: "", url: "", private: true });
    }
  });
  for (const p of byLogin.values()) {
    p.repos.sort((a, b) => b.contributions - a.contributions);
    p.commits.sort((a, b) => b.date.localeCompare(a.date));
    p.commits = p.commits.slice(0, 6);
  }
  const people = [...byLogin.values()].sort((a, b) => b.contributions - a.contributions);
  return { people, total: people.length, commits: people.reduce((n, p) => n + p.contributions, 0), orgs };
}
