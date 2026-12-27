"use client";

import { Button as BaseButton } from "@base-ui/react/button";
import type { ReactNode } from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { focusRing } from "../control/focusRing";
import { Spinner } from "../spinner/Spinner";

/**
 * Optional component tokens (ADR 0032) are read with a fallback, `var(--mz-button-…, <today's
 * value>)`, and are not declared in tokens.css: a theme can set them anywhere (also in a class
 * on a nested area) and nothing changes until it does.
 */
const filledBorder =
  "border-(length:--mz-button-filled-border-width) border-[color:var(--mz-button-filled-border-color,var(--mz-color-border-strong))]";

/**
 * Button styles, shared with IconButton and the button-styled Link so they look the same.
 * Internal: not exported from the package root.
 */
export const buttonVariants = tv({
  slots: {
    root: [
      "relative inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap select-none",
      // Component tokens: a host project changes the weight of every button in one place. The
      // radius and the shadow at rest come with the size (see `size`).
      "font-(--mz-button-font-weight)",
      // Component tokens: the pressed state (move and shadow). No effect by default. The press
      // is instant (only colors transition), so it is not motion for prefers-reduced-motion.
      "not-data-disabled:active:translate-(--mz-button-active-translate) not-data-disabled:active:shadow-(--mz-button-active-shadow)",
      "transition-colors",
      focusRing,
      "data-disabled:cursor-not-allowed data-disabled:opacity-(--mz-button-disabled-opacity)",
      // Any icon library works: every <svg> inside the button gets the size for its `size`.
      "[&_svg]:pointer-events-none [&_svg]:shrink-0",
    ],
    // Wraps the icons and the label, so `loading` can hide them without changing the width.
    content: "inline-flex items-center justify-center",
    icon: "inline-flex shrink-0 items-center",
    // The spinner sits on top of the (invisible) content, centered.
    spinner: "absolute inset-0 flex items-center justify-center",
  },
  variants: {
    // Rendered as a link (`render={<a href />}`), each variant keeps its text color on hover,
    // so a page rule such as `a:hover { color: … }` does not repaint it. Only with `href`: a
    // `<button>` is not matched by those rules, and its hover stays as it was. The rule repeats
    // the color at rest, so it changes nothing when disabled. A `className` that changes the
    // text color passes the same `[&[href]]:hover:text-…` too, which replaces this one. Written
    // out in full (not built from a helper), so Tailwind finds every class.
    variant: {
      // The filled variants get a border only when a theme sets --mz-button-filled-border-width.
      primary: { root: `${filledBorder} bg-primary text-primary-fg [&[href]]:hover:text-primary-fg not-data-disabled:hover:bg-primary-hover` },
      secondary: {
        root: "border-(length:--mz-border-width-control) border-border-strong bg-surface text-fg [&[href]]:hover:text-fg not-data-disabled:hover:bg-[color:var(--mz-button-secondary-hover-bg,var(--mz-color-bg-muted))]",
      },
      ghost: {
        root: "bg-transparent text-fg [&[href]]:hover:text-fg not-data-disabled:hover:bg-[color:var(--mz-button-ghost-hover-bg,var(--mz-color-bg-muted))]",
      },
      danger: { root: `${filledBorder} bg-danger text-danger-fg [&[href]]:hover:text-danger-fg not-data-disabled:hover:bg-danger-hover` },
      // Outlined in the status color. Border and text use the `*-text` token, which passes
      // 4.5:1 on every surface in both modes (so the border passes 3:1 too), and the hover
      // tints the fill with `*-subtle`, where the `*-text` color still passes 4.5:1.
      "primary-outline": {
        root: "border-(length:--mz-border-width-control) border-primary-text bg-surface text-primary-text [&[href]]:hover:text-primary-text not-data-disabled:hover:bg-[color:var(--mz-button-primary-outline-hover-bg,var(--mz-color-primary-subtle))]",
      },
      "danger-outline": {
        root: "border-(length:--mz-border-width-control) border-danger-text bg-surface text-danger-text [&[href]]:hover:text-danger-text not-data-disabled:hover:bg-[color:var(--mz-button-danger-outline-hover-bg,var(--mz-color-danger-subtle))]",
      },
      // The theme's extra brand colors (ADR 0029), filled like `primary`.
      accent: { root: `${filledBorder} bg-accent text-accent-fg [&[href]]:hover:text-accent-fg not-data-disabled:hover:bg-accent-hover` },
      "accent-2": { root: `${filledBorder} bg-accent-2 text-accent-2-fg [&[href]]:hover:text-accent-2-fg not-data-disabled:hover:bg-accent-2-hover` },
      "accent-3": { root: `${filledBorder} bg-accent-3 text-accent-3-fg [&[href]]:hover:text-accent-3-fg not-data-disabled:hover:bg-accent-3-hover` },
      // An underlined text button ("Cancel", "Clear selection"): the height of its size (so the
      // touch target stays), but no fill, border nor shadow, and no padding by default.
      link: {
        root: [
          "bg-transparent text-[color:var(--mz-button-link-color,var(--mz-color-primary-text))] underline underline-offset-[var(--mz-button-link-underline-offset,2px)]",
          "[&[href]]:hover:text-[color:var(--mz-button-link-color,var(--mz-color-primary-text))]",
          "font-[weight:var(--mz-button-link-font-weight,var(--mz-button-font-weight))]",
          "not-data-disabled:hover:decoration-(length:--mz-button-link-hover-decoration-thickness)",
        ],
      },
    },
    // Each size reads its optional tokens (height, padding, label size, line height, radius and
    // shadow at rest), falling back to the spacing scale, the semantic size and the global button
    // tokens.
    // Written out in full, so Tailwind finds every class.
    size: {
      sm: {
        root: [
          "h-[var(--mz-button-height-sm,--spacing(8))] px-[var(--mz-button-padding-x-sm,--spacing(3))]",
          "text-[length:var(--mz-button-font-size-sm,var(--mz-font-size-sm))] leading-[var(--mz-button-line-height-sm,var(--mz-font-line-height-sm))]",
          "rounded-[var(--mz-button-radius-sm,var(--mz-button-radius))] shadow-[shadow:var(--mz-button-shadow-sm,var(--mz-button-shadow))]",
          "[&_svg]:size-4",
        ],
        content: "gap-1.5",
      },
      md: {
        root: [
          "h-[var(--mz-button-height-md,--spacing(10))] px-[var(--mz-button-padding-x-md,--spacing(4))]",
          "text-[length:var(--mz-button-font-size-md,var(--mz-font-size-sm))] leading-[var(--mz-button-line-height-md,var(--mz-font-line-height-sm))]",
          "rounded-[var(--mz-button-radius-md,var(--mz-button-radius))] shadow-[shadow:var(--mz-button-shadow-md,var(--mz-button-shadow))]",
          "[&_svg]:size-4",
        ],
        content: "gap-2",
      },
      // Same as `md`, but 44px tall: the minimum touch target (WCAG 2.5.5 AAA, Apple HIG).
      touch: {
        root: [
          "h-[var(--mz-button-height-touch,--spacing(11))] px-[var(--mz-button-padding-x-touch,--spacing(4))]",
          "text-[length:var(--mz-button-font-size-touch,var(--mz-font-size-sm))] leading-[var(--mz-button-line-height-touch,var(--mz-font-line-height-sm))]",
          "rounded-[var(--mz-button-radius-touch,var(--mz-button-radius))] shadow-[shadow:var(--mz-button-shadow-touch,var(--mz-button-shadow))]",
          "[&_svg]:size-4",
        ],
        content: "gap-2",
      },
      lg: {
        root: [
          "h-[var(--mz-button-height-lg,--spacing(12))] px-[var(--mz-button-padding-x-lg,--spacing(6))]",
          "text-[length:var(--mz-button-font-size-lg,var(--mz-font-size-base))] leading-[var(--mz-button-line-height-lg,var(--mz-font-line-height-base))]",
          "rounded-[var(--mz-button-radius-lg,var(--mz-button-radius))] shadow-[shadow:var(--mz-button-shadow-lg,var(--mz-button-shadow))]",
          "[&_svg]:size-5",
        ],
        content: "gap-2",
      },
      xl: {
        root: [
          "h-[var(--mz-button-height-xl,--spacing(13))] px-[var(--mz-button-padding-x-xl,--spacing(7))]",
          "text-[length:var(--mz-button-font-size-xl,var(--mz-font-size-base))] leading-[var(--mz-button-line-height-xl,var(--mz-font-line-height-base))]",
          "rounded-[var(--mz-button-radius-xl,var(--mz-button-radius))] shadow-[shadow:var(--mz-button-shadow-xl,var(--mz-button-shadow))]",
          "[&_svg]:size-5",
        ],
        content: "gap-2",
      },
    },
    // The surface the button sits on. `inverse` is a dark bar (bg-inverse): the borders turn to
    // --mz-button-inverse-border-color and the shadow to --mz-button-inverse-shadow.
    surface: {
      default: {},
      inverse: {
        root: [
          "border-[color:var(--mz-button-inverse-border-color,var(--mz-color-fg-inverse))]",
          "shadow-(--mz-button-inverse-shadow) not-data-disabled:active:shadow-(--mz-button-inverse-shadow) not-data-disabled:active:translate-0",
        ],
      },
    },
    loading: {
      true: { root: "data-disabled:cursor-progress data-disabled:opacity-100", content: "opacity-0" },
    },
  },
  compoundVariants: [
    // After the size classes, so the link keeps its own padding and never gets a shadow.
    {
      variant: "link",
      class: {
        root: "px-(--mz-button-link-padding-x) shadow-none not-data-disabled:active:shadow-none not-data-disabled:active:translate-0",
      },
    },
    {
      variant: "link",
      surface: "inverse",
      class: {
        root: [
          "text-[color:var(--mz-button-inverse-link-color,var(--mz-color-fg-inverse))]",
          "[&[href]]:hover:text-[color:var(--mz-button-inverse-link-color,var(--mz-color-fg-inverse))]",
        ],
      },
    },
  ],
  defaultVariants: {
    variant: "primary",
    size: "md",
    surface: "default",
  },
});

