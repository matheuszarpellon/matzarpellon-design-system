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
