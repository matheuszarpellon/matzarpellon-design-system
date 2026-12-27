"use client";

import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { IconButton } from "../icon-button/IconButton";
import { overlayLayer, overlayMotion } from "../overlay/overlay";
import { createPart, type PartProps } from "../../utils/createPart";

const dialogVariants = tv({
  slots: {
    // The scrim dims the page in both modes; it sits on the overlay layer, under the popup.
    backdrop: ["fixed inset-0 bg-scrim", overlayLayer.overlay, overlayMotion({ kind: "fade" })],
    // `inset-4` + `m-auto` + `h-fit` centers the popup and keeps a gap to the viewport
    // edges; the content scrolls when it is taller than the viewport.
    popup: [
      "fixed inset-4 m-auto flex h-fit flex-col gap-4 overflow-y-auto",
      "rounded-(--mz-dialog-radius) border-(length:--mz-border-width-default) border-border bg-surface-raised p-6 text-fg shadow-lg",
      overlayLayer.modal,
      overlayMotion({ kind: "zoom" }),
    ],
    header: "flex flex-col gap-1.5 pr-8",
    title: "font-display text-lg font-semibold text-fg",
    description: "text-sm text-fg-muted",
    footer: "flex flex-wrap items-center justify-end gap-2",
    close: "absolute top-4 right-4",
  },
  variants: {
    size: {
      sm: { popup: "max-w-sm" },
      md: { popup: "max-w-lg" },
      lg: { popup: "max-w-2xl" },
    },
    mobile: {
      dialog: {},
      sheet: {},
      fullscreen: {},
    },
    breakpoint: {
      sm: {},
      md: {},
      lg: {},
    },
  },
  // Below the breakpoint, `sheet` attaches the panel to the bottom edge, full width and
  // only as tall as its content (with a gap at the top when it is taller), and
  // `fullscreen` covers the whole viewport. Both slide up from the bottom edge instead
  // of zooming. The classes are written out per breakpoint so Tailwind can find them.
  compoundVariants: [
    {
      mobile: "sheet",
      breakpoint: "sm",
      class: {
        popup: [
          "max-sm:inset-x-0 max-sm:bottom-0 max-sm:mx-0 max-sm:mt-auto max-sm:mb-0 max-sm:max-w-none",
          "max-sm:rounded-b-none max-sm:border-x-0 max-sm:border-b-0",
          "max-sm:pb-[calc(var(--spacing)*6+env(safe-area-inset-bottom))]",
          "transition-[opacity,scale,translate] max-sm:data-starting-style:translate-y-full max-sm:data-ending-style:translate-y-full",
          "max-sm:data-starting-style:scale-100 max-sm:data-ending-style:scale-100",
        ],
      },
    },
    {
      mobile: "sheet",
      breakpoint: "md",
      class: {
        popup: [
          "max-md:inset-x-0 max-md:bottom-0 max-md:mx-0 max-md:mt-auto max-md:mb-0 max-md:max-w-none",
          "max-md:rounded-b-none max-md:border-x-0 max-md:border-b-0",
          "max-md:pb-[calc(var(--spacing)*6+env(safe-area-inset-bottom))]",
          "transition-[opacity,scale,translate] max-md:data-starting-style:translate-y-full max-md:data-ending-style:translate-y-full",
          "max-md:data-starting-style:scale-100 max-md:data-ending-style:scale-100",
        ],
      },
    },
    {
      mobile: "sheet",
      breakpoint: "lg",
      class: {
        popup: [
          "max-lg:inset-x-0 max-lg:bottom-0 max-lg:mx-0 max-lg:mt-auto max-lg:mb-0 max-lg:max-w-none",
          "max-lg:rounded-b-none max-lg:border-x-0 max-lg:border-b-0",
          "max-lg:pb-[calc(var(--spacing)*6+env(safe-area-inset-bottom))]",
          "transition-[opacity,scale,translate] max-lg:data-starting-style:translate-y-full max-lg:data-ending-style:translate-y-full",
          "max-lg:data-starting-style:scale-100 max-lg:data-ending-style:scale-100",
        ],
      },
    },
    {
      mobile: "fullscreen",
      breakpoint: "sm",
      class: {
        popup: [
          "max-sm:inset-0 max-sm:m-0 max-sm:h-full max-sm:max-w-none max-sm:rounded-none max-sm:border-0",
          "max-sm:pt-[calc(var(--spacing)*6+env(safe-area-inset-top))] max-sm:pb-[calc(var(--spacing)*6+env(safe-area-inset-bottom))]",
          "transition-[opacity,scale,translate] max-sm:data-starting-style:translate-y-full max-sm:data-ending-style:translate-y-full",
          "max-sm:data-starting-style:scale-100 max-sm:data-ending-style:scale-100",
        ],
      },
    },
    {
      mobile: "fullscreen",
      breakpoint: "md",
      class: {
        popup: [
          "max-md:inset-0 max-md:m-0 max-md:h-full max-md:max-w-none max-md:rounded-none max-md:border-0",
          "max-md:pt-[calc(var(--spacing)*6+env(safe-area-inset-top))] max-md:pb-[calc(var(--spacing)*6+env(safe-area-inset-bottom))]",
          "transition-[opacity,scale,translate] max-md:data-starting-style:translate-y-full max-md:data-ending-style:translate-y-full",
          "max-md:data-starting-style:scale-100 max-md:data-ending-style:scale-100",
        ],
      },
    },
    {
      mobile: "fullscreen",
      breakpoint: "lg",
      class: {
        popup: [
          "max-lg:inset-0 max-lg:m-0 max-lg:h-full max-lg:max-w-none max-lg:rounded-none max-lg:border-0",
          "max-lg:pt-[calc(var(--spacing)*6+env(safe-area-inset-top))] max-lg:pb-[calc(var(--spacing)*6+env(safe-area-inset-bottom))]",
          "transition-[opacity,scale,translate] max-lg:data-starting-style:translate-y-full max-lg:data-ending-style:translate-y-full",
          "max-lg:data-starting-style:scale-100 max-lg:data-ending-style:scale-100",
        ],
      },
    },
  ],
  defaultVariants: {
    size: "md",
    mobile: "dialog",
    breakpoint: "sm",
  },
});

