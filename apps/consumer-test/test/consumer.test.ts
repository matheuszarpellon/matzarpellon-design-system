// Compiles the CSS a host project writes, against the BUILT @matzarpellon/ui package
// (resolved through its package exports, like any host project), and checks that the
// classes used by the compiled components and the `--mz-*` variables reach the output.
//
// The classes are derived from dist/, so this test does not change per component.
import { execFile } from "node:child_process";
import { mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { beforeAll, describe, expect, it } from "vitest";

const run = promisify(execFile);
const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const tailwindBin = join(dirname(require.resolve("@tailwindcss/cli/package.json")), "dist/index.mjs");
const uiDist = dirname(require.resolve("@matzarpellon/ui"));
const tokensCssPath = require.resolve("@matzarpellon/tokens/tokens.css");

/** Runs the Tailwind CLI on `css` (written inside this package, so imports resolve here). */
async function compile(css: string): Promise<string> {
  const dir = await mkdtemp(join(root, ".tmp-"));
  try {
    const input = join(dir, "input.css");
    const output = join(dir, "output.css");
    await writeFile(input, css);
    await run(process.execPath, [tailwindBin, "-i", input, "-o", output], { cwd: dir });
    return await readFile(output, "utf8");
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

async function jsFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  return entries
    .filter((e) => e.isFile() && e.name.endsWith(".js"))
    .map((e) => join(e.parentPath, e.name));
}

/** Every whitespace-separated word inside a string literal of the compiled components. */
async function candidateClasses(): Promise<string[]> {
  const words = new Set<string>();
  for (const file of await jsFiles(uiDist)) {
    const source = await readFile(file, "utf8");
    for (const match of source.matchAll(/"([^"\\\n]*)"|'([^'\\\n]*)'|`([^`\\]*)`/g)) {
      const literal = match[1] ?? match[2] ?? match[3] ?? "";
      for (const word of literal.split(/\s+/)) {
        // Braces would be read as brace expansion by `@source inline()`.
        if (word && !/[{}$"'`;]/.test(word)) words.add(word);
      }
    }
  }
  return [...words];
}

/** CSS class selector Tailwind writes for a candidate (CSS.escape for these characters). */
const selectorOf = (candidate: string) => `.${candidate.replace(/[^\w-]/g, "\\$&")}`;

const hasSelector = (css: string, candidate: string) =>
  new RegExp(`${selectorOf(candidate).replace(/[\\.[\]()*+?^$|]/g, "\\$&")}(?![\\w-])`).test(css);

/** Names of the custom properties declared inside the first `selector { ... }` block. */
function declaredIn(css: string, selector: string): Set<string> {
  const start = css.indexOf(`${selector} {`);
  if (start === -1) return new Set();
  const body = css.slice(start, css.indexOf("}", start));
  return new Set([...body.matchAll(/(--mz-[\w-]+)\s*:/g)].map((m) => m[1] as string));
}

let output = "";
let usedClasses: string[] = [];

beforeAll(async () => {
  output = await compile('@import "tailwindcss";\n@import "@matzarpellon/ui/styles.css";\n');

  // Control build: Tailwind sees every candidate explicitly, without relying on the
  // package's `@source`. The candidates it turns into classes are the ones that count.
  const candidates = await candidateClasses();
  const control = await compile(
    [
      '@import "tailwindcss" source(none);',
      '@import "@matzarpellon/tokens/theme.css";',
      `@source inline("${candidates.join(" ")}");`,
      "",
    ].join("\n"),
  );
  usedClasses = candidates.filter((c) => hasSelector(control, c));
}, 60_000);

describe("host project build", () => {
  it("finds classes in the compiled components", () => {
    // Guards against the extraction silently finding nothing.
    expect(usedClasses.length).toBeGreaterThan(10);
  });

  it("generates every class used by the compiled components", () => {
    const missing = usedClasses.filter((c) => !hasSelector(output, c));
    expect(missing).toEqual([]);
  });

  it("declares every --mz-* variable under :root", async () => {
    const tokensCss = await readFile(tokensCssPath, "utf8");
    const expected = declaredIn(tokensCss, ":root");
    expect(expected.size).toBeGreaterThan(0);
    expect([...expected].filter((name) => !declaredIn(output, ":root").has(name))).toEqual([]);
  });

  it.each(['[data-theme="dark"]', '[data-theme="light"]'])(
    "declares the mode variables under %s",
    async (selector) => {
      const tokensCss = await readFile(tokensCssPath, "utf8");
      const expected = declaredIn(tokensCss, selector);
      expect(expected.size).toBeGreaterThan(0);
      expect([...expected].filter((name) => !declaredIn(output, selector).has(name))).toEqual([]);
    },
  );
});
