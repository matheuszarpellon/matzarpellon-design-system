"use client";

import { Input as BaseInput } from "@base-ui/react/input";
import { useState, type MouseEvent, type ReactNode } from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { controlVariants } from "../control/controlVariants";
import { focusRing } from "../control/focusRing";
import { useFieldContext } from "../field/FieldContext";

/** Written out in full so Tailwind finds the classes. */
const cellPadding = {
  sm: {
    start: "-ms-[var(--mz-control-padding-x-sm,--spacing(2.5))] px-[var(--mz-control-padding-x-sm,--spacing(2.5))]",
    end: "-me-[var(--mz-control-padding-x-sm,--spacing(2.5))] px-[var(--mz-control-padding-x-sm,--spacing(2.5))]",
  },
  md: {
    start: "-ms-[var(--mz-control-padding-x-md,--spacing(3))] px-[var(--mz-control-padding-x-md,--spacing(3))]",
    end: "-me-[var(--mz-control-padding-x-md,--spacing(3))] px-[var(--mz-control-padding-x-md,--spacing(3))]",
  },
  lg: {
    start: "-ms-[var(--mz-control-padding-x-lg,--spacing(4))] px-[var(--mz-control-padding-x-lg,--spacing(4))]",
    end: "-me-[var(--mz-control-padding-x-lg,--spacing(4))] px-[var(--mz-control-padding-x-lg,--spacing(4))]",
  },
};

