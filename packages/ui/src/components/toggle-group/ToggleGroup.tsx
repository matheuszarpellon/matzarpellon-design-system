"use client";

import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import { createContext, useContext } from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { focusRing } from "../control/focusRing";

const toggleGroupVariants = tv({
  slots: {
    root: "inline-flex items-stretch",
    item: [
      "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 font-medium whitespace-nowrap select-none",
      "text-fg-muted transition-colors",
      "not-data-disabled:hover:bg-muted not-data-disabled:hover:text-fg",
      "data-pressed:bg-primary-subtle data-pressed:text-primary-text",
      "not-data-disabled:data-pressed:hover:bg-primary-subtle not-data-disabled:data-pressed:hover:text-primary-text",
      "data-disabled:cursor-not-allowed data-disabled:opacity-50",
      // Any icon library works: every <svg> inside the item gets the size for its `size`.
      "[&_svg]:pointer-events-none [&_svg]:shrink-0",
      // Keeps the focus ring above the neighbouring items of the segmented control.
      "focus-visible:z-10",
      focusRing,
    ],
  },
  variants: {
    variant: {
      // Items joined in one bordered control, split by a line.
      outline: {
        root: "rounded-md border border-border-strong bg-surface",
        item: "rounded-none first:rounded-l-md last:rounded-r-md not-first:border-l not-first:border-border-strong",
      },
      // Separate borderless buttons with a small gap.
      ghost: {
        root: "gap-1",
        item: "rounded-md bg-transparent",
      },
    },
    size: {
      sm: { item: "px-3 text-sm [&_svg]:size-4" },
      md: { item: "px-3 text-sm [&_svg]:size-4" },
      lg: { item: "px-4 text-base [&_svg]:size-5" },
    },
    iconOnly: {
      true: { item: "px-0" },
    },
  },
  compoundVariants: [
    // Outline: the root carries the height (border included), the items stretch to fill it.
    { variant: "outline", size: "sm", class: { root: "h-8" } },
    { variant: "outline", size: "md", class: { root: "h-10" } },
    { variant: "outline", size: "lg", class: { root: "h-12" } },
    // Ghost: each item has the Button height.
    { variant: "ghost", size: "sm", class: { item: "h-8" } },
    { variant: "ghost", size: "md", class: { item: "h-10" } },
    { variant: "ghost", size: "lg", class: { item: "h-12" } },
    // Icon-only items are as wide as the Button height.
    { iconOnly: true, size: "sm", class: { item: "w-8" } },
    { iconOnly: true, size: "md", class: { item: "w-10" } },
    { iconOnly: true, size: "lg", class: { item: "w-12" } },
  ],
  defaultVariants: {
    variant: "outline",
    size: "md",
  },
});

type ToggleGroupVariants = VariantProps<typeof toggleGroupVariants>;
type ToggleGroupSize = NonNullable<ToggleGroupVariants["size"]>;
type ToggleGroupVariant = NonNullable<ToggleGroupVariants["variant"]>;

const ToggleGroupContext = createContext<{ size: ToggleGroupSize; variant: ToggleGroupVariant }>({
  size: "md",
  variant: "outline",
});

export interface ToggleGroupRootProps
  extends Omit<BaseToggleGroup.Props, "className" | "orientation"> {
  /**
   * The values of the pressed items. Use with `onValueChange` to control the group.
   * Always an array, also with single selection.
   */
  value?: BaseToggleGroup.Props["value"];
  /** The values of the items that start pressed, when the group is not controlled. */
  defaultValue?: BaseToggleGroup.Props["defaultValue"];
  /** Called with the array of pressed values whenever an item is pressed or released. */
  onValueChange?: BaseToggleGroup.Props["onValueChange"];
  /**
   * Whether more than one item can be pressed at a time. When `false`, pressing an
   * item releases the others.
   * @default false
   */
  multiple?: boolean;
  /**
   * Whether the whole group ignores user interaction.
   * @default false
   */
  disabled?: boolean;
  /**
   * Whether the arrow keys wrap from the last item to the first and back.
   * @default true
   */
  loopFocus?: boolean;
  /**
   * Height, padding, text and icon size of the items, matching the Button sizes.
   * @default "md"
   */
  size?: ToggleGroupSize;
  /**
   * Visual style: `"outline"` joins the items in one bordered segmented control,
   * `"ghost"` shows them as separate borderless buttons.
   * @default "outline"
   */
  variant?: ToggleGroupVariant;
  /**
   * Accessible name of the group. Required when no visible label names it through
   * `aria-labelledby`, so screen readers announce what the options choose.
   */
  "aria-label"?: string;
  /** Id of a visible element that names the group, as an alternative to `aria-label`. */
  "aria-labelledby"?: string;
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * A set of toggle buttons where the user presses one option (or several, with
 * `multiple`). Tab focuses one item, the arrow keys move between items and Enter or
 * Space presses or releases the focused one. Name it with `aria-label` or
 * `aria-labelledby`. Horizontal only.
 */
function ToggleGroupRoot({
  size = "md",
  variant = "outline",
  className,
  ...props
}: ToggleGroupRootProps) {
  const styles = toggleGroupVariants({ size, variant });
  return (
    <ToggleGroupContext.Provider value={{ size, variant }}>
      <BaseToggleGroup className={styles.root({ className })} {...props} orientation="horizontal" />
    </ToggleGroupContext.Provider>
  );
}

export interface ToggleGroupItemProps
  extends Omit<BaseToggle.Props, "className" | "pressed" | "defaultPressed" | "onPressedChange"> {
  /** A unique value that identifies the item in the group's `value` array. */
  value: string;
  /**
   * Whether the item ignores user interaction. Disabled items cannot be pressed and
   * are skipped by the arrow keys.
   * @default false
   */
  disabled?: boolean;
  /**
   * Accessible name of the item, set as `aria-label`. Required for icon-only items,
   * which are otherwise announced as just "toggle button"; it also makes the item
   * square. Pass it already localized.
   */
  label?: string;
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * One option of the group, a button announced with its pressed state (`aria-pressed`).
 * Children can be text and/or an icon from any library, sized to match the group `size`.
 */
function ToggleGroupItem({ label, className, ...props }: ToggleGroupItemProps) {
  const { size, variant } = useContext(ToggleGroupContext);
  const styles = toggleGroupVariants({ size, variant, iconOnly: label != null });
  return <BaseToggle aria-label={label} className={styles.item({ className })} {...props} />;
}

/**
 * ToggleGroup parts. `ref`, `className` and native props go to each part's element.
 *
 * ```tsx
 * <ToggleGroup.Root aria-label="Text alignment" defaultValue={["left"]}>
 *   <ToggleGroup.Item value="left" label="Align left"><AlignLeft /></ToggleGroup.Item>
 *   <ToggleGroup.Item value="center" label="Align center"><AlignCenter /></ToggleGroup.Item>
 *   <ToggleGroup.Item value="right" label="Align right"><AlignRight /></ToggleGroup.Item>
 * </ToggleGroup.Root>
 * ```
 */
export const ToggleGroup = {
  Root: ToggleGroupRoot,
  Item: ToggleGroupItem,
};
