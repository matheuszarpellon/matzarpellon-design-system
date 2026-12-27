"use client";

import { Input as BaseInput } from "@base-ui/react/input";
import type { MouseEvent, ReactNode } from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { controlVariants } from "../control/controlVariants";
import { useFieldContext } from "../field/FieldContext";

const inputVariants = tv({
  slots: {
    root: "inline-flex w-full cursor-text items-center rounded-md",
    input: [
      "h-full min-w-0 flex-1 bg-transparent text-inherit outline-none",
      "placeholder:text-fg-muted disabled:cursor-not-allowed",
    ],
    adornment: [
      "flex shrink-0 items-center text-fg-muted select-none",
      "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
    ],
  },
  variants: {
    size: {
      sm: { root: "gap-1.5 px-2.5" },
      md: { root: "gap-2 px-3" },
      lg: { root: "gap-2 px-4", adornment: "[&_svg]:size-5" },
    },
    /**
     * The box hugs its content instead of filling the row. The input grows with the
     * value (`field-sizing: content`, falling back to the placeholder when empty), never
     * narrower than room for a couple of characters. Browsers without `field-sizing`
     * get a fixed width of about ten characters, and the value scrolls past it.
     */
    autoWidth: {
      true: {
        root: "w-auto max-w-full",
        input: [
          "flex-none field-sizing-content min-w-[2ch]",
          "not-supports-[field-sizing:content]:w-[10ch]",
        ],
      },
    },
    /**
     * Date and time inputs (`date`, `time`, `datetime-local`, `month`, `week`), set from
     * `type`. Two fixes:
     * - Chrome moves focus into the parts of the field (day, month, year and the calendar
     *   button), and with focus on the calendar button the input does not match
     *   `:focus-visible`, so the ring would disappear. The box shows the ring whenever
     *   the input has focus.
     * - Safari on iOS gives the native field a minimum width of its own, wider than the
     *   column, so two fields side by side overlap, and centers the date. Without the
     *   native appearance the field fits its column and the date starts at the start, as
     *   in the other inputs. Only on iOS (`-webkit-touch-callout`).
     */
    temporal: {
      true: {
        root: "has-[input:focus]:outline-2 has-[input:focus]:outline-solid has-[input:focus]:outline-offset-2 has-[input:focus]:outline-border-focus",
        input: [
          "supports-[-webkit-touch-callout:none]:appearance-none",
          "[&::-webkit-date-and-time-value]:text-start",
        ],
      },
    },
  },
  defaultVariants: {
    size: "md",
    autoWidth: false,
    temporal: false,
  },
});

/** Input types the browser shows as a date or time field. */
const temporalTypes = new Set(["date", "time", "datetime-local", "month", "week"]);

export interface InputProps
  extends Omit<BaseInput.Props, "className" | "render" | "size">,
    VariantProps<typeof inputVariants> {
  /**
   * Icon or text shown before the value, inside the control (e.g. a search icon or "R$").
   * It is not part of the value nor of the accessible name: when it gives meaning to the
   * value, say it in the label (e.g. "Amount (R$)") or give it an `id` and point
   * `aria-describedby` at it.
   */
  startAdornment?: ReactNode;
  /**
   * Icon or text shown after the value, inside the control (e.g. a unit such as "kg").
   * Like `startAdornment`, it is not read as part of the value.
   */
  endAdornment?: ReactNode;
  /**
   * Whether the control hugs its content instead of filling the row: the input grows
   * with the value (`field-sizing: content`) from a small minimum width. Useful for a
   * prominent value in large text. Browsers without `field-sizing` show a fixed width
   * of about ten characters.
   * @default false
   */
  autoWidth?: boolean;
  /**
   * Whether the value must be filled before the form is submitted.
   * Defaults to `required` on the surrounding `Field.Root`.
   */
  required?: boolean;
  /** Extra classes for the visible control box, merged with the variant classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * Pressing an adornment focuses the input instead of blurring it, unless the press
 * lands on an interactive element placed in the adornment (such as a button).
 */
function focusInputOnAdornmentPress(event: MouseEvent<HTMLDivElement>) {
  const target = event.target as HTMLElement;
  if (target.closest("input, button, a, select, textarea, [tabindex]")) return;
  const input = event.currentTarget.querySelector("input");
  if (!input || input.disabled) return;
  event.preventDefault();
  input.focus();
}

/**
 * A single-line text input. Inside a `Field.Root` it is labelled, described and
 * validated automatically, and picks up `required`, `invalid` and `disabled` from it.
 * Works controlled (`value` + `onValueChange`) or uncontrolled (`defaultValue`), and
 * submits its value with a native `form` through `name`.
 *
 * The visible box wraps the input and its adornments, so the border, the focus ring
 * and the invalid, disabled and read-only states apply to the whole group. `ref` and
 * native props go to the `<input>` element; `className` goes to the visible box.
 *
 * With `type="date"` (or `time`, `datetime-local`, `month`, `week`) it shows the
 * browser's date field, with two fixes built in: the focus ring stays while focus is on
 * the calendar button (Chrome), and the field fits its column with the date aligned to
 * the start (Safari on iOS). The value is the ISO string (`"2026-12-21"`).
 */
export function Input({
  size,
  startAdornment,
  endAdornment,
  autoWidth,
  required,
  readOnly,
  className,
  ...props
}: InputProps) {
  const field = useFieldContext();
  const styles = inputVariants({ size, autoWidth, temporal: temporalTypes.has(props.type ?? "") });

  return (
    <BaseInput
      required={required ?? field.required}
      readOnly={readOnly}
      className={styles.input()}
      {...props}
      render={(inputProps, state) => (
        <div
          className={controlVariants({ size, className: [styles.root(), className] })}
          data-disabled={state.disabled ? "" : undefined}
          data-invalid={state.valid === false ? "" : undefined}
          data-readonly={readOnly ? "" : undefined}
          onMouseDown={focusInputOnAdornmentPress}
        >
          {/*
            While the input is disabled the adornments carry `aria-disabled` too: they are
            part of an inactive control, so their dimmed text is exempt from the contrast
            minimum (WCAG 1.4.3), and checkers such as axe skip it.
          */}
          {startAdornment != null && (
            <span className={styles.adornment()} aria-disabled={state.disabled || undefined}>
              {startAdornment}
            </span>
          )}
          <input {...inputProps} />
          {endAdornment != null && (
            <span className={styles.adornment()} aria-disabled={state.disabled || undefined}>
              {endAdornment}
            </span>
          )}
        </div>
      )}
    />
  );
}
