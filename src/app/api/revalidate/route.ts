import { revalidateTag } from "next/cache";
import { GITHUB_TAG } from "@/lib/github";
import { NextRequest, NextResponse } from "next/server";
import { sameSecret } from "@/lib/secret";
import { SANITY_TAG } from "@/sanity/fetch";

/**
 * Sanity webhook target: publishing in the Studio calls this, so the site updates within seconds.
 * Set SANITY_REVALIDATE_SECRET in Vercel, then create a webhook in sanity.io/manage pointing to
 *   https://YOUR-DOMAIN/api/revalidate?secret=THE_SAME_SECRET   (POST, trigger on create/update/delete).
 */
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!sameSecret(req.nextUrl.searchParams.get("secret"), secret)) return NextResponse.json({ ok: false }, { status: 401 });
  revalidateTag(SANITY_TAG);
  revalidateTag(GITHUB_TAG);
  revalidateTag("youtube");
  return NextResponse.json({ ok: true, revalidated: SANITY_TAG, now: Date.now() });
}
