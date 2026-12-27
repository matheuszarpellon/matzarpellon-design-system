import type { ComponentPropsWithRef, ReactNode } from "react";
import { tv } from "tailwind-variants";
import { alertToneClasses, alertToneIcons, alertToneRoles, type AlertTone } from "./alertTones";

const alertVariants = tv({
  slots: {
    root: [
      "rounded-[var(--mz-alert-radius,var(--mz-radius-md))] border-(length:--mz-border-width-default) px-[var(--mz-alert-padding-x,var(--mz-alert-padding,--spacing(4)))] py-[var(--mz-alert-padding-y,var(--mz-alert-padding,--spacing(4)))] text-fg",
      "text-[length:var(--mz-alert-font-size,var(--mz-font-size-sm))] leading-[var(--mz-alert-line-height,var(--mz-font-line-height-sm))]",
    ],
    // Any icon library works: every <svg> inside gets the same size.
    icon: "inline-flex shrink-0 items-center [&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0",
    content: "",
    title: [
      "font-[family-name:var(--mz-alert-title-font-family,var(--mz-font-family-display))] text-[length:var(--mz-alert-title-font-size,var(--mz-font-size-sm))] font-[number:var(--mz-alert-title-font-weight,var(--mz-font-weight-medium))]",
      "in-data-[tone=info]:text-[color:var(--mz-alert-info-title-color,var(--mz-color-fg-default))] in-data-[tone=success]:text-[color:var(--mz-alert-success-title-color,var(--mz-color-fg-default))]",
      "in-data-[tone=warning]:text-[color:var(--mz-alert-warning-title-color,var(--mz-color-fg-default))] in-data-[tone=danger]:text-[color:var(--mz-alert-danger-title-color,var(--mz-color-fg-default))]",
    ],
    description: "",
    action: "flex shrink-0 items-center gap-2 self-center",
  },
  variants: {
    tone: {
      info: { root: "border-[color:var(--mz-alert-info-border-color,var(--mz-color-border-default))] bg-[color:var(--mz-alert-info-bg,var(--mz-color-info-subtle))]", icon: alertToneClasses.info.icon },
      success: {
        root: "border-[color:var(--mz-alert-success-border-color,var(--mz-color-border-default))] bg-[color:var(--mz-alert-success-bg,var(--mz-color-success-subtle))]",
        icon: alertToneClasses.success.icon,
      },
      warning: {
        root: "border-[color:var(--mz-alert-warning-border-color,var(--mz-color-border-default))] bg-[color:var(--mz-alert-warning-bg,var(--mz-color-warning-subtle))]",
        icon: alertToneClasses.warning.icon,
      },
      danger: {
        root: "border-[color:var(--mz-alert-danger-border-color,var(--mz-color-border-default))] bg-[color:var(--mz-alert-danger-bg,var(--mz-color-danger-subtle))]",
        icon: alertToneClasses.danger.icon,
      },
    },
    iconPlacement: {
      // The icon in its own column, next to the whole content.
      start: {
        root: "flex items-start gap-[var(--mz-alert-gap,--spacing(3))]",
        content: "flex min-w-0 flex-1 flex-col gap-[var(--mz-alert-content-gap,--spacing(1))]",
      },
      // The icon on the first line, next to the first part (the title); the other parts
      // take the full width below. The content box steps aside (display: contents), so its
      // parts are laid out by the root's grid.
      title: {
        root: "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-[var(--mz-alert-gap,--spacing(3))] gap-y-[var(--mz-alert-content-gap,--spacing(1))]",
        content: "contents *:not-first:col-span-2",
      },
    },
  },
  defaultVariants: {
    tone: "info",
    iconPlacement: "start",
  },
});

type AlertIconPlacement = "start" | "title";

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
  /**
   * Where the icon goes. `start` puts it in a column of its own, next to the whole
   * content. `title` puts it on the first line, next to the first part (`Alert.Title`),
   * with the description and the actions below, across the full width.
   * @default "start"
   */
  iconPlacement?: AlertIconPlacement;
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * A message about the state of a section, such as a failed save or a successful import.
 * It is a live region, so screen readers announce it when it appears. For short
 * messages that come and go on their own, use Toast.
 */
function AlertRoot({
  tone = "info",
  icon,
  iconPlacement = "start",
  className,
  children,
  ...props
}: AlertRootProps) {
  const toneStyles = alertVariants({ tone, iconPlacement });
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
