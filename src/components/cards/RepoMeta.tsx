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
      <span className="rl-stars rl-forks" title={`${r.forks} fork${r.forks === 1 ? "" : "s"}`}>
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="currentColor"><path d="M5 5.372v.878c0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75v-.878a2.25 2.25 0 1 1 1.5 0v.878a2.25 2.25 0 0 1-2.25 2.25h-1.5v2.128a2.251 2.251 0 1 1-1.5 0V8.5h-1.5A2.25 2.25 0 0 1 3.5 6.25v-.878a2.25 2.25 0 1 1 1.5 0ZM5 3.25a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Zm6.75.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm-3 8.75a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Z" /></svg>
        {compact(r.forks)}<span className="sr">fork{r.forks === 1 ? "" : "s"}</span>
      </span>
      {r.contributors > 0 && r.people.length === 0 && <span className="rl-stars" title="Contributors">{compact(r.contributors)}</span>}
      {r.people.length > 0 && (
        <span className="rl-people" title={`${r.contributors} contributor${r.contributors === 1 ? "" : "s"}`}>
          <span className="rl-faces">
            {r.people.slice(0, faces).map((p) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={p.login} src={p.avatar} alt={p.login} title={p.login} width="22" height="22" loading="lazy" />
            ))}
          </span>
          {Math.max(r.contributors, r.people.length) > faces && <span className="rl-more">+{compact(Math.max(r.contributors, r.people.length) - faces)}</span>}
        </span>
      )}
    </>
  );
}
