"use client";

import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { Check, Minus } from "lucide-react";
import { tv } from "tailwind-variants";
import { controlVariants } from "../control/controlVariants";
import { useFieldContext } from "../field/FieldContext";

const checkboxVariants = tv({
  slots: {
    root: [
      // Box and mark sizes come from optional tokens (ADR 0032); the fallbacks are size-4 and size-3.
      "inline-flex size-[var(--mz-checkbox-size,--spacing(4))] shrink-0 cursor-pointer items-center justify-center rounded-sm align-middle",
      // Checked and mixed fill the box with the primary color; invalid keeps its danger border.
      "data-checked:bg-primary data-checked:text-primary-fg data-checked:not-data-invalid:border-primary",
      "data-indeterminate:bg-primary data-indeterminate:text-primary-fg data-indeterminate:not-data-invalid:border-primary",
      "data-checked:not-data-disabled:hover:bg-primary-hover data-indeterminate:not-data-disabled:hover:bg-primary-hover",
      // A disabled Field.Label already dims everything it wraps; do not dim the box twice.
      "[label[data-disabled]_&]:opacity-100",
    ],
    indicator: "flex size-full items-center justify-center [&_svg]:size-[var(--mz-checkbox-icon-size,--spacing(3))]",
  },
});

const styles = checkboxVariants();

export interface CheckboxProps extends Omit<BaseCheckbox.Root.Props, "className" | "children"> {
  /**
   * Whether the checkbox is in a mixed state: neither checked nor unchecked
   * (announced as "mixed"). Typically a parent checkbox whose children are partly checked.
   * @default false
   */
  indeterminate?: boolean;
  /**
   * Whether the checkbox must be checked before the form is submitted.
   * Defaults to `required` on the surrounding `Field.Root`.
   */
  required?: boolean;
  /** Extra classes for the box, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * A checkbox with checked, unchecked and mixed (`indeterminate`) states, toggled with
 * Space. Wrap it in `Field.Label` inside a `Field.Root` to name it, or give it an
 * `aria-label`; the `Field.Root` also passes `required`, `invalid` and `disabled` down.
 * Works controlled (`checked` + `onCheckedChange`) or uncontrolled (`defaultChecked`),
 * and submits `value` (default `"on"`) under `name` with a native `form` when checked.
 *
 * ```tsx
 * <Field.Root>
 *   <Field.Label>
 *     <Checkbox name="terms" />
 *     I accept the terms
 *   </Field.Label>
 * </Field.Root>
 * ```
 *
 * `ref`, `className` and native props go to the visible box (a `<span role="checkbox">`).
 */
export function Checkbox({ required, className, ...props }: CheckboxProps) {
  const field = useFieldContext();

  return (
    <BaseCheckbox.Root
      required={required ?? field.required}
      className={controlVariants({ className: [styles.root(), className] })}
      {...props}
    >
      <BaseCheckbox.Indicator
        className={styles.indicator()}
        render={(indicatorProps, state) => (
          <span {...indicatorProps}>{state.indeterminate ? (
            <Minus strokeWidth={3} aria-hidden="true" focusable="false" />
          ) : (
            <Check strokeWidth={3} aria-hidden="true" focusable="false" />
          )}</span>
        )}
      />
    </BaseCheckbox.Root>
  );
}
