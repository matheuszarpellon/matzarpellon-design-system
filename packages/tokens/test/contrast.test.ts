import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type ModeTokens = Record<string, string | number>;
const tokens = JSON.parse(
  readFileSync(new URL("../dist/tokens.json", import.meta.url), "utf8"),
) as Record<"light" | "dark", ModeTokens>;

/** WCAG 2.x relative luminance of a #rrggbb color. */
function luminance(hex: string): number {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = channels.map((c) =>
    c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  ) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

const TEXT = 4.5; // WCAG 1.4.3 — normal text, AA
const NON_TEXT = 3; // WCAG 1.4.11 — UI components and focus indicators

const surfaces = ["bg-canvas", "bg-surface", "bg-surface-raised"];
const statuses = ["primary", "danger", "success", "warning", "info"];
/** The extra brand colors (ADR 0029): every pair of a status applies to them too. */
const accents = ["accent", "accent-2", "accent-3"];
const fills = ["neutral", ...statuses];

/** [foreground, background, minimum ratio] using token names without the `mz-color-` prefix. */
const pairs: Array<[string, string, number]> = [
  ...surfaces.flatMap((bg): Array<[string, string, number]> => [
    ["fg-default", bg, TEXT],
    ["fg-muted", bg, TEXT],
    ["border-strong", bg, NON_TEXT],
    ["border-hover", bg, NON_TEXT],
    ["border-danger", bg, NON_TEXT],
    ["border-focus", bg, NON_TEXT],
    ...[...statuses, ...accents].map((s): [string, string, number] => [`${s}-text`, bg, TEXT]),
  ]),
  ["fg-default", "bg-muted", TEXT],
  // Graphic fills (Progress bars and segments) sit on the bg-muted track or on a surface.
  ...["bg-muted", ...surfaces].flatMap((bg) =>
    fills.map((fill): [string, string, number] => [`fill-${fill}`, bg, NON_TEXT]),
  ),
  ["fg-inverse", "bg-inverse", TEXT],
  ...[...statuses, ...accents].flatMap((s): Array<[string, string, number]> => [
    [`${s}-fg`, `${s}-default`, TEXT],
    [`${s}-fg`, `${s}-hover`, TEXT],
    [`${s}-text`, `${s}-subtle`, TEXT],
    ["fg-default", `${s}-subtle`, TEXT],
  ]),
];

/**
 * Badge: every tone × variant pair, as `[text, background]`. Listed on its own so the
 * Badge contrast requirement stays tested even if the generic pairs above change.
 */
const badgeStatusTones = ["primary", "info", "success", "warning", "danger", ...accents];
const badgePairs: Array<[string, string, string, number]> = [
  ["neutral solid", "fg-inverse", "bg-inverse", TEXT],
  ["neutral subtle", "fg-default", "bg-muted", TEXT],
  // `dashed`: the subtle colors plus a dashed border in the text color.
  ["neutral dashed border", "fg-default", "bg-muted", NON_TEXT],
  ...badgeStatusTones.flatMap((tone): Array<[string, string, string, number]> => [
    [`${tone} solid`, `${tone}-fg`, `${tone}-default`, TEXT],
    [`${tone} subtle`, `${tone}-text`, `${tone}-subtle`, TEXT],
    [`${tone} dashed border`, `${tone}-text`, `${tone}-subtle`, NON_TEXT],
  ]),
];

/**
 * Button outline variants (`primary-outline`, `danger-outline`): text and border use
 * `*-text` on the surface fill, and the hover fill is `*-subtle`. Listed on their own so
 * the Button contrast requirement stays tested even if the generic pairs above change.
 * Surfaces include the raised ones, where a button sits inside a Dialog or a Popover.
 */
const buttonOutlineTones = ["primary", "danger"];
const buttonPairs: Array<[string, string, string, number]> = buttonOutlineTones.flatMap(
  (tone): Array<[string, string, string, number]> => [
    ...surfaces.flatMap((bg): Array<[string, string, string, number]> => [
      [`${tone}-outline text`, `${tone}-text`, bg, TEXT],
      [`${tone}-outline border`, `${tone}-text`, bg, NON_TEXT],
    ]),
    [`${tone}-outline hover text`, `${tone}-text`, `${tone}-subtle`, TEXT],
    [`${tone}-outline hover border`, `${tone}-text`, `${tone}-subtle`, NON_TEXT],
  ],
);

/**
 * ToggleGroup pressed items, per `tone`: `*-text` on `*-subtle` (and as the chip border on
 * a surface), and the `inverse` tone, `fg-inverse` on `bg-inverse` with a `bg-inverse`
 * chip border on the surface.
 */
const toggleTones = ["primary", ...accents];
const togglePairs: Array<[string, string, string, number]> = [
  ...toggleTones.flatMap((tone): Array<[string, string, string, number]> => [
    [`${tone} pressed text`, `${tone}-text`, `${tone}-subtle`, TEXT],
    ...surfaces.map((bg): [string, string, string, number] => [`${tone} chip border`, `${tone}-text`, bg, NON_TEXT]),
  ]),
  ["inverse pressed text", "fg-inverse", "bg-inverse", TEXT],
  ...surfaces.map((bg): [string, string, string, number] => ["inverse chip border", "bg-inverse", bg, NON_TEXT]),
];

describe.each(["light", "dark"] as const)("%s mode contrast (WCAG 2.2 AA)", (mode) => {
  const color = (name: string) => {
    const value = tokens[mode][`mz-color-${name}`];
    if (typeof value !== "string") throw new Error(`Missing color token: ${name}`);
    return value;
  };

  it.each(pairs)("%s on %s ≥ %d:1", (fg, bg, min) => {
    expect(contrast(color(fg), color(bg))).toBeGreaterThanOrEqual(min);
  });

  it.each(badgePairs)("badge %s: %s on %s ≥ %d:1", (_badge, fg, bg, min) => {
    expect(contrast(color(fg), color(bg))).toBeGreaterThanOrEqual(min);
  });

  it.each(buttonPairs)("button %s: %s on %s ≥ %d:1", (_button, fg, bg, min) => {
    expect(contrast(color(fg), color(bg))).toBeGreaterThanOrEqual(min);
  });

  it.each(togglePairs)("toggle group %s: %s on %s ≥ %d:1", (_toggle, fg, bg, min) => {
    expect(contrast(color(fg), color(bg))).toBeGreaterThanOrEqual(min);
  });
});
