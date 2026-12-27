"use client";

import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import { createContext, useContext, type CSSProperties } from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { focusRing } from "../control/focusRing";

/** Hover color shared by the `outline` and `ghost` variants; `tone` sets the pressed colors. */
const tintedItem = "not-data-disabled:hover:bg-muted not-data-disabled:hover:text-fg";

/** The colors a pressed item can take (see `ToggleGroupRootProps["tone"]`). */
export const toggleGroupTones = ["primary", "accent", "accent-2", "accent-3", "inverse"] as const;

/**
 * Pressed colors per tone, kept the same on hover. Full class names (not built from parts),
 * so Tailwind finds them. `chip` also paints its border, so that border sets the pressed
 * item apart without relying on the fill alone.
 */
const pressedClasses = {
  primary: {
    fill: "data-pressed:bg-primary-subtle data-pressed:text-primary-text not-data-disabled:data-pressed:hover:bg-primary-subtle not-data-disabled:data-pressed:hover:text-primary-text",
    border: "data-pressed:border-primary-text",
  },
  accent: {
    fill: "data-pressed:bg-accent-subtle data-pressed:text-accent-text not-data-disabled:data-pressed:hover:bg-accent-subtle not-data-disabled:data-pressed:hover:text-accent-text",
    border: "data-pressed:border-accent-text",
  },
  "accent-2": {
    fill: "data-pressed:bg-accent-2-subtle data-pressed:text-accent-2-text not-data-disabled:data-pressed:hover:bg-accent-2-subtle not-data-disabled:data-pressed:hover:text-accent-2-text",
    border: "data-pressed:border-accent-2-text",
  },
  "accent-3": {
    fill: "data-pressed:bg-accent-3-subtle data-pressed:text-accent-3-text not-data-disabled:data-pressed:hover:bg-accent-3-subtle not-data-disabled:data-pressed:hover:text-accent-3-text",
    border: "data-pressed:border-accent-3-text",
  },
  // The pressed item takes the text color as its fill and the light text on it.
  inverse: {
    fill: "data-pressed:bg-inverse data-pressed:text-fg-inverse not-data-disabled:data-pressed:hover:bg-inverse not-data-disabled:data-pressed:hover:text-fg-inverse",
    border: "data-pressed:border-inverse",
  },
} as const satisfies Record<(typeof toggleGroupTones)[number], { fill: string; border: string }>;

