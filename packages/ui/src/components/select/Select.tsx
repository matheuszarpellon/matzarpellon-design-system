"use client";

import { Select as BaseSelect } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { controlVariants } from "../control/controlVariants";
import { useFieldContext } from "../field/FieldContext";
import {
  overlayLayer,
  overlayList,
  overlayMotion,
  overlayPositionerProps,
  splitOverlayPositionProps,
  type OverlayPositionKey,
} from "../overlay/overlay";

const selectVariants = tv({
  extend: overlayList,
  slots: {
    trigger: [
      "inline-flex w-full cursor-pointer items-center justify-between rounded-[var(--mz-control-radius,var(--mz-radius-md))] text-left",
      // The weight (shared with NativeSelect) and the shadow come from the `--mz-control-*` tokens.
      "font-[number:var(--mz-control-select-font-weight,var(--mz-control-font-weight))] shadow-(--mz-control-shadow)",
      "data-disabled:pointer-events-none",
    ],
    value: "min-w-0 flex-1 truncate data-placeholder:text-[color:var(--mz-control-placeholder-color,var(--mz-color-fg-muted))]",
    icon: [
      "flex shrink-0 items-center text-[color:var(--mz-control-adornment-color,var(--mz-color-fg-muted))]",
      "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
      // The chevron turns while the list is open (the turn is motion, so it respects the user's preference).
      "transition-transform duration-(--mz-motion-duration-fast) ease-enter in-data-popup-open:rotate-180 motion-reduce:transition-none",
    ],
    // Above a `Dialog` (modal layer), since a select is often used inside one (ADR 0017).
    positioner: [overlayLayer.popover, "outline-none"],
    popup: [
      "min-w-(--anchor-width) max-w-(--available-width)",
      overlayMotion({ kind: "pop", speed: "fast" }),
    ],
    list: "max-h-(--available-height) overflow-y-auto p-1 outline-none",
    item: "cursor-pointer",
    itemText: "min-w-0 flex-1 truncate",
    itemIndicator: [
      "flex size-4 shrink-0 items-center justify-center text-primary-text",
      "[&_svg]:pointer-events-none [&_svg]:size-4",
    ],
    group: "flex flex-col",
  },
  variants: {
    size: {
      sm: { trigger: "gap-1.5 px-[var(--mz-control-padding-x-sm,--spacing(2.5))]" },
      md: { trigger: "gap-2 px-[var(--mz-control-padding-x-md,--spacing(3))]" },
      lg: { trigger: "gap-2 px-[var(--mz-control-padding-x-lg,--spacing(4))]", icon: "[&_svg]:size-5" },
    },
    variant: {
      default: {},
      // A compact, rounded trigger for filters ("month", "card"): as wide as its value,
      // not as wide as its container.
      pill: { trigger: "w-auto max-w-full rounded-full font-medium" },
    },
  },
  defaultVariants: {
    size: "md",
    variant: "default",
  },
});

const styles = selectVariants();

export interface SelectRootProps<Value = string>
  extends Omit<BaseSelect.Root.Props<Value, false>, "multiple"> {
  /**
   * The labels of the options, keyed by value (or a list of `{ value, label }`). Pass it
   * so `Select.Value` shows the selected option's label instead of its raw value.
   */
  items?: BaseSelect.Root.Props<Value, false>["items"];
  /**
   * Whether the user must choose an option before the form is submitted.
   * Defaults to `required` on the surrounding `Field.Root`.
   */
  required?: boolean;
  /**
   * Whether the select ignores user interaction. `disabled` on the surrounding
   * `Field.Root` also applies.
   * @default false
   */
  disabled?: boolean;
  /** Identifies the value when a native form is submitted (through a hidden input). */
  name?: string;
}

/**
 * Groups the parts of a select. Doesn't render an element of its own.
 * Inside a `Field.Root` the trigger is labelled, described and validated automatically,
 * and picks up `required`, `invalid` and `disabled` from it. Works controlled (`value` +
 * `onValueChange`) or uncontrolled (`defaultValue`), and submits the selected value
 * under `name` with a native `form`.
 */
