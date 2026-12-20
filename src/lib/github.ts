import { GITHUB } from "@/config/site";

export interface RepoShare { name: string; url: string; contributions: number }
export interface CommitInfo { sha: string; message: string; date: string; repo: string; url: string }
export interface Contributor { login: string; avatar: string; url: string; contributions: number; repos: RepoShare[]; commits: CommitInfo[] }
export interface Contributors { people: Contributor[]; total: number; commits: number }

const API = "https://api.github.com";
const headers: HeadersInit = {
  Accept: "application/vnd.github+json",
  "User-Agent": "tensact-labs-website",
  // Optional: a token (no scopes needed) lifts GitHub's 60 requests/hour limit. Set GITHUB_TOKEN in Vercel.
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};

async function get<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API}${path}`, { headers, next: { revalidate: 3600 } });
    if (!res.ok || res.status === 204) return null; // 204 = empty repository
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

interface Repo { name: string; fork: boolean }
interface ApiUser { login: string; avatar_url: string; html_url: string; type: string; contributions: number }
interface ApiCommit { sha: string; html_url: string; commit: { message: string; author: { date: string } | null }; author: { login: string } | null }

/** Contributors across the account's public repositories, merged by login and sorted by contributions. Empty list on any failure. */
export async function getContributors(): Promise<Contributors> {
  const empty = { people: [], total: 0, commits: 0 };
  let names = GITHUB.repos as readonly string[];
  if (!names.length) {
    const repos = (await get<Repo[]>(`/orgs/${GITHUB.org}/repos?type=public&per_page=100`)) ?? (await get<Repo[]>(`/users/${GITHUB.org}/repos?type=owner&per_page=100`));
    if (!repos) return empty;
    names = repos.filter((r) => !r.fork).map((r) => r.name);
  }
  const [lists, histories] = await Promise.all([
    Promise.all(names.map((n) => get<ApiUser[]>(`/repos/${GITHUB.org}/${n}/contributors?per_page=100`))),
    // One request per repository for recent commits; they are grouped by author below (cheaper than one request per person).
    Promise.all(names.map((n) => get<ApiCommit[]>(`/repos/${GITHUB.org}/${n}/commits?per_page=100`))),
  ]);
  const hidden = new Set(GITHUB.exclude.map((l) => l.toLowerCase()));
  const byLogin = new Map<string, Contributor>();
  lists.forEach((list, idx) => {
    for (const u of list ?? []) {
      if (u.type !== "User" || hidden.has(u.login.toLowerCase())) continue;
      const share: RepoShare = { name: names[idx], url: `https://github.com/${GITHUB.org}/${names[idx]}`, contributions: u.contributions };
      const have = byLogin.get(u.login);
      if (have) { have.contributions += u.contributions; have.repos.push(share); }
      else byLogin.set(u.login, { login: u.login, avatar: `${u.avatar_url}${u.avatar_url.includes("?") ? "&" : "?"}s=200`, url: u.html_url, contributions: u.contributions, repos: [share], commits: [] });
    }
  });
  histories.forEach((list, idx) => {
    for (const c of list ?? []) {
      const who = c.author && byLogin.get(c.author.login);
      if (!who || who.commits.length >= 6) continue;
      who.commits.push({ sha: c.sha.slice(0, 7), message: c.commit.message.split("\n")[0].slice(0, 120), date: c.commit.author?.date ?? "", repo: names[idx], url: c.html_url });
    }
  });
  for (const p of byLogin.values()) {
    p.repos.sort((a, b) => b.contributions - a.contributions);
    p.commits.sort((a, b) => b.date.localeCompare(a.date));
  }
  const people = [...byLogin.values()].sort((a, b) => b.contributions - a.contributions);
  return { people, total: people.length, commits: people.reduce((n, p) => n + p.contributions, 0) };
}
