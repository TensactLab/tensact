"use client";

import { useState } from "react";

/**
 * Logos for the languages used in a repository (Devicon set, via the jsDelivr CDN).
 * EVERY language gets an icon: when there is no logo for it (or the CDN does not have the file), a small badge with the
 * language's initials in its GitHub colour is shown instead, so nothing is ever left without an icon.
 */
const SLUG: Record<string, string> = {
  TypeScript: "typescript", JavaScript: "javascript", Python: "python", Rust: "rust", Go: "go", Solidity: "solidity", "C++": "cplusplus", C: "c", "C#": "csharp", Java: "java",
  Kotlin: "kotlin", Swift: "swift", Ruby: "ruby", PHP: "php", Shell: "bash", HTML: "html5", CSS: "css3", SCSS: "sass", Sass: "sass", Less: "less", Vue: "vuejs", Dart: "dart", Elixir: "elixir",
  Haskell: "haskell", Lua: "lua", Zig: "zig", Dockerfile: "docker", Nix: "nixos", Jupyter: "jupyter", "Jupyter Notebook": "jupyter", Svelte: "svelte", OCaml: "ocaml", Scala: "scala", R: "r",
  Perl: "perl", Groovy: "groovy", Clojure: "clojure", Erlang: "erlang", "F#": "fsharp", Julia: "julia", "Objective-C": "objectivec", PowerShell: "powershell", TeX: "latex", MATLAB: "matlab",
  "Vim Script": "vim", Vim: "vim", CMake: "cmake", Nim: "nim", Crystal: "crystal", Elm: "elm", Astro: "astro", Markdown: "markdown", PLpgSQL: "postgresql", Gradle: "gradle", Handlebars: "handlebars",
  Haxe: "haxe", Stylus: "stylus", CoffeeScript: "coffeescript", Pug: "pug", Racket: "racket", "Common Lisp": "lisp", Fortran: "fortran", Assembly: "wasm", WebAssembly: "wasm", Makefile: "cmake",
  Batchfile: "windows8", Terraform: "terraform", HCL: "terraform", Smalltalk: "smalltalk", D: "d", Prolog: "prolog", Pascal: "delphi", Delphi: "delphi", Apex: "salesforce", GDScript: "godot",
};

/** GitHub's own language colours, for the fallback badge. */
const COLOR: Record<string, string> = {
  Move: "#4a137a", Cairo: "#ff4a48", Vyper: "#2980b9", Huff: "#e64a19", Yul: "#794932", Sway: "#00f58c", FunC: "#fe8f01", Tact: "#48b0f1", Noir: "#2a2a2a", Circom: "#7a5cff", Michelson: "#4b6bf5",
  Inno: "#264b99", Mustache: "#724b3b", Liquid: "#67b8de", Roff: "#ecdeb3", Procfile: "#3b2f63", YAML: "#cb171e", JSON: "#292929", TOML: "#9c4221", SQL: "#e38c00", GLSL: "#5686a5", Slim: "#2b2b2b",
};
const hue = (s: string) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return `hsl(${h} 45% 38%)`; };
const initialsOf = (l: string) => { const w = l.replace(/[^A-Za-z0-9+#]+/g, " ").trim().split(" "); return (w.length > 1 ? w.map((x) => x[0]).join("") : l.replace(/[^A-Za-z0-9]/g, "")).slice(0, 2); };

const cdn = (slug: string) => `https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/${slug}/${slug}-original.svg`;

/** CDN address of a language logo, or "" when there is none (callers should then use <LanguageIcon/>). */
export const languageIconUrl = (l: string) => (SLUG[l] ? cdn(SLUG[l]) : "");

export function LanguageIcon({ language, size = 16 }: { language: string; size?: number }) {
  const [failed, setFailed] = useState(false);
  if (SLUG[language] && !failed) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={cdn(SLUG[language])} alt={language} title={language} width={size} height={size} loading="lazy" onError={() => setFailed(true)} />;
  }
  return (
    <span role="img" aria-label={language} title={language} className="lang-fallback" style={{ width: size, height: size, background: COLOR[language] ?? hue(language), fontSize: Math.max(7, size * 0.42) }}>
      {initialsOf(language)}
    </span>
  );
}

export function LanguageIcons({ languages, size = 16 }: { languages: string[]; size?: number }) {
  if (!languages.length) return null;
  return (
    <span className="langs">
      {languages.map((l) => <LanguageIcon key={l} language={l} size={size} />)}
    </span>
  );
}