const toggleGroupVariants = tv({
  slots: {
    root: "inline-flex items-stretch",
    item: [
      "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 font-medium whitespace-nowrap select-none",
      "text-fg-muted transition-colors",
      "data-disabled:cursor-not-allowed data-disabled:opacity-50",
      // Any icon library works: every <svg> inside the item gets the size for its `size`.
      "[&_svg]:pointer-events-none [&_svg]:shrink-0",
      // Keeps the focus ring above the neighbouring items.
      "focus-visible:z-10",
      focusRing,
    ],
  },
  variants: {
    variant: {
      // Items joined in one bordered control, split by a line.
      outline: {
        root: "rounded-md border-(length:--mz-border-width-control) border-border-strong bg-surface",
        item: [
          "rounded-none first:rounded-l-md last:rounded-r-md not-first:border-l-(length:--mz-border-width-control) not-first:border-border-strong",
          tintedItem,
        ],
      },
      // Separate borderless buttons with a small gap.
      ghost: {
        root: "gap-1",
        item: ["rounded-md bg-transparent", tintedItem],
      },
      // A muted track with equal-width items; the pressed one is a raised surface.
      segmented: {
        // A grid of equal columns: every item is as wide as the widest one, and they
        // share the whole track when the root is stretched (`className="w-full"`).
        root: "inline-grid auto-cols-fr grid-flow-col gap-1 rounded-lg bg-muted p-1",
        item: [
          "min-w-0 rounded-md bg-transparent",
          "transition-[color,background-color,box-shadow] duration-(--mz-motion-duration-fast) ease-standard motion-reduce:transition-none",
          "not-data-disabled:hover:text-fg",
          "data-pressed:bg-surface data-pressed:text-fg data-pressed:shadow-sm",
        ],
      },
      // Separate pills that wrap onto more lines; the pressed ones take the `tone` colors.
      // Radius, weight, text size, minimum height and the border of an item that is not
      // pressed come from the ToggleGroup tokens, so a theme can reshape the chips alone.
      // The tokens are read on each item, so one group can set its own on its root.
      chip: {
        root: "flex flex-wrap gap-2",
        item: [
          "rounded-[var(--mz-toggle-group-chip-radius,var(--mz-radius-full))] border-(length:--mz-border-width-control) border-[color:var(--mz-toggle-group-chip-border-color,var(--mz-color-border-strong))] bg-surface text-fg",
          "min-h-(--mz-toggle-group-chip-min-height) font-[number:var(--mz-toggle-group-chip-font-weight,var(--mz-font-weight-medium))]",
          "not-data-disabled:hover:bg-muted",
        ],
      },
    },
    // No default here: `segmented` keeps its raised surface unless a tone is chosen, and
    // the root passes `primary` to the other variants.
    tone: Object.fromEntries(toggleGroupTones.map((tone) => [tone, {}])) as Record<
      (typeof toggleGroupTones)[number],
      object
    >,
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
    ...toggleGroupTones.flatMap((tone) => [
      { tone, class: { item: pressedClasses[tone].fill } },
      { tone, variant: "chip" as const, class: { item: pressedClasses[tone].border } },
    ]),
    // Outline: the root carries the height (border included), the items stretch to fill it.
    { variant: "outline", size: "sm", class: { root: "h-8" } },
    { variant: "outline", size: "md", class: { root: "h-10" } },
    { variant: "outline", size: "lg", class: { root: "h-12" } },
    // Chip: the text size of each size is an optional component token, falling back to
    // the size's text (declared after `size`, so it replaces `text-sm`/`text-base`).
    {
      variant: "chip",
      size: "sm",
      class: { item: "text-[length:var(--mz-toggle-group-chip-font-size-sm,var(--mz-font-size-sm))] leading-(--mz-font-line-height-sm)" },
    },
    {
      variant: "chip",
      size: "md",
      class: { item: "text-[length:var(--mz-toggle-group-chip-font-size-md,var(--mz-font-size-sm))] leading-(--mz-font-line-height-sm)" },
    },
    {
      variant: "chip",
      size: "lg",
      class: { item: "text-[length:var(--mz-toggle-group-chip-font-size-lg,var(--mz-font-size-base))] leading-(--mz-font-line-height-base)" },
    },
    // Ghost and chip: each item has the Button height.
    { variant: ["ghost", "chip"], size: "sm", class: { item: "h-8" } },
    { variant: ["ghost", "chip"], size: "md", class: { item: "h-10" } },
    { variant: ["ghost", "chip"], size: "lg", class: { item: "h-12" } },
    // Segmented: the track has the Button height, the items fill it inside its padding.
    { variant: "segmented", size: "sm", class: { root: "h-8" } },
    { variant: "segmented", size: "md", class: { root: "h-10" } },
    { variant: "segmented", size: "lg", class: { root: "h-12" } },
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
type ToggleGroupTone = (typeof toggleGroupTones)[number];

const ToggleGroupContext = createContext<{
  size: ToggleGroupSize;
  variant: ToggleGroupVariant;
  tone: ToggleGroupTone | undefined;
  itemMinWidth: CSSProperties["minWidth"] | undefined;
}>({
  size: "md",
  variant: "outline",
  tone: "primary",
  itemMinWidth: undefined,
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
   * Visual style:
   * - `"outline"` joins the items in one bordered control.
   * - `"ghost"` shows them as separate borderless buttons.
   * - `"segmented"` puts equal-width items on a muted track, the pressed one raised
   *   with a shadow. Best for two to four mutually exclusive options; add
   *   `className="w-full"` to stretch it.
   * - `"chip"` shows rounded pills that wrap onto more lines, the pressed ones tinted
   *   primary. Works with single and `multiple` selection, for longer lists of options.
   * @default "outline"
   */
  variant?: ToggleGroupVariant;
  /**
   * Colors of the pressed items:
   * - `"primary"`, `"accent"`, `"accent-2"`, `"accent-3"`: the soft fill (`*-subtle`)
   *   with the colored text (`*-text`) of the primary color or of one of the theme's
   *   extra brand colors. `chip` also gets a border in the text color.
   * - `"inverse"`: the text color as the fill (`bg-inverse`) with light text on it
   *   (`fg-inverse`), a strong mark for filters and product options.
   *
   * Without it, `outline`, `ghost` and `chip` use `"primary"` and `segmented` keeps its
   * raised surface.
   */
  tone?: ToggleGroupTone;
  /**
   * Minimum width of every item, as a CSS length (for example `"3.25rem"`), so short
   * options such as numbers get the same width. Items with longer text still grow.
   * Without it, each item is as wide as its content and padding.
   */
  itemMinWidth?: CSSProperties["minWidth"];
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
  tone: toneProp,
  itemMinWidth,
  className,
  ...props
}: ToggleGroupRootProps) {
  const tone = toneProp ?? (variant === "segmented" ? undefined : "primary");
  const styles = toggleGroupVariants({ size, variant });
  return (
    <ToggleGroupContext.Provider value={{ size, variant, tone, itemMinWidth }}>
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
function ToggleGroupItem({ label, className, style, ...props }: ToggleGroupItemProps) {
  const { size, variant, tone, itemMinWidth } = useContext(ToggleGroupContext);
  const styles = toggleGroupVariants({ size, variant, tone, iconOnly: label != null });
  // The group's minimum width goes first, so the item's own `style` wins.
  const itemStyle: BaseToggle.Props["style"] =
    itemMinWidth == null
      ? style
      : typeof style === "function"
        ? (state) => ({ minWidth: itemMinWidth, ...style(state) })
        : { minWidth: itemMinWidth, ...style };
  return <BaseToggle aria-label={label} className={styles.item({ className })} style={itemStyle} {...props} />;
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
