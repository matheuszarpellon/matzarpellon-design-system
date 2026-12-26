import type { ComponentPropsWithRef, ReactNode } from "react";
import { tv } from "tailwind-variants";
import { alertToneIcons, alertToneRoles, type AlertTone } from "./alertTones";

const alertVariants = tv({
  slots: {
    root: "flex items-start gap-3 rounded-md border border-border p-4 text-sm text-fg",
    // Any icon library works: every <svg> inside gets the same size.
    icon: "inline-flex shrink-0 items-center [&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0",
    content: "flex min-w-0 flex-1 flex-col gap-1",
    title: "font-medium",
    description: "",
    action: "flex shrink-0 items-center gap-2 self-center",
  },
  variants: {
    tone: {
      info: { root: "bg-info-subtle", icon: "text-info-text" },
      success: { root: "bg-success-subtle", icon: "text-success-text" },
      warning: { root: "bg-warning-subtle", icon: "text-warning-text" },
      danger: { root: "bg-danger-subtle", icon: "text-danger-text" },
    },
  },
  defaultVariants: {
    tone: "info",
  },
});

const styles = alertVariants();

export interface AlertRootProps extends Omit<ComponentPropsWithRef<"div">, "className"> {
  /**
   * What the message means for the user. Sets the colors, the default icon and the
   * live-region role: `status` (polite) for `info` and `success`, `alert` (assertive)
   * for `warning` and `danger`. Pass `role` to override it.
   * @default "info"
   */
  tone?: AlertTone;
  /**
   * Icon shown before the content. Defaults to the tone's icon from lucide-react; any
   * icon component works (lucide-react, another library or a plain `<svg>`). Pass
   * `null` to show no icon. It is hidden from screen readers.
   */
  icon?: ReactNode;
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * A message about the state of a section, such as a failed save or a successful import.
 * It is a live region, so screen readers announce it when it appears. For short
 * messages that come and go on their own, use Toast.
 */
function AlertRoot({ tone = "info", icon, className, children, ...props }: AlertRootProps) {
  const toneStyles = alertVariants({ tone });
  const DefaultIcon = alertToneIcons[tone];
  const shownIcon = icon === undefined ? <DefaultIcon /> : icon;

  return (
    <div role={alertToneRoles[tone]} data-tone={tone} className={toneStyles.root({ className })} {...props}>
      {shownIcon != null && shownIcon !== false && (
        <span className={toneStyles.icon()} aria-hidden="true">
          {shownIcon}
        </span>
      )}
      <div className={toneStyles.content()}>{children}</div>
    </div>
  );
}

export interface AlertTitleProps extends Omit<ComponentPropsWithRef<"div">, "className"> {
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/** A short summary of the message. Optional. */
function AlertTitle({ className, ...props }: AlertTitleProps) {
  return <div className={styles.title({ className })} {...props} />;
}

export interface AlertDescriptionProps extends Omit<ComponentPropsWithRef<"div">, "className"> {
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/** The body of the message. */
function AlertDescription({ className, ...props }: AlertDescriptionProps) {
  return <div className={styles.description({ className })} {...props} />;
}

export interface AlertActionProps extends Omit<ComponentPropsWithRef<"div">, "className"> {
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * Holds the actions the user can take about the message, such as a `Button`. They stay
 * in the normal Tab order.
 */
function AlertAction({ className, ...props }: AlertActionProps) {
  return <div className={styles.action({ className })} {...props} />;
}

/**
 * Alert parts.
 *
 * ```tsx
 * <Alert.Root tone="danger">
 *   <Alert.Title>Payment failed</Alert.Title>
 *   <Alert.Description>Check your card details and try again.</Alert.Description>
 *   <Alert.Action>
 *     <Button size="sm" variant="secondary">Retry</Button>
 *   </Alert.Action>
 * </Alert.Root>
 * ```
 */
export const Alert = {
  Root: AlertRoot,
  Title: AlertTitle,
  Description: AlertDescription,
  Action: AlertAction,
};
