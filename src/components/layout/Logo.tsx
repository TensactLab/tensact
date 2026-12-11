import Link from "next/link";
import { SITE } from "@/config/site";

export function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <Link href="/" className="logo" aria-label={`${SITE.logo}, home`} onClick={onClick}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/brand/logo.svg" alt="" width={32} height={32} />
      <span>{SITE.logo}</span>
    </Link>
  );
}
