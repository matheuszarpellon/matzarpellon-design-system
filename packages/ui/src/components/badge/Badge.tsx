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
    "inline-flex shrink-0 items-center justify-center gap-1 rounded-full whitespace-nowrap align-middle",
    // No border by default (0px): a theme outlines every badge through the Badge tokens.
    "border-(length:--mz-badge-border-width) border-[color:var(--mz-badge-border-color,var(--mz-color-fg-default))]",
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
      // The soft background of `subtle` with a dashed border in the text color, so the
      // badge stands apart from a filled one by its shape, not only by its color.
      dashed: "border-[length:var(--mz-badge-dashed-border-width,var(--mz-border-width-default))] border-dashed",
    },
    size: {
      // No fixed height: the line height of `text-2xs` plus the vertical padding sets it.
      // The padding gives up the border width, so a theme border keeps the same height.
      xs: "px-2 py-[calc(--spacing(0.75)-var(--mz-badge-border-width))] text-2xs font-[number:var(--mz-badge-xs-font-weight,var(--mz-font-weight-semibold))] [&_svg]:size-2.5",
      sm: "h-5 px-2 text-xs font-[number:var(--mz-badge-font-weight,var(--mz-font-weight-medium))] [&_svg]:size-3",
      md: "h-6 px-2.5 text-sm font-[number:var(--mz-badge-font-weight,var(--mz-font-weight-medium))] [&_svg]:size-3.5",
      lg: "h-7 px-3 text-base font-[number:var(--mz-badge-font-weight,var(--mz-font-weight-medium))] [&_svg]:size-4",
    },
    uppercase: {
      true: "uppercase",
      false: "",
    },
    inline: {
      // The badge text sits on the baseline of the surrounding text. An inline-flex box
      // takes its baseline from its items, so `items-baseline` keeps that baseline on the
      // text even when an icon comes first, and `gap` still spaces icon and text.
      true: "items-baseline align-baseline",
      false: "",
    },
    // Cut to one line with an ellipsis: the badge can shrink down to its container's width
    // and the text part (see `truncateText`) hides the overflow. The whole text stays in
    // the DOM, so screen readers still read all of it.
    truncate: {
      true: "max-w-full min-w-0 shrink",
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
    // Dashed: the `subtle` colors, with the border in the text color (it passes 3:1 against
    // the soft background, since the text passes 4.5:1).
    { tone: "neutral", variant: "dashed", class: "border-fg bg-muted text-fg" },
    { tone: "primary", variant: "dashed", class: "border-primary-text bg-primary-subtle text-primary-text" },
    { tone: "info", variant: "dashed", class: "border-info-text bg-info-subtle text-info-text" },
    { tone: "success", variant: "dashed", class: "border-success-text bg-success-subtle text-success-text" },
    { tone: "warning", variant: "dashed", class: "border-warning-text bg-warning-subtle text-warning-text" },
    { tone: "danger", variant: "dashed", class: "border-danger-text bg-danger-subtle text-danger-text" },
    { tone: "accent", variant: "dashed", class: "border-accent-text bg-accent-subtle text-accent-text" },
    { tone: "accent-2", variant: "dashed", class: "border-accent-2-text bg-accent-2-subtle text-accent-2-text" },
    { tone: "accent-3", variant: "dashed", class: "border-accent-3-text bg-accent-3-subtle text-accent-3-text" },
    // The xs badge has no fixed height: the padding gives up the dashed border width, so
    // the dashed badge is as tall as the others.
    { variant: "dashed", size: "xs", class: "py-[calc(--spacing(0.75)-var(--mz-badge-dashed-border-width,var(--mz-border-width-default)))]" },
  ],
  defaultVariants: {
    tone: "neutral",
    variant: "subtle",
    size: "md",
    inline: false,
    truncate: false,
    uppercase: false,
  },
});

/** Wraps the content of a `truncate` badge, so the ellipsis applies to the text. */
const truncateText = "min-w-0 truncate";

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
   * Visual weight: `solid` fills the badge with the tone color, `subtle` uses a soft
   * background, and `dashed` adds a dashed border to the soft background, to set a badge
   * apart (for example, a missing or hidden state) without relying on color alone.
   * @default "subtle"
   */
  variant?: VariantProps<typeof badgeVariants>["variant"];
  /**
   * Height, padding, text and icon size. `xs` is a compact label (11px semibold text)
   * whose height comes from its line height instead of a fixed value; `sm`, `md` and `lg`
   * have 12px, 14px and 16px text.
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
  /**
   * Keeps the badge on one line and ends the text with an ellipsis when it does not fit
   * its container (for example, a long label over a photo). The badge shrinks to the
   * container's width; the whole text stays in the DOM, so screen readers read all of it.
   * Sighted users only see the cut text, so keep the start of the text meaningful.
   * @default false
   */
  truncate?: boolean;
  /**
   * Shows the text in capital letters (`text-transform: uppercase`). Only the look
   * changes: screen readers read the text as written, so write it in normal case.
   * @default false
   */
  uppercase?: boolean;
  /** Extra classes, merged with the variant classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * Marks a status or a count. A non-interactive `<span>` with no role of its own: its
 * text is read in the flow of the surrounding content. When the text alone is unclear
 * (a bare number), add visually hidden text (`sr-only`) inside it or nearby: `aria-label`
 * is not allowed on an element without a role.
 */
export function Badge({ tone, variant, size, inline, truncate, uppercase, className, children, ...props }: BadgeProps) {
  return (
    <span className={badgeVariants({ tone, variant, size, inline, truncate, uppercase, className })} {...props}>
      {truncate ? <span className={truncateText}>{children}</span> : children}
    </span>
  );
}
