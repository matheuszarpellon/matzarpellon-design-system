import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { declaredIn, primitiveNames } from "./helpers";

const read = (file: string) => readFileSync(new URL(`../dist/${file}`, import.meta.url), "utf8");
const tokens = JSON.parse(read("tokens.json")) as Record<"light" | "dark", Record<string, unknown>>;
const tokensCss = read("tokens.css");

/** Every semantic color token, from either mode, so a token missing in one mode still shows up. */
const semanticColors = [
  ...new Set([...Object.keys(tokens.light), ...Object.keys(tokens.dark)]),
].filter((name) => name.startsWith("mz-color-") && !primitiveNames.has(name));

describe("semantic color modes", () => {
  it("finds semantic color tokens", () => {
    expect(primitiveNames.size).toBeGreaterThan(0);
    expect(semanticColors.length).toBeGreaterThan(0);
  });

  describe.each(["light", "dark"] as const)("%s mode", (mode) => {
    // The mode blocks only hold the mode layer, so a semantic color defined outside
    // src/modes/ (one value for both modes) is missing here too.
    const block = declaredIn(tokensCss, `[data-theme="${mode}"]`);

    it.each(semanticColors)("%s has a value", (name) => {
      expect(typeof tokens[mode][name]).toBe("string");
      expect(block.has(name)).toBe(true);
    });
  });
});
