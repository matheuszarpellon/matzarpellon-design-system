"use client";

import { Progress as BaseProgress } from "@base-ui/react/progress";
import type { ReactNode } from "react";
import { tv, type VariantProps } from "tailwind-variants";

const progressVariants = tv({
  slots: {
    root: "flex w-full flex-col gap-1.5",
    header: "flex items-baseline justify-between gap-4 text-sm",
    label: "font-medium text-fg",
    value: "text-fg-muted tabular-nums",
    track: "relative w-full overflow-hidden rounded-full bg-muted",
    indicator: [
      // Base UI sets the indicator's width from the value.
      "h-full rounded-full bg-primary",
      "transition-[width] duration-(--mz-motion-duration-normal) ease-standard motion-reduce:transition-none",
      // Indeterminate: a full bar that pulses. Under reduced motion it stays still, at a
      // lower opacity, so it still reads as "in progress" and not as "complete".
      "data-indeterminate:w-full data-indeterminate:animate-pulse",
      "motion-reduce:data-indeterminate:animate-none motion-reduce:data-indeterminate:opacity-50",
    ],
  },
  variants: {
    size: {
      sm: { track: "h-1" },
      md: { track: "h-2" },
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export interface ProgressProps
  extends Omit<BaseProgress.Root.Props, "className" | "children" | "render">,
    VariantProps<typeof progressVariants> {
  /**
   * How much is done, between `min` and `max`. `null` makes the bar indeterminate, for
   * a task whose length is unknown.
   */
  value: number | null;
  /**
   * The minimum value.
   * @default 0
   */
  min?: number;
  /**
   * The maximum value.
   * @default 100
   */
  max?: number;
  /**
   * Visible label above the bar, which also names it for screen readers. Without it,
   * name the bar with `aria-label` or `aria-labelledby`.
   */
  label?: ReactNode;
  /**
   * Whether to show the formatted value (for example "40%") next to the label. Hidden
   * while the bar is indeterminate.
   * @default false
   */
  showValue?: boolean;
  /**
   * Thickness of the bar.
   * @default "md"
   */
  size?: VariantProps<typeof progressVariants>["size"];
  /** Extra classes for the outer element, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * Shows how much of a task is done. Exposed as a `role="progressbar"` with its current,
 * minimum and maximum values, named by `label`. The value is formatted for the user's
 * locale (`locale` and `format` change it). `ref` and native props go to the outer `<div>`.
 */
export function Progress({ label, showValue = false, size, className, ...props }: ProgressProps) {
  const styles = progressVariants({ size });
  const hasHeader = label != null || showValue;

  return (
    <BaseProgress.Root {...props} className={styles.root({ className })}>
      {hasHeader && (
        <div className={styles.header()}>
          {label != null ? <BaseProgress.Label className={styles.label()}>{label}</BaseProgress.Label> : <span />}
          {showValue && props.value != null && <BaseProgress.Value className={styles.value()} />}
        </div>
      )}
      <BaseProgress.Track className={styles.track()}>
        <BaseProgress.Indicator className={styles.indicator()} />
      </BaseProgress.Track>
    </BaseProgress.Root>
  );
}
