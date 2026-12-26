import { tv, type VariantProps } from "tailwind-variants";

/**
 * Shared visual states for form controls (Input, Textarea, Select trigger, Checkbox,
 * Radio, Switch). Every state is read from a `data-*` attribute on the styled element,
 * matching the ones Base UI sets: `data-disabled`, `data-invalid` and `data-readonly`.
 * Native text controls get `data-readonly` from the component, since Base UI does not
 * set it on them.
 *
 * Focus shows the same ring as the Button. It works both when the styled element is
 * the focusable one (`focus-visible`) and when it wraps the focusable element
 * (`has-focus-visible`, as in Input with adornments).
 */
export const controlVariants = tv({
  base: [
    "border border-border-strong bg-surface text-fg transition-colors",
    // Checked boxes (Checkbox, Switch) keep their own border on hover.
    "not-data-disabled:not-data-readonly:not-data-invalid:not-data-checked:not-data-indeterminate:hover:border-border-hover",
    // `outline-none` also resets Tailwind's outline style, so focus sets it back to solid.
    "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-border-focus",
    "has-focus-visible:outline-2 has-focus-visible:outline-solid has-focus-visible:outline-offset-2 has-focus-visible:outline-border-focus",
    "data-invalid:border-border-danger",
    "data-readonly:bg-muted",
    "data-disabled:cursor-not-allowed data-disabled:opacity-50",
  ],
  variants: {
    /** Heights match the Button sizes so controls and buttons line up in a row. */
    size: {
      sm: "h-8 text-sm",
      md: "h-10 text-sm",
      lg: "h-12 text-base",
    },
  },
});

export type ControlVariantProps = VariantProps<typeof controlVariants>;
