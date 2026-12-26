import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { primitiveNames } from "./helpers";

const themeCss = readFileSync(new URL("../dist/theme.css", import.meta.url), "utf8");
const themeBlock = /@theme inline \{([^}]*)\}/.exec(themeCss)?.[1] ?? "";

/** [Tailwind variable, value] for every declaration of the `@theme` block. */
const declarations = [...themeBlock.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map(
  (m): [string, string] => [m[1] as string, (m[2] as string).trim()],
);

describe("Tailwind @theme", () => {
  it("has declarations", () => {
    expect(declarations.length).toBeGreaterThan(0);
  });

  it.each(declarations)("%s points to a non-primitive token", (_variable, value) => {
    const name = /^var\(--(mz-[\w-]+)\)$/.exec(value)?.[1];
    expect(name, `expected var(--mz-*), got ${value}`).toBeDefined();
    expect(primitiveNames.has(name as string)).toBe(false);
  });
});