/** The Spinner size that matches the icon size of each button size. */
const spinnerSize = { sm: "sm", md: "sm", touch: "sm", lg: "md", xl: "md" } as const;

export interface ButtonProps
  extends Omit<BaseButton.Props, "className">,
    Omit<VariantProps<typeof buttonVariants>, "loading"> {
  /**
   * Visual style:
   * - `primary`: the main action of a view, filled with the primary color.
   * - `secondary`: a neutral outlined button, for the other actions.
   * - `ghost`: no border nor fill until hover, for low-emphasis actions.
   * - `danger`: a destructive action, filled with the danger color.
   * - `primary-outline`: outlined in the primary color, for an action that should stand
   *   out from `secondary` without competing with a filled `primary`.
   * - `danger-outline`: outlined in the danger color, for a destructive action before
   *   its confirmation (the confirmation itself uses `danger`).
   * - `accent`, `accent-2`, `accent-3`: filled with one of the theme's extra brand
   *   colors (`--mz-color-accent-*`), for actions the brand sets apart from the
   *   primary one.
   * - `link`: an underlined text button, for a low-emphasis action next to others
   *   ("Cancel", "Clear selection"). It keeps the height of its `size`, with no fill,
   *   border, shadow nor padding.
   *
   * The label weight comes from the `--mz-button-font-weight` component token. The
   * shadow and the pressed state come from `--mz-button-shadow`,
   * `--mz-button-active-shadow` and `--mz-button-active-translate` (no effect by default).
   * The filled variants get a border from `--mz-button-filled-border-width` (0px by default).
   * @default "primary"
   */
  variant?: VariantProps<typeof buttonVariants>["variant"];
  /**
   * Height, padding, text and icon size: `sm` 32px, `md` 40px, `touch` 44px (the same as
   * `md`, at the minimum touch target height), `lg` 48px and `xl` 52px. A theme maps each
   * size to its own height, padding, label size, line height, radius and shadow with the
   * `--mz-button-{height,padding-x,font-size,line-height,radius,shadow}-<size>` tokens.
   * @default "md"
   */
  size?: VariantProps<typeof buttonVariants>["size"];
  /**
   * The surface the button sits on. `inverse` is for a dark bar (`bg-inverse`, such as a
   * selection bar): borders use `--mz-button-inverse-border-color`, the `link` variant uses
   * `--mz-button-inverse-link-color`, and the shadow is `--mz-button-inverse-shadow` (none
   * by default, and the button does not move when pressed). Use it with the filled
   * variants, `secondary` or `link`.
   * @default "default"
   */
  surface?: VariantProps<typeof buttonVariants>["surface"];
  /**
   * Shows a spinner in place of the content and blocks activation, while keeping the
   * button width and its place in the Tab order (focus is not lost when loading starts).
   * Exposed to assistive technology through `aria-busy` and `loadingLabel`.
   * @default false
   */
  loading?: boolean;
  /**
   * Text read by screen readers while `loading`, appended to the button's name.
   * Override it to localize the text.
   * @default "Loading…"
   */
  loadingLabel?: string;
  /**
   * Icon shown before the label. Any icon component works (lucide-react, another
   * library or a plain `<svg>`); it is sized to match `size` and hidden from screen readers.
   */
  startIcon?: ReactNode;
  /**
   * Icon shown after the label. Any icon component works (lucide-react, another
   * library or a plain `<svg>`); it is sized to match `size` and hidden from screen readers.
   */
  endIcon?: ReactNode;
  /**
   * Keeps a `disabled` button in the Tab order (with `aria-disabled`) so it can be
   * focused and explain why it is disabled, while still blocking activation.
   * @default false
   */
  focusableWhenDisabled?: boolean;
  /** Extra classes, merged with the variant classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * Triggers an action. Always exposes button semantics (`role="button"`), even when
 * `render` swaps the element, so do not use it for navigation: links styled as
 * buttons belong to the Link component.
 */
export function Button({
  variant,
  size,
  surface,
  loading = false,
  loadingLabel = "Loading…",
  startIcon,
  endIcon,
  disabled,
  focusableWhenDisabled,
  className,
  children,
  ...props
}: ButtonProps) {
  const styles = buttonVariants({ variant, size, surface, loading });

  return (
    <BaseButton
      className={styles.root({ className })}
      disabled={disabled || loading}
      // While loading, stay focusable: a keyboard user who just pressed it keeps their place.
      focusableWhenDisabled={focusableWhenDisabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      <span className={styles.content()}>
        {startIcon != null && (
          <span className={styles.icon()} aria-hidden="true">
            {startIcon}
          </span>
        )}
        {children}
        {endIcon != null && (
          <span className={styles.icon()} aria-hidden="true">
            {endIcon}
          </span>
        )}
      </span>
      {loading && (
        <span className={styles.spinner()}>
          <Spinner size={spinnerSize[size ?? "md"]} label={loadingLabel} aria-hidden="true" />
          <span className="sr-only">{loadingLabel}</span>
        </span>
      )}
    </BaseButton>
  );
}
