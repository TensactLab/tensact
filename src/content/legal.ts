import type { LegalPage } from "@/lib/data/types";

/**
 * PLACEHOLDER legal text. It is a starting point, not legal advice: have a qualified lawyer review and adapt it
 * before relying on it. In Sanity: "Legal page" (privacy, terms, cookies).
 */
const NOTE = "Placeholder text. Replace it with your reviewed policy before publishing.";

export const LEGAL_PAGES: LegalPage[] = [
  {
    slug: "privacy", title: "Privacy policy", updated: "2026-12-20",
    body: [
      NOTE,
      "## Who we are", "Tensact Labs (“we”, “us”) is an independent technology research and development organization. You can reach us at hello@tensactlab.com.",
      "## What we collect", "We collect only what you give us, such as your email address when you subscribe to the newsletter or write to us, and basic technical data (such as pages visited and device type) if you accept analytics cookies.",
      "## How we use it", "We use your email to send the newsletter or reply to your message. We use technical data to understand how the site is used and to improve it. We do not sell personal data.",
      "## Sharing", "We share data only with service providers who help us run the site and the newsletter, and when the law requires it.",
      "## Your choices", "You can unsubscribe at any time, ask us to access, correct or delete your data, and change your cookie choice from the Cookie settings link in the footer.",
      "## Retention", "We keep personal data only as long as needed for the purpose it was collected for.",
      "## Changes", "We may update this policy. The date at the top shows when it last changed.",
    ],
  },
  {
    slug: "terms", title: "Terms of use", updated: "2026-12-20",
    body: [
      NOTE,
      "## Using this site", "By using this website you agree to these terms. If you do not agree, please do not use the site.",
      "## Content", "The research, articles and text on this site are published by Tensact Labs for information only. Nothing here is investment, legal or financial advice.",
      "## Intellectual property", "Unless stated otherwise, the site content is owned by Tensact Labs. Open source projects are licensed under the licences stated in their repositories.",
      "## Acceptable use", "Do not misuse the site, attempt to break or overload it, or use it for unlawful purposes.",
      "## Links", "The site links to third-party websites such as GitHub and YouTube. We are not responsible for their content or practices.",
      "## No warranty", "The site is provided as it is, without warranties of any kind, to the extent the law allows.",
      "## Changes", "We may change these terms. Continuing to use the site after a change means you accept the new terms.",
    ],
  },
  {
    slug: "cookies", title: "Cookie policy", updated: "2026-12-20",
    body: [
      NOTE,
      "## What cookies are", "Cookies are small text files that a website stores in your browser. They help a site remember your choices and understand how it is used.",
      "## Cookies we use", "Essential: we store your cookie choice so that we do not ask you again. Analytics (optional): if you accept them, we may use them to count visits and see which pages are useful.",
      "## Managing cookies", "Use the Cookie settings link in the footer to change your choice at any time. You can also delete cookies in your browser settings.",
      "## Third parties", "Embedded content such as YouTube videos may set its own cookies when you play it. See their policies for details.",
    ],
  },
];
