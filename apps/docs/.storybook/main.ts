import { fileURLToPath } from "node:url";
import { defineMain } from "@storybook/react-vite/node";
import tailwindcss from "@tailwindcss/vite";
import { mergeConfig } from "vite";

const uiSource = fileURLToPath(new URL("../../../packages/ui/src/index.ts", import.meta.url));

export default defineMain({
  framework: "@storybook/react-vite",
  stories: [
    "../src/**/*.mdx",
    "../src/**/*.stories.@(ts|tsx)",
    "../../../packages/ui/src/**/*.stories.@(ts|tsx)",
  ],
  // Sidebar order: introduction, then the guides, then the tokens, then the components.
  storySorts: [
    {
      order: [
        "Introdução",
        "Guias",
        ["Instalação", "Tema", "Modo escuro"],
        "Tokens",
        ["Cores", "Tipografia", "Espaçamento", "Raio", "Sombra", "Motion", "Z-index"],
        "*",
      ],
    },
  ],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y", "@storybook/addon-vitest"],
  viteFinal: (config) =>
    mergeConfig(config, {
      plugins: [tailwindcss()],
      // Docs read the components from source, so edits show up without rebuilding the package.
      resolve: { alias: { "@matzarpellon/ui": uiSource } },
    }),
});
