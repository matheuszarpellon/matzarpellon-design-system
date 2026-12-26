"use client";

import { Menu as BaseMenu } from "@base-ui/react/menu";
import { useRender } from "@base-ui/react/use-render";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { tv } from "tailwind-variants";
import { overlayLayer, overlayMotion, overlayPositionerProps } from "../overlay/overlay";

const dropdownMenuVariants = tv({
  slots: {
    positioner: overlayLayer.dropdown,
    popup: [
      "max-h-(--available-height) min-w-48 overflow-y-auto rounded-md border border-border bg-surface-raised p-1",
      "text-sm text-fg shadow-md outline-none",
      overlayMotion({ kind: "pop", speed: "fast" }),
    ],
    item: [
      "flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 outline-none select-none",
      "data-disabled:cursor-not-allowed data-disabled:text-fg-disabled",
    ],
    // Any icon library works: every <svg> inside gets the same size.
    icon: "inline-flex shrink-0 items-center [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
    groupLabel: "px-2 py-1.5 text-xs font-medium text-fg-muted",
    separator: "-mx-1 my-1 h-px bg-border",
    shortcut: "ms-auto ps-4 text-xs tracking-wide text-fg-muted",
  },
  variants: {
    tone: {
      default: { item: "data-highlighted:bg-muted" },
      danger: { item: "text-danger-text data-highlighted:bg-danger-subtle" },
    },
  },
  defaultVariants: {
    tone: "default",
  },
});

const styles = dropdownMenuVariants();

export interface DropdownMenuRootProps extends BaseMenu.Root.Props {
  /** Whether the menu is open, for a controlled menu. Pair it with `onOpenChange`. */
  open?: boolean;
  /**
   * Whether the menu starts open, for an uncontrolled menu.
   * @default false
   */
  defaultOpen?: boolean;
  /** Called when the menu opens or closes, with the reason in `eventDetails.reason`. */
  onOpenChange?: BaseMenu.Root.Props["onOpenChange"];
  /**
   * Whether the arrow keys wrap from the last item to the first, and back.
   * @default true
   */
  loopFocus?: boolean;
  /**
   * Whether the rest of the page is inert while the menu is open (no scroll, no outside
   * pointer interaction).
   * @default true
   */
  modal?: boolean;
  /**
   * Keeps the menu from opening.
   * @default false
   */
  disabled?: boolean;
}

/**
 * Groups a `DropdownMenu.Trigger` and its `DropdownMenu.Content`. A menu of actions:
 * Enter, Space and ArrowDown open it from the trigger, the arrow keys (and Home, End and
 * typing a label) move between the items, Enter or a click runs one, and Escape closes it
 * and returns the focus to the trigger. No submenus in v1.
 *
 * ```tsx
 * <DropdownMenu.Root>
 *   <DropdownMenu.Trigger render={<Button variant="secondary">Actions</Button>} />
 *   <DropdownMenu.Content>
 *     <DropdownMenu.Item onClick={edit}>Edit</DropdownMenu.Item>
 *     <DropdownMenu.Separator />
 *     <DropdownMenu.Item tone="danger" onClick={remove}>Delete</DropdownMenu.Item>
 *   </DropdownMenu.Content>
 * </DropdownMenu.Root>
 * ```
 */
function DropdownMenuRoot(props: DropdownMenuRootProps) {
  return <BaseMenu.Root {...props} />;
}

export interface DropdownMenuTriggerProps extends BaseMenu.Trigger.Props {
  /**
   * The element that opens the menu. Pass a design system component to keep its style
   * and semantics, for example `render={<Button>Actions</Button>}`. Renders a plain
   * `<button>` when omitted.
   */
  render?: BaseMenu.Trigger.Props["render"];
}

/**
 * The button that opens the menu. Gets `aria-haspopup="menu"` and `aria-expanded`.
 * `ref` and native props go to the rendered element.
 */
function DropdownMenuTrigger(props: DropdownMenuTriggerProps) {
  return <BaseMenu.Trigger {...props} />;
}