function SelectRoot<Value = string>({ required, ...props }: SelectRootProps<Value>) {
  const field = useFieldContext();
  return <BaseSelect.Root<Value, false> required={required ?? field.required} {...props} />;
}

export interface SelectTriggerProps
  extends Omit<BaseSelect.Trigger.Props, "className">,
    VariantProps<typeof selectVariants> {
  /**
   * The icon after the value, hidden from screen readers. Pass `null` to remove it.
   * @default <ChevronDown />
   */
  icon?: ReactNode;
  /**
   * Height, padding and text size, matching `Input` and `Button`.
   * @default "md"
   */
  size?: VariantProps<typeof selectVariants>["size"];
  /**
   * Shape of the trigger. `"default"` fills its container like an `Input`; `"pill"` is
   * rounded and only as wide as its value, for compact filters such as a month or a card.
   * The behavior is the same.
   * @default "default"
   */
  variant?: VariantProps<typeof selectVariants>["variant"];
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * The button that opens the list (`role="combobox"`), styled like an `Input` (or as a
 * rounded pill with `variant="pill"`). Put a `Select.Value` inside it. `ref`, `className`
 * and native props go to the `<button>`.
 */
function SelectTrigger({ size = "md", variant, icon = <ChevronDown />, className, children, ...props }: SelectTriggerProps) {
  const sized = selectVariants({ size, variant });
  return (
    <BaseSelect.Trigger
      className={controlVariants({ size, className: [sized.trigger(), className] })}
      {...props}
    >
      {children}
      {icon != null && <BaseSelect.Icon className={sized.icon()}>{icon}</BaseSelect.Icon>}
    </BaseSelect.Trigger>
  );
}

export interface SelectValueProps extends Omit<BaseSelect.Value.Props, "className"> {
  /**
   * Shown while no option is selected.
   * @default "Select an option"
   */
  placeholder?: ReactNode;
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * The selected option's label (from `items` on `Select.Root`), or the placeholder.
 * Pass a function as `children` to format the value yourself. `ref`, `className` and
 * native props go to the `<span>`.
 */
function SelectValue({ placeholder = "Select an option", className, ...props }: SelectValueProps) {
  return <BaseSelect.Value placeholder={placeholder} className={styles.value({ className })} {...props} />;
}

export interface SelectContentProps
  extends Omit<BaseSelect.Popup.Props, "className">,
    Pick<BaseSelect.Positioner.Props, OverlayPositionKey | "alignItemWithTrigger"> {
  /**
   * Which side of the trigger to show the list on. Flips to the opposite side when it
   * does not fit in the viewport.
   * @default "bottom"
   */
  side?: BaseSelect.Positioner.Props["side"];
  /**
   * How to align the list along the trigger.
   * @default "start"
   */
  align?: BaseSelect.Positioner.Props["align"];
  /**
   * Gap between the trigger and the list, in pixels.
   * @default 8
   */
  sideOffset?: BaseSelect.Positioner.Props["sideOffset"];
  /**
   * Whether the list covers the trigger so the selected option lines up with the value
   * (macOS style, mouse input only). Off by default, so the list opens next to the
   * trigger and flips side like the other overlays.
   * @default false
   */
  alignItemWithTrigger?: boolean;
  /**
   * The element to render the list into.
   * @default document.body
   */
  container?: BaseSelect.Portal.Props["container"];
  /** Extra classes for the list's box, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * The list of options, rendered in a portal above the page (popover z-index token, so it
 * also shows above a `Dialog`) and positioned against the trigger. Animates in and out
 * with CSS, and not at all when the user prefers reduced motion. `ref`, `className` and
 * native props go to the popup box; the `role="listbox"` element is inside it.
 */
function SelectContent({
  alignItemWithTrigger = false,
  container,
  className,
  children,
  ...contentProps
}: SelectContentProps) {
  const [position, props] = splitOverlayPositionProps(contentProps);
  return (
    <BaseSelect.Portal container={container}>
      <BaseSelect.Positioner
        {...overlayPositionerProps(position, { side: "bottom", align: "start" })}
        alignItemWithTrigger={alignItemWithTrigger}
        className={styles.positioner()}
      >
        <BaseSelect.Popup className={styles.popup({ className })} {...props}>
          <BaseSelect.List className={styles.list()}>{children}</BaseSelect.List>
        </BaseSelect.Popup>
      </BaseSelect.Positioner>
    </BaseSelect.Portal>
  );
}

export interface SelectItemProps extends Omit<BaseSelect.Item.Props, "className"> {
  /** The option's visible label, which also names it and is matched by typeahead. */
  children?: ReactNode;
  /**
   * Whether this option cannot be chosen. It stays reachable with the arrow keys and is
   * announced as unavailable. The other options stay usable.
   * @default false
   */
  disabled?: boolean;
  /**
   * Shown next to the selected option, hidden from screen readers (they announce
   * `aria-selected`).
   * @default <Check />
   */
  indicator?: ReactNode;
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * One option (`role="option"`). The selected one shows a check. `ref`, `className` and
 * native props go to the option element.
 */
function SelectItem({ indicator = <Check />, className, children, ...props }: SelectItemProps) {
  return (
    <BaseSelect.Item className={styles.item({ className })} {...props}>
      <BaseSelect.ItemText className={styles.itemText()}>{children}</BaseSelect.ItemText>
      <BaseSelect.ItemIndicator aria-hidden="true" className={styles.itemIndicator()}>
        {indicator}
      </BaseSelect.ItemIndicator>
    </BaseSelect.Item>
  );
}

export interface SelectGroupProps extends Omit<BaseSelect.Group.Props, "className"> {
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/** Groups related options (`role="group"`), named by a `Select.GroupLabel` inside it. */
function SelectGroup({ className, ...props }: SelectGroupProps) {
  return <BaseSelect.Group className={styles.group({ className })} {...props} />;
}

export interface SelectGroupLabelProps extends Omit<BaseSelect.GroupLabel.Props, "className"> {
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/** The visible name of a `Select.Group`. */
function SelectGroupLabel({ className, ...props }: SelectGroupLabelProps) {
  return <BaseSelect.GroupLabel className={styles.groupLabel({ className })} {...props} />;
}

export interface SelectSeparatorProps extends Omit<BaseSelect.Separator.Props, "className"> {
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * A visual line between groups of options. Hidden from screen readers
 * (`role="presentation"`), since a listbox can only hold options and groups.
 */
function SelectSeparator({ className, ...props }: SelectSeparatorProps) {
  return <BaseSelect.Separator className={styles.separator({ className })} {...props} />;
}

/**
 * Select parts: a `Select.Root` with a `Select.Trigger` (holding a `Select.Value`) and a
 * `Select.Content` with `Select.Item`s, optionally in `Select.Group`s with a
 * `Select.GroupLabel`, split by `Select.Separator`s.
 *
 * Keyboard: Enter, Space or the arrow keys open the list; the arrows move between
 * options, typing jumps to the option that starts with the typed text, Enter selects,
 * and Escape closes and returns the focus to the trigger.
 *
 * ```tsx
 * <Field.Root required>
 *   <Field.Label>Fruit</Field.Label>
 *   <Select.Root name="fruit" items={{ apple: "Apple", banana: "Banana" }}>
 *     <Select.Trigger>
 *       <Select.Value placeholder="Choose a fruit" />
 *     </Select.Trigger>
 *     <Select.Content>
 *       <Select.Item value="apple">Apple</Select.Item>
 *       <Select.Item value="banana">Banana</Select.Item>
 *     </Select.Content>
 *   </Select.Root>
 *   <Field.Error>Choose a fruit.</Field.Error>
 * </Field.Root>
 * ```
 */
export const Select = {
  Root: SelectRoot,
  Trigger: SelectTrigger,
  Value: SelectValue,
  Content: SelectContent,
  Item: SelectItem,
  Group: SelectGroup,
  GroupLabel: SelectGroupLabel,
  Separator: SelectSeparator,
};
