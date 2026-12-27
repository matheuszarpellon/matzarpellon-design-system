"use client";

import { Progress as BaseProgress } from "@base-ui/react/progress";
import { useId, type ComponentPropsWithRef, type ReactNode } from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { alertTones } from "../alert/alertTones";

/**
 * The segment tones of a stacked Progress: the brand color, a neutral one and the four
 * statuses of Alert (and Badge), so a status has the same name everywhere.
 */
export const progressTones = ["primary", "neutral", ...alertTones] as const;

/** The color of a stacked Progress segment. */
export type ProgressTone = (typeof progressTones)[number];

/** One part of the total in a stacked Progress. */
export interface ProgressSegment {
  /** How much of the range this part takes, in the same unit as `min` and `max`. */
  value: number;
  /**
   * Color of the part. Color is never the only cue: the label is read by screen readers
   * and shown in the legend (`showLegend`).
   */
  tone: ProgressTone;
  /** Name of the part, for example "Closed bill". */
  label: ReactNode;
}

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
    // Stacked: the segments sit side by side inside the track.
    segments: "flex h-full w-full",
    segment: [
      "h-full shrink-0",
      // A gap in the track color between two segments, so neighbors of similar colors
      // stay apart. The border is inside the segment width, which stays proportional.
      "not-first:border-l-2 not-first:border-muted",
      "transition-[width] duration-(--mz-motion-duration-normal) ease-standard motion-reduce:transition-none",
    ],
    legend: "flex flex-wrap gap-x-4 gap-y-1 text-sm",
    legendItem: "flex items-center gap-1.5",
    swatch: "size-2.5 shrink-0 rounded-full",
    legendLabel: "text-fg",
    legendValue: "text-fg-muted tabular-nums",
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

/**
 * Fill of each tone. The `*-text` tokens are used (and `fg-muted` for neutral) because
 * they keep the 3:1 non-text contrast against the `muted` track in both light and dark
 * modes; some `*-default` fills (warning in light, most in dark) do not.
 */
const toneFill = {
  primary: "bg-primary-text",
  neutral: "bg-fg-muted",
  info: "bg-info-text",
  success: "bg-success-text",
  warning: "bg-warning-text",
  danger: "bg-danger-text",
} as const satisfies Record<ProgressTone, string>;

