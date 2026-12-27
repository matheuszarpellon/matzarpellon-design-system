"use client";

import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { IconButton } from "../icon-button/IconButton";
import { overlayLayer, overlayMotion } from "../overlay/overlay";
import { createPart, type PartProps } from "../../utils/createPart";

// Built on the Base UI Dialog, not the Base UI Drawer: the Base UI docs describe a panel
// that slides from an edge without swipe gestures as "a positioned Dialog", and the
// Drawer's swipe direction lives on its Root, while the side here is a prop of
// `Drawer.Content`. Swipe to dismiss can come later, in its own ADR.
const drawerVariants = tv({
  slots: {
    // The scrim dims the page in both modes; it sits on the overlay layer, under the panel.
    backdrop: ["fixed inset-0 bg-scrim", overlayLayer.overlay, overlayMotion({ kind: "fade" })],
    // The panel fades (overlayMotion) and slides from its edge: the side variant sets the
    // hidden position with `data-starting-style` / `data-ending-style`, so only the
    // transition is needed. Header and footer stay put while `Drawer.Body` scrolls.
    popup: [
      "fixed flex flex-col gap-4 py-6 outline-none",
      "border-border bg-surface-raised text-fg shadow-lg",
      overlayLayer.modal,
      overlayMotion({ kind: "fade" }),
      "transition-[opacity,translate]",
    ],
    header: "flex flex-col gap-1.5 pr-14 pl-6",
    title: "font-display text-lg font-semibold text-fg",
    description: "text-sm text-fg-muted",
    body: "min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 text-sm text-fg",
    footer: "flex flex-wrap items-center justify-end gap-2 px-6",
    close: "absolute top-4 right-4",
  },
  variants: {
    side: {
      left: {
        popup: [
          "inset-y-0 left-0 h-full w-full border-r-(length:--mz-border-width-default)",
          "data-starting-style:-translate-x-full data-ending-style:-translate-x-full",
        ],
      },
      right: {
        popup: [
          "inset-y-0 right-0 h-full w-full border-l-(length:--mz-border-width-default)",
          "data-starting-style:translate-x-full data-ending-style:translate-x-full",
        ],
      },
      top: {
        popup: [
          "inset-x-0 top-0 w-full border-b-(length:--mz-border-width-default)",
          "data-starting-style:-translate-y-full data-ending-style:-translate-y-full",
        ],
      },
      bottom: {
        popup: [
          "inset-x-0 bottom-0 w-full border-t-(length:--mz-border-width-default)",
          "data-starting-style:translate-y-full data-ending-style:translate-y-full",
        ],
      },
    },
    size: {
      sm: {},
      md: {},
      lg: {},
    },
  },
  compoundVariants: [
    // Left and right panels: full height, at most this wide.
    { side: ["left", "right"], size: "sm", class: { popup: "max-w-xs" } },
    { side: ["left", "right"], size: "md", class: { popup: "max-w-sm" } },
    { side: ["left", "right"], size: "lg", class: { popup: "max-w-md" } },
    // Top and bottom panels: full width, at most this share of the viewport height.
    { side: ["top", "bottom"], size: "sm", class: { popup: "max-h-1/3" } },
    { side: ["top", "bottom"], size: "md", class: { popup: "max-h-1/2" } },
    { side: ["top", "bottom"], size: "lg", class: { popup: "max-h-3/4" } },
  ],
  defaultVariants: {
    side: "right",
    size: "md",
  },
});

const styles = drawerVariants();

export type DrawerSide = NonNullable<VariantProps<typeof drawerVariants>["side"]>;
export type DrawerSize = NonNullable<VariantProps<typeof drawerVariants>["size"]>;

