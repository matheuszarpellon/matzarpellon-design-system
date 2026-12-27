"use client";

import type { ReactNode } from "react";
import { tv } from "tailwind-variants";
import { Button, type ButtonProps } from "../button/Button";

// Only makes the Button square: variants, colors, focus ring, icon size and the
// loading/disabled behavior all come from Button itself. The side is the button height,
// so a theme that sets `--mz-button-height-<size>` resizes both.
const iconButtonVariants = tv({
  base: "px-0",
  variants: {
    size: {
      sm: "size-[var(--mz-button-height-sm,--spacing(8))]",
      md: "size-[var(--mz-button-height-md,--spacing(10))]",
      touch: "size-[var(--mz-button-height-touch,--spacing(11))]",
      lg: "size-[var(--mz-button-height-lg,--spacing(12))]",
      xl: "size-[var(--mz-button-height-xl,--spacing(13))]",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export interface IconButtonProps
  extends Omit<ButtonProps, "startIcon" | "endIcon" | "children" | "aria-label" | "aria-labelledby"> {
  /**
   * Accessible name of the button, read by screen readers in place of the icon.
   * Required: an icon-only button without a name is announced as just "button".
   * Pass it already localized.
   */
  label: string;
  /**
   * The icon. Any icon component works (lucide-react, another library or a plain
   * `<svg>`); it is sized to match `size` and hidden from screen readers.
   * Same as `children`; use one or the other.
   */
  icon?: ReactNode;
  /** The icon, as an alternative to the `icon` prop. */
  children?: ReactNode;
  /**
   * Visual style, the same as Button.
   * @default "primary"
   */
  variant?: ButtonProps["variant"];
  /**
   * Side of the square and icon size, matching the Button height for each size.
   * @default "md"
   */
  size?: ButtonProps["size"];
}

/**
 * A square button that shows only an icon, with the variants, sizes, `loading` and
 * `disabled` behavior of Button. The `label` is required so the button always has
 * an accessible name.
 */
export function IconButton({ label, icon, children, size, className, ...props }: IconButtonProps) {
  return (
    <Button size={size} className={iconButtonVariants({ size, className })} {...props}>
      <span className="inline-flex items-center justify-center" aria-hidden="true">
        {icon ?? children}
      </span>
      <span className="sr-only">{label}</span>
    </Button>
  );
}
