"use client";

import { Field as BaseField } from "@base-ui/react/field";
import type { ReactNode } from "react";
import { tv } from "tailwind-variants";
import { FieldContext, useFieldContext } from "./FieldContext";

const fieldVariants = tv({
  slots: {
    root: "flex flex-col gap-1.5",
    label: [
      "inline-flex items-center gap-1 text-sm font-medium text-fg data-disabled:opacity-50",
      // A label that wraps its control (Checkbox, Switch) puts more room between control and text.
      "has-[[role=checkbox]]:gap-2 has-[[role=switch]]:gap-2",
    ],
    requiredIndicator: "text-danger-text",
    description: "text-sm text-fg-muted",
    error: "text-sm text-danger-text",
  },
});

const styles = fieldVariants();

export interface FieldRootProps extends Omit<BaseField.Root.Props, "className"> {
  /**
   * Whether the control must have a value before the form is submitted. Marks the
   * control as required (announced by screen readers) and shows the required
   * indicator in the label.
   * @default false
   */
  required?: boolean;
  /**
   * Whether the field is invalid. Marks the control as invalid (`aria-invalid`),
   * styles it as invalid and shows `Field.Error`.
   */
  invalid?: boolean;
  /**
   * Whether the field ignores user interaction. Disables the control and dims the label.
   * @default false
   */
  disabled?: boolean;
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * Groups a label, a control (such as `Input`), a description and an error message,
 * and links them for assistive technology without manual `id`s. Mark `required`,
 * `invalid` or `disabled` here once: the control and the label pick them up.
 */
function FieldRoot({ required = false, invalid, className, ...props }: FieldRootProps) {
  return (
    <FieldContext.Provider value={{ inField: true, required, invalid: invalid ?? false }}>
      <BaseField.Root className={styles.root({ className })} invalid={invalid} {...props} />
    </FieldContext.Provider>
  );
}

export interface FieldLabelProps extends Omit<BaseField.Label.Props, "className"> {
  /**
   * Shown after the label text when the field is required. It is hidden from screen
   * readers, which announce "required" from the control itself.
   * @default "*"
   */
  requiredIndicator?: ReactNode;
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/** The field's label. Clicking it focuses the control. */
function FieldLabel({ requiredIndicator = "*", className, children, ...props }: FieldLabelProps) {
  const { required } = useFieldContext();
  return (
    <BaseField.Label
      className={styles.label({ className })}
      data-required={required ? "" : undefined}
      {...props}
    >
      {children}
      {required && (
        <span aria-hidden="true" className={styles.requiredIndicator()}>
          {requiredIndicator}
        </span>
      )}
    </BaseField.Label>
  );
}

export interface FieldDescriptionProps extends Omit<BaseField.Description.Props, "className"> {
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/** Help text, announced as the control's description. */
function FieldDescription({ className, ...props }: FieldDescriptionProps) {
  return <BaseField.Description className={styles.description({ className })} {...props} />;
}

export interface FieldErrorProps extends Omit<BaseField.Error.Props, "className"> {
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * The error message. Rendered only while the field is invalid (from `invalid` on
 * `Field.Root` or from native validation), and announced as the control's description.
 */
function FieldError({ className, match, ...props }: FieldErrorProps) {
  const { invalid } = useFieldContext();
  return (
    <BaseField.Error
      className={styles.error({ className })}
      match={match ?? (invalid || undefined)}
      {...props}
    />
  );
}

/**
 * Form field parts. The control is implicit: put an `Input` (or another form control)
 * inside `Field.Root`.
 *
 * ```tsx
 * <Field.Root required>
 *   <Field.Label>Email</Field.Label>
 *   <Input type="email" name="email" />
 *   <Field.Description>We never share it.</Field.Description>
 *   <Field.Error>Enter a valid email.</Field.Error>
 * </Field.Root>
 * ```
 */
export const Field = {
  Root: FieldRoot,
  Label: FieldLabel,
  Description: FieldDescription,
  Error: FieldError,
};
