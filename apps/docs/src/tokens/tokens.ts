// Reads the compiled tokens, so the docs never hold a hand-copied value.
//
//   tokens.json - the resolved value of every `--mz-*` variable, per color mode.
//   theme.css   - the Tailwind `@theme` block: which `--mz-*` variable backs which utility.
//
// The public contract is the semantic layer. Color primitives (`--mz-color-blue-600`...) are
// never mapped in theme.css, so a color token without a Tailwind variable is a primitive.
import compiled from "@matzarpellon/tokens/tokens.json";
import themeCss from "@matzarpellon/tokens/theme.css?raw";

export type ColorMode = "light" | "dark";

export interface Token {
  /** Custom property name without the leading dashes, e.g. `mz-color-bg-surface`. */
  name: string;
  /** `var(--mz-…)`, for live previews that follow the active mode and theme. */
  cssVar: string;
  /** Path segments after the prefix, e.g. `["color", "bg", "surface"]`. */
  path: string[];
  light: string;
  dark: string;
  /** Tailwind theme variables that point to this token (`--color-surface`...). */
  themeVariables: string[];
}

const values = compiled as Record<ColorMode, Record<string, unknown>>;

/** `--mz-x` → Tailwind variables that read it, parsed from theme.css. */
const themeVariablesByToken = new Map<string, string[]>();
for (const match of themeCss.matchAll(/(--[\w-]+):\s*var\(--(mz-[\w-]+)\)/g)) {
  const [, themeVariable, token] = match;
  if (!themeVariable || !token) continue;
  themeVariablesByToken.set(token, [...(themeVariablesByToken.get(token) ?? []), themeVariable]);
}

export const allTokens: Token[] = Object.keys(values.light).map((name) => ({
  name,
  cssVar: `var(--${name})`,
  path: name.replace(/^mz-/, "").split("-"),
  light: String(values.light[name]),
  dark: String(values.dark[name] ?? values.light[name]),
  themeVariables: themeVariablesByToken.get(name) ?? [],
}));

/** Primitives are raw palette values: not part of the public contract, never used by components. */
export function isPrimitive(token: Token) {
  return token.path[0] === "color" && token.themeVariables.length === 0;
}

/** Semantic tokens whose name starts with `mz-<prefix>-`, e.g. `tokensWithPrefix("radius")`. */
export function tokensWithPrefix(prefix: string) {
  return allTokens.filter((token) => !isPrimitive(token) && token.name.startsWith(`mz-${prefix}-`));
}

/** The last name segment(s) after a prefix: `mz-radius-md` with `radius` → `md`. */
export function shortName(token: Token, prefix: string) {
  return token.name.slice(`mz-${prefix}-`.length);
}

/** Color tokens grouped by role (`bg`, `fg`, `border`, `primary`…), in source order. */
export function colorGroups() {
  const groups = new Map<string, Token[]>();
  for (const token of tokensWithPrefix("color")) {
    const role = token.path[1] ?? "";
    groups.set(role, [...(groups.get(role) ?? []), token]);
  }
  return [...groups].map(([role, tokens]) => ({ role, tokens }));
}

/** Tailwind utility prefix for a color, by what the token is meant to paint. */
function colorUtilityPrefix(token: Token) {
  const [, role] = token.path;
  const last = token.path.at(-1);
  if (role === "bg") return "bg";
  if (role === "fg" || last === "fg" || last === "text") return "text";
  if (role === "border") return "border";
  return "bg";
}

/**
 * Utilities that reach a token, derived from its Tailwind theme variables:
 * `--color-surface` → `bg-surface`, `--radius-md` → `rounded-md`, `--text-sm` → `text-sm`.
 * Tokens with no Tailwind namespace (z-index, durations) are reached with the variable
 * shorthand, e.g. `z-(--mz-z-index-modal)`.
 */
export function utilitiesOf(token: Token): string[] {
  const utilities = token.themeVariables.flatMap((variable) => {
    let m: RegExpExecArray | null;
    if ((m = /^--color-(.+)$/.exec(variable))) return [`${colorUtilityPrefix(token)}-${m[1]}`];
    if ((m = /^--font-weight-(.+)$/.exec(variable))) return [`font-${m[1]}`];
    if ((m = /^--font-(.+)$/.exec(variable))) return [`font-${m[1]}`];
    if ((m = /^--text-(.+)--line-height$/.exec(variable))) return [`text-${m[1]}`];
    if ((m = /^--text-(.+)$/.exec(variable))) return [`text-${m[1]}`];
    if ((m = /^--radius-(.+)$/.exec(variable))) return [`rounded-${m[1]}`];
    if ((m = /^--shadow-(.+)$/.exec(variable))) return [`shadow-${m[1]}`];
    if ((m = /^--ease-(.+)$/.exec(variable))) return [`ease-${m[1]}`];
    if (variable === "--spacing") return ["p-1", "m-1", "gap-1"];
    if (variable === "--default-transition-duration") return ["transition"];
    if (variable === "--default-transition-timing-function") return ["transition"];
    return [];
  });
  // Categories without a Tailwind namespace: use the variable shorthand. Lengths that share
  // a utility with colors (`border-*`, `outline-*`) need the `length:` hint.
  const shorthand: Record<string, string> = {
    "z-index": "z",
    "motion-duration": "duration",
    "border-width": "border-(length:",
    "focus-ring-width": "outline-(length:",
    "focus-ring-offset": "outline-offset-(",
  };
  const category = Object.keys(shorthand).find((prefix) => token.name.startsWith(`mz-${prefix}-`));
  if (category) {
    const utility = shorthand[category] as string;
    utilities.unshift(utility.endsWith("(") ? `${utility}--${token.name})` : `${utility}-(--${token.name})`);
  }
  return [...new Set(utilities)];
}