export interface DrawerRootProps extends BaseDialog.Root.Props {
  /** Whether the drawer is open, for a controlled drawer. Pair it with `onOpenChange`. */
  open?: boolean;
  /**
   * Whether the drawer starts open, for an uncontrolled drawer.
   * @default false
   */
  defaultOpen?: boolean;
  /**
   * Called when the drawer opens or closes, with the reason in `eventDetails.reason`
   * (`"trigger-press"`, `"escape-key"`, `"close-press"`, `"outside-press"`…).
   */
  onOpenChange?: BaseDialog.Root.Props["onOpenChange"];
  /**
   * Whether clicking the backdrop keeps the drawer open.
   * @default false
   */
  disablePointerDismissal?: boolean;
}

/**
 * Groups a `Drawer.Trigger` and its `Drawer.Content`. A modal panel that slides in from
 * an edge of the screen, for navigation on small screens, filters or details. While
 * open, focus is trapped inside it, the page behind does not scroll and cannot be
 * clicked, and Escape, the backdrop and `Drawer.Close` close it. Focus returns to the
 * trigger on close.
 *
 * ```tsx
 * <Drawer.Root>
 *   <Drawer.Trigger render={<Button>Filters</Button>} />
 *   <Drawer.Content side="right">
 *     <Drawer.Header>
 *       <Drawer.Title>Filters</Drawer.Title>
 *       <Drawer.Description>Narrow down the results.</Drawer.Description>
 *     </Drawer.Header>
 *     <Drawer.Body>…</Drawer.Body>
 *     <Drawer.Footer>…</Drawer.Footer>
 *     <Drawer.Close />
 *   </Drawer.Content>
 * </Drawer.Root>
 * ```
 */
function DrawerRoot(props: DrawerRootProps) {
  return <BaseDialog.Root {...props} />;
}

export interface DrawerTriggerProps extends BaseDialog.Trigger.Props {
  /**
   * The element that opens the drawer. Pass a design system component to keep its
   * style and semantics, for example `render={<Button>Filters</Button>}`. Renders a plain
   * `<button>` when omitted.
   */
  render?: BaseDialog.Trigger.Props["render"];
}

/** The button that opens the drawer. `ref` and native props go to the rendered element. */
function DrawerTrigger(props: DrawerTriggerProps) {
  return <BaseDialog.Trigger {...props} />;
}

export interface DrawerContentProps extends Omit<BaseDialog.Popup.Props, "className"> {
  /**
   * The edge of the screen the panel is attached to and slides in from. Left and right
   * panels take the full height; top and bottom panels take the full width.
   * @default "right"
   */
  side?: DrawerSide;
  /**
   * How big the panel can grow: its maximum width for left and right panels (`sm`, `md`,
   * `lg` match Tailwind's `max-w-xs`, `max-w-sm`, `max-w-md`), its maximum share of the
   * viewport height for top and bottom panels (a third, half, three quarters). It never
   * grows past the viewport.
   * @default "md"
   */
  size?: DrawerSize;
  /**
   * The element that receives focus when the drawer opens. Defaults to the first
   * focusable element inside it.
   */
  initialFocus?: BaseDialog.Popup.Props["initialFocus"];
  /**
   * The element that receives focus when the drawer closes. Defaults to the trigger.
   */
  finalFocus?: BaseDialog.Popup.Props["finalFocus"];
  /**
   * The element to render the drawer into.
   * @default document.body
   */
  container?: BaseDialog.Portal.Props["container"];
  /** Extra classes for the panel, merged with the default classes (consumer wins on conflicts). */
  className?: string;
  /** Extra classes for the backdrop that covers the page, merged the same way. */
  backdropClassName?: string;
}

/**
 * The panel and the backdrop behind it, rendered in a portal above the page (the modal
 * z-index token, with the backdrop on the overlay token). The panel is a `role="dialog"`
 * named by `Drawer.Title` and described by `Drawer.Description`. It slides in from its
 * `side` and fades, while the backdrop fades, with CSS transitions that are turned off
 * when the user prefers reduced motion. `ref`, `className` and native props go to the panel.
 */
