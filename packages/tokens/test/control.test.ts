import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { declaredIn } from "./helpers";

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
describe("control tokens", () => {
  it.each([
    ["mz-control-height-sm", "calc(var(--mz-spacing-base) * 8)"],
    ["mz-control-height-md", "calc(var(--mz-spacing-base) * 10)"],
    ["mz-control-height-lg", "calc(var(--mz-spacing-base) * 12)"],
    ["mz-control-padding-x-sm", "calc(var(--mz-spacing-base) * 2.5)"],
    ["mz-control-padding-x-md", "calc(var(--mz-spacing-base) * 3)"],
    ["mz-control-padding-x-lg", "calc(var(--mz-spacing-base) * 4)"],
    ["mz-control-font-size-sm", "var(--mz-font-size-sm)"],
    ["mz-control-font-size-md", "var(--mz-font-size-sm)"],
    ["mz-control-font-size-lg", "var(--mz-font-size-base)"],
    ["mz-control-radius", "var(--mz-radius-md)"],
  ])("%s defaults to %s", (name, value) => {
    expect(root.get(name)).toBe(value);
  });

  // `inherit` makes the custom property invalid at the root, so `font-weight: var(...)` falls back to
  // inheriting, which is what the controls did without the token. Mode blocks pass the theme's value on.
  it("font weight inherits by default", () => {
    expect(root.get("mz-control-font-weight")).toBe("inherit");
    expect(declaredIn(tokensCss, '[data-theme="dark"]').has("mz-control-font-weight")).toBe(true);
  });
});
