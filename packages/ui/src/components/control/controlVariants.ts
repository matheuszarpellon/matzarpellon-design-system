import { tv, type VariantProps } from "tailwind-variants";
import { focusRing } from "./focusRing";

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
    "border-(length:--mz-border-width-control) border-border-strong bg-surface text-fg transition-colors",
    // `inherit` by default, so the value keeps the weight of the surrounding text. The text
    // controls replace it with their own token (`--mz-control-<kind>-font-weight`), which falls
    // back to this one.
    "font-(--mz-control-font-weight)",
    // Checked boxes (Checkbox, Switch) keep their own border on hover.
    "not-data-disabled:not-data-readonly:not-data-invalid:not-data-checked:not-data-indeterminate:hover:border-border-hover",
    focusRing,
    "has-focus-visible:outline-(length:--mz-focus-ring-width) has-focus-visible:outline-solid has-focus-visible:outline-offset-(--mz-focus-ring-offset) has-focus-visible:outline-border-focus",
    "data-invalid:border-border-danger",
    "data-readonly:bg-muted",
    "data-disabled:cursor-not-allowed data-disabled:opacity-50",
  ],
  variants: {
    /**
     * No default on purpose: Checkbox, Radio, Switch and Textarea use the shared states
     * without a fixed height. The controls that take a `size` prop (Input, NativeSelect, the
     * Select trigger and the Combobox input) resolve it to `"md"` themselves and always pass it.
     *
     * Heights match the Button sizes so controls and buttons line up in a row. Height and
     * text size come from the `--mz-control-*` tokens (by default `h-8`/`h-10`/`h-12` and
     * `text-sm`/`text-sm`/`text-base`); the line height is the one of the text step.
     */
    size: {
      sm: "h-[var(--mz-control-height-sm,--spacing(8))] text-[length:var(--mz-control-font-size-sm,var(--mz-font-size-sm))] leading-(--mz-font-line-height-sm)",
      md: "h-[var(--mz-control-height-md,--spacing(10))] text-[length:var(--mz-control-font-size-md,var(--mz-font-size-sm))] leading-(--mz-font-line-height-sm)",
      lg: "h-[var(--mz-control-height-lg,--spacing(12))] text-[length:var(--mz-control-font-size-lg,var(--mz-font-size-base))] leading-(--mz-font-line-height-base)",
    },
  },
});

export type ControlVariantProps = VariantProps<typeof controlVariants>;
