"use client";

import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { useRender } from "@base-ui/react/use-render";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { IconButton } from "../icon-button/IconButton";
import { overlayLayer, overlayMotion } from "../overlay/overlay";

const dialogVariants = tv({
  slots: {
    // No scrim token exists yet: the inverse background, dimmed, covers the page.
    backdrop: ["fixed inset-0 bg-inverse/50", overlayLayer.overlay, overlayMotion({ kind: "fade" })],
    // `inset-4` + `m-auto` + `h-fit` centers the popup and keeps a gap to the viewport
    // edges; the content scrolls when it is taller than the viewport.
    popup: [
      "fixed inset-4 m-auto flex h-fit flex-col gap-4 overflow-y-auto",
      "rounded-lg border border-border bg-surface-raised p-6 text-fg shadow-lg",
      overlayLayer.modal,
      overlayMotion({ kind: "fade" }),
      "data-starting-style:scale-95 data-ending-style:scale-95",
    ],
    header: "flex flex-col gap-1.5 pr-8",
    title: "text-lg font-semibold text-fg",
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
  },
  defaultVariants: {
    size: "md",
  },
});

const styles = dialogVariants();

export type DialogSize = NonNullable<VariantProps<typeof dialogVariants>["size"]>;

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
 * `ref`, `className` and native props go to the panel.
 */
function DialogContent({ size, container, className, backdropClassName, ...props }: DialogContentProps) {
  return (
    <BaseDialog.Portal container={container}>
      <BaseDialog.Backdrop className={styles.backdrop({ className: backdropClassName })} />
      <BaseDialog.Popup {...props} className={dialogVariants({ size }).popup({ className })} />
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

type PartProps = Omit<useRender.ComponentProps<"div">, "className"> & {
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
  /** Replaces the rendered `<div>`, keeping the part's styles and props. */
  render?: useRender.ComponentProps<"div">["render"];
};

export type DialogHeaderProps = PartProps;

/**
 * Groups `Dialog.Title` and `Dialog.Description` close together, leaving room for the
 * close button in the corner. Renders a `<div>`; `ref` and native props go to it.
 */
function DialogHeader({ className, render, ...props }: DialogHeaderProps) {
  return useRender({ render, defaultTagName: "div", props: { ...props, className: styles.header({ className }) } });
}

export type DialogFooterProps = PartProps;

/**
 * The row of actions at the end of the dialog, aligned to the end and wrapping on narrow
 * screens. Put the main action last. Renders a `<div>`; `ref` and native props go to it.
 */
function DialogFooter({ className, render, ...props }: DialogFooterProps) {
  return useRender({ render, defaultTagName: "div", props: { ...props, className: styles.footer({ className }) } });
}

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
