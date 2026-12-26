import type { ComponentPropsWithRef } from "react";
import { tv, type VariantProps } from "tailwind-variants";

const spinnerVariants = tv({
  slots: {
    root: "inline-flex shrink-0 items-center justify-center align-middle",
    icon: [
      "size-full animate-spin",
      // Tie the spin speed to the motion tokens, so themes that retime motion retime it too.
      "[animation-duration:calc(var(--mz-motion-duration-slow)*3)]",
      // The tokens shrink durations to almost zero under reduced motion, which would turn an
      // infinite spin into a strobe. Stop it instead: the arc stays visible as a static cue.
      "motion-reduce:animate-none",
    ],
  },
  variants: {
    size: {
      sm: { root: "size-4" },
      md: { root: "size-5" },
      lg: { root: "size-6" },
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export interface SpinnerProps
  extends Omit<ComponentPropsWithRef<"span">, "className" | "children">,
    VariantProps<typeof spinnerVariants> {
  /**
   * Accessible name announced by screen readers. Override it to localize the text.
   * @default "Loading…"
   */
  label?: string;
  /**
   * Visual size, aligned with the Button sizes.
   * @default "md"
   */
  size?: VariantProps<typeof spinnerVariants>["size"];
  /** Extra classes, merged with the variant classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * Indicates indeterminate loading. Exposed as a polite live region (`role="status"`)
 * named by `label`, so screen readers announce it when it appears. It draws with
 * `currentColor`, so it inherits the surrounding text color.
 */
export function Spinner({ label = "Loading…", size, className, ...props }: SpinnerProps) {
  const { root, icon } = spinnerVariants({ size });
  return (
    <span role="status" aria-label={label} className={root({ className })} {...props}>
      <svg className={icon()} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.25" />
        <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span className="sr-only">{label}</span>
    </span>
  );
}
