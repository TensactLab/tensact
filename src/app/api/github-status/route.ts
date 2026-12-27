import { NextRequest, NextResponse } from "next/server";
import { GITHUB } from "@/config/site";
import { fullNameOf, probe } from "@/lib/github";
import { supabaseProbe } from "@/lib/supabase";

export const dynamic = "force-dynamic";

/**
 * Health check for the GitHub connection. Open
 *   https://YOUR-DOMAIN/api/github-status?secret=SANITY_REVALIDATE_SECRET
 * It reports only counts and status codes (never names of private repositories, never the token).
 */
export async function GET(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) return NextResponse.json({ ok: false, reason: "SANITY_REVALIDATE_SECRET is not set in Vercel. Add it (any long random text), redeploy, then use the same text here." }, { status: 401 });
  if (req.nextUrl.searchParams.get("secret") !== secret) return NextResponse.json({ ok: false, reason: "The secret in the link does not match SANITY_REVALIDATE_SECRET." }, { status: 401 });
  const token = Boolean(process.env.GITHUB_TOKEN);
  const me = token ? await probe("/user") : null;
  const orgs = await Promise.all(
    GITHUB.orgs.map(async (o) => {
      const pub = await probe(`/orgs/${o}/repos?type=public&per_page=100`);
      const priv = token && process.env.GITHUB_INCLUDE_PRIVATE === "true" ? await probe(`/orgs/${o}/repos?type=private&per_page=100`) : null;
      const n = (r: { body: unknown } | null) => (r && Array.isArray(r.body) ? r.body.length : 0);
      return { org: o, publicStatus: pub.status, publicRepos: n(pub), privateStatus: priv?.status ?? null, privateRepos: n(priv) };
    }),
  );
  const rate = await probe("/rate_limit");
  // Repository links added in Supabase: for each row, can GitHub see it? (404 usually means a typo or a private repository.)
  const sb = await supabaseProbe("github_repos");
  const rows = await Promise.all((sb.rows ?? []).map(async (r, i) => {
    const n = fullNameOf(r.url);
    const g = n && !r.hidden ? await probe(`/repos/${n}`) : null;
    return { row: i + 1, parsed: Boolean(n), hidden: Boolean(r.hidden), githubStatus: g?.status ?? null, isPrivate: g && g.body ? Boolean((g.body as { private?: boolean }).private) : null };
  }));
  return NextResponse.json({
    tokenSet: token,
    tokenStatus: me?.status ?? null, // 200 = valid, 401 = wrong or expired token
    rateLimit: rate.limit,
    rateRemaining: rate.remaining,
    orgs,
    supabase: { configured: sb.configured, status: sb.status, message: sb.message ?? null, rows },
    hint: "privateRepos 0 with status 200 means the token cannot see them: give it Contents + Metadata read on that organisation and have an owner approve it.",
  });
}
