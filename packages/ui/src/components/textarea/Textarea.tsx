"use client";

import { Input as BaseInput } from "@base-ui/react/input";
import type { ComponentProps } from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { controlVariants } from "../control/controlVariants";
import { useFieldContext } from "../field/FieldContext";

/**
 * The shared control states come from `controlVariants`, without its `size` (which
 * sets a fixed height). The sizes here only set the text size and the padding, so the
 * height follows `rows` and the user can still resize the textarea vertically. Radius,
 * inline padding, text size and weight come from the `--mz-control-*` tokens, as in `Input`.
 */
const textareaVariants = tv({
  base: [
    "block w-full resize-y rounded-(--mz-control-radius)",
    "placeholder:text-fg-muted disabled:cursor-not-allowed disabled:resize-none",
  ],
  variants: {
    size: {
      sm: "px-(--mz-control-padding-x-sm) py-1.5 text-(length:--mz-control-font-size-sm) leading-(--mz-font-line-height-sm)",
      md: "px-(--mz-control-padding-x-md) py-2 text-(length:--mz-control-font-size-md) leading-(--mz-font-line-height-sm)",
      lg: "px-(--mz-control-padding-x-lg) py-3 text-(length:--mz-control-font-size-lg) leading-(--mz-font-line-height-base)",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export interface TextareaProps
  extends Omit<ComponentProps<"textarea">, "className" | "value" | "defaultValue">,
    VariantProps<typeof textareaVariants> {
  /** The value of the textarea. Use when controlled, together with `onValueChange`. */
  value?: string;
  /** The initial value of the textarea. Use when uncontrolled. */
  defaultValue?: string;
  /** Called with the new value every time the user changes it. */
  onValueChange?: (value: string, eventDetails: BaseInput.ChangeEventDetails) => void;
  /**
   * Whether the value must be filled before the form is submitted.
   * Defaults to `required` on the surrounding `Field.Root`.
   */
  required?: boolean;
  /**
   * Number of visible text lines, which sets the initial height.
   * @default 3
   */
  rows?: number;
  /** Extra classes for the textarea, merged with the variant classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * A multi-line text input for long-form values, with the same look and states as
 * `Input`. Inside a `Field.Root` it is labelled, described and validated automatically,
 * and picks up `required`, `invalid` and `disabled` from it. Works controlled
 * (`value` + `onValueChange`) or uncontrolled (`defaultValue`), and submits its value
 * with a native `form` through `name`.
 *
 * `ref`, `className` and native props go to the `<textarea>` element.
 */
export function Textarea({ size, required, readOnly, rows = 3, className, ...props }: TextareaProps) {
  const field = useFieldContext();

  return (
    <BaseInput
      // Base UI types its props for an `<input>`; they are rendered on a `<textarea>`.
      {...(props as BaseInput.Props)}
      required={required ?? field.required}
      readOnly={readOnly}
      className={controlVariants({ className: [textareaVariants({ size }), className] })}
      render={<textarea rows={rows} data-readonly={readOnly ? "" : undefined} />}
    />
  );
}
