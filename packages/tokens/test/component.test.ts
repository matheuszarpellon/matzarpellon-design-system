import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { componentNames, componentTypes, declaredIn, primitiveNames } from "./helpers";

const read = (file: string) => readFileSync(new URL(`../dist/${file}`, import.meta.url), "utf8");
const tokens = JSON.parse(read("tokens.json")) as Record<"light" | "dark", Record<string, unknown>>;
const tokensCss = read("tokens.css");
const themeCss = read("theme.css");
const names = [...componentNames];
// A color always follows a semantic color, so the theme's light and dark values reach it.
// Other tokens may hold a neutral raw value instead (a transparent shadow, 0px) when they
// add an effect the component did not have and no semantic token means "no effect".
const colorNames = names.filter((name) => componentTypes.get(name) === "color");
const referencing = names.filter((name) => referenceOf(name) !== undefined);

/** The `var(--mz-*)` a token holds in the `:root` block, or undefined for a raw value. */
function referenceOf(name: string): string | undefined {
  const rootBlock = tokensCss.slice(tokensCss.indexOf(":root {"), tokensCss.indexOf("}"));
  return new RegExp(`--${name}:\\s*var\\(--(mz-[\\w-]+)\\);`).exec(rootBlock)?.[1];
}

describe("component tokens", () => {
  it("finds component tokens", () => {
    expect(names).toContain("mz-card-border-color");
  });

  it.each(colorNames)("%s (color) points to a token", (name) => {
    expect(referenceOf(name), `expected ${name} to hold var(--mz-*)`).toBeDefined();
  });

  it.each(referencing)("%s points to a semantic token", (name) => {
    const target = referenceOf(name);
    expect(target, `expected ${name} to hold var(--mz-*)`).toBeDefined();
    expect(primitiveNames.has(target as string)).toBe(false);
    expect(componentNames.has(target as string)).toBe(false);
    // Same value as the semantic token in both modes: no visual change by default.
    expect(tokens.light[name]).toBe(tokens.light[target as string]);
    expect(tokens.dark[name]).toBe(tokens.dark[target as string]);
  });

  // Declared again in every mode block, so a nested `data-theme` resolves them again.
  it.each(['[data-theme="light"]', '[data-theme="dark"]', '  [data-theme="system"]'])(
    "are declared in %s",
    (selector) => {
      const block = declaredIn(tokensCss, selector);
      for (const name of names) expect(block.has(name), name).toBe(true);
    },
  );

  it.each(names)("%s has no Tailwind utility", (name) => {
    expect(themeCss).not.toContain(`var(--${name})`);
  });
});
