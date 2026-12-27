import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const tokensCss = readFileSync(new URL("../dist/tokens.css", import.meta.url), "utf8");

describe("radius", () => {
  // Same as Tailwind's `rounded-full`: a fixed 9999px draws the edge of a pill with a different antialiasing.
  it("full is an infinite radius", () => {
    expect(/--mz-radius-full:\s*([^;]+);/.exec(tokensCss)?.[1]).toBe("calc(infinity * 1px)");
  });
});
