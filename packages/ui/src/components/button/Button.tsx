"use client";

import { Button as BaseButton } from "@base-ui/react/button";
import type { ReactNode } from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { focusRing } from "../control/focusRing";
import { Spinner } from "../spinner/Spinner";

/**
 * Button styles, shared with IconButton and the button-styled Link so they look the same.
 * Internal: not exported from the package root.
 */
export const buttonVariants = tv({
  slots: {
    root: [
      "relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-(--mz-button-radius) whitespace-nowrap select-none",
      // Component tokens: a host project changes the weight and the radius of every button in one place.
      "font-(--mz-button-font-weight)",
      // Component tokens: shadow at rest and the pressed state (move and shadow). They have
      // no effect by default. The press is instant (only colors transition), so it is not
      // motion for prefers-reduced-motion.
      "shadow-(--mz-button-shadow)",
      "not-data-disabled:active:translate-(--mz-button-active-translate) not-data-disabled:active:shadow-(--mz-button-active-shadow)",
      "transition-colors",
      focusRing,
      "data-disabled:cursor-not-allowed data-disabled:opacity-50",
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
    variant: {
      primary: { root: "bg-primary text-primary-fg not-data-disabled:hover:bg-primary-hover" },
      secondary: { root: "border-(length:--mz-border-width-control) border-border-strong bg-surface text-fg not-data-disabled:hover:bg-muted" },
      ghost: { root: "bg-transparent text-fg not-data-disabled:hover:bg-muted" },
      danger: { root: "bg-danger text-danger-fg not-data-disabled:hover:bg-danger-hover" },
      // Outlined in the status color. Border and text use the `*-text` token, which passes
      // 4.5:1 on every surface in both modes (so the border passes 3:1 too), and the hover
      // tints the fill with `*-subtle`, where the `*-text` color still passes 4.5:1.
      "primary-outline": {
        root: "border-(length:--mz-border-width-control) border-primary-text bg-surface text-primary-text not-data-disabled:hover:bg-primary-subtle",
      },
      "danger-outline": {
        root: "border-(length:--mz-border-width-control) border-danger-text bg-surface text-danger-text not-data-disabled:hover:bg-danger-subtle",
      },
      // The theme's extra brand colors (ADR 0029), filled like `primary`.
      accent: { root: "bg-accent text-accent-fg not-data-disabled:hover:bg-accent-hover" },
      "accent-2": { root: "bg-accent-2 text-accent-2-fg not-data-disabled:hover:bg-accent-2-hover" },
      "accent-3": { root: "bg-accent-3 text-accent-3-fg not-data-disabled:hover:bg-accent-3-hover" },
    },
    size: {
      sm: { root: "h-8 px-3 text-sm [&_svg]:size-4", content: "gap-1.5" },
      md: { root: "h-10 px-4 text-sm [&_svg]:size-4", content: "gap-2" },
      // Same as `md`, but 44px tall: the minimum touch target (WCAG 2.5.5 AAA, Apple HIG).
      touch: { root: "h-11 px-4 text-sm [&_svg]:size-4", content: "gap-2" },
      lg: { root: "h-12 px-6 text-base [&_svg]:size-5", content: "gap-2" },
      xl: { root: "h-13 px-7 text-base [&_svg]:size-5", content: "gap-2" },
    },
    loading: {
      true: { root: "data-disabled:cursor-progress data-disabled:opacity-100", content: "opacity-0" },
    },
  },
  defaultVariants: {
    variant: "primary",
    size: "md",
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
   *
   * The label weight comes from the `--mz-button-font-weight` component token. The
   * shadow and the pressed state come from `--mz-button-shadow`,
   * `--mz-button-active-shadow` and `--mz-button-active-translate` (no effect by default).
   * @default "primary"
   */
  variant?: VariantProps<typeof buttonVariants>["variant"];
  /**
   * Height, padding, text and icon size: `sm` 32px, `md` 40px, `touch` 44px (the same as
   * `md`, at the minimum touch target height), `lg` 48px and `xl` 52px.
   * @default "md"
   */
  size?: VariantProps<typeof buttonVariants>["size"];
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
  const styles = buttonVariants({ variant, size, loading });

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