interface ProgressBaseProps
  extends Omit<ComponentPropsWithRef<"div">, "className" | "children">,
    VariantProps<typeof progressVariants> {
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
   * while the bar is indeterminate. With `segments`, shows the sum of the segments.
   * @default false
   */
  showValue?: boolean;
  /** Options for `Intl.NumberFormat`. Without them, values are shown as a percentage of the range. */
  format?: Intl.NumberFormatOptions;
  /** The locale used to format values. Defaults to the user's runtime locale. */
  locale?: Intl.LocalesArgument;
  /**
   * Thickness of the bar.
   * @default "md"
   */
  size?: VariantProps<typeof progressVariants>["size"];
  /** Extra classes for the outer element, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/** A single-value Progress: one bar, exposed as a `role="progressbar"`. */
export interface SingleProgressProps extends ProgressBaseProps {
  /**
   * How much is done, between `min` and `max`. `null` makes the bar indeterminate, for
   * a task whose length is unknown.
   */
  value: number | null;
  /** Text read by screen readers for the current value. Receives the formatted value and the raw value. */
  getAriaValueText?: (formattedValue: string, value: number | null) => string;
  segments?: never;
  showLegend?: never;
  getSegmentValueText?: never;
}

/** A stacked Progress: several parts of the same total, side by side in one track. */
export interface StackedProgressProps extends ProgressBaseProps {
  /**
   * The parts of the total, drawn in order, each `value / (max - min)` of the track wide.
   * Parts past the end of the range are cut off.
   */
  segments: readonly ProgressSegment[];
  /**
   * Whether to show a legend under the bar with each segment's color, label and value.
   * Without it the same list is still read by screen readers.
   * @default false
   */
  showLegend?: boolean;
  /**
   * Text of a segment's value, in the legend and for screen readers. Receives the
   * formatted value, the formatted maximum and the segment.
   * @default with `format`, "1,200 of 5,000"; without it, the percentage ("24%")
   */
  getSegmentValueText?: (formattedValue: string, formattedMax: string, segment: ProgressSegment) => string;
  value?: never;
  getAriaValueText?: never;
}

/** Either a single value (`value`) or several parts of a total (`segments`). */
export type ProgressProps = SingleProgressProps | StackedProgressProps;

/**
 * Shows how much of a task is done, or how a total splits into parts.
 *
 * With `value`, it is a `role="progressbar"` with its current, minimum and maximum
 * values, named by `label`. With `segments`, it is a `role="group"` named by `label`
 * holding a list of the parts ("Closed bill: 1,200 of 5,000"), visible with `showLegend`
 * and visually hidden otherwise; the bar itself is decorative. Values are formatted for
 * the user's locale (`locale` and `format` change it). `ref` and native props go to the
 * outer `<div>`.
 */
export function Progress(props: ProgressProps) {
  if (props.segments !== undefined) return <StackedProgress {...props} />;
  return <SingleProgress {...props} />;
}

function SingleProgress({ label, showValue = false, size, className, ...props }: SingleProgressProps) {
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

function clamp(value: number, low: number, high: number) {
  return Math.min(Math.max(value, low), high);
}

/** Each segment's share of the track, in percent, cut off at the end of the range. */
function layoutSegments(segments: readonly ProgressSegment[], range: number) {
  let start = 0;
  return segments.map((segment) => {
    const value = Math.max(segment.value, 0);
    const width = range > 0 ? clamp((value / range) * 100, 0, 100 - start) : 0;
    start += width;
    return { segment, value, width };
  });
}

function StackedProgress({
  segments,
  label,
  showValue = false,
  showLegend = false,
  getSegmentValueText,
  format,
  locale,
  min = 0,
  max = 100,
  size,
  className,
  ...props
}: StackedProgressProps) {
  const styles = progressVariants({ size });
  const labelId = useId();
  const range = max - min;

  // Same rule as Base UI's Progress: `format` formats the raw value, otherwise the value
  // is shown as a percentage of the range.
  const formatter = new Intl.NumberFormat(locale, format ?? { style: "percent" });
  const formatValue = (value: number) => formatter.format(format ? value : range > 0 ? value / range : 0);
  const formattedMax = formatValue(format ? max : range);
  const valueText = (segment: ProgressSegment, value: number) => {
    const formattedValue = formatValue(value);
    if (getSegmentValueText) return getSegmentValueText(formattedValue, formattedMax, segment);
    return format ? `${formattedValue} of ${formattedMax}` : formattedValue;
  };

  const parts = layoutSegments(segments, range);
  const total = clamp(
    parts.reduce((sum, part) => sum + part.value, 0),
    0,
    Math.max(range, 0),
  );

  const hasHeader = label != null || showValue;

  return (
    <div
      role="group"
      aria-labelledby={label != null ? labelId : undefined}
      data-stacked=""
      {...props}
      className={styles.root({ className })}
    >
      {hasHeader && (
        <div className={styles.header()}>
          {label != null ? (
            <span id={labelId} className={styles.label()}>
              {label}
            </span>
          ) : (
            <span />
          )}
          {showValue && (
            // The legend or the hidden list already reads every value, so the sum is
            // shown but not repeated to screen readers.
            <span aria-hidden className={styles.value()}>
              {formatValue(total)}
            </span>
          )}
        </div>
      )}
      <div aria-hidden className={styles.track()}>
        <div className={styles.segments()}>
          {parts.map(({ segment, width }, index) =>
            width > 0 ? (
              <div
                key={index}
                data-tone={segment.tone}
                className={styles.segment({ class: toneFill[segment.tone] })}
                style={{ width: `${width}%` }}
              />
            ) : null,
          )}
        </div>
      </div>
      {showLegend ? (
        <ul role="list" className={styles.legend()}>
          {parts.map(({ segment, value }, index) => (
            <li key={index} className={styles.legendItem()}>
              <span aria-hidden className={styles.swatch({ class: toneFill[segment.tone] })} />
              <span className={styles.legendLabel()}>
                {segment.label}
                <span className="sr-only">: </span>
              </span>
              <span className={styles.legendValue()}>{valueText(segment, value)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <ul role="list" className="sr-only">
          {parts.map(({ segment, value }, index) => (
            <li key={index}>
              {segment.label}: {valueText(segment, value)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
