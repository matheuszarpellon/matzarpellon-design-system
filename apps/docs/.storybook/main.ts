import { fileURLToPath } from "node:url";
import { defineMain } from "@storybook/react-vite/node";
import tailwindcss from "@tailwindcss/vite";
import { mergeConfig } from "vite";

const uiSource = fileURLToPath(new URL("../../../packages/ui/src/index.ts", import.meta.url));

export default defineMain({
  framework: "@storybook/react-vite",
  stories: ["../src/**/*.mdx", "../../../packages/ui/src/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y", "@storybook/addon-vitest"],
  viteFinal: (config) =>
    mergeConfig(config, {
      plugins: [tailwindcss()],
      // Docs read the components from source, so edits show up without rebuilding the package.
      resolve: { alias: { "@matzarpellon/ui": uiSource } },
    }),
});
