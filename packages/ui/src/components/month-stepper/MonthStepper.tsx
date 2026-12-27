"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState, type ComponentPropsWithRef } from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { IconButton } from "../icon-button/IconButton";

/**
 * A calendar month. `month` is **1-based**: 1 is January and 12 is December (unlike
 * `Date#getMonth`, which starts at 0).
 */
export interface YearMonth {
  /** The full year, for example `2026`. */
  year: number;
  /** The month, from 1 (January) to 12 (December). */
  month: number;
}

/** Months since year 0, so two months can be compared and moved with plain arithmetic. */
function toIndex({ year, month }: YearMonth) {
  return year * 12 + (month - 1);
}

function fromIndex(index: number): YearMonth {
  return { year: Math.floor(index / 12), month: (((index % 12) + 12) % 12) + 1 };
}

function currentMonth(): YearMonth {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() + 1 };
}

const defaultFormat: Intl.DateTimeFormatOptions = { month: "long", year: "numeric" };

const monthStepperVariants = tv({
  slots: {
    root: "inline-flex items-center gap-1",
    // A minimum width keeps the buttons in place while the month name changes length,
    // so clicking the same button repeatedly keeps hitting it.
    label: "text-center font-medium whitespace-nowrap text-fg tabular-nums",
  },
  variants: {
    size: {
      sm: { label: "min-w-28 text-sm" },
      md: { label: "min-w-36 text-sm" },
      lg: { label: "min-w-44 text-base" },
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export interface MonthStepperProps
  extends Omit<ComponentPropsWithRef<"div">, "className" | "children" | "defaultValue" | "onChange">,
    VariantProps<typeof monthStepperVariants> {
  /** The month shown, for controlled use (with `onValueChange`). `month` is 1-based. */
  value?: YearMonth;
  /**
   * The month shown at first, for uncontrolled use. `month` is 1-based.
   * @default the current month
   */
  defaultValue?: YearMonth;
  /** Called with the new month when the user presses the previous or next button. */
  onValueChange?: (value: YearMonth) => void;
  /** The earliest month the user can reach. The previous button is disabled there. */
  min?: YearMonth;
  /** The latest month the user can reach. The next button is disabled there. */
  max?: YearMonth;
  /**
   * The locale used to format the month, as accepted by `Intl.DateTimeFormat`.
   * @default the browser's locale
   */
  locale?: Intl.LocalesArgument;
  /**
   * How to format the month, as `Intl.DateTimeFormat` options.
   * @default { month: "long", year: "numeric" }
   */
  format?: Intl.DateTimeFormatOptions;
  /**
   * Accessible name of the previous button. Override it to localize the text.
   * @default "Previous month"
   */
  previousLabel?: string;
  /**
   * Accessible name of the next button. Override it to localize the text.
   * @default "Next month"
   */
  nextLabel?: string;
  /**
   * Accessible name of the group. Override it to localize the text.
   * @default "Month"
   */
  "aria-label"?: string;
  /**
   * Whether both buttons ignore user interaction.
   * @default false
   */
  disabled?: boolean;
  /**
   * Height of the buttons and size of the text, aligned with the Button sizes.
   * @default "md"
   */
  size?: VariantProps<typeof monthStepperVariants>["size"];
  /** Extra classes for the group, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * Moves one month back or forward: a previous button, the month's name formatted by
 * `Intl.DateTimeFormat` in the user's language, and a next button, in a `role="group"`.
 * The month name is in a polite live region, so screen readers announce it when it
 * changes. At `min` or `max` the matching button is disabled but stays focusable, so the
 * focus is not lost when the user reaches a bound. Works controlled (`value` +
 * `onValueChange`) or uncontrolled (`defaultValue`). `ref` and native props go to the
 * group's `<div>`.
 *
 * ```tsx
 * const [month, setMonth] = useState({ year: 2026, month: 12 });
 * <MonthStepper value={month} onValueChange={setMonth} locale="pt-BR"
 *   previousLabel="Mês anterior" nextLabel="Próximo mês" aria-label="Mês" />
 * ```
 */
export function MonthStepper({
  value: valueProp,
  defaultValue,
  onValueChange,
  min,
  max,
  locale,
  format = defaultFormat,
  previousLabel = "Previous month",
  nextLabel = "Next month",
  "aria-label": ariaLabel = "Month",
  disabled = false,
  size,
  className,
  ...props
}: MonthStepperProps) {
  const [internalValue, setInternalValue] = useState<YearMonth>(() => defaultValue ?? currentMonth());
  const value = valueProp ?? internalValue;
  const index = toIndex(value);
  const styles = monthStepperVariants({ size });

  const atMin = min != null && index <= toIndex(min);
  const atMax = max != null && index >= toIndex(max);

  function step(delta: number) {
    const next = fromIndex(index + delta);
    if (valueProp == null) setInternalValue(next);
    onValueChange?.(next);
  }

  const text = new Intl.DateTimeFormat(locale, format).format(new Date(value.year, value.month - 1, 1));

  return (
    <div role="group" aria-label={ariaLabel} {...props} className={styles.root({ className })}>
      <IconButton
        variant="ghost"
        size={size}
        label={previousLabel}
        disabled={disabled || atMin}
        focusableWhenDisabled={!disabled && atMin}
        onClick={() => step(-1)}
      >
        <ChevronLeft />
      </IconButton>
      <span aria-live="polite" aria-atomic="true" className={styles.label()}>
        {text}
      </span>
      <IconButton
        variant="ghost"
        size={size}
        label={nextLabel}
        disabled={disabled || atMax}
        focusableWhenDisabled={!disabled && atMax}
        onClick={() => step(1)}
      >
        <ChevronRight />
      </IconButton>
    </div>
  );
}
