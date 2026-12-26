import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/index.ts"],
  format: "esm",
  platform: "neutral",
  dts: true,
  // One output file per source module, so each keeps its own "use client" directive.
  unbundle: true,
  copy: [{ from: "src/styles.css" }],
});
