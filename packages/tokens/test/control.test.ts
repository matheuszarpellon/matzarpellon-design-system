import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { declaredIn, optionalComponentNames } from "./helpers";

const tokensCss = readFileSync(new URL("../dist/tokens.css", import.meta.url), "utf8");
const root = declaredValues(":root");

/** `name → value` of the custom properties declared in the first `selector { ... }` block. */
function declaredValues(selector: string): Map<string, string> {
  const start = tokensCss.indexOf(`${selector} {`);
  const body = tokensCss.slice(start, tokensCss.indexOf("}", start));
  return new Map([...body.matchAll(/--(mz-[\w-]+):\s*([^;]+);/g)].map((m) => [m[1] as string, m[2] as string]));
}

// The control tokens replace Tailwind classes (`h-10`, `px-3`, `text-sm`, `rounded-md`), so their
// defaults must give the same values, following the spacing and text tokens as those classes did.
// They point to semantic tokens, so they are optional (ADR 0032): the controls read them with the
// same expression as the fallback, and tokens.json keeps the resolved value.
const tokens = JSON.parse(readFileSync(new URL("../dist/tokens.json", import.meta.url), "utf8")) as Record<
  "light" | "dark",
  Record<string, unknown>
>;

describe("control tokens", () => {
  it.each([
    ["mz-control-height-sm", "calc(0.25rem * 8)"],
    ["mz-control-height-md", "calc(0.25rem * 10)"],
    ["mz-control-height-lg", "calc(0.25rem * 12)"],
    ["mz-control-padding-x-sm", "calc(0.25rem * 2.5)"],
    ["mz-control-padding-x-md", "calc(0.25rem * 3)"],
    ["mz-control-padding-x-lg", "calc(0.25rem * 4)"],
    ["mz-control-font-size-sm", tokens.light["mz-font-size-sm"]],
    ["mz-control-font-size-md", tokens.light["mz-font-size-sm"]],
    ["mz-control-font-size-lg", tokens.light["mz-font-size-base"]],
    ["mz-control-radius", tokens.light["mz-radius-md"]],
  ])("%s is optional and resolves to %s", (name, value) => {
    expect(optionalComponentNames.has(name)).toBe(true);
    expect(root.has(name)).toBe(false);
    expect(tokens.light[name]).toBe(value);
    expect(tokens.dark[name]).toBe(value);
  });

  // `inherit` makes the custom property invalid at the root, so `font-weight: var(...)` falls back to
  // inheriting, which is what the controls did without the token. Mode blocks pass the theme's value on.
  it("font weight inherits by default", () => {
    expect(root.get("mz-control-font-weight")).toBe("inherit");
    expect(declaredIn(tokensCss, '[data-theme="dark"]').has("mz-control-font-weight")).toBe(true);
  });
});
