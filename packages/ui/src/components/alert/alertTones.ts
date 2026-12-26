import { CircleAlert, CircleCheck, Info, TriangleAlert, type LucideIcon } from "lucide-react";

/** How a feedback message relates to the user's task. Shared by Alert and Toast. */
export const alertTones = ["info", "success", "warning", "danger"] as const;

export type AlertTone = (typeof alertTones)[number];

/** The default icon of each tone (ADR 0012: internal icons come from lucide-react). */
export const alertToneIcons: Record<AlertTone, LucideIcon> = {
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  danger: CircleAlert,
};

/**
 * The colors of each tone, as tailwind-variants slot classes: the subtle background on
 * the message box (`root`) and the tone's text color on its icon (`icon`). Shared by
 * Alert and Toast so both read the same for the same tone.
 */
export const alertToneClasses = {
  info: { root: "bg-info-subtle", icon: "text-info-text" },
  success: { root: "bg-success-subtle", icon: "text-success-text" },
  warning: { root: "bg-warning-subtle", icon: "text-warning-text" },
  danger: { root: "bg-danger-subtle", icon: "text-danger-text" },
} as const satisfies Record<AlertTone, { root: string; icon: string }>;

/**
 * The live-region role of each tone, following urgency: `alert` (assertive, interrupts
 * the screen reader) for messages that need attention now, `status` (polite, waits for
 * a pause) for the rest.
 */
export const alertToneRoles: Record<AlertTone, "alert" | "status"> = {
  info: "status",
  success: "status",
  warning: "alert",
  danger: "alert",
};