export interface DropdownMenuContentProps
  extends Omit<BaseMenu.Popup.Props, "className">,
    Pick<
      BaseMenu.Positioner.Props,
      "side" | "align" | "sideOffset" | "alignOffset" | "collisionPadding" | "collisionAvoidance"
    > {
  /**
   * Which side of the trigger to show the menu on. Flips to the opposite side when it
   * does not fit in the viewport.
   * @default "bottom"
   */
  side?: BaseMenu.Positioner.Props["side"];
  /**
   * How to align the menu along the trigger.
   * @default "start"
   */
  align?: BaseMenu.Positioner.Props["align"];
  /**
   * Gap between the trigger and the menu, in pixels.
   * @default 8
   */
  sideOffset?: BaseMenu.Positioner.Props["sideOffset"];
  /**
   * The element to render the menu into.
   * @default document.body
   */
  container?: BaseMenu.Portal.Props["container"];
  /** Extra classes for the menu panel, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * The menu panel (`role="menu"`), rendered in a portal above the page (dropdown z-index
 * token) and positioned against the trigger. Animates in and out with CSS, and not at
 * all when the user prefers reduced motion. `ref`, `className` and native props go to
 * the panel.
 */
function DropdownMenuContent({
  side,
  align = "start",
  sideOffset,
  alignOffset,
  collisionPadding,
  collisionAvoidance,
  container,
  className,
  ...props
}: DropdownMenuContentProps) {
  return (
    <BaseMenu.Portal container={container}>
      <BaseMenu.Positioner
        {...overlayPositionerProps({ side, align, sideOffset, alignOffset, collisionPadding, collisionAvoidance })}
        className={styles.positioner()}
      >
        <BaseMenu.Popup {...props} className={styles.popup({ className })} />
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  );
}

/** What an item's action means for the user. `danger` is for destructive actions. */
export type DropdownMenuItemTone = "default" | "danger";

export interface DropdownMenuItemProps extends Omit<BaseMenu.Item.Props, "className"> {
  /** Runs the item's action, on click and on Enter or Space. The menu then closes. */
  onClick?: BaseMenu.Item.Props["onClick"];
  /**
   * Keeps the item from being run. It stays visible and is announced as unavailable,
   * but the arrow keys skip it.
   * @default false
   */
  disabled?: boolean;
  /**
   * What the action means. `danger` colors a destructive action, such as deleting.
   * @default "default"
   */
  tone?: DropdownMenuItemTone;
  /**
   * Icon shown before the label. Any icon component works (lucide-react, another library
   * or a plain `<svg>`). It is hidden from screen readers.
   */
  icon?: ReactNode;
  /**
   * Whether running the item closes the menu.
   * @default true
   */
  closeOnClick?: boolean;
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * An action in the menu (`role="menuitem"`). Highlighted, with the muted background, when
 * it has the keyboard focus or the pointer. Put a `DropdownMenu.Shortcut` after the label
 * to show its keyboard shortcut. `ref` and native props go to the item.
 */
function DropdownMenuItem({
  disabled = false,
  tone = "default",
  icon,
  className,
  children,
  onClick,
  closeOnClick,
  label,
  nativeButton,
  ...props
}: DropdownMenuItemProps) {
  const sharedProps = {
    ...props,
    "data-tone": tone,
    className: dropdownMenuVariants({ tone }).item({ className }),
    children: (
      <>
        {icon != null && icon !== false && (
          <span className={styles.icon()} aria-hidden="true">
            {icon}
          </span>
        )}
        {children}
      </>
    ),
  };
  if (disabled) return <DisabledItem {...sharedProps} />;
  return (
    <BaseMenu.Item
      {...sharedProps}
      onClick={onClick}
      closeOnClick={closeOnClick}
      label={label}
      nativeButton={nativeButton}
    />
  );
}

type DisabledItemProps = Omit<
  BaseMenu.Item.Props,
  "className" | "disabled" | "onClick" | "closeOnClick" | "label" | "nativeButton"
> & {
  className: string;
  "data-tone": DropdownMenuItemTone;
};

/**
 * Base UI keeps disabled menu items focusable. A disabled item here is rendered outside
 * its navigable list instead, so the arrow keys and typeahead skip it, while it stays in
 * the accessibility tree as an unavailable `menuitem`. It gets no click behaviour.
 */
function DisabledItem({ render, ref, ...props }: DisabledItemProps) {
  return useRender({
    render,
    ref,
    state: { disabled: true, highlighted: false },
    props: { role: "menuitem", "aria-disabled": true, ...props },
  });
}

export interface DropdownMenuGroupProps extends Omit<BaseMenu.Group.Props, "className"> {
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * A set of related items (`role="group"`). Name it with a `DropdownMenu.GroupLabel`
 * inside. `ref`, `className` and native props go to the group.
 */
function DropdownMenuGroup({ className, ...props }: DropdownMenuGroupProps) {
  return <BaseMenu.Group {...props} className={className} />;
}

export interface DropdownMenuGroupLabelProps extends Omit<BaseMenu.GroupLabel.Props, "className"> {
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * The visible name of a `DropdownMenu.Group`, which it labels for screen readers. Not an
 * item: the arrow keys skip it. `ref`, `className` and native props go to the label.
 */
function DropdownMenuGroupLabel({ className, ...props }: DropdownMenuGroupLabelProps) {
  return <BaseMenu.GroupLabel {...props} className={styles.groupLabel({ className })} />;
}

export interface DropdownMenuSeparatorProps extends Omit<BaseMenu.Separator.Props, "className"> {
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/** A line between groups of items (`role="separator"`). `ref` and native props go to the line. */
function DropdownMenuSeparator({ className, ...props }: DropdownMenuSeparatorProps) {
  return <BaseMenu.Separator {...props} className={styles.separator({ className })} />;
}

export interface DropdownMenuShortcutProps extends Omit<ComponentPropsWithRef<"span">, "className"> {
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * The keyboard shortcut of an item, shown at its end, for example `Ctrl+C`. Only a
 * visual hint: it is hidden from screen readers, so it is not part of the item's
 * accessible name. It does not bind the shortcut; the app handles the keys.
 * `ref` and native props go to the `<span>`.
 */
function DropdownMenuShortcut({ className, ...props }: DropdownMenuShortcutProps) {
  return <span aria-hidden="true" {...props} className={styles.shortcut({ className })} />;
}

/**
 * A menu of actions opened from a button. Compose `DropdownMenu.Root`,
 * `DropdownMenu.Trigger`, `DropdownMenu.Content` and `DropdownMenu.Item`, with
 * `DropdownMenu.Group`, `DropdownMenu.GroupLabel`, `DropdownMenu.Separator` and
 * `DropdownMenu.Shortcut` to organize the items.
 */
export const DropdownMenu = {
  Root: DropdownMenuRoot,
  Trigger: DropdownMenuTrigger,
  Content: DropdownMenuContent,
  Item: DropdownMenuItem,
  Group: DropdownMenuGroup,
  GroupLabel: DropdownMenuGroupLabel,
  Separator: DropdownMenuSeparator,
  Shortcut: DropdownMenuShortcut,
};
