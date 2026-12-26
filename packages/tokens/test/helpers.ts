import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const primitiveDir = fileURLToPath(new URL("../src/primitive/", import.meta.url));

/** Collects the names of every DTCG token (a node with `$value`) as `mz-<path>`. */
function tokenNames(node: unknown, path: string[], out: Set<string>): Set<string> {
  if (typeof node !== "object" || node === null) return out;
  if ("$value" in node) return out.add(["mz", ...path].join("-"));
  for (const [key, child] of Object.entries(node)) {
    if (!key.startsWith("$")) tokenNames(child, [...path, key], out);
  }
  return out;
}

/** Names of the primitive tokens (`mz-color-gray-500`...), read from the DTCG source. */
export const primitiveNames: ReadonlySet<string> = readdirSync(primitiveDir, { recursive: true })
  .map(String)
  .filter((file) => file.endsWith(".json"))
  .reduce(
    (names, file) => tokenNames(JSON.parse(readFileSync(join(primitiveDir, file), "utf8")), [], names),
    new Set<string>(),
  );

/** Custom property names declared inside the first `selector { ... }` block of `css`. */
export function declaredIn(css: string, selector: string): Set<string> {
  const start = css.indexOf(`${selector} {`);
  if (start === -1) return new Set();
  const body = css.slice(start, css.indexOf("}", start));
  return new Set([...body.matchAll(/--(mz-[\w-]+)\s*:/g)].map((m) => m[1] as string));
}
