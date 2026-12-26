import type { Preview } from "@storybook/react-vite";
import { useEffect } from "react";
import "./preview.css";

const preview: Preview = {
  globalTypes: {
    theme: {
      description: "Color mode",
      toolbar: {
        title: "Theme",
        icon: "mirror",
        items: [
          { value: "light", title: "Light", icon: "sun" },
          { value: "dark", title: "Dark", icon: "moon" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: "light",
  },
  decorators: [
    (Story, context) => {
      const theme = String(context.globals.theme ?? "light");
      useEffect(() => {
        document.documentElement.dataset.theme = theme;
      }, [theme]);
      return <Story />;
    },
  ],
  parameters: {
    layout: "centered",
    controls: {
      matchers: { color: /(background|color)$/i },
    },
    // Accessibility violations fail the story tests (ADR 0010).
    a11y: { test: "error" },
  },
};

export default preview;
