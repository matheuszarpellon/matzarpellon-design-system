"use client";

import { Field as BaseField } from "@base-ui/react/field";
import { Fieldset as BaseFieldset } from "@base-ui/react/fieldset";
import { Radio as BaseRadio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { createContext, useContext, type ReactNode } from "react";
import { tv } from "tailwind-variants";
import { controlVariants } from "../control/controlVariants";
import { useFieldContext } from "../field/FieldContext";

const radioVariants = tv({
  slots: {
    group: "flex flex-col gap-2",
    groupLabel: [
      "mb-1 inline-flex items-center gap-1 text-sm font-medium text-fg",
      // Dims with the group, disabled by its own prop or by Field.Root.
      "in-aria-disabled:opacity-50",
    ],
    requiredIndicator: "text-danger-text",
    item: "flex",
    label: "inline-flex items-center gap-2 text-sm text-fg data-disabled:opacity-50",
    root: [
      "inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full align-middle",
      // Checked fills the circle with the primary color; invalid keeps its danger border.
      "data-checked:bg-primary data-checked:not-data-invalid:border-primary",
      "data-checked:not-data-disabled:hover:bg-primary-hover",
      // A disabled label already dims everything it wraps; do not dim the circle twice.
      "[label[data-disabled]_&]:opacity-100",
    ],
    indicator: "size-1.5 rounded-full bg-primary-fg",
  },
});

const styles = radioVariants();

/** Lets each option dim its label when the whole group is disabled. */
const RadioGroupContext = createContext({ disabled: false });

export interface RadioGroupProps<Value = string>
  extends Omit<BaseRadioGroup.Props<Value>, "className"> {
  /**
   * Whether the user must choose an option before the form is submitted.
   * Defaults to `required` on the surrounding `Field.Root`.
   */
  required?: boolean;
  /**
   * Whether the whole group ignores user interaction. To disable a single option, use
   * `disabled` on `Radio.Item`. `disabled` on the surrounding `Field.Root` also applies.
   * @default false
   */
  disabled?: boolean;
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * A group of mutually exclusive options (`role="radiogroup"`). Tab moves focus into the
 * group and the arrow keys move the selection. Name it with `Radio.GroupLabel` (or an
 * `aria-label`). Inside a `Field.Root`, it is described by `Field.Description` and
 * `Field.Error`, and picks up `required`, `invalid` and `disabled`.
 * Works controlled (`value` + `onValueChange`) or uncontrolled (`defaultValue`), and
 * submits the selected option's `value` under `name` with a native `form`.
 *
 * `ref`, `className` and native props go to the group element (a `<div>`).
 */
function RadioGroup<Value = string>({
  required,
  disabled = false,
  className,
  ...props
}: RadioGroupProps<Value>) {
  const field = useFieldContext();
  const group = (
    <RadioGroupContext.Provider value={{ disabled }}>
      <BaseFieldset.Root
        render={
          <BaseRadioGroup<Value>
            required={required ?? field.required}
            disabled={disabled}
            className={styles.group({ className })}
            {...props}
          />
        }
      />
    </RadioGroupContext.Provider>
  );
  // The options' labels need a field around them; outside `Field.Root`, add a bare one.
  return field.inField ? group : <BaseField.Root className="contents">{group}</BaseField.Root>;
}

export interface RadioGroupLabelProps extends Omit<BaseFieldset.Legend.Props, "className"> {
  /**
   * Shown after the label text when the surrounding `Field.Root` is required. It is
   * hidden from screen readers, which announce "required" from the group itself.
   * @default "*"
   */
  requiredIndicator?: ReactNode;
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/** The group's visible label, announced as the name of the radio group. */
function RadioGroupLabel({
  requiredIndicator = "*",
  className,
  children,
  ...props
}: RadioGroupLabelProps) {
  const { required } = useFieldContext();
  return (
    <BaseFieldset.Legend className={styles.groupLabel({ className })} {...props}>
      {children}
      {required && (
        <span aria-hidden="true" className={styles.requiredIndicator()}>
          {requiredIndicator}
        </span>
      )}
    </BaseFieldset.Legend>
  );
}

export interface RadioItemProps<Value = string>
  extends Omit<BaseRadio.Root.Props<Value>, "className" | "children"> {
  /** The option's visible label, which also names it. Omit it only with an `aria-label`. */
  children?: ReactNode;
  /**
   * Whether this option ignores user interaction. The other options stay usable.
   * @default false
   */
  disabled?: boolean;
  /** Extra classes for the circle, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * One option of a `Radio.Group`, with its label. Clicking the label selects it.
 *
 * `ref`, `className` and native props go to the circle (a `<span role="radio">`).
 */
function RadioItem<Value = string>({
  children,
  disabled = false,
  className,
  ...props
}: RadioItemProps<Value>) {
  const group = useContext(RadioGroupContext);
  return (
    <BaseField.Item disabled={group.disabled || disabled} className={styles.item()}>
      <BaseField.Label className={styles.label()}>
        <BaseRadio.Root<Value>
          disabled={disabled}
          className={controlVariants({ className: [styles.root(), className] })}
          {...props}
        >
          <BaseRadio.Indicator className={styles.indicator()} />
        </BaseRadio.Root>
        {children}
      </BaseField.Label>
    </BaseField.Item>
  );
}

/**
 * Radio parts: a `Radio.Group` with a `Radio.GroupLabel` and one `Radio.Item` per option.
 *
 * ```tsx
 * <Field.Root required>
 *   <Radio.Group name="plan" defaultValue="free">
 *     <Radio.GroupLabel>Plan</Radio.GroupLabel>
 *     <Radio.Item value="free">Free</Radio.Item>
 *     <Radio.Item value="pro">Pro</Radio.Item>
 *   </Radio.Group>
 *   <Field.Description>You can change it later.</Field.Description>
 *   <Field.Error>Choose a plan.</Field.Error>
 * </Field.Root>
 * ```
 */
export const Radio = {
  Group: RadioGroup,
  GroupLabel: RadioGroupLabel,
  Item: RadioItem,
};
