"use client";

import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { Field as BaseField } from "@base-ui/react/field";
import { Fieldset as BaseFieldset } from "@base-ui/react/fieldset";
import { createContext, useContext, type ReactNode } from "react";
import { tv } from "tailwind-variants";
import { Checkbox, type CheckboxProps } from "../checkbox/Checkbox";
import { useFieldContext } from "../field/FieldContext";

const checkboxGroupVariants = tv({
  slots: {
    root: "flex",
    label: [
      "mb-1 inline-flex w-full items-center gap-1 text-sm font-medium text-fg",
      // Dims with the group, disabled by its own prop or by Field.Root.
      "data-disabled:opacity-50 in-aria-disabled:opacity-50",
    ],
    requiredIndicator: "text-danger-text",
    item: "flex",
    itemLabel: "inline-flex items-center gap-2 text-sm text-fg data-disabled:opacity-50",
  },
  variants: {
    orientation: {
      vertical: { root: "flex-col gap-2" },
      horizontal: { root: "flex-row flex-wrap gap-x-6 gap-y-2" },
    },
  },
  defaultVariants: { orientation: "vertical" },
});

/** Lets each item dim its label when the whole group is disabled. */
const CheckboxGroupContext = createContext({ disabled: false });

export interface CheckboxGroupRootProps extends Omit<BaseCheckboxGroup.Props, "className"> {
  /** Values of the items that are checked. Use with `onValueChange` (controlled). */
  value?: string[];
  /** Values of the items checked at first (uncontrolled). */
  defaultValue?: string[];
  /** Called with the new array of checked values whenever an item is toggled. */
  onValueChange?: BaseCheckboxGroup.Props["onValueChange"];
  /**
   * Values of every item in the group. Required for a parent "select all" item
   * (`CheckboxGroup.Item` with `parent`), which checks or unchecks all of them and
   * shows the mixed state when only some are checked.
   */
  allValues?: string[];
  /**
   * Whether the whole group ignores user interaction. To disable a single item, use
   * `disabled` on `CheckboxGroup.Item`. `disabled` on the surrounding `Field.Root` or
   * `Fieldset.Root` also applies.
   * @default false
   */
  disabled?: boolean;
  /**
   * How the items are laid out. The label always sits on its own line above them.
   * @default "vertical"
   */
  orientation?: "vertical" | "horizontal";
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * A set of checkboxes that share one array value (`role="group"`). Tab moves between the
 * items and Space toggles the focused one. Name it with `CheckboxGroup.Label` (or an
 * `aria-label`). Inside a `Field.Root`, it is described by `Field.Description` and
 * `Field.Error`, and picks up `invalid` and `disabled`.
 * Works controlled (`value` + `onValueChange`) or uncontrolled (`defaultValue`), and
 * submits each checked item's `value` under its `name` with a native `form`.
 *
 * `ref`, `className` and native props go to the group element (a `<div>`).
 */
function CheckboxGroupRoot({
  disabled = false,
  orientation = "vertical",
  className,
  ...props
}: CheckboxGroupRootProps) {
  const field = useFieldContext();
  const styles = checkboxGroupVariants({ orientation });
  const group = (
    <CheckboxGroupContext.Provider value={{ disabled }}>
      <BaseFieldset.Root
        render={
          <BaseCheckboxGroup
            disabled={disabled}
            data-orientation={orientation}
            className={styles.root({ className })}
            // Announces the disabled state (own prop or `Field.Root`) on the group itself.
            render={(groupProps, state) => (
              <div {...groupProps} aria-disabled={state.disabled || undefined} />
            )}
            {...props}
          />
        }
      />
    </CheckboxGroupContext.Provider>
  );
  // The items' labels need a field around them; outside `Field.Root`, add a bare one.
  return field.inField ? group : <BaseField.Root className="contents">{group}</BaseField.Root>;
}

export interface CheckboxGroupLabelProps extends Omit<BaseFieldset.Legend.Props, "className"> {
  /**
   * Shown after the label text when the surrounding `Field.Root` is required. It is
   * hidden from screen readers (a group of checkboxes cannot be announced as required),
   * so also say what is expected in `Field.Description`.
   * @default "*"
   */
  requiredIndicator?: ReactNode;
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * The group's visible label, announced as the name of the group.
 *
 * `ref`, `className` and native props go to the label element (a `<div>`). Use `render`
 * to replace it.
 */
function CheckboxGroupLabel({
  requiredIndicator = "*",
  className,
  children,
  ...props
}: CheckboxGroupLabelProps) {
  const { required } = useFieldContext();
  const styles = checkboxGroupVariants();
  return (
    <BaseFieldset.Legend className={styles.label({ className })} {...props}>
      {children}
      {required && (
        <span aria-hidden="true" className={styles.requiredIndicator()}>
          {requiredIndicator}
        </span>
      )}
    </BaseFieldset.Legend>
  );
}

export interface CheckboxGroupItemProps extends Omit<CheckboxProps, "children"> {
  /** The item's visible label, which also names it. Omit it only with an `aria-label`. */
  children?: ReactNode;
  /**
   * The value added to the group's array while this item is checked, and submitted under
   * `name`. Not needed on a `parent` item.
   */
  value?: string;
  /**
   * Makes this the "select all" item: it checks or unchecks every value in the group's
   * `allValues`, and is shown as mixed while only some are checked.
   * @default false
   */
  parent?: boolean;
  /**
   * Whether this item ignores user interaction. The other items stay usable.
   * @default false
   */
  disabled?: boolean;
  /**
   * Whether this single item must be checked. Unlike a lone `Checkbox`, it does not
   * inherit `required` from `Field.Root`.
   * @default false
   */
  required?: boolean;
  /** Extra classes for the box, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * One checkbox of a `CheckboxGroup.Root`, with its label. Clicking the label toggles it.
 * It renders the design system's `Checkbox`, so it looks and behaves the same.
 *
 * `ref`, `className` and native props go to the box (a `<span role="checkbox">`).
 */
function CheckboxGroupItem({
  children,
  disabled = false,
  required = false,
  ...props
}: CheckboxGroupItemProps) {
  const group = useContext(CheckboxGroupContext);
  const styles = checkboxGroupVariants();
  return (
    <BaseField.Item disabled={group.disabled || disabled} className={styles.item()}>
      <BaseField.Label className={styles.itemLabel()}>
        <Checkbox disabled={disabled} required={required} {...props} />
        {children}
      </BaseField.Label>
    </BaseField.Item>
  );
}

/**
 * Checkbox group parts: a `CheckboxGroup.Root` with a `CheckboxGroup.Label` and one
 * `CheckboxGroup.Item` per option. Add an item with `parent` (and `allValues` on the
 * root) for a "select all" checkbox.
 *
 * ```tsx
 * <Field.Root>
 *   <CheckboxGroup.Root defaultValue={["email"]}>
 *     <CheckboxGroup.Label>Notifications</CheckboxGroup.Label>
 *     <CheckboxGroup.Item name="channels" value="email">Email</CheckboxGroup.Item>
 *     <CheckboxGroup.Item name="channels" value="sms">SMS</CheckboxGroup.Item>
 *   </CheckboxGroup.Root>
 *   <Field.Description>Where we send alerts.</Field.Description>
 * </Field.Root>
 * ```
 */
export const CheckboxGroup = {
  Root: CheckboxGroupRoot,
  Label: CheckboxGroupLabel,
  Item: CheckboxGroupItem,
};
