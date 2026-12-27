"use client";

import { Autocomplete as BaseAutocomplete } from "@base-ui/react/autocomplete";
import { createContext, useContext, type ComponentPropsWithRef, type MouseEvent, type ReactElement, type ReactNode } from "react";
import { tv } from "tailwind-variants";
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

const comboboxVariants = tv({
  extend: overlayList,
  slots: {
    // The visible box, styled like `Input`. The list is anchored to it and takes its width.
    inputGroup: [
      "inline-flex w-full cursor-text items-center rounded-[var(--mz-control-radius,var(--mz-radius-md))] shadow-(--mz-control-shadow)",
      "font-[number:var(--mz-control-combobox-font-weight,var(--mz-control-font-weight))]",
    ],
    input: [
      "h-full min-w-0 flex-1 bg-transparent text-inherit outline-none",
      "placeholder:text-[color:var(--mz-control-placeholder-color,var(--mz-color-fg-muted))] disabled:cursor-not-allowed",
    ],
    adornment: [
      "flex shrink-0 items-center text-[color:var(--mz-control-adornment-color,var(--mz-color-fg-muted))] select-none",
      "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
    ],
    // Above a `Dialog` (modal layer), since a search is often used inside one (ADR 0017).
    positioner: [overlayLayer.popover, "outline-none"],
    popup: [
      "flex max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) flex-col overflow-hidden",
      overlayMotion({ kind: "pop", speed: "fast" }),
    ],
    list: "min-h-0 flex-1 overflow-y-auto p-1 outline-none empty:p-0",
    // Rich items stack their lines: the label (`ItemText`) above the details (`ItemDescription`).
    item: "cursor-pointer flex-col items-start gap-0.5",
    itemText: "w-full min-w-0 truncate text-fg",
    itemDescription: "w-full min-w-0 text-xs text-fg-muted",
    // Live regions stay mounted to be announced, so they lose their padding while empty.
    status: "px-3 py-2 text-sm text-fg-muted empty:p-0",
    empty: "px-3 py-2 text-sm text-fg-muted empty:p-0",
    group: "flex flex-col",
  },
  variants: {
    size: {
      sm: { inputGroup: "gap-1.5 px-[var(--mz-control-padding-x-sm,--spacing(2.5))]" },
      md: { inputGroup: "gap-2 px-[var(--mz-control-padding-x-md,--spacing(3))]" },
      lg: { inputGroup: "gap-2 px-[var(--mz-control-padding-x-lg,--spacing(4))]", adornment: "[&_svg]:size-5" },
      // A prominent search box, such as on a home page: 64px tall with large text.
      xl: { inputGroup: "h-16 gap-3 px-5 text-xl", adornment: "[&_svg]:size-6" },
    },
    tone: {
      neutral: {},
      danger: { status: "text-danger-text" },
    },
    srOnly: {
      true: { status: "sr-only" },
    },
  },
  defaultVariants: {
    size: "md",
    tone: "neutral",
  },
});

const styles = comboboxVariants();

type ItemSelectHandler = (value: unknown, event: MouseEvent<HTMLDivElement>) => void;

/**
 * The Base UI root, typed with its full props: its overloads split flat and grouped
 * `items`, and this component accepts both through one generic.
 */
const BaseAutocompleteRoot = BaseAutocomplete.Root as <ItemValue>(
  props: BaseAutocomplete.Root.Props<ItemValue>,
) => ReactElement;

/** Carries `onItemSelect` from `Combobox.Root` to each `Combobox.Item`. */
const ComboboxSelectContext = createContext<ItemSelectHandler | undefined>(undefined);

