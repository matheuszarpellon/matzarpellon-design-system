// Keeps the `theme` toolbar global in sync with `data-theme` on <html>, also on MDX docs pages.
//
// Story decorators only run when a story renders, so a docs page made only of MDX would never
// see the toolbar change. This module listens to the preview channel instead, which reports
// the globals for every kind of page.
import { GLOBALS_UPDATED, SET_GLOBALS } from "storybook/internal/core-events";
import { addons } from "storybook/preview-api";

export type ColorMode = "light" | "dark";

const listeners = new Set<() => void>();
let current: ColorMode = "light";

function toMode(value: unknown): ColorMode {
  return value === "dark" ? "dark" : "light";
}

/** Sets the color mode of the whole preview (stories and docs pages). */
export function applyColorMode(value: unknown) {
  const mode = toMode(value);
  document.documentElement.dataset.theme = mode;
  if (mode === current) return;
  current = mode;
  listeners.forEach((listener) => listener());
}

export function getColorMode(): ColorMode {
  return current;
}

export function subscribeColorMode(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

interface GlobalsPayload {
  globals?: { theme?: unknown };
}

const channel = addons.getChannel();
const onGlobals = ({ globals }: GlobalsPayload) => applyColorMode(globals?.theme);
channel.on(SET_GLOBALS, onGlobals);
channel.on(GLOBALS_UPDATED, onGlobals);
