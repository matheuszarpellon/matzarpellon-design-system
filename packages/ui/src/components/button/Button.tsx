"use client";

import { Button as BaseButton } from "@base-ui/react/button";
import { tv, type VariantProps } from "tailwind-variants";

const buttonVariants = tv({
  base: [
    "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap select-none",
    "transition-colors",
    "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus",
    "data-disabled:cursor-not-allowed data-disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  ],
  variants: {
    variant: {
      primary: "bg-primary text-primary-fg not-data-disabled:hover:bg-primary-hover",
      secondary: "border border-border-strong bg-surface text-fg not-data-disabled:hover:bg-muted",
      ghost: "bg-transparent text-fg not-data-disabled:hover:bg-muted",
      danger: "bg-danger text-danger-fg not-data-disabled:hover:bg-danger-hover",
    },
    size: {
      sm: "h-8 px-3 text-sm",
      md: "h-10 px-4 text-sm",
      lg: "h-12 px-6 text-base",
    },
  },
  defaultVariants: {
    variant: "primary",
    size: "md",
  },
});

export interface ButtonProps
  extends Omit<BaseButton.Props, "className">,
    VariantProps<typeof buttonVariants> {
  /** Extra classes, merged with the variant classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * Triggers an action. Always exposes button semantics (`role="button"`), even when
 * `render` swaps the element, so do not use it for navigation: links styled as
 * buttons belong to the Link component.
 */
export function Button({ variant, size, className, ...props }: ButtonProps) {
  return <BaseButton className={buttonVariants({ variant, size, className })} {...props} />;
}
