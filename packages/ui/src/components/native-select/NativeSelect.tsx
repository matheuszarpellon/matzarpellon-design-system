"use client";

import { Input as BaseInput } from "@base-ui/react/input";
import { ChevronDown } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { controlVariants } from "../control/controlVariants";
import { useFieldContext } from "../field/FieldContext";

/**
 * The visible box (border, height, focus, invalid and disabled states) comes from
 * `controlVariants`, like the Input. The `<select>` fills the box, so a press anywhere on
 * it (the chevron included, which ignores pointer events) opens the system picker.
 */
const nativeSelectVariants = tv({
  slots: {
    // The weight (shared with the Select trigger) and the shadow come from the `--mz-control-*` tokens.
    root: [
      "relative inline-flex w-full items-center rounded-[var(--mz-control-radius,var(--mz-radius-md))] shadow-(--mz-control-shadow)",
      "font-[number:var(--mz-control-select-font-weight,var(--mz-control-font-weight))]",
    ],
    select: [
      "size-full min-w-0 cursor-pointer truncate rounded-[inherit] bg-transparent text-inherit outline-none",
      "disabled:cursor-not-allowed",
      // The open list is drawn by the browser, which follows the `color-scheme` the theme sets
      // (dark scrollbars and picker in dark mode). The options also take the control's surface
      // and text tokens, so the list never shows light text on a light background.
      "[&_optgroup]:bg-surface [&_optgroup]:text-fg [&_option]:bg-surface [&_option]:text-fg",
    ],
    icon: [
      "pointer-events-none absolute flex items-center text-[color:var(--mz-control-adornment-color,var(--mz-color-fg-muted))]",
      "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
    ],
  },
  variants: {
    size: {
      sm: { select: "ps-[var(--mz-control-padding-x-sm,--spacing(2.5))]", icon: "end-[var(--mz-control-padding-x-sm,--spacing(2.5))]" },
      md: { select: "ps-[var(--mz-control-padding-x-md,--spacing(3))]", icon: "end-[var(--mz-control-padding-x-md,--spacing(3))]" },
      lg: { select: "ps-[var(--mz-control-padding-x-lg,--spacing(4))]", icon: "end-[var(--mz-control-padding-x-lg,--spacing(4))] [&_svg]:size-5" },
    },
    /**
     * `false`: the browser's arrow is hidden (`appearance-none`) and the icon is drawn at the
     * end, with room for it (padding, icon and gap). `true`: the browser draws its own arrow.
     */
    nativeArrow: {
      false: { select: "appearance-none" },
      true: {},
    },
  },
  compoundVariants: [
    // Padding + icon (1rem, 1.25rem in lg) + gap, as the Input's end adornment.
    { size: "sm", nativeArrow: false, class: { select: "pe-[calc(var(--mz-control-padding-x-sm,--spacing(2.5))+--spacing(5.5))]" } },
    { size: "md", nativeArrow: false, class: { select: "pe-[calc(var(--mz-control-padding-x-md,--spacing(3))+--spacing(6))]" } },
    { size: "lg", nativeArrow: false, class: { select: "pe-[calc(var(--mz-control-padding-x-lg,--spacing(4))+--spacing(7))]" } },
    { size: "sm", nativeArrow: true, class: { select: "pe-[var(--mz-control-padding-x-sm,--spacing(2.5))]" } },
    { size: "md", nativeArrow: true, class: { select: "pe-[var(--mz-control-padding-x-md,--spacing(3))]" } },
    { size: "lg", nativeArrow: true, class: { select: "pe-[var(--mz-control-padding-x-lg,--spacing(4))]" } },
  ],
  defaultVariants: {
    size: "md",
    nativeArrow: false,
  },
});

export interface NativeSelectProps
  extends Omit<
      ComponentProps<"select">,
      "className" | "value" | "defaultValue" | "size" | "multiple" | "children"
    >,
    VariantProps<typeof nativeSelectVariants> {
  /** The selected option's value. Use when controlled, together with `onValueChange`. */
  value?: string;
  /** The initially selected option's value. Use when uncontrolled. */
  defaultValue?: string;
  /** Called with the new value every time the user picks another option. */
  onValueChange?: (value: string, eventDetails: BaseInput.ChangeEventDetails) => void;
  /**
   * Whether an option must be chosen before the form is submitted (an option with an
   * empty `value` counts as no choice). Defaults to `required` on the surrounding `Field.Root`.
   */
  required?: boolean;
  /** The `<option>` and `<optgroup>` elements. */
  children?: ReactNode;
  /**
   * The icon shown at the end of the control. It ignores pointer events, so pressing it
   * opens the picker.
   * @default <ChevronDown />
   */
  icon?: ReactNode;
  /**
   * Whether the browser draws its own arrow, as in a plain `<select>`, instead of `icon`.
   * The arrow then looks as the system draws it, and `icon` is ignored.
   * @default false
   */
  nativeArrow?: boolean;
  /** Extra classes for the visible control box, merged with the variant classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * A select built on the browser's own `<select>`, which opens the system picker (often
 * easier on phones). It has the look, sizes and states of `Input`. For a styled list with
 * rich options, use `Select` instead.
 *
 * Inside a `Field.Root` it is labelled, described and validated automatically, and picks
 * up `required`, `invalid` and `disabled` from it. Works controlled (`value` +
 * `onValueChange`) or uncontrolled (`defaultValue`), and submits its value with a native
 * `form` through `name`.
 *
 * `ref` and native props go to the `<select>` element; `className` goes to the visible
 * control box that wraps the select and its icon.
 */
export function NativeSelect({
  size = "md",
  required,
  icon = <ChevronDown />,
  nativeArrow = false,
  className,
  children,
  ...props
}: NativeSelectProps) {
  const field = useFieldContext();
  const styles = nativeSelectVariants({ size, nativeArrow });

  return (
    <BaseInput
      // Base UI types its props for an `<input>`; they are rendered on a `<select>`.
      {...(props as BaseInput.Props)}
      required={required ?? field.required}
      className={styles.select()}
      render={(selectProps, state) => (
        <div
          className={controlVariants({ size, className: [styles.root(), className] })}
          data-disabled={state.disabled ? "" : undefined}
          data-invalid={state.valid === false ? "" : undefined}
        >
          <select {...(selectProps as ComponentProps<"select">)}>{children}</select>
          {!nativeArrow && (
            <span aria-hidden="true" className={styles.icon()}>
              {icon}
            </span>
          )}
        </div>
      )}
    />
  );
}
