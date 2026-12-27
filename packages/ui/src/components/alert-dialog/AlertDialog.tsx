"use client";

import { AlertDialog as BaseAlertDialog } from "@base-ui/react/alert-dialog";
import { createContext, useCallback, useContext, useRef, type MouseEvent, type ReactNode, type Ref, type RefObject } from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { Button } from "../button/Button";
import { overlayLayer, overlayMotion } from "../overlay/overlay";
import { createPart, type PartProps } from "../../utils/createPart";
import { createDialogFooter, type DialogFooterBaseProps } from "../dialog/dialogFooter";
import { dialogMotionDuration } from "../dialog/dialogMotion";

const alertDialogVariants = tv({
  slots: {
    // Same layers and motion as Dialog: the scrim on the overlay layer, the panel above it.
    backdrop: ["fixed inset-0 bg-scrim", overlayLayer.overlay, overlayMotion({ kind: "fade" }), dialogMotionDuration],
    // The radius, shadow, padding, gap, maximum widths and title size are the Dialog's
    // component tokens, so a theme changes both kinds of modal window at once.
    popup: [
      "fixed inset-4 m-auto flex h-fit flex-col gap-[var(--mz-dialog-gap,--spacing(4))] overflow-y-auto",
      "rounded-(--mz-dialog-radius) border-(length:--mz-border-width-default) border-border bg-surface-raised px-[var(--mz-dialog-padding-x,--spacing(6))] py-[var(--mz-dialog-padding-y,--spacing(6))] text-fg shadow-[shadow:var(--mz-dialog-shadow,var(--mz-shadow-lg))]",
      overlayLayer.modal,
      overlayMotion({ kind: "zoom" }),
      dialogMotionDuration,
    ],
    // No close button in the corner, so the header needs no room for one.
    header: "flex flex-col gap-1.5",
    title:
      "font-display text-[length:var(--mz-dialog-title-font-size,var(--mz-font-size-lg))] leading-[var(--mz-dialog-title-line-height,var(--mz-font-line-height-lg))] font-semibold text-fg",
    // The description's size, line height and color are optional tokens (ADR 0032), read
    // with what it used before (text-sm text-fg-muted) as the fallback.
    description:
      "text-[length:var(--mz-dialog-description-font-size,var(--mz-font-size-sm))] leading-[var(--mz-dialog-description-line-height,var(--mz-font-line-height-sm))] text-[color:var(--mz-dialog-description-color,var(--mz-color-fg-muted))]",
  },
  variants: {
    size: {
      sm: { popup: "max-w-(--mz-dialog-max-width-sm)" },
      md: { popup: "max-w-(--mz-dialog-max-width-md)" },
    },
  },
  defaultVariants: {
    size: "sm",
  },
});

const styles = alertDialogVariants();

export type AlertDialogSize = NonNullable<VariantProps<typeof alertDialogVariants>["size"]>;

/** Shares the Cancel button with `AlertDialog.Content`, which focuses it on open. */
const CancelRefContext = createContext<RefObject<HTMLElement | null> | null>(null);

/** Gives `node` to a ref, whether it is a callback ref or a ref object. */
function assignRef<T>(ref: Ref<T> | undefined, node: T | null) {
  if (typeof ref === "function") ref(node);
  else if (ref != null) (ref as RefObject<T | null>).current = node;
}

/** Combines the internal ref with the consumer's ref, so both receive the element. */
function useMergedRef<T>(internal: RefObject<T | null> | null, external: Ref<T> | undefined) {
  return useCallback(
    (node: T | null) => {
      assignRef(internal ?? undefined, node);
      assignRef(external, node);
    },
    [internal, external],
  );
}

export interface AlertDialogRootProps extends BaseAlertDialog.Root.Props {
  /** Whether the alert dialog is open, for a controlled alert dialog. Pair it with `onOpenChange`. */
  open?: boolean;
  /**
   * Whether the alert dialog starts open, for an uncontrolled alert dialog.
   * @default false
   */
  defaultOpen?: boolean;
  /**
   * Called when the alert dialog opens or closes, with the reason in
   * `eventDetails.reason` (`"trigger-press"`, `"escape-key"`, `"close-press"`…).
   * Clicking the backdrop never closes it.
   */
  onOpenChange?: BaseAlertDialog.Root.Props["onOpenChange"];
}

/**
 * Groups an `AlertDialog.Trigger` and its `AlertDialog.Content`. An alert dialog asks
 * the user to confirm an action, often a destructive one, and requires an answer:
 * clicking the backdrop does not close it, Escape and `AlertDialog.Cancel` cancel, and
 * `AlertDialog.Action` confirms. While open, focus is trapped inside it; on close, focus
 * returns to the trigger.
 *
 * ```tsx
 * <AlertDialog.Root>
 *   <AlertDialog.Trigger render={<Button variant="danger">Delete project</Button>} />
 *   <AlertDialog.Content>
 *     <AlertDialog.Header>
 *       <AlertDialog.Title>Delete project?</AlertDialog.Title>
 *       <AlertDialog.Description>The project and its files are deleted for good.</AlertDialog.Description>
 *     </AlertDialog.Header>
 *     <AlertDialog.Footer>
 *       <AlertDialog.Cancel />
 *       <AlertDialog.Action onClick={deleteProject}>Delete</AlertDialog.Action>
 *     </AlertDialog.Footer>
 *   </AlertDialog.Content>
 * </AlertDialog.Root>
 * ```
 */
