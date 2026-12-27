/** Logos for the languages used in a repository (Devicon set, loaded from the jsDelivr CDN). Languages without a logo are skipped. */
const SLUG: Record<string, string> = {
  TypeScript: "typescript", JavaScript: "javascript", Python: "python", Rust: "rust", Go: "go", Solidity: "solidity", "C++": "cplusplus", C: "c", "C#": "csharp", Java: "java",
  Kotlin: "kotlin", Swift: "swift", Ruby: "ruby", PHP: "php", Shell: "bash", HTML: "html5", CSS: "css3", SCSS: "sass", Vue: "vuejs", Dart: "dart", Elixir: "elixir", Haskell: "haskell",
  Lua: "lua", Zig: "zig", Dockerfile: "docker", Nix: "nixos", Move: "move", Jupyter: "jupyter", "Jupyter Notebook": "jupyter", Svelte: "svelte", OCaml: "ocaml", Scala: "scala", R: "r",
};

/** CDN address of a language logo, or "" when the language has none. */
export const languageIconUrl = (l: string) => (SLUG[l] ? `https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/${SLUG[l]}/${SLUG[l]}-original.svg` : "");

export function LanguageIcons({ languages, size = 16 }: { languages: string[]; size?: number }) {
  const known = languages.filter((l) => SLUG[l]);
  if (!known.length) return null;
  return (
    <span className="langs">
      {known.map((l) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={l} src={`https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/${SLUG[l]}/${SLUG[l]}-original.svg`} alt={l} title={l} width={size} height={size} loading="lazy" />
      ))}
    </span>
  );
}
