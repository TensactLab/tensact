import type { RepoInfo } from "@/lib/github";
import { LanguageIcons } from "./LanguageIcons";
import { compact } from "@/lib/format";

/** Language logos, star count and contributor avatars (with +N) for one repository. */
export function RepoMeta({ r, faces = 5 }: { r: RepoInfo; faces?: number }) {
  return (
    <>
      <LanguageIcons languages={r.languages.length ? r.languages : r.language ? [r.language] : []} />
      <span className="rl-stars" title={`${r.stars} star${r.stars === 1 ? "" : "s"}`}>
        <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="currentColor"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z" /></svg>
        {compact(r.stars)}<span className="sr">star{r.stars === 1 ? "" : "s"}</span>
      </span>
      {r.people.length > 0 && (
        <span className="rl-people" title={`${r.contributors} contributor${r.contributors === 1 ? "" : "s"}`}>
          <span className="rl-faces">
            {r.people.slice(0, faces).map((p) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={p.login} src={p.avatar} alt={p.login} title={p.login} width="22" height="22" loading="lazy" />
            ))}
          </span>
          {r.people.length > faces && <span className="rl-more">+{compact(r.people.length - faces)}</span>}
        </span>
      )}
    </>
  );
}
