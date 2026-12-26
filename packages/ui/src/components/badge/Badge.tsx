import type { ComponentPropsWithRef } from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { alertTones } from "../alert/alertTones";

/**
 * The badge tones: a neutral one plus the four statuses of Alert (and Toast), taken from
 * the same list so a status has the same name and color everywhere.
 */
export const badgeTones = ["neutral", ...alertTones] as const;

/** A feedback tone: `neutral` or one of the statuses. */
export type BadgeTone = (typeof badgeTones)[number];

const badgeVariants = tv({
  base: [
    "inline-flex shrink-0 items-center justify-center gap-1 rounded-full font-medium whitespace-nowrap align-middle",
    // Any icon library works: every <svg> inside the badge gets the size for its `size`.
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  ],
  variants: {
    tone: {
      neutral: "",
      info: "",
      success: "",
      warning: "",
      danger: "",
    } satisfies Record<BadgeTone, string>,
    variant: {
      solid: "",
      subtle: "",
    },
    size: {
      sm: "h-5 px-2 text-xs [&_svg]:size-3",
      md: "h-6 px-2.5 text-sm [&_svg]:size-3.5",
    },
  },
  compoundVariants: [
    { tone: "neutral", variant: "solid", class: "bg-inverse text-fg-inverse" },
    { tone: "neutral", variant: "subtle", class: "bg-muted text-fg" },
    { tone: "info", variant: "solid", class: "bg-info text-info-fg" },
    { tone: "info", variant: "subtle", class: "bg-info-subtle text-info-text" },
    { tone: "success", variant: "solid", class: "bg-success text-success-fg" },
    { tone: "success", variant: "subtle", class: "bg-success-subtle text-success-text" },
    { tone: "warning", variant: "solid", class: "bg-warning text-warning-fg" },
    { tone: "warning", variant: "subtle", class: "bg-warning-subtle text-warning-text" },
    { tone: "danger", variant: "solid", class: "bg-danger text-danger-fg" },
    { tone: "danger", variant: "subtle", class: "bg-danger-subtle text-danger-text" },
  ],
  defaultVariants: {
    tone: "neutral",
    variant: "subtle",
    size: "md",
  },
});

export interface BadgeProps
  extends Omit<ComponentPropsWithRef<"span">, "className">,
    VariantProps<typeof badgeVariants> {
  /**
   * Meaning conveyed by the color. Color alone is not announced by screen readers, so
   * the text must carry the meaning too (for example "Failed", not just a red dot).
   * @default "neutral"
   */
  tone?: BadgeTone;
  /**
   * Visual weight: `solid` fills the badge with the tone color, `subtle` uses a soft background.
   * @default "subtle"
   */
  variant?: VariantProps<typeof badgeVariants>["variant"];
  /**
   * Height, padding, text and icon size.
   * @default "md"
   */
  size?: VariantProps<typeof badgeVariants>["size"];
  /** Extra classes, merged with the variant classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * Marks a status or a count. A non-interactive `<span>` with no role of its own: its
 * text is read in the flow of the surrounding content. When the text alone is unclear
 * (a bare number), add visually hidden text (`sr-only`) inside it or nearby: `aria-label`
 * is not allowed on an element without a role.
 */
export function Badge({ tone, variant, size, className, ...props }: BadgeProps) {
  return <span className={badgeVariants({ tone, variant, size, className })} {...props} />;
}
