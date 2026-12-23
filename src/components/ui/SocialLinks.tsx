import type { Social, SocialIcon as SocialIconType } from "@/lib/data/types";

export type SocialIconName = SocialIconType;
export type SocialItem = Social;

const PATHS: Record<SocialIconName, string> = {
  x: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
  linkedin:
    "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  youtube:
    "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z",
};

/** Brand mark for a social network. Also used by the share buttons. */
export function SocialIcon({ name, size = 22 }: { name: SocialIconName; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true" focusable="false">
      <path d={PATHS[name]} />
    </svg>
  );
}

const NAMES: Record<SocialIconName, string> = { x: "X", linkedin: "LinkedIn", youtube: "YouTube" };

/** Social links in one horizontal row, icon only. With `labeled`, the network name sits beside each icon. */
export function SocialLinks({ items, label = "Social media", labeled = false }: { items: readonly SocialItem[]; label?: string; labeled?: boolean }) {
  if (!items.length) return null;
  return (
    <ul className={`socials${labeled ? " labeled" : ""}`} aria-label={label}>
      {items.map((i) => (
        <li key={i.href}>
          <a href={i.href} target="_blank" rel="noopener noreferrer" aria-label={i.label} title={i.label}>
            <SocialIcon name={i.icon} size={20} />
            {labeled && <span>{NAMES[i.icon]}</span>}
          </a>
        </li>
      ))}
    </ul>
  );
}