const styles = dialogVariants();

export type DialogSize = NonNullable<VariantProps<typeof dialogVariants>["size"]>;

/** How the dialog is laid out below its `breakpoint`. */
export type DialogMobileLayout = NonNullable<VariantProps<typeof dialogVariants>["mobile"]>;

/** The Tailwind breakpoint under which the dialog switches to its `mobile` layout. */
export type DialogBreakpoint = NonNullable<VariantProps<typeof dialogVariants>["breakpoint"]>;

export interface DialogRootProps extends BaseDialog.Root.Props {
  /** Whether the dialog is open, for a controlled dialog. Pair it with `onOpenChange`. */
  open?: boolean;
  /**
   * Whether the dialog starts open, for an uncontrolled dialog.
   * @default false
   */
  defaultOpen?: boolean;
  /**
   * Called when the dialog opens or closes, with the reason in `eventDetails.reason`
   * (`"trigger-press"`, `"escape-key"`, `"close-press"`, `"outside-press"`…).
   */
  onOpenChange?: BaseDialog.Root.Props["onOpenChange"];
  /**
   * Whether clicking the backdrop keeps the dialog open.
   * @default false
   */
  disablePointerDismissal?: boolean;
}

/**
 * Groups a `Dialog.Trigger` and its `Dialog.Content`. A modal dialog: while open, focus
 * is trapped inside it, the page behind does not scroll and cannot be clicked, and
 * Escape, the backdrop and `Dialog.Close` close it. Focus returns to the trigger on close.
 *
 * ```tsx
 * <Dialog.Root>
 *   <Dialog.Trigger render={<Button>Edit profile</Button>} />
 *   <Dialog.Content>
 *     <Dialog.Header>
 *       <Dialog.Title>Edit profile</Dialog.Title>
 *       <Dialog.Description>Change your name and email.</Dialog.Description>
 *     </Dialog.Header>
 *     …
 *     <Dialog.Close />
 *   </Dialog.Content>
 * </Dialog.Root>
 * ```
 */
function DialogRoot(props: DialogRootProps) {
  return <BaseDialog.Root {...props} />;
}

export interface DialogTriggerProps extends BaseDialog.Trigger.Props {
  /**
   * The element that opens the dialog. Pass a design system component to keep its
   * style and semantics, for example `render={<Button>Edit</Button>}`. Renders a plain
   * `<button>` when omitted.
   */
  render?: BaseDialog.Trigger.Props["render"];
}

/** The button that opens the dialog. `ref` and native props go to the rendered element. */
function DialogTrigger(props: DialogTriggerProps) {
  return <BaseDialog.Trigger {...props} />;
}

