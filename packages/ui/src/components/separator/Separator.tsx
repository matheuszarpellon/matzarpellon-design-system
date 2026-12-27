"use client";

import { Separator as BaseSeparator } from "@base-ui/react/separator";
import { tv } from "tailwind-variants";

const separatorVariants = tv({
  base: "shrink-0 bg-border",
  variants: {
    orientation: {
      horizontal: "h-(--mz-border-width-divider) w-full",
      // `self-stretch` fills the height of a flex row, so the line needs no fixed height.
      vertical: "w-(--mz-border-width-divider) self-stretch",
    },
  },
  defaultVariants: {
    orientation: "horizontal",
  },
});

export interface SeparatorProps extends Omit<BaseSeparator.Props, "className"> {
  /**
   * Direction of the line. A vertical separator stretches to the height of its flex row.
   * @default "horizontal"
   */
  orientation?: BaseSeparator.Props["orientation"];
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * A thin line that separates groups of content. Exposed as `role="separator"` with its
 * orientation, so screen readers announce the boundary. For a purely decorative line,
 * pass `aria-hidden`. `ref` and native props go to the `<div>`.
 */
export function Separator({ orientation, className, ...props }: SeparatorProps) {
  return (
    <BaseSeparator
      orientation={orientation}
      className={separatorVariants({ orientation, className })}
      {...props}
    />
  );
}