function AlertDialogRoot(props: AlertDialogRootProps) {
  return <BaseAlertDialog.Root {...props} />;
}

export interface AlertDialogTriggerProps extends BaseAlertDialog.Trigger.Props {
  /**
   * The element that opens the alert dialog. Pass a design system component to keep its
   * style and semantics, for example `render={<Button variant="danger">Delete</Button>}`.
   * Renders a plain `<button>` when omitted.
   */
  render?: BaseAlertDialog.Trigger.Props["render"];
}

/** The button that opens the alert dialog. `ref` and native props go to the rendered element. */
function AlertDialogTrigger(props: AlertDialogTriggerProps) {
  return <BaseAlertDialog.Trigger {...props} />;
}

export interface AlertDialogContentProps extends Omit<BaseAlertDialog.Popup.Props, "className"> {
  /**
   * Maximum width of the alert dialog. It never grows past the viewport, minus a gap.
   * The widths come from the `--mz-dialog-max-width-sm` and `-md` component tokens
   * (24rem and 32rem by default), shared with `Dialog`.
   * @default "sm"
   */
  size?: AlertDialogSize;
  /**
   * The element that receives focus when the alert dialog opens. Defaults to
   * `AlertDialog.Cancel`, the safe choice, or to the first focusable element when there
   * is no Cancel button. Pass `true` to focus the first focusable element even when
   * there is a Cancel button (in a stacked footer with the action first, the action), or
   * a ref to focus a given element.
   * Moving the focus away from Cancel makes Enter confirm right away: keep the default
   * for destructive actions.
   */
  initialFocus?: BaseAlertDialog.Popup.Props["initialFocus"];
  /**
   * The element that receives focus when the alert dialog closes. Defaults to the trigger.
   */
  finalFocus?: BaseAlertDialog.Popup.Props["finalFocus"];
  /**
   * The element to render the alert dialog into.
   * @default document.body
   */
  container?: BaseAlertDialog.Portal.Props["container"];
  /** Extra classes for the panel, merged with the default classes (consumer wins on conflicts). */
  className?: string;
  /** Extra classes for the backdrop that covers the page, merged the same way. */
  backdropClassName?: string;
}

/**
 * The alert dialog panel and the backdrop behind it, rendered in a portal above the page
 * (the modal z-index token, with the backdrop on the overlay token). The panel is a
 * `role="alertdialog"` named by `AlertDialog.Title` and described by
 * `AlertDialog.Description`. Both fade in and out with CSS for `--mz-dialog-motion-duration`
 * (`0ms` turns it off), and not at all when the user prefers reduced motion. `ref`,
 * `className` and native props go to the panel.
 */
function AlertDialogContent({
  size,
  container,
  initialFocus,
  className,
  backdropClassName,
  ...props
}: AlertDialogContentProps) {
  const cancelRef = useRef<HTMLElement | null>(null);
  return (
    <CancelRefContext.Provider value={cancelRef}>
      <BaseAlertDialog.Portal container={container}>
        <BaseAlertDialog.Backdrop className={styles.backdrop({ className: backdropClassName })} />
        <BaseAlertDialog.Popup
          {...props}
          initialFocus={initialFocus ?? (() => cancelRef.current ?? true)}
          className={alertDialogVariants({ size }).popup({ className })}
        />
      </BaseAlertDialog.Portal>
    </CancelRefContext.Provider>
  );
}