export interface ComboboxRootProps<ItemValue = unknown>
  extends Omit<BaseAutocomplete.Root.Props<ItemValue>, "items"> {
  /**
   * The items to show, as a flat list or a list of `{ items }` groups. Needed for
   * `Combobox.Empty`. When you filter them yourself (for example after loading them on
   * first focus), pass the already filtered list here together with `filter={null}`.
   */
  items?: BaseAutocomplete.Root.Props<ItemValue>["items"];
  /**
   * How the typed text is matched against `items`. Defaults to a locale-aware "contains"
   * match on the item label. Pass `null` to turn the built-in filtering off and show
   * `items` as given.
   */
  filter?: BaseAutocomplete.Root.Props<ItemValue>["filter"];
  /** The typed text, for a controlled input. Pair it with `onValueChange`. */
  value?: BaseAutocomplete.Root.Props<ItemValue>["value"];
  /**
   * Called when the typed text changes, with the reason in `eventDetails.reason`
   * (`"item-press"` when choosing an item fills the input with its label).
   */
  onValueChange?: BaseAutocomplete.Root.Props<ItemValue>["onValueChange"];
  /**
   * Called when an item is chosen with a click or with Enter, with the item's `value`.
   * Use it to navigate (for example `router.push`): the combobox does not keep a selected
   * value, it only fills the input with the item's label and closes the list.
   */
  onItemSelect?: (value: ItemValue, event: MouseEvent<HTMLDivElement>) => void;
  /**
   * Converts an object item to the text written in the input when it is chosen. Not
   * needed for `{ value, label }` items, which use `label`.
   */
  itemToStringValue?: BaseAutocomplete.Root.Props<ItemValue>["itemToStringValue"];
  /**
   * Whether clicking the empty input opens the list. By default the list opens only
   * once the user types.
   * @default false
   */
  openOnInputClick?: boolean;
  /**
   * Whether the first item is highlighted as the user types, so Enter chooses it.
   * @default false
   */
  autoHighlight?: BaseAutocomplete.Root.Props<ItemValue>["autoHighlight"];
  /**
   * Whether the input must be filled before the form is submitted.
   * Defaults to `required` on the surrounding `Field.Root`.
   */
  required?: boolean;
  /**
   * Whether the combobox ignores user interaction. `disabled` on the surrounding
   * `Field.Root` also applies.
   * @default false
   */
  disabled?: boolean;
}

/**
 * Groups the parts of a combobox: a text input with a list of suggestions that opens as
 * the user types (built on the Base UI `Autocomplete`, ADR 0023). Doesn't render an
 * element of its own.
 *
 * It does not keep a selected value: choosing an item calls `onItemSelect`, which makes
 * it fit a search that navigates to the chosen result. Inside a `Field.Root` the input is
 * labelled and described automatically; on its own, give `Combobox.Input` an `aria-label`.
 */
function ComboboxRoot<ItemValue = unknown>({ required, onItemSelect, ...props }: ComboboxRootProps<ItemValue>) {
  const field = useFieldContext();
  return (
    <ComboboxSelectContext.Provider value={onItemSelect as ItemSelectHandler | undefined}>
      <BaseAutocompleteRoot<ItemValue> required={required ?? field.required} {...props} />
    </ComboboxSelectContext.Provider>
  );
}

/**
 * Pressing an adornment focuses the input instead of blurring it, unless the press
 * lands on an interactive element placed in the adornment (such as a button).
 */
function focusInputOnAdornmentPress(event: MouseEvent<HTMLDivElement>) {
  const target = event.target as HTMLElement;
  if (target.closest("input, button, a, select, textarea, [tabindex]")) return;
  const input = event.currentTarget.querySelector("input");
  if (!input || input.disabled) return;
  event.preventDefault();
  input.focus();
}

