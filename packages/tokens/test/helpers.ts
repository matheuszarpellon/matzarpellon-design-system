import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";


/** Collects the names of every DTCG token (a node with `$value`) as `mz-<path>`. */
function tokenNames(node: unknown, path: string[], out: Set<string>): Set<string> {
  if (typeof node !== "object" || node === null) return out;
  if ("$value" in node) return out.add(["mz", ...path].join("-"));
  for (const [key, child] of Object.entries(node)) {
    if (!key.startsWith("$")) tokenNames(child, [...path, key], out);
  }
  return out;
}

/** Names of the tokens defined in the DTCG files of `src/<folder>/`. */
function tokenNamesIn(folder: string): ReadonlySet<string> {
  const dir = fileURLToPath(new URL(`../src/${folder}/`, import.meta.url));
  return readdirSync(dir, { recursive: true })
    .map(String)
    .filter((file) => file.endsWith(".json"))
    .reduce(
      (names, file) => tokenNames(JSON.parse(readFileSync(join(dir, file), "utf8")), [], names),
      new Set<string>(),
    );
}

/** Names of the primitive tokens (`mz-color-gray-500`...), read from the DTCG source. */
export const primitiveNames = tokenNamesIn("primitive");

/** Names of the component tokens (`mz-card-border-color`...), read from the DTCG source. */
export const componentNames = tokenNamesIn("component");

const componentWalk = (() => {
  const dir = fileURLToPath(new URL("../src/component/", import.meta.url));
  const types = new Map<string, string>();
  const optional = new Set<string>();
  const values = new Map<string, unknown>();
  const walk = (node: unknown, path: string[], inherited?: string) => {
    if (typeof node !== "object" || node === null) return;
    const own = "$type" in node && typeof node.$type === "string" ? node.$type : inherited;
    if ("$value" in node) {
      const name = ["mz", ...path].join("-");
      types.set(name, own ?? "");
      values.set(name, node.$value);
      const extensions = "$extensions" in node ? (node.$extensions as Record<string, { optional?: boolean }>) : {};
      if (extensions["com.matzarpellon"]?.optional === true) optional.add(name);
      return;
    }
    for (const [key, child] of Object.entries(node)) {
      if (!key.startsWith("$")) walk(child, [...path, key], own);
    }
  };
  for (const file of readdirSync(dir, { recursive: true }).map(String)) {
    if (file.endsWith(".json")) walk(JSON.parse(readFileSync(join(dir, file), "utf8")), []);
  }
  return { types, optional, values };
})();

/** `$type` of every component token (`mz-button-shadow` → `shadow`), inherited from its group. */
export const componentTypes: ReadonlyMap<string, string> = componentWalk.types;

/**
 * Optional component tokens (ADR 0032): `$extensions["com.matzarpellon"].optional`. They are
 * not declared in tokens.css; the component reads them with a fallback.
 */
export const optionalComponentNames: ReadonlySet<string> = componentWalk.optional;

/** Raw DTCG `$value` of every component token, before references are resolved. */
export const componentSourceValues: ReadonlyMap<string, unknown> = componentWalk.values;

/** Custom property names declared inside the first `selector { ... }` block of `css`. */
export function declaredIn(css: string, selector: string): Set<string> {
  const start = css.indexOf(`${selector} {`);
  if (start === -1) return new Set();
  const body = css.slice(start, css.indexOf("}", start));
  return new Set([...body.matchAll(/--(mz-[\w-]+)\s*:/g)].map((m) => m[1] as string));
}
