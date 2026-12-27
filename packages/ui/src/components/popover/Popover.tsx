"use client";

import { Popover as BasePopover } from "@base-ui/react/popover";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { tv } from "tailwind-variants";
import { IconButton } from "../icon-button/IconButton";
import {
  overlayLayer,
  overlayMotion,
  overlayPositionerProps,
  splitOverlayPositionProps,
  type OverlayPositionKey,
} from "../overlay/overlay";

const popoverVariants = tv({
  slots: {
    positioner: overlayLayer.popover,
    popup: [
      // Never wider than the space Base UI measures next to the trigger.
      "relative flex w-72 max-w-(--available-width) flex-col gap-2",
      "rounded-lg border-(length:--mz-border-width-default) border-border bg-surface-raised p-4 text-sm text-fg shadow-md outline-none",
      overlayMotion({ kind: "pop", speed: "fast" }),
    ],
    title: "font-display text-sm font-semibold text-fg",
    description: "text-sm text-fg-muted",
    close: "absolute top-2 right-2",
  },
});

const styles = popoverVariants();

export interface PopoverRootProps extends BasePopover.Root.Props {
  /** Whether the popover is open, for a controlled popover. Pair it with `onOpenChange`. */
  open?: boolean;
  /**
   * Whether the popover starts open, for an uncontrolled popover.
   * @default false
   */
  defaultOpen?: boolean;
  /**
   * Called when the popover opens or closes, with the reason in `eventDetails.reason`
   * (`"trigger-press"`, `"escape-key"`, `"outside-press"`, `"close-press"`…).
   */
  onOpenChange?: BasePopover.Root.Props["onOpenChange"];
  /**
   * Whether the rest of the page is blocked while the popover is open: `true` keeps
   * focus inside and blocks scrolling and outside clicks; `"trap-focus"` keeps focus
   * inside only.
   * @default false
   */
  modal?: BasePopover.Root.Props["modal"];
}

/**
 * Groups a `Popover.Trigger` and its `Popover.Content`. Opens on click, moves focus
 * into the content, and closes on Escape, on a click outside and with `Popover.Close`.
 * Focus returns to the trigger on close.
 *
 * Use a popover for interactive content anchored to a control (a small form, filters,
 * details). For a short hint, use Tooltip; for a list of actions, DropdownMenu.
 *
 * ```tsx
 * <Popover.Root>
 *   <Popover.Trigger render={<Button variant="secondary">Filters</Button>} />
 *   <Popover.Content>
 *     <Popover.Title>Filters</Popover.Title>
 *     …
 *     <Popover.Close />
 *   </Popover.Content>
 * </Popover.Root>
 * ```
 */
function PopoverRoot(props: PopoverRootProps) {
  return <BasePopover.Root {...props} />;
}

export interface PopoverTriggerProps extends BasePopover.Trigger.Props {
  /**
   * The element that opens the popover. Pass a design system component to keep its
   * style and semantics, for example `render={<Button>Share</Button>}`. Renders a plain
   * `<button>` when omitted.
   */
  render?: BasePopover.Trigger.Props["render"];
}

/**
 * The button that opens and closes the popover, announced with its expanded state.
 * `ref` and native props go to the rendered element.
 */
function PopoverTrigger(props: PopoverTriggerProps) {
  return <BasePopover.Trigger {...props} />;
}

export interface PopoverContentProps
  extends Omit<BasePopover.Popup.Props, "className">,
    Pick<BasePopover.Positioner.Props, OverlayPositionKey> {
  /**
   * Which side of the trigger to show the popover on. Flips to the opposite side when
   * it does not fit in the viewport.
   * @default "bottom"
   */
  side?: BasePopover.Positioner.Props["side"];
  /**
   * How to align the popover along the trigger.
   * @default "center"
   */
  align?: BasePopover.Positioner.Props["align"];
  /**
   * Gap between the trigger and the popover, in pixels.
   * @default 8
   */
  sideOffset?: BasePopover.Positioner.Props["sideOffset"];
  /**
   * The element that receives focus when the popover opens. Defaults to the popover itself.
   */
  initialFocus?: BasePopover.Popup.Props["initialFocus"];
  /**
   * The element that receives focus when the popover closes. Defaults to the trigger.
   */
  finalFocus?: BasePopover.Popup.Props["finalFocus"];
  /**
   * The element to render the popover into.
   * @default document.body
   */
  container?: BasePopover.Portal.Props["container"];
  /** Extra classes for the panel, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * The popover panel, rendered in a portal above the page (popover z-index token) and
 * positioned against the trigger. A `role="dialog"` named by `Popover.Title` and
 * described by `Popover.Description`. Animates in and out with CSS, and not at all
 * when the user prefers reduced motion. `ref`, `className` and native props go to the panel.
 */
function PopoverContent({ container, className, ...contentProps }: PopoverContentProps) {
  const [position, props] = splitOverlayPositionProps(contentProps);
  return (
    <BasePopover.Portal container={container}>
      <BasePopover.Positioner {...overlayPositionerProps(position)} className={styles.positioner()}>
        <BasePopover.Popup {...props} className={styles.popup({ className })} />
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}

export interface PopoverTitleProps extends Omit<BasePopover.Title.Props, "className"> {
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * The popover heading (an `<h2>`), which gives the popover its accessible name. Every
 * popover needs a name: a title, or `aria-label` on `Popover.Content`.
 */
function PopoverTitle({ className, ...props }: PopoverTitleProps) {
  return <BasePopover.Title {...props} className={styles.title({ className })} />;
}

export interface PopoverDescriptionProps extends Omit<BasePopover.Description.Props, "className"> {
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/** A paragraph that gives the popover its accessible description, read after the title. */
function PopoverDescription({ className, ...props }: PopoverDescriptionProps) {
  return <BasePopover.Description {...props} className={styles.description({ className })} />;
}

export interface PopoverCloseProps extends Omit<BasePopover.Close.Props, "className"> {
  /**
   * Accessible name of the default icon button. Override it to localize the text.
   * Ignored when `render` is passed: the rendered button names itself.
   * @default "Close"
   */
  label?: string;
  /**
   * The icon of the default icon button. Any icon component works.
   * @default an X icon from lucide-react
   */
  icon?: ReactNode;
  /**
   * Replaces the default icon button in the corner with any button, which keeps
   * closing the popover, for example `render={<Button size="sm">Done</Button>}`.
   */
  render?: BasePopover.Close.Props["render"];
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * Closes the popover. By default, a small ghost icon button with an X in the top
 * corner, named "Close". When you use it, leave room for it next to the title (for
 * example `className="pr-8"` on the title).
 */
function PopoverClose({ label = "Close", icon, render, className, ...props }: PopoverCloseProps) {
  if (render != null) {
    return <BasePopover.Close {...props} render={render} className={className} />;
  }
  return (
    <BasePopover.Close
      {...props}
      render={
        <IconButton variant="ghost" size="sm" label={label} icon={icon ?? <X />} className={styles.close({ className })} />
      }
    />
  );
}

/**
 * Interactive content in a panel anchored to a trigger. Compose `Popover.Root`,
 * `Popover.Trigger`, `Popover.Content`, `Popover.Title`, `Popover.Description` and
 * `Popover.Close`.
 */
export const Popover = {
  Root: PopoverRoot,
  Trigger: PopoverTrigger,
  Content: PopoverContent,
  Title: PopoverTitle,
  Description: PopoverDescription,
  Close: PopoverClose,
};