export interface DialogContentProps extends Omit<BaseDialog.Popup.Props, "className"> {
  /**
   * Maximum width of the dialog. It never grows past the viewport, minus a gap.
   * @default "md"
   */
  size?: DialogSize;
  /**
   * The layout on screens narrower than `breakpoint`. `dialog` keeps the centered window;
   * `sheet` attaches the panel to the bottom edge, full width, sliding up (a bottom
   * sheet); `fullscreen` covers the whole viewport. Above the breakpoint the dialog is
   * the centered window in every case. Only the CSS changes: the content, the focus trap,
   * Escape and the backdrop stay the same.
   * @default "dialog"
   */
  mobile?: DialogMobileLayout;
  /**
   * The Tailwind breakpoint under which the `mobile` layout applies: `sm` (40rem), `md`
   * (48rem) or `lg` (64rem). Ignored when `mobile` is `dialog`.
   * @default "sm"
   */
  breakpoint?: DialogBreakpoint;
  /**
   * The element that receives focus when the dialog opens. Defaults to the first
   * focusable element inside it.
   */
  initialFocus?: BaseDialog.Popup.Props["initialFocus"];
  /**
   * The element that receives focus when the dialog closes. Defaults to the trigger.
   */
  finalFocus?: BaseDialog.Popup.Props["finalFocus"];
  /**
   * The element to render the dialog into.
   * @default document.body
   */
  container?: BaseDialog.Portal.Props["container"];
  /** Extra classes for the dialog panel, merged with the default classes (consumer wins on conflicts). */
  className?: string;
  /** Extra classes for the backdrop that covers the page, merged the same way. */
  backdropClassName?: string;
}

/**
 * The dialog panel and the backdrop behind it, rendered in a portal above the page (the
 * modal z-index token, with the backdrop on the overlay token). The panel is a
 * `role="dialog"` named by `Dialog.Title` and described by `Dialog.Description`. Both
 * fade in and out with CSS, and not at all when the user prefers reduced motion.
 * With `mobile="sheet"` or `mobile="fullscreen"`, the panel becomes a bottom sheet or
 * a full screen panel on narrow screens (below `breakpoint`), with the same content.
 * `ref`, `className` and native props go to the panel.
 */
function DialogContent({
  size,
  mobile,
  breakpoint,
  container,
  className,
  backdropClassName,
  ...props
}: DialogContentProps) {
  return (
    <BaseDialog.Portal container={container}>
      <BaseDialog.Backdrop className={styles.backdrop({ className: backdropClassName })} />
      <BaseDialog.Popup {...props} className={dialogVariants({ size, mobile, breakpoint }).popup({ className })} />
    </BaseDialog.Portal>
  );
}

export interface DialogTitleProps extends Omit<BaseDialog.Title.Props, "className"> {
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * The dialog heading (an `<h2>`), which gives the dialog its accessible name. Every
 * dialog needs one. `ref` and native props go to the heading.
 */
function DialogTitle({ className, ...props }: DialogTitleProps) {
  return <BaseDialog.Title {...props} className={styles.title({ className })} />;
}

export interface DialogDescriptionProps extends Omit<BaseDialog.Description.Props, "className"> {
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * A paragraph that gives the dialog its accessible description, read after the title.
 * `ref` and native props go to the paragraph.
 */
function DialogDescription({ className, ...props }: DialogDescriptionProps) {
  return <BaseDialog.Description {...props} className={styles.description({ className })} />;
}

/** Props of `Dialog.Header`. Renders a `<div>` by default. */
export type DialogHeaderProps = PartProps<"div">;

/**
 * Groups `Dialog.Title` and `Dialog.Description` close together, leaving room for the
 * close button in the corner. Renders a `<div>`; `ref` and native props go to it.
 */
const DialogHeader = createPart("div", styles.header, "Dialog.Header");

/** Props of `Dialog.Footer`. Renders a `<div>` by default. */
export type DialogFooterProps = PartProps<"div">;

/**
 * The row of actions at the end of the dialog, aligned to the end and wrapping on narrow
 * screens. Put the main action last. Renders a `<div>`; `ref` and native props go to it.
 */
const DialogFooter = createPart("div", styles.footer, "Dialog.Footer");

export interface DialogCloseProps extends Omit<BaseDialog.Close.Props, "className"> {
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
   * the dialog, for example `render={<Button variant="secondary">Cancel</Button>}` in a
   * `Dialog.Footer`.
   */
  render?: BaseDialog.Close.Props["render"];
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * Closes the dialog. By default, a ghost icon button with an X in the top corner of the
 * panel, named "Close". Keep one in every dialog, so touch screen reader users can leave
 * it. `ref` and native props go to the button.
 */
function DialogClose({ label = "Close", icon, render, className, ...props }: DialogCloseProps) {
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
 * A modal window that asks for the user's attention or input. Compose `Dialog.Root`,
 * `Dialog.Trigger`, `Dialog.Content`, `Dialog.Header`, `Dialog.Title`,
 * `Dialog.Description`, `Dialog.Footer` and `Dialog.Close`.
 */
export const Dialog = {
  Root: DialogRoot,
  Trigger: DialogTrigger,
  Content: DialogContent,
  Header: DialogHeader,
  Title: DialogTitle,
  Description: DialogDescription,
  Footer: DialogFooter,
  Close: DialogClose,
};
