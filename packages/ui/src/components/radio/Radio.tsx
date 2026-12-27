"use client";

import { Field as BaseField } from "@base-ui/react/field";
import { Fieldset as BaseFieldset } from "@base-ui/react/fieldset";
import { Radio as BaseRadio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { createContext, useContext, type ReactNode } from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { controlVariants } from "../control/controlVariants";
import { useFieldContext } from "../field/FieldContext";

/** The card and the pill show the focus ring around the whole option instead of the circle. */
const cardFocusRing =
  "has-focus-visible:outline-(length:--mz-focus-ring-width) has-focus-visible:outline-solid has-focus-visible:outline-offset-(--mz-focus-ring-offset) has-focus-visible:outline-border-focus";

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
  variants: {
    variant: {
      default: {},
      // The whole option is a bordered card. The chosen one keeps its filled circle (so
      // the state does not rest on color alone), and gets a primary border, a ring and a
      // tint. The card shows the focus ring instead of the circle.
      card: {
        item: "min-w-0",
        label: [
          "flex w-full cursor-pointer items-center gap-3 rounded-md border-(length:--mz-border-width-control) border-border bg-surface p-3 transition-colors",
          "not-data-disabled:hover:border-border-hover",
          "has-data-checked:border-primary has-data-checked:bg-primary-subtle has-data-checked:ring-1 has-data-checked:ring-primary",
          "has-data-checked:not-data-disabled:hover:border-primary",
          cardFocusRing,
          "data-disabled:cursor-not-allowed",
        ],
        root: "focus-visible:outline-none",
      },
      // A rounded pill holding only its label (a color swatch and a name, for example), in a
      // wrapping row. The circle is hidden but stays the focusable radio, so the keyboard and
      // screen readers work as in the other variants. The chosen pill is filled (background,
      // border and text from the `--mz-radio-pill-checked-*` tokens), so the choice shows as
      // a change of fill and not of hue alone.
      pill: {
        group: "flex-row flex-wrap",
        // The label takes a row of its own above the pills.
        groupLabel: "basis-full",
        item: "min-w-0",
        label: [
          "inline-flex min-h-8 cursor-pointer items-center gap-2 rounded-full border-(length:--mz-border-width-control) border-border-strong bg-surface px-3 py-1 font-medium transition-colors",
          "not-data-disabled:hover:border-border-hover",
          "has-data-checked:border-[color:var(--mz-radio-pill-checked-bg,var(--mz-color-primary-default))] has-data-checked:bg-[color:var(--mz-radio-pill-checked-bg,var(--mz-color-primary-default))] has-data-checked:text-[color:var(--mz-radio-pill-checked-fg,var(--mz-color-primary-fg))]",
          "has-data-checked:not-data-disabled:hover:border-[color:var(--mz-radio-pill-checked-bg,var(--mz-color-primary-default))]",
          cardFocusRing,
          "data-disabled:cursor-not-allowed",
        ],
        root: "sr-only",
      },
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

const styles = radioVariants();

/** How each option of a `Radio.Group` looks. */
export type RadioVariant = NonNullable<VariantProps<typeof radioVariants>["variant"]>;

/** Lets each option dim its label when the whole group is disabled, and match its look. */
const RadioGroupContext = createContext<{ disabled: boolean; variant: RadioVariant }>({
  disabled: false,
  variant: "default",
});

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
  /**
   * How the options look. `default` is a circle with its label. `card` makes the whole
   * option a bordered card, clickable anywhere, for options with richer content (a color
   * swatch, a description). The chosen card keeps the filled circle and gets a primary
   * border and tint, so the choice does not depend on color alone. Lay the cards out with
   * `className`, for example `grid grid-cols-3`. `pill` makes each option a rounded pill
   * with no circle, in a wrapping row, for short choices (a color, a size); the chosen pill
   * is filled with the colors of the `--mz-radio-pill-checked-*` tokens.
   * @default "default"
   */
  variant?: RadioVariant;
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
  variant = "default",
  className,
  ...props
}: RadioGroupProps<Value>) {
  const field = useFieldContext();
  const group = (
    <RadioGroupContext.Provider value={{ disabled, variant }}>
      <BaseFieldset.Root
        render={
          <BaseRadioGroup<Value>
            required={required ?? field.required}
            disabled={disabled}
            className={radioVariants({ variant }).group({ className })}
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
  const { variant } = useContext(RadioGroupContext);
  return (
    <BaseFieldset.Legend className={radioVariants({ variant }).groupLabel({ className })} {...props}>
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
 * One option of a `Radio.Group`, with its label. Clicking the label selects it (in a
 * `variant="card"` group, the whole card; in a `variant="pill"` group, the whole pill).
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
  const variantStyles = radioVariants({ variant: group.variant });
  return (
    <BaseField.Item disabled={group.disabled || disabled} className={variantStyles.item()}>
      <BaseField.Label className={variantStyles.label()}>
        <BaseRadio.Root<Value>
          disabled={disabled}
          className={controlVariants({ className: [variantStyles.root(), className] })}
          {...props}
        >
          <BaseRadio.Indicator className={variantStyles.indicator()} />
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
