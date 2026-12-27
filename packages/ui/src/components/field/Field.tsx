"use client";

import { Field as BaseField } from "@base-ui/react/field";
import type { ReactNode } from "react";
import { tv } from "tailwind-variants";
import { FieldContext, useFieldContext } from "./FieldContext";

const fieldVariants = tv({
  slots: {
    root: "flex flex-col gap-[var(--mz-field-gap,--spacing(1.5))]",
    label: [
      "inline-flex items-center gap-1 text-[length:var(--mz-field-label-font-size,var(--mz-font-size-sm))] leading-[var(--mz-field-label-line-height,var(--mz-font-line-height-sm))] font-[number:var(--mz-field-label-font-weight,var(--mz-font-weight-medium))] text-fg data-disabled:opacity-50",
      // A label that wraps its control (Checkbox, Switch) puts more room between control and text.
      "has-[[role=checkbox]]:gap-2 has-[[role=switch]]:gap-2",
    ],
    requiredIndicator: "text-danger-text",
    description: [
      "text-[length:var(--mz-field-description-font-size,var(--mz-font-size-sm))] leading-[var(--mz-field-description-line-height,var(--mz-font-line-height-sm))] font-[number:var(--mz-field-description-font-weight,var(--mz-font-weight-regular))] text-fg-muted",
      // Right after the label, the gap is --mz-field-label-description-gap (the same as
      // --mz-field-gap by default) instead of the gap between the other parts.
      "[label+&]:mt-[calc(var(--mz-field-label-description-gap,--spacing(1.5))_-_var(--mz-field-gap,--spacing(1.5)))]",
    ],
    error:
      "text-[length:var(--mz-field-error-font-size,var(--mz-font-size-sm))] leading-[var(--mz-field-error-line-height,var(--mz-font-line-height-sm))] font-[number:var(--mz-field-error-font-weight,var(--mz-font-weight-regular))] text-danger-text",
    // Only with an icon: the icon sits before the text, centered on its first line.
    errorWithIcon: "flex items-start gap-1",
    // Any icon library works: every <svg> inside gets the same size.
    errorIcon: "inline-flex h-lh shrink-0 items-center [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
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
  /**
   * Icon shown before the message, such as `<CircleAlert />` from lucide-react. Any icon
   * component works. It is hidden from screen readers, which read only the text. No icon
   * by default.
   */
  icon?: ReactNode;
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * The error message. Rendered only while the field is invalid (from `invalid` on
 * `Field.Root` or from native validation), and announced as the control's description.
 */
function FieldError({ icon, className, match, children, ...props }: FieldErrorProps) {
  const { invalid } = useFieldContext();
  const hasIcon = icon != null && icon !== false;
  return (
    <BaseField.Error
      className={styles.error({ className: hasIcon ? [styles.errorWithIcon(), className] : className })}
      match={match ?? (invalid || undefined)}
      {...props}
    >
      {hasIcon ? (
        <>
          <span aria-hidden="true" className={styles.errorIcon()}>
            {icon}
          </span>
          <span>{children}</span>
        </>
      ) : (
        children
      )}
    </BaseField.Error>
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
