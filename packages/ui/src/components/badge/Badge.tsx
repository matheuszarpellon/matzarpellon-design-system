import type { ComponentPropsWithRef } from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { alertTones } from "../alert/alertTones";

/**
 * The badge tones: a neutral one, the primary color, the four statuses of Alert (and
 * Toast), taken from the same list so a status has the same name and color everywhere,
 * the theme's three extra brand colors (ADR 0029) and `surface`, a surface-colored badge
 * outlined in the ink color.
 */
export const badgeTones = ["neutral", "primary", ...alertTones, "accent", "accent-2", "accent-3", "surface"] as const;

/** A tone: `neutral`, `primary`, one of the statuses, one of the brand accents or `surface`. */
export type BadgeTone = (typeof badgeTones)[number];

const badgeVariants = tv({
  base: [
    "inline-flex shrink-0 items-center justify-center gap-1 rounded-full whitespace-nowrap align-middle",
    // Any icon library works: every <svg> inside the badge gets the size for its `size`.
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  ],
  variants: {
    // No border by default (0px): a theme outlines every badge, or a single tone, through the
    // Badge tokens. Each tone reads its own border tokens first, then the ones of every badge.
    tone: {
      neutral:
        "border-[length:var(--mz-badge-neutral-border-width,var(--mz-badge-border-width))] border-[color:var(--mz-badge-neutral-border-color,var(--mz-badge-border-color,var(--mz-color-fg-default)))]",
      primary:
        "border-[length:var(--mz-badge-primary-border-width,var(--mz-badge-border-width))] border-[color:var(--mz-badge-primary-border-color,var(--mz-badge-border-color,var(--mz-color-fg-default)))]",
      info:
        "border-[length:var(--mz-badge-info-border-width,var(--mz-badge-border-width))] border-[color:var(--mz-badge-info-border-color,var(--mz-badge-border-color,var(--mz-color-fg-default)))]",
      success:
        "border-[length:var(--mz-badge-success-border-width,var(--mz-badge-border-width))] border-[color:var(--mz-badge-success-border-color,var(--mz-badge-border-color,var(--mz-color-fg-default)))]",
      warning:
        "border-[length:var(--mz-badge-warning-border-width,var(--mz-badge-border-width))] border-[color:var(--mz-badge-warning-border-color,var(--mz-badge-border-color,var(--mz-color-fg-default)))]",
      danger:
        "border-[length:var(--mz-badge-danger-border-width,var(--mz-badge-border-width))] border-[color:var(--mz-badge-danger-border-color,var(--mz-badge-border-color,var(--mz-color-fg-default)))]",
      accent:
        "border-[length:var(--mz-badge-accent-border-width,var(--mz-badge-border-width))] border-[color:var(--mz-badge-accent-border-color,var(--mz-badge-border-color,var(--mz-color-fg-default)))]",
      "accent-2":
        "border-[length:var(--mz-badge-accent-2-border-width,var(--mz-badge-border-width))] border-[color:var(--mz-badge-accent-2-border-color,var(--mz-badge-border-color,var(--mz-color-fg-default)))]",
      "accent-3":
        "border-[length:var(--mz-badge-accent-3-border-width,var(--mz-badge-border-width))] border-[color:var(--mz-badge-accent-3-border-color,var(--mz-badge-border-color,var(--mz-color-fg-default)))]",
      // Surface background, text and border in the ink color, outlined by default so it
      // stands apart from a surface behind it.
      surface: [
        "border-[length:var(--mz-badge-surface-border-width,var(--mz-border-width-default))] border-[color:var(--mz-badge-surface-border-color,var(--mz-badge-border-color,var(--mz-color-fg-default)))]",
        "bg-surface text-fg",
      ],
    } satisfies Record<BadgeTone, string | string[]>,
    variant: {
      solid: "",
      subtle: "",
      // The soft background of `subtle` with a dashed border in the text color, so the
      // badge stands apart from a filled one by its shape, not only by its color.
      dashed: "border-[length:var(--mz-badge-dashed-border-width,var(--mz-border-width-default))] border-dashed",
    },
    // Every size reads optional tokens (ADR 0032) with the semantic value as the fallback, so
    // a theme can change a size, for example from a breakpoint up in a media query.
    size: {
      // No fixed height: the line height plus the vertical padding sets it. The padding
      // gives up the border width (see the compound variants), so a border keeps the height.
      xs: [
        "px-[var(--mz-badge-xs-padding-x,--spacing(2))]",
        "text-[length:var(--mz-badge-xs-font-size,var(--mz-font-size-2xs))] leading-[var(--mz-badge-xs-line-height,var(--mz-font-line-height-2xs))]",
        "font-[number:var(--mz-badge-xs-font-weight,var(--mz-font-weight-semibold))] [&_svg]:size-2.5",
      ],
      sm: [
        "h-[var(--mz-badge-sm-height,--spacing(5))] px-[var(--mz-badge-sm-padding-x,--spacing(2))]",
        "text-[length:var(--mz-badge-sm-font-size,var(--mz-font-size-xs))] leading-[var(--mz-badge-sm-line-height,var(--mz-font-line-height-xs))]",
        "font-[number:var(--mz-badge-font-weight,var(--mz-font-weight-medium))] [&_svg]:size-3",
      ],
      md: [
        "h-[var(--mz-badge-md-height,--spacing(6))] px-[var(--mz-badge-md-padding-x,--spacing(2.5))]",
        "text-[length:var(--mz-badge-md-font-size,var(--mz-font-size-sm))] leading-[var(--mz-badge-md-line-height,var(--mz-font-line-height-sm))]",
        "font-[number:var(--mz-badge-font-weight,var(--mz-font-weight-medium))] [&_svg]:size-3.5",
      ],
      lg: [
        "h-[var(--mz-badge-lg-height,--spacing(7))] px-[var(--mz-badge-lg-padding-x,--spacing(3))]",
        "text-[length:var(--mz-badge-lg-font-size,var(--mz-font-size-base))] leading-[var(--mz-badge-lg-line-height,var(--mz-font-line-height-base))]",
        "font-[number:var(--mz-badge-font-weight,var(--mz-font-weight-medium))] [&_svg]:size-4",
      ],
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
    // The xs badge has no fixed height: its padding gives up the tone's border width.
    {
      tone: "neutral",
      size: "xs",
      class: "py-[calc(var(--mz-badge-xs-padding-y,--spacing(0.75))-var(--mz-badge-neutral-border-width,var(--mz-badge-border-width)))]",
    },
    {
      tone: "primary",
      size: "xs",
      class: "py-[calc(var(--mz-badge-xs-padding-y,--spacing(0.75))-var(--mz-badge-primary-border-width,var(--mz-badge-border-width)))]",
    },
    {
      tone: "info",
      size: "xs",
      class: "py-[calc(var(--mz-badge-xs-padding-y,--spacing(0.75))-var(--mz-badge-info-border-width,var(--mz-badge-border-width)))]",
    },
    {
      tone: "success",
      size: "xs",
      class: "py-[calc(var(--mz-badge-xs-padding-y,--spacing(0.75))-var(--mz-badge-success-border-width,var(--mz-badge-border-width)))]",
    },
    {
      tone: "warning",
      size: "xs",
      class: "py-[calc(var(--mz-badge-xs-padding-y,--spacing(0.75))-var(--mz-badge-warning-border-width,var(--mz-badge-border-width)))]",
    },
    {
      tone: "danger",
      size: "xs",
      class: "py-[calc(var(--mz-badge-xs-padding-y,--spacing(0.75))-var(--mz-badge-danger-border-width,var(--mz-badge-border-width)))]",
    },
    {
      tone: "accent",
      size: "xs",
      class: "py-[calc(var(--mz-badge-xs-padding-y,--spacing(0.75))-var(--mz-badge-accent-border-width,var(--mz-badge-border-width)))]",
    },
    {
      tone: "accent-2",
      size: "xs",
      class: "py-[calc(var(--mz-badge-xs-padding-y,--spacing(0.75))-var(--mz-badge-accent-2-border-width,var(--mz-badge-border-width)))]",
    },
    {
      tone: "accent-3",
      size: "xs",
      class: "py-[calc(var(--mz-badge-xs-padding-y,--spacing(0.75))-var(--mz-badge-accent-3-border-width,var(--mz-badge-border-width)))]",
    },
    {
      tone: "surface",
      size: "xs",
      class: "py-[calc(var(--mz-badge-xs-padding-y,--spacing(0.75))-var(--mz-badge-surface-border-width,var(--mz-border-width-default)))]",
    },
    // Same for the dashed badge, with the dashed border width (after the tones, so it wins).
    {
      variant: "dashed",
      size: "xs",
      class:
        "py-[calc(var(--mz-badge-xs-padding-y,--spacing(0.75))-var(--mz-badge-dashed-border-width,var(--mz-border-width-default)))]",
    },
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
   * or a highlight in the theme's colors rather than a status. `surface` is a badge in the
   * surface color with its text and a border in the ink color, the same in every `variant`
   * (`dashed` makes the border dashed), for a white badge over a photo or a colored area.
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
