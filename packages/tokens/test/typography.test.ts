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
  });

  // Written as Tailwind writes it, `calc(height / size)`, and not as a rounded decimal: 12px × 1.3333333333333333 is
  // 15.99999px, which the browser rounds down, so a page of such lines ends up shorter than with Tailwind's own scale.
  it.each(lineHeights)("%s is declared in CSS as the exact height / size division", (name) => {
    const step = name.slice("mz-font-line-height-".length);
    const size = Number(/^([\d.]+)rem$/.exec(String(tokens.light[`mz-font-size-${step}`]))?.[1]);
    const declared = new RegExp(`--${name}:\\s*([^;]+);`).exec(tokensCss)?.[1]?.trim();
    const division = /^calc\(([\d.]+) \/ ([\d.]+)\)$/.exec(declared ?? "");
    expect(division, `${name} is declared as ${declared}`).not.toBeNull();
    expect(Number(division?.[2])).toBe(size);
    expect(Number(division?.[1]) / Number(division?.[2])).toBeCloseTo(tokens.light[name] as number, 12);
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
