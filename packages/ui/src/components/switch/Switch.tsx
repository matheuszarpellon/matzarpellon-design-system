"use client";

import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { tv } from "tailwind-variants";
import { controlVariants } from "../control/controlVariants";
import { useFieldContext } from "../field/FieldContext";

const switchVariants = tv({
  slots: {
    root: [
      "inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full p-0.5 align-middle",
      // On fills the track with the primary color; invalid keeps its danger border.
      "data-checked:bg-primary data-checked:not-data-invalid:border-primary",
      "data-checked:not-data-disabled:hover:bg-primary-hover",
      // A disabled Field.Label already dims everything it wraps; do not dim the track twice.
      "[label[data-disabled]_&]:opacity-100",
    ],
    thumb: [
      "pointer-events-none block size-3.5 rounded-full bg-border-strong transition",
      "data-checked:translate-x-4 data-checked:bg-primary-fg rtl:data-checked:-translate-x-4",
    ],
  },
});

const styles = switchVariants();

export interface SwitchProps extends Omit<BaseSwitch.Root.Props, "className" | "children"> {
  /**
   * Whether the switch must be on before the form is submitted.
   * Defaults to `required` on the surrounding `Field.Root`.
   */
  required?: boolean;
  /** Extra classes for the track, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * Turns a setting on or off with immediate effect, announced as a switch and toggled
 * with Space. Use a `Checkbox` instead when the choice only applies after the form is
 * submitted. Wrap it in `Field.Label` inside a `Field.Root` to name it, or give it an
 * `aria-label`; the `Field.Root` also passes `required`, `invalid` and `disabled` down.
 * Works controlled (`checked` + `onCheckedChange`) or uncontrolled (`defaultChecked`),
 * and submits `value` (default `"on"`) under `name` with a native `form` when on.
 *
 * ```tsx
 * <Field.Root>
 *   <Field.Label>
 *     <Switch name="notifications" />
 *     Notifications
 *   </Field.Label>
 * </Field.Root>
 * ```
 *
 * `ref`, `className` and native props go to the track (a `<span role="switch">`).
 */
export function Switch({ required, className, ...props }: SwitchProps) {
  const field = useFieldContext();

  return (
    <BaseSwitch.Root
      required={required ?? field.required}
      className={controlVariants({ className: [styles.root(), className] })}
      {...props}
    >
      <BaseSwitch.Thumb className={styles.thumb()} />
    </BaseSwitch.Root>
  );
}
