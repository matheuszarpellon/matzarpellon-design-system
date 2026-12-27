import type { ComponentPropsWithRef } from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { alertTones } from "../alert/alertTones";

/**
 * The badge tones: a neutral one, the primary color, the four statuses of Alert (and
 * Toast), taken from the same list so a status has the same name and color everywhere,
 * and the theme's three extra brand colors (ADR 0029).
 */
export const badgeTones = ["neutral", "primary", ...alertTones, "accent", "accent-2", "accent-3"] as const;

/** A tone: `neutral`, `primary`, one of the statuses or one of the brand accents. */
export type BadgeTone = (typeof badgeTones)[number];

const badgeVariants = tv({
  base: [
    "inline-flex shrink-0 items-center justify-center gap-1 rounded-full font-medium whitespace-nowrap align-middle",
    // Any icon library works: every <svg> inside the badge gets the size for its `size`.
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  ],
  variants: {
    tone: {
      neutral: "",
      primary: "",
      info: "",
      success: "",
      warning: "",
      danger: "",
      accent: "",
      "accent-2": "",
      "accent-3": "",
    } satisfies Record<BadgeTone, string>,
    variant: {
      solid: "",
      subtle: "",
    },
    size: {
      // No fixed height: the line height of `text-2xs` plus the vertical padding sets it.
      xs: "px-2 py-0.75 text-2xs font-semibold [&_svg]:size-2.5",
      sm: "h-5 px-2 text-xs [&_svg]:size-3",
      md: "h-6 px-2.5 text-sm [&_svg]:size-3.5",
    },
    inline: {
      // The badge text sits on the baseline of the surrounding text. An inline-flex box
      // takes its baseline from its items, so `items-baseline` keeps that baseline on the
      // text even when an icon comes first, and `gap` still spaces icon and text.
      true: "items-baseline align-baseline",
      false: "",
    },
  },
  compoundVariants: [
    { tone: "neutral", variant: "solid", class: "bg-inverse text-fg-inverse" },
    { tone: "neutral", variant: "subtle", class: "bg-muted text-fg" },
    { tone: "primary", variant: "solid", class: "bg-primary text-primary-fg" },
    { tone: "primary", variant: "subtle", class: "bg-primary-subtle text-primary-text" },
    { tone: "info", variant: "solid", class: "bg-info text-info-fg" },
    { tone: "info", variant: "subtle", class: "bg-info-subtle text-info-text" },
    { tone: "success", variant: "solid", class: "bg-success text-success-fg" },
    { tone: "success", variant: "subtle", class: "bg-success-subtle text-success-text" },
    { tone: "warning", variant: "solid", class: "bg-warning text-warning-fg" },
    { tone: "warning", variant: "subtle", class: "bg-warning-subtle text-warning-text" },
    { tone: "danger", variant: "solid", class: "bg-danger text-danger-fg" },
    { tone: "danger", variant: "subtle", class: "bg-danger-subtle text-danger-text" },
    { tone: "accent", variant: "solid", class: "bg-accent text-accent-fg" },
    { tone: "accent", variant: "subtle", class: "bg-accent-subtle text-accent-text" },
    { tone: "accent-2", variant: "solid", class: "bg-accent-2 text-accent-2-fg" },
    { tone: "accent-2", variant: "subtle", class: "bg-accent-2-subtle text-accent-2-text" },
    { tone: "accent-3", variant: "solid", class: "bg-accent-3 text-accent-3-fg" },
    { tone: "accent-3", variant: "subtle", class: "bg-accent-3-subtle text-accent-3-text" },
  ],
  defaultVariants: {
    tone: "neutral",
    variant: "subtle",
    size: "md",
    inline: false,
  },
});

export interface BadgeProps
  extends Omit<ComponentPropsWithRef<"span">, "className">,
    VariantProps<typeof badgeVariants> {
  /**
   * Meaning conveyed by the color. Color alone is not announced by screen readers, so
   * the text must carry the meaning too (for example "Failed", not just a red dot).
   * `primary` and the brand accents (`accent`, `accent-2`, `accent-3`) mark a category
   * or a highlight in the theme's colors rather than a status.
   * @default "neutral"
   */
  tone?: BadgeTone;
  /**
   * Visual weight: `solid` fills the badge with the tone color, `subtle` uses a soft background.
   * @default "subtle"
   */
  variant?: VariantProps<typeof badgeVariants>["variant"];
  /**
   * Height, padding, text and icon size. `xs` is a compact label (11px semibold text)
   * whose height comes from its line height instead of a fixed value.
   * @default "md"
   */
  size?: VariantProps<typeof badgeVariants>["size"];
  /**
   * Aligns the badge with the baseline of the surrounding text, for a badge inside a
   * sentence or a table cell. Off by default: the badge is centered on the line
   * (`vertical-align: middle`). Has no effect when the parent is a flex or grid container.
   * @default false
   */
  inline?: boolean;
  /** Extra classes, merged with the variant classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * Marks a status or a count. A non-interactive `<span>` with no role of its own: its
 * text is read in the flow of the surrounding content. When the text alone is unclear
 * (a bare number), add visually hidden text (`sr-only`) inside it or nearby: `aria-label`
 * is not allowed on an element without a role.
 */
export function Badge({ tone, variant, size, inline, className, ...props }: BadgeProps) {
  return <span className={badgeVariants({ tone, variant, size, inline, className })} {...props} />;
}