export interface AlertDialogTitleProps extends Omit<BaseAlertDialog.Title.Props, "className"> {
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * The alert dialog heading (an `<h2>`), which gives it its accessible name. Every alert
 * dialog needs one. `ref` and native props go to the heading.
 */
function AlertDialogTitle({ className, ...props }: AlertDialogTitleProps) {
  return <BaseAlertDialog.Title {...props} className={styles.title({ className })} />;
}

export interface AlertDialogDescriptionProps extends Omit<BaseAlertDialog.Description.Props, "className"> {
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * A paragraph that gives the alert dialog its accessible description, read after the
 * title. Say what happens if the user confirms. `ref` and native props go to the paragraph.
 */
function AlertDialogDescription({ className, ...props }: AlertDialogDescriptionProps) {
  return <BaseAlertDialog.Description {...props} className={styles.description({ className })} />;
}

/** Props of `AlertDialog.Header`. Renders a `<div>` by default. */
export type AlertDialogHeaderProps = PartProps<"div">;

/**
 * Groups `AlertDialog.Title` and `AlertDialog.Description` close together. Renders a
 * `<div>`; `ref` and native props go to it.
 */
const AlertDialogHeader = createPart("div", styles.header, "AlertDialog.Header");

/** Props of `AlertDialog.Footer`. Renders a `<div>` by default. */
export type AlertDialogFooterProps = DialogFooterBaseProps;

/**
 * Holds `AlertDialog.Cancel` and `AlertDialog.Action`. By default a row aligned to the
 * end, wrapping on narrow screens: put the action last. With `layout="stacked"`, the
 * buttons are one under the other, full width, in the order they are written. Renders a
 * `<div>`; `ref` and native props go to it.
 */
const AlertDialogFooter = createDialogFooter("AlertDialog.Footer");

export interface AlertDialogCancelProps extends Omit<BaseAlertDialog.Close.Props, "className" | "ref"> {
  /**
   * The text of the default button. Override it to localize the text. With `render`,
   * omit it to keep the rendered element's own content.
   * @default "Cancel"
   */
  children?: ReactNode;
  /**
   * Replaces the default secondary Button with any button, which keeps closing the
   * alert dialog and receiving the initial focus.
   */
  render?: BaseAlertDialog.Close.Props["render"];
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
  /** Ref to the rendered button. */
  ref?: Ref<HTMLButtonElement>;
}

/**
 * Closes the alert dialog without confirming. By default, a secondary Button that reads
 * "Cancel". It receives the focus when the alert dialog opens, so pressing Enter right
 * away never confirms a destructive action. `ref` and native props go to the button.
 */
function AlertDialogCancel({ children, render, className, ref, ...props }: AlertDialogCancelProps) {
  const cancelRef = useContext(CancelRefContext);
  const mergedRef = useMergedRef<HTMLElement>(cancelRef, ref as Ref<HTMLElement> | undefined);
  if (render != null) {
    return (
      <BaseAlertDialog.Close {...props} ref={mergedRef} render={render} className={className}>
        {children}
      </BaseAlertDialog.Close>
    );
  }
  return (
    <BaseAlertDialog.Close
      {...props}
      ref={mergedRef}
      render={
        <Button variant="secondary" className={className}>
          {children ?? "Cancel"}
        </Button>
      }
    />
  );
}

export interface AlertDialogActionProps extends Omit<BaseAlertDialog.Close.Props, "className"> {
  /**
   * Visual style of the default button. Keep `"danger"` for destructive actions.
   * Ignored when `render` is passed.
   * @default "danger"
   */
  variant?: "primary" | "danger";
  /** The text of the button, such as "Delete". Required: the action has no default text. */
  children: ReactNode;
  /**
   * Whether clicking the action closes the alert dialog after `onClick` runs. Set it to
   * `false` when the action waits for something, such as a request: the alert dialog
   * stays open (to show an error, for example) and the parent closes it through the
   * controlled `open` prop when the action succeeds.
   * @default true
   */
  closeOnClick?: boolean;
  /**
   * Runs when the user confirms. The alert dialog closes right after, unless
   * `closeOnClick` is `false` or the handler calls `event.preventDefault()`, for example
   * to keep it open while a request runs (then close it through the controlled `open` prop).
   */
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Replaces the default Button with any button, which keeps the same closing behaviour. */
  render?: BaseAlertDialog.Close.Props["render"];
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * Confirms the action. A Button (`"danger"` by default) that runs `onClick` and then
 * closes the alert dialog, with the reason `"close-press"`. With `closeOnClick={false}`,
 * or with `event.preventDefault()` in `onClick`, it stays open, for example while an
 * async action runs, and the parent closes it later through the controlled `open` prop.
 * `ref` and native props go to the button.
 */
function AlertDialogAction({
  variant = "danger",
  closeOnClick = true,
  children,
  onClick,
  render,
  className,
  ...props
}: AlertDialogActionProps) {
  function handleClick(event: MouseEvent<HTMLButtonElement> & { preventBaseUIHandler?: () => void }) {
    onClick?.(event);
    // Skips Base UI's own click handler on Close, which would close the alert dialog.
    if (!closeOnClick || event.defaultPrevented) event.preventBaseUIHandler?.();
  }
  if (render != null) {
    return (
      <BaseAlertDialog.Close {...props} onClick={handleClick} render={render} className={className}>
        {children}
      </BaseAlertDialog.Close>
    );
  }
  return (
    <BaseAlertDialog.Close
      {...props}
      onClick={handleClick}
      render={
        <Button variant={variant} className={className}>
          {children}
        </Button>
      }
    />
  );
}

/**
 * A modal dialog that asks the user to confirm an action and requires an answer. Compose
 * `AlertDialog.Root`, `AlertDialog.Trigger`, `AlertDialog.Content`, `AlertDialog.Header`,
 * `AlertDialog.Title`, `AlertDialog.Description`, `AlertDialog.Footer`,
 * `AlertDialog.Cancel` and `AlertDialog.Action`.
 */
export const AlertDialog = {
  Root: AlertDialogRoot,
  Trigger: AlertDialogTrigger,
  Content: AlertDialogContent,
  Header: AlertDialogHeader,
  Title: AlertDialogTitle,
  Description: AlertDialogDescription,
  Footer: AlertDialogFooter,
  Cancel: AlertDialogCancel,
  Action: AlertDialogAction,
};
