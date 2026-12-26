import { DocsContainer, type DocsContainerProps } from "@storybook/addon-docs/blocks";
import { type PropsWithChildren, useSyncExternalStore } from "react";
import { themes } from "storybook/theming";
import { getColorMode, subscribeColorMode } from "./colorMode";

/** Docs pages follow the Theme toolbar: the page chrome switches with the tokens. */
export function ThemedDocsContainer({ children, context }: PropsWithChildren<DocsContainerProps>) {
  const mode = useSyncExternalStore(subscribeColorMode, getColorMode);
  return (
    <DocsContainer context={context} theme={mode === "dark" ? themes.dark : themes.light}>
      {children}
    </DocsContainer>
  );
}