export interface ComboboxInputProps
  extends Omit<BaseAutocomplete.Input.Props, "className" | "render" | "size"> {
  /**
   * The input's height and text size. `sm`, `md` and `lg` match `Input`; `xl` (64px,
   * large text) is for a prominent search box.
   * @default "md"
   */
  size?: "sm" | "md" | "lg" | "xl";
  /** Icon or text shown before the typed text, inside the box (e.g. a search icon). */
  startAdornment?: ReactNode;
  /** Icon or text shown after the typed text, inside the box (e.g. a keyboard shortcut hint). */
  endAdornment?: ReactNode;
  /** Extra classes for the visible box, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * The text input (`role="combobox"`), styled like `Input`. Typing opens the list; the
 * arrow keys move the highlight through the items while the focus stays in the input
 * (`aria-activedescendant`), Enter chooses the highlighted item and Escape closes the
 * list. `ref` and native props go to the `<input>`; `className` goes to the visible box
 * that wraps it and its adornments, and that the list is anchored to.
 */
function ComboboxInput({ size = "md", startAdornment, endAdornment, className, ...props }: ComboboxInputProps) {
  const sized = comboboxVariants({ size });
  return (
    <BaseAutocomplete.InputGroup
      className={controlVariants({
        // `xl` has no `Input` counterpart, so its height and text size come from this component.
        size: size === "xl" ? undefined : size,
        className: [sized.inputGroup(), className],
      })}
      onMouseDown={focusInputOnAdornmentPress}
    >
      {startAdornment != null && <span className={sized.adornment()}>{startAdornment}</span>}
      <BaseAutocomplete.Input className={sized.input()} {...props} />
      {endAdornment != null && <span className={sized.adornment()}>{endAdornment}</span>}
    </BaseAutocomplete.InputGroup>
  );
}

export interface ComboboxContentProps
  extends Omit<BaseAutocomplete.Popup.Props, "className">,
    Pick<BaseAutocomplete.Positioner.Props, OverlayPositionKey> {
  /**
   * Which side of the input to show the list on. Flips to the opposite side when it does
   * not fit in the viewport.
   * @default "bottom"
   */
  side?: BaseAutocomplete.Positioner.Props["side"];
  /**
   * How to align the list along the input.
   * @default "start"
   */
  align?: BaseAutocomplete.Positioner.Props["align"];
  /**
   * Gap between the input and the list, in pixels.
   * @default 8
   */
  sideOffset?: BaseAutocomplete.Positioner.Props["sideOffset"];
  /**
   * The element to render the list into.
   * @default document.body
   */
  container?: BaseAutocomplete.Portal.Props["container"];
  /** Extra classes for the popup box, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * The popup under the input, rendered in a portal above the page (popover z-index token,
 * so it also shows above a `Dialog`), as wide as the input. Put a `Combobox.Status`, a
 * `Combobox.Empty` and a `Combobox.List` inside it. Animates in and out with CSS, and not
 * at all when the user prefers reduced motion. `ref`, `className` and native props go to
 * the popup box.
 */
function ComboboxContent({ container, className, ...contentProps }: ComboboxContentProps) {
  const [position, props] = splitOverlayPositionProps(contentProps);
  return (
    <BaseAutocomplete.Portal container={container}>
      <BaseAutocomplete.Positioner
        {...overlayPositionerProps(position, { side: "bottom", align: "start" })}
        className={styles.positioner()}
      >
        <BaseAutocomplete.Popup className={styles.popup({ className })} {...props} />
      </BaseAutocomplete.Positioner>
    </BaseAutocomplete.Portal>
  );
}

export interface ComboboxListProps extends Omit<BaseAutocomplete.List.Props, "className"> {
  /**
   * The items. Pass a function to render each entry of `items` on `Combobox.Root`
   * (`(item, index) => <Combobox.Item …/>`), or the items themselves.
   */
  children?: BaseAutocomplete.List.Props["children"];
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/** The list of items (`role="listbox"`). Scrolls when it is taller than the space left. */
function ComboboxList({ className, ...props }: ComboboxListProps) {
  return <BaseAutocomplete.List className={styles.list({ className })} {...props} />;
}

export interface ComboboxItemProps extends Omit<BaseAutocomplete.Item.Props, "className"> {
  /**
   * The value passed to `onItemSelect` on `Combobox.Root`. Use the same entry you put in
   * `items`, so the list can match them.
   */
  value?: BaseAutocomplete.Item.Props["value"];
  /**
   * The item's content: any elements. Use `Combobox.ItemText` for the label and
   * `Combobox.ItemDescription` for a second line. All of its text names the option.
   */
  children?: ReactNode;
  /**
   * Whether this item cannot be chosen. It stays reachable with the arrow keys and is
   * announced as unavailable.
   * @default false
   */
  disabled?: boolean;
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * One suggestion (`role="option"`). Highlighted by the arrow keys or the pointer. A click
 * or Enter calls `onClick`, then `onItemSelect` on `Combobox.Root`. `ref`,
 * `className` and native props go to the option element.
 */
function ComboboxItem({ value, disabled, onClick, className, ...props }: ComboboxItemProps) {
  const onItemSelect = useContext(ComboboxSelectContext);
  return (
    <BaseAutocomplete.Item
      value={value}
      disabled={disabled}
      className={styles.item({ className })}
      onClick={(event) => {
        onClick?.(event);
        if (disabled) return;
        onItemSelect?.(value, event);
      }}
      {...props}
    />
  );
}

export interface ComboboxItemTextProps extends Omit<ComponentPropsWithRef<"span">, "className"> {
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/** The item's main line, cut with an ellipsis when it does not fit. Renders a `<span>`. */
function ComboboxItemText({ className, ...props }: ComboboxItemTextProps) {
  return <span className={styles.itemText({ className })} {...props} />;
}

export interface ComboboxItemDescriptionProps extends Omit<ComponentPropsWithRef<"span">, "className"> {
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/** A secondary line under the item's main line, in smaller, muted text. Renders a `<span>`. */
function ComboboxItemDescription({ className, ...props }: ComboboxItemDescriptionProps) {
  return <span className={styles.itemDescription({ className })} {...props} />;
}

export interface ComboboxStatusProps extends Omit<BaseAutocomplete.Status.Props, "className"> {
  /**
   * The color of the message: `danger` for errors.
   * @default "neutral"
   */
  tone?: "neutral" | "danger";
  /**
   * Whether the message is only read by screen readers (for example a result count that
   * sighted users can see from the list itself).
   * @default false
   */
  srOnly?: boolean;
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * A message about the list, announced politely by screen readers (`role="status"`):
 * loading, an error, or the number of results. Keep it mounted and change its children,
 * so every change is announced.
 */
function ComboboxStatus({ tone, srOnly, className, ...props }: ComboboxStatusProps) {
  return <BaseAutocomplete.Status className={comboboxVariants({ tone, srOnly }).status({ className })} {...props} />;
}

export interface ComboboxEmptyProps extends Omit<BaseAutocomplete.Empty.Props, "className"> {
  /** The message, such as "No results". Shown (and announced) only while the list is empty. */
  children?: ReactNode;
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * The message shown when `items` on `Combobox.Root` is empty, announced politely by
 * screen readers. While results are loading, render no children, so it does not say
 * "No results" too early.
 */
function ComboboxEmpty({ className, ...props }: ComboboxEmptyProps) {
  return <BaseAutocomplete.Empty className={styles.empty({ className })} {...props} />;
}

export interface ComboboxGroupProps extends Omit<BaseAutocomplete.Group.Props, "className"> {
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * Groups related items (`role="group"`), named by a `Combobox.GroupLabel` inside it. With
 * grouped `items` (`{ items }` entries), pass the group's `items` here and render them
 * with a `Combobox.Collection`.
 */
function ComboboxGroup({ className, ...props }: ComboboxGroupProps) {
  return <BaseAutocomplete.Group className={styles.group({ className })} {...props} />;
}

export type ComboboxCollectionProps = BaseAutocomplete.Collection.Props;

/**
 * Renders the `items` of the surrounding `Combobox.Group` through its function child
 * (`(item, index) => <Combobox.Item …/>`). Doesn't render an element of its own.
 */
function ComboboxCollection(props: ComboboxCollectionProps) {
  return <BaseAutocomplete.Collection {...props} />;
}

export interface ComboboxGroupLabelProps extends Omit<BaseAutocomplete.GroupLabel.Props, "className"> {
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/** The visible name of a `Combobox.Group`. */
function ComboboxGroupLabel({ className, ...props }: ComboboxGroupLabelProps) {
  return <BaseAutocomplete.GroupLabel className={styles.groupLabel({ className })} {...props} />;
}

export interface ComboboxSeparatorProps extends Omit<BaseAutocomplete.Separator.Props, "className"> {
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/** A visual line between groups of items. Hidden from screen readers. */
function ComboboxSeparator({ className, ...props }: ComboboxSeparatorProps) {
  return <BaseAutocomplete.Separator className={styles.separator({ className })} {...props} />;
}

/**
 * Combobox parts: a `Combobox.Root` with a `Combobox.Input` and a `Combobox.Content`
 * holding a `Combobox.Status`, a `Combobox.Empty` and a `Combobox.List` of
 * `Combobox.Item`s (each with a `Combobox.ItemText` and an optional
 * `Combobox.ItemDescription`), optionally in `Combobox.Group`s with a
 * `Combobox.GroupLabel` and a `Combobox.Collection`, split by `Combobox.Separator`s.
 *
 * Keyboard: typing opens the list; ArrowDown and ArrowUp move the highlight while the
 * focus stays in the input, Enter chooses the highlighted item, and Escape closes the
 * list.
 *
 * A search that loads and filters its own results and navigates on choice:
 *
 * ```tsx
 * <Combobox.Root
 *   items={results}
 *   filter={null}
 *   value={query}
 *   onValueChange={setQuery}
 *   onItemSelect={(item) => router.push(item.href)}
 * >
 *   <Combobox.Input aria-label="Search" startAdornment={<Search />} onFocus={loadIndex} />
 *   <Combobox.Content>
 *     <Combobox.Status srOnly={!loading}>{loading ? "Loading…" : `${results.length} results`}</Combobox.Status>
 *     <Combobox.Empty>{!loading && "No results"}</Combobox.Empty>
 *     <Combobox.List>
 *       {(item: Result) => (
 *         <Combobox.Item key={item.value} value={item}>
 *           <Combobox.ItemText>{item.label}</Combobox.ItemText>
 *           <Combobox.ItemDescription>{item.detail}</Combobox.ItemDescription>
 *         </Combobox.Item>
 *       )}
 *     </Combobox.List>
 *   </Combobox.Content>
 * </Combobox.Root>
 * ```
 */
export const Combobox = {
  Root: ComboboxRoot,
  Input: ComboboxInput,
  Content: ComboboxContent,
  List: ComboboxList,
  Item: ComboboxItem,
  ItemText: ComboboxItemText,
  ItemDescription: ComboboxItemDescription,
  Status: ComboboxStatus,
  Empty: ComboboxEmpty,
  Group: ComboboxGroup,
  GroupLabel: ComboboxGroupLabel,
  Collection: ComboboxCollection,
  Separator: ComboboxSeparator,
};
