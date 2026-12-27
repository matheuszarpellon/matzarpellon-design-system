import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  componentNames,
  componentSourceValues,
  componentTypes,
  declaredIn,
  optionalComponentNames,
  primitiveNames,
} from "./helpers";

const read = (file: string) => readFileSync(new URL(`../dist/${file}`, import.meta.url), "utf8");
const tokens = JSON.parse(read("tokens.json")) as Record<"light" | "dark", Record<string, unknown>>;
const tokensCss = read("tokens.css");
const themeCss = read("theme.css");
// Declared tokens are in tokens.css; optional ones (ADR 0032) are only in tokens.json.
const names = [...componentNames].filter((name) => !optionalComponentNames.has(name));
const optionalNames = [...optionalComponentNames];
// A color always follows a semantic color, so the theme's light and dark values reach it.
// Other tokens may hold a neutral raw value instead (a transparent shadow, 0px) when they
// add an effect the component did not have and no semantic token means "no effect".
const colorNames = names.filter((name) => componentTypes.get(name) === "color");
const referencing = names.filter((name) => referenceOf(name) !== undefined);
// The declared tokens that point to a semantic token: the ones of ADR 0025, before ADR 0032.
const declaredReferencing = [
  "mz-button-font-weight",
  "mz-button-radius",
  "mz-card-border-color",
  "mz-card-radius",
  "mz-dialog-radius",
];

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

  // A value built from a token (`calc(var(--mz-spacing-base) * 4)`) reads only semantic tokens:
  // a declared token that read another component token would be resolved on :root and miss a
  // theme set in a class; that one is optional instead (ADR 0032).
  it.each(names)("%s does not read a primitive nor a component token", (name) => {
    const rootBlock = tokensCss.slice(tokensCss.indexOf(":root {"), tokensCss.indexOf("}"));
    const value = new RegExp(`--${name}:\\s*([^;]+);`).exec(rootBlock)?.[1] ?? "";
    for (const [, used] of value.matchAll(/var\(--(mz-[\w-]+)\)/g)) {
      expect(primitiveNames.has(used as string), `${name} reads ${used}`).toBe(false);
      expect(componentNames.has(used as string), `${name} reads ${used}`).toBe(false);
    }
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

  // A declared token is resolved on :root and in the mode blocks, so a theme set in a class of
  // an area (which changes the semantic token) would not reach the component. A new token that
  // points to a semantic one, directly or inside calc(), is optional instead (ADR 0032). These
  // five predate that rule and stay declared.
  it.each(names)("%s is declared only if it holds a raw value or predates ADR 0032", (name) => {
    const rootBlock = tokensCss.slice(tokensCss.indexOf(":root {"), tokensCss.indexOf("}"));
    const value = new RegExp(`--${name}:\\s*([^;]+);`).exec(rootBlock)?.[1] ?? "";
    if (/var\(--mz-/.test(value)) expect(declaredReferencing, `${name}: ${value}`).toContain(name);
  });
});

describe("optional component tokens", () => {
  it("finds optional tokens", () => {
    expect(optionalNames).toContain("mz-button-height-md");
  });

  // Not declared anywhere in the CSS: the component's fallback applies until a theme sets them.
  it.each(optionalNames)("%s is not declared in tokens.css nor theme.css", (name) => {
    expect(tokensCss).not.toMatch(new RegExp(`--${name}\\s*:`));
    expect(themeCss).not.toContain(`--${name}`);
  });

  it.each(optionalNames)("%s is in tokens.json for both modes", (name) => {
    expect(tokens.light[name]).toBeDefined();
    expect(tokens.dark[name]).toBeDefined();
  });

  // A color names the token of its fallback: a semantic one or a declared token of the same
  // component, never a primitive, so the default follows the theme in both modes. The one
  // exception is `transparent`, for a color the component did not paint (the EmptyState's
  // background): no semantic token means "no color", and it looks the same in both modes.
  it.each(optionalNames.filter((name) => componentTypes.get(name) === "color"))(
    "%s (color) points to a semantic token",
    (name) => {
      const source = componentSourceValues.get(name);
      if (source === "transparent") return;
      const ref = typeof source === "string" ? /^\{([^}]+)\}$/.exec(source)?.[1] : undefined;
      expect(ref, `expected ${name} to hold a {reference}`).toBeDefined();
      const target = `mz-${(ref as string).replaceAll(".", "-")}`;
      expect(primitiveNames.has(target)).toBe(false);
      expect(optionalComponentNames.has(target)).toBe(false);
    },
  );
});

describe("component tokens with an expression", () => {
  // A token built from a semantic one (`calc({spacing.base} * 4)`) is optional (ADR 0032): the
  // component reads it with the same expression as the fallback (`--spacing(4)`), resolved on the
  // element. tokens.json keeps the resolved value for the tests and other platforms.
  it("resolves calc() references in tokens.json and leaves them out of tokens.css", () => {
    expect(optionalComponentNames.has("mz-action-bar-padding-x")).toBe(true);
    expect(tokens.light["mz-action-bar-padding-x"]).toBe("calc(0.25rem * 4)");
    expect(tokens.dark["mz-carousel-arrow-size"]).toBe("calc(0.25rem * 10)");
    expect(tokensCss).not.toContain("--mz-action-bar-padding-x");
  });
});
