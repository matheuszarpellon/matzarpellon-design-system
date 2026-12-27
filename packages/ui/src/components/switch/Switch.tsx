"use client";

import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { tv, type VariantProps } from "tailwind-variants";
import { controlVariants } from "../control/controlVariants";
import { useFieldContext } from "../field/FieldContext";

const switchVariants = tv({
  slots: {
    root: [
      "relative inline-flex shrink-0 cursor-pointer items-center rounded-full p-0.5 align-middle",
      // On fills the track with the primary color; invalid keeps its danger border.
      "data-checked:bg-primary data-checked:not-data-invalid:border-primary",
      "data-checked:not-data-disabled:hover:bg-primary-hover",
      // A disabled Field.Label already dims everything it wraps; do not dim the track twice.
      "[label[data-disabled]_&]:opacity-100",
      // Invisible touch target, centered on the track: taller than the track without
      // changing its visible size or the layout. Its height comes from `size`.
      "before:absolute before:inset-x-0 before:top-1/2 before:-translate-y-1/2",
    ],
    thumb: [
      // Square, as tall as the track's inner height: it follows --mz-border-width-control.
      "pointer-events-none block aspect-square h-full rounded-full bg-border-strong",
      // Duration and easing come from the default motion tokens.
      "transition motion-reduce:transition-none",
      "data-checked:bg-primary-fg",
    ],
  },
  variants: {
    /*
     * The thumb fills the track height minus the border and padding (1px + 2px on each
     * side by default). When on, it travels the inner width minus its own size, which is
     * the track width minus the track height whatever the border width.
     */
    size: {
      // Track 20×36, thumb 14, travel 16. Touch target 24px high (WCAG 2.2 target size, 2.5.8).
      md: {
        root: "h-5 w-9 before:h-6",
        thumb: "data-checked:translate-x-4 rtl:data-checked:-translate-x-4",
      },
      // Track 26×44, thumb 20, travel 18. Touch target 44px high.
      lg: {
        root: "h-6.5 w-11 before:h-11",
        thumb: "data-checked:translate-x-4.5 rtl:data-checked:-translate-x-4.5",
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export interface SwitchProps extends Omit<BaseSwitch.Root.Props, "className" | "children"> {
  /**
   * Whether the switch must be on before the form is submitted.
   * Defaults to `required` on the surrounding `Field.Root`.
   */
  required?: boolean;
  /**
   * Track and thumb size. `lg` (26×44 track) suits touch screens. Both sizes have an
   * invisible touch target taller than the track: 24px for `md`, 44px for `lg`.
   * @default "md"
   */
  size?: VariantProps<typeof switchVariants>["size"];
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
export function Switch({ required, size, className, ...props }: SwitchProps) {
  const field = useFieldContext();
  const styles = switchVariants({ size });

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