function DrawerContent({ side, size, container, className, backdropClassName, ...props }: DrawerContentProps) {
  return (
    <BaseDialog.Portal container={container}>
      <BaseDialog.Backdrop className={styles.backdrop({ className: backdropClassName })} />
      <BaseDialog.Popup
        data-side={side ?? "right"}
        {...props}
        className={drawerVariants({ side, size }).popup({ className })}
      />
    </BaseDialog.Portal>
  );
}

export interface DrawerTitleProps extends Omit<BaseDialog.Title.Props, "className"> {
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * The drawer heading (an `<h2>`), which gives the drawer its accessible name. Every
 * drawer needs one. `ref` and native props go to the heading.
 */
function DrawerTitle({ className, ...props }: DrawerTitleProps) {
  return <BaseDialog.Title {...props} className={styles.title({ className })} />;
}

export interface DrawerDescriptionProps extends Omit<BaseDialog.Description.Props, "className"> {
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * A paragraph that gives the drawer its accessible description, read after the title.
 * `ref` and native props go to the paragraph.
 */
function DrawerDescription({ className, ...props }: DrawerDescriptionProps) {
  return <BaseDialog.Description {...props} className={styles.description({ className })} />;
}

/** Props of `Drawer.Header`. Renders a `<div>` by default. */
export type DrawerHeaderProps = PartProps<"div">;

/**
 * Groups `Drawer.Title` and `Drawer.Description` at the top of the panel, leaving room
 * for the close button in the corner. Renders a `<div>`; `ref` and native props go to it.
 */
const DrawerHeader = createPart("div", styles.header, "Drawer.Header");

/** Props of `Drawer.Body`. Renders a `<div>` by default. */
export type DrawerBodyProps = PartProps<"div">;

/**
 * The main content of the drawer. It takes the space left between the header and the
 * footer and scrolls on its own when the content is longer, so the header and the footer
 * stay in view. When it can scroll and holds nothing focusable, pass `tabIndex={0}` so
 * keyboard users can scroll it too. Renders a `<div>`; `ref` and native props go to it.
 */
const DrawerBody = createPart("div", styles.body, "Drawer.Body");

/** Props of `Drawer.Footer`. Renders a `<div>` by default. */
export type DrawerFooterProps = PartProps<"div">;

/**
 * The row of actions at the end of the drawer, aligned to the end and wrapping on narrow
 * screens. Put the main action last. Renders a `<div>`; `ref` and native props go to it.
 */
const DrawerFooter = createPart("div", styles.footer, "Drawer.Footer");

export interface DrawerCloseProps extends Omit<BaseDialog.Close.Props, "className"> {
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
   * Replaces the default icon button in the corner with any button, which keeps closing
   * the drawer, for example `render={<Button variant="secondary">Cancel</Button>}` in a
   * `Drawer.Footer`.
   */
  render?: BaseDialog.Close.Props["render"];
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * Closes the drawer. By default, a ghost icon button with an X in the top corner of the
 * panel, named "Close". Keep one in every drawer, so touch screen reader users can leave
 * it. `ref` and native props go to the button.
 */
function DrawerClose({ label = "Close", icon, render, className, ...props }: DrawerCloseProps) {
  if (render != null) {
    return <BaseDialog.Close {...props} render={render} className={className} />;
  }
  return (
    <BaseDialog.Close
      {...props}
      render={
        <IconButton variant="ghost" size="sm" label={label} icon={icon ?? <X />} className={styles.close({ className })} />
      }
    />
  );
}

/**
 * A modal panel that slides in from an edge of the screen. Compose `Drawer.Root`,
 * `Drawer.Trigger`, `Drawer.Content`, `Drawer.Header`, `Drawer.Title`,
 * `Drawer.Description`, `Drawer.Body`, `Drawer.Footer` and `Drawer.Close`.
 */
export const Drawer = {
  Root: DrawerRoot,
  Trigger: DrawerTrigger,
  Content: DrawerContent,
  Header: DrawerHeader,
  Title: DrawerTitle,
  Description: DrawerDescription,
  Body: DrawerBody,
  Footer: DrawerFooter,
  Close: DrawerClose,
};
