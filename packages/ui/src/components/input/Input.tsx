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
  },
  defaultVariants: {
    size: "md",
  },
});

export interface InputProps
  extends Omit<BaseInput.Props, "className" | "render" | "size">,
    VariantProps<typeof inputVariants> {
  /** Icon or text shown before the value, inside the control (e.g. a search icon or "$"). */
  startAdornment?: ReactNode;
  /** Icon or text shown after the value, inside the control (e.g. a unit such as "kg"). */
  endAdornment?: ReactNode;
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
 * `ref` and native props go to the `<input>` element; `className` goes to the visible
 * control box that wraps the input and its adornments.
 */
export function Input({
  size,
  startAdornment,
  endAdornment,
  required,
  readOnly,
  className,
  ...props
}: InputProps) {
  const field = useFieldContext();
  const styles = inputVariants({ size });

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
          {startAdornment != null && <span className={styles.adornment()}>{startAdornment}</span>}
          <input {...inputProps} />
          {endAdornment != null && <span className={styles.adornment()}>{endAdornment}</span>}
        </div>
      )}
    />
  );
}
