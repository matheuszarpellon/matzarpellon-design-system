import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (file: string) => readFileSync(new URL(`../dist/${file}`, import.meta.url), "utf8");
const tokens = JSON.parse(read("tokens.json")) as Record<"light" | "dark", Record<string, unknown>>;
const tokensCss = read("tokens.css");

const lineHeights = Object.keys(tokens.light).filter((name) => name.startsWith("mz-font-line-height-"));

describe("line heights", () => {
  it("finds line-height tokens", () => {
    expect(lineHeights.length).toBeGreaterThan(0);
  });

  // A unitless ratio follows the font size; a fixed length (rem) does not.
  it.each(lineHeights)("%s is a unitless ratio", (name) => {
    expect(typeof tokens.light[name]).toBe("number");
    const declared = new RegExp(`--${name}:\\s*([^;]+);`).exec(tokensCss)?.[1]?.trim();
    expect(declared).toMatch(/^\d+(\.\d+)?$/);
  });

  it.each(lineHeights)("%s keeps the absolute height of its size step", (name) => {
    const step = name.slice("mz-font-line-height-".length);
    const size = String(tokens.light[`mz-font-size-${step}`]);
    const rem = Number(/^([\d.]+)rem$/.exec(size)?.[1]);
    const height = rem * (tokens.light[name] as number);
    // Tailwind's scale: every line height lands on a quarter rem (4px at 16px).
    expect(Math.abs(height * 4 - Math.round(height * 4))).toBeLessThan(1e-9);
  });
});
