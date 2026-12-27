"use client";

import { Toast as BaseToast } from "@base-ui/react/toast";
import { X } from "lucide-react";
import { tv } from "tailwind-variants";
import { alertToneClasses, alertToneIcons } from "../alert/alertTones";
import { Button } from "../button/Button";
import { focusRing } from "../control/focusRing";
import { IconButton } from "../icon-button/IconButton";
import { overlayLayer, overlayMotion } from "../overlay/overlay";
import { baseToastManager, toast as defaultToastManager, type ToastData, type ToastManager } from "./toastManager";

const toastVariants = tv({
  slots: {
    // One position in v1: bottom right, full width (minus the margins) on small screens.
    viewport: ["fixed inset-x-4 bottom-4 sm:left-auto sm:w-sm", overlayLayer.toast],
    root: [
      // Toasts are stacked upwards from the newest one, using the offsets Base UI measures:
      // the heights of the toasts in front (`--toast-offset-y`) plus a gap per toast.
      "absolute right-0 bottom-0 w-full",
      "translate-y-[calc(var(--toast-offset-y)*-1-var(--toast-index)*var(--spacing)*3)]",
      "flex items-start gap-3 rounded-md border-(length:--mz-border-width-default) border-border p-4 text-sm text-fg shadow-lg",
      focusRing,
      // Toasts over the limit stay mounted until the newer ones close, hidden from sight,
      // from the keyboard and from screen readers.
      "data-limited:invisible data-limited:opacity-0",
      overlayMotion({ kind: "fade", className: "transition-[opacity,translate]" }),
    ],
    // Any icon library works: every <svg> inside gets the same size.
    icon: "inline-flex shrink-0 items-center [&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0",
    content: "flex min-w-0 flex-1 flex-col gap-1",
    title: "font-display font-medium",
    description: "",
    action: "mt-2 self-start",
    close: "-mt-1 -mr-1",
  },
  variants: {
    tone: alertToneClasses,
  },
  defaultVariants: {
    tone: "info",
  },
});

const styles = toastVariants();

export interface ToasterProps extends Omit<BaseToast.Viewport.Props, "className" | "children" | "render"> {
  /**
   * The manager whose toasts this Toaster renders.
   * @default toast (the default manager)
   */
  manager?: ToastManager;
  /**
   * How long each toast stays, in milliseconds, unless the toast sets its own
   * `timeout`. `0` keeps toasts until the user closes them.
   * @default 5000
   */
  timeout?: number;
  /**
   * How many toasts are shown at once. Older ones wait, hidden, until newer ones close.
   * @default 3
   */
  limit?: number;
  /**
   * Accessible name of the close button of each toast. Pass it already localized.
   * @default "Close"
   */
  closeLabel?: string;
  /**
   * Accessible name of the region that holds the toasts. Pass it already localized.
   * @default "Notifications"
   */
  "aria-label"?: string;
  /**
   * The element to render the toasts into.
   * @default document.body
   */
  container?: BaseToast.Portal.Props["container"];
  /** Extra classes for the viewport (the region that holds the stack), merged with the default classes (consumer wins on conflicts). */
  className?: string;
  /**
   * Extra classes for every toast box, merged with the default classes (consumer wins on
   * conflicts). `className` styles the region that holds them.
   */
  toastClassName?: string;
}

/**
 * Renders the toasts of a manager, stacked in the bottom-right corner above the page
 * (toast z-index token). Mount one, once, near the root of the app; then show toasts
 * with `toast.add()` from anywhere.
 *
 * Each toast closes on its own after its timeout, and the timers pause while the
 * pointer is over the toasts or the keyboard focus is in them (F6 moves the focus to
 * the toasts and back). The region is a polite live region; `warning` and `danger`
 * toasts are announced assertively. `ref` and native props go to the region element.
 *
 * ```tsx
 * <Toaster />
 * // anywhere:
 * toast.add({ tone: "success", title: "Changes saved" });
 * ```
 */
export function Toaster({
  manager = defaultToastManager,
  timeout,
  limit,
  closeLabel = "Close",
  container,
  className,
  toastClassName,
  ...props
}: ToasterProps) {
  return (
    <BaseToast.Provider toastManager={baseToastManager(manager)} timeout={timeout} limit={limit}>
      <BaseToast.Portal container={container}>
        <BaseToast.Viewport className={styles.viewport({ className })} {...props}>
          <ToastList closeLabel={closeLabel} toastClassName={toastClassName} />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  );
}

interface ToastListProps {
  closeLabel: string;
  toastClassName?: string;
}

function ToastList(props: ToastListProps) {
  const { toasts } = BaseToast.useToastManager<ToastData>();
  return toasts.map((item) => <ToastItem key={item.id} toast={item} {...props} />);
}

function ToastItem({
  toast,
  closeLabel,
  toastClassName,
}: ToastListProps & { toast: BaseToast.Root.ToastObject<ToastData> }) {
  const tone = toast.data?.tone ?? "info";
  const toneStyles = toastVariants({ tone });
  const DefaultIcon = alertToneIcons[tone];
  const icon = toast.data?.icon === undefined ? <DefaultIcon /> : toast.data.icon;

  return (
    <BaseToast.Root toast={toast} data-tone={tone} className={toneStyles.root({ className: toastClassName })}>
      {icon != null && icon !== false && (
        <span className={toneStyles.icon()} aria-hidden="true">
          {icon}
        </span>
      )}
      <div className={toneStyles.content()}>
        <BaseToast.Title className={toneStyles.title()} />
        <BaseToast.Description className={toneStyles.description()} />
        {toast.actionProps && (
          <BaseToast.Action render={<Button size="sm" variant="secondary" />} className={toneStyles.action()} />
        )}
      </div>
      <BaseToast.Close
        render={<IconButton label={closeLabel} icon={<X />} variant="ghost" size="sm" />}
        className={toneStyles.close()}
      />
    </BaseToast.Root>
  );
}
