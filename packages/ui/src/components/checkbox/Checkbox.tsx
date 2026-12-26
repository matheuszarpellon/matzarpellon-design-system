"use client";

import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { tv } from "tailwind-variants";
import { controlVariants } from "../control/controlVariants";
import { useFieldContext } from "../field/FieldContext";

const checkboxVariants = tv({
  slots: {
    root: [
      "inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-sm align-middle",
      // Checked and mixed fill the box with the primary color; invalid keeps its danger border.
      "data-checked:bg-primary data-checked:text-primary-fg data-checked:not-data-invalid:border-primary",
      "data-indeterminate:bg-primary data-indeterminate:text-primary-fg data-indeterminate:not-data-invalid:border-primary",
      "data-checked:not-data-disabled:hover:bg-primary-hover data-indeterminate:not-data-disabled:hover:bg-primary-hover",
      // A disabled Field.Label already dims everything it wraps; do not dim the box twice.
      "[label[data-disabled]_&]:opacity-100",
    ],
    indicator: "flex size-full items-center justify-center [&_svg]:size-3",
  },
});

const styles = checkboxVariants();

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M20 6 9 17l-5-5"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MinusIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path d="M5 12h14" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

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
          <span {...indicatorProps}>{state.indeterminate ? <MinusIcon /> : <CheckIcon />}</span>
        )}
      />
    </BaseCheckbox.Root>
  );
}