const inputVariants = tv({
  slots: {
    // The weight, placeholder color and shadow come from the `--mz-control-*` tokens (unset, the
    // shared weight, the muted color and no shadow).
    root: [
      "inline-flex w-full cursor-text items-center rounded-[var(--mz-control-radius,var(--mz-radius-md))] shadow-(--mz-control-shadow)",
      "font-[number:var(--mz-control-input-font-weight,var(--mz-control-font-weight))]",
    ],
    input: [
      "h-full min-w-0 flex-1 bg-transparent text-inherit outline-none",
      "placeholder:text-[color:var(--mz-control-placeholder-color,var(--mz-color-fg-muted))] disabled:cursor-not-allowed",
    ],
    adornment: [
      "flex shrink-0 items-center text-[color:var(--mz-control-adornment-color,var(--mz-color-fg-muted))] select-none",
      "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
    ],
    // Set per side only for the cell adornments (see `adornmentVariant`).
    startAdornment: "",
    endAdornment: "",
    clear: [
      "inline-flex min-h-6 shrink-0 cursor-pointer items-center rounded-sm font-medium text-primary-text",
      "underline-offset-2 hover:underline",
      focusRing,
    ],
  },
  variants: {
    size: {
      sm: { root: "gap-1.5 px-[var(--mz-control-padding-x-sm,--spacing(2.5))]" },
      md: { root: "gap-2 px-[var(--mz-control-padding-x-md,--spacing(3))]" },
      lg: { root: "gap-2 px-[var(--mz-control-padding-x-lg,--spacing(4))]", adornment: "[&_svg]:size-5" },
    },
    /**
     * How the adornments look. `inline` sits next to the value. `cell` fills the height of
     * the box, at its edge, on a muted background, separated from the value by a border of
     * the control's width and color (a currency cell such as "R$").
     */
    adornmentVariant: {
      inline: {},
      cell: {
        root: "overflow-hidden",
        adornment: [
          "self-stretch border-inherit bg-[color:var(--mz-control-adornment-cell-bg,var(--mz-color-bg-muted))]",
          "font-[number:var(--mz-control-adornment-cell-font-weight,var(--mz-font-weight-medium))]",
        ],
        startAdornment: "border-e-(length:--mz-border-width-control)",
        endAdornment: "border-s-(length:--mz-border-width-control)",
      },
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
     * `type`. Their weight comes from `--mz-control-date-font-weight` (unset, the Input's). Two fixes:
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
        root: [
          "font-[number:var(--mz-control-date-font-weight,var(--mz-control-input-font-weight,var(--mz-control-font-weight)))]",
          "has-[input:focus]:outline-(length:--mz-focus-ring-width) has-[input:focus]:outline-solid",
          "has-[input:focus]:outline-offset-(--mz-focus-ring-offset) has-[input:focus]:outline-border-focus",
        ],
        input: [
          "supports-[-webkit-touch-callout:none]:appearance-none",
          "[&::-webkit-date-and-time-value]:text-start",
        ],
      },
    },
  },
  // A cell reaches the edge of the box: it cancels the box padding on its side and takes it inside.
  compoundVariants: (["sm", "md", "lg"] as const).map((size) => ({
    size,
    adornmentVariant: "cell" as const,
    class: {
      startAdornment: cellPadding[size].start,
      endAdornment: cellPadding[size].end,
    },
  })),
  defaultVariants: {
    size: "md",
    adornmentVariant: "inline",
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
   * How the adornments look. `inline` sits next to the value, in the muted text color.
   * `cell` fills the height of the box at its edge, on a muted background, separated from
   * the value by a border (a currency cell such as "R$"). The color, background and weight
   * come from the `--mz-control-adornment-*` tokens.
   * @default "inline"
   */
  adornmentVariant?: "inline" | "cell";
  /**
   * Whether a button at the end of the box empties the value. It shows only while there is
   * a value (and the input is neither disabled nor read-only), and moves the focus back to
   * the input when pressed. Useful for optional date fields: the date picker of some phones
   * offers no way to remove a chosen date.
   * @default false
   */
  clearable?: boolean;
  /**
   * The text of the clear button, which is also its accessible name. To tell the fields
   * apart for screen readers, add the field's name in a visually hidden span, for example
   * `<>Clear<span className="sr-only"> start date</span></>`.
   * @default "Clear"
   */
  clearLabel?: ReactNode;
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
 * Empties the input from the clear button. The value is set as if the user had erased it, so
 * React and Base UI see the change and call `onValueChange` with `""`, controlled or not.
 */
function clearInput(event: MouseEvent<HTMLButtonElement>) {
  const input = event.currentTarget.parentElement?.querySelector("input");
  if (!input) return;
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, "");
  input.dispatchEvent(new Event("input", { bubbles: true }));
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
 * the start (Safari on iOS). The value is the ISO string (`"2026-12-21"`). With
 * `clearable`, a button empties an optional date.
 */
export function Input({
  size = "md",
  startAdornment,
  endAdornment,
  adornmentVariant,
  autoWidth,
  clearable = false,
  clearLabel = "Clear",
  required,
  readOnly,
  className,
  onValueChange,
  ...props
}: InputProps) {
  const field = useFieldContext();
  const styles = inputVariants({ size, adornmentVariant, autoWidth, temporal: temporalTypes.has(props.type ?? "") });
  // The clear button needs to know whether there is a value, also when uncontrolled.
  const controlled = props.value !== undefined;
  const [ownValue, setOwnValue] = useState(() => String(props.defaultValue ?? ""));
  const hasValue = String((controlled ? props.value : ownValue) ?? "") !== "";
  const handleValueChange: InputProps["onValueChange"] = (value, eventDetails) => {
    if (!controlled) setOwnValue(value);
    onValueChange?.(value, eventDetails);
  };

  return (
    <BaseInput
      required={required ?? field.required}
      readOnly={readOnly}
      className={styles.input()}
      onValueChange={clearable ? handleValueChange : onValueChange}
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
            <span
              className={styles.adornment({ className: styles.startAdornment() })}
              aria-disabled={state.disabled || undefined}
            >
              {startAdornment}
            </span>
          )}
          <input {...inputProps} />
          {clearable && hasValue && !state.disabled && !readOnly && (
            <button type="button" className={styles.clear()} onClick={clearInput}>
              {clearLabel}
            </button>
          )}
          {endAdornment != null && (
            <span
              className={styles.adornment({ className: styles.endAdornment() })}
              aria-disabled={state.disabled || undefined}
            >
              {endAdornment}
            </span>
          )}
        </div>
      )}
    />
  );
}
