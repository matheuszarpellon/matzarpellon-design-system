"use client";

import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import type { ReactNode } from "react";
import { tv, type VariantProps } from "tailwind-variants";

const avatarVariants = tv({
  slots: {
    root: [
      "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full align-middle select-none",
      "bg-muted font-medium text-fg",
    ],
    image: "size-full object-cover",
    // Any icon library works: an <svg> passed as `fallback` gets the size for its `size`.
    fallback: "inline-flex size-full items-center justify-center leading-none [&_svg]:shrink-0",
  },
  variants: {
    size: {
      sm: { root: "size-8 text-xs", fallback: "[&_svg]:size-4" },
      md: { root: "size-10 text-sm", fallback: "[&_svg]:size-5" },
      lg: { root: "size-12 text-base", fallback: "[&_svg]:size-6" },
    },
  },
  defaultVariants: {
    size: "md",
  },
});

/**
 * The initials of a name: the first letter of the first word and of the last word,
 * in upper case ("Ada Lovelace" → "AL", "Plato" → "P").
 */
export function getInitials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = words[0]?.[0] ?? "";
  const last = words.length > 1 ? (words.at(-1)?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}

export interface AvatarProps
  extends Omit<BaseAvatar.Root.Props, "className" | "children" | "render">,
    VariantProps<typeof avatarVariants> {
  /** URL of the picture. While it loads, or when it fails, the fallback shows instead. */
  src?: string;
  /**
   * Name of the person or thing the avatar stands for. It is the accessible name of
   * the avatar (`role="img"`), and its initials are the default fallback. Without a
   * name, the avatar is decorative and hidden from screen readers: use that only when
   * the name is already next to it.
   */
  name?: string;
  /**
   * What to show when there is no picture: by default, the initials of `name`. Pass an
   * icon or other text to replace them. It is hidden from screen readers, which read
   * `name` instead.
   */
  fallback?: ReactNode;
  /**
   * How long to wait, in milliseconds, before showing the fallback while the picture
   * loads, so a fast load does not flash the initials.
   * @default 0
   */
  fallbackDelay?: number;
  /**
   * Visual size, aligned with the control heights.
   * @default "md"
   */
  size?: VariantProps<typeof avatarVariants>["size"];
  /** Extra classes for the circle, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * A picture of a person or a thing, in a circle, with a fallback (initials by
 * default) while the picture loads or when it fails. `ref` and native props go to the
 * outer `<span>`.
 */
export function Avatar({ src, name, fallback, fallbackDelay, size, className, ...props }: AvatarProps) {
  const styles = avatarVariants({ size });
  const label = name?.trim() ? name : undefined;
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };

  return (
    <BaseAvatar.Root {...a11y} {...props} className={styles.root({ className })}>
      {src != null && <BaseAvatar.Image src={src} alt="" className={styles.image()} />}
      <BaseAvatar.Fallback delay={fallbackDelay} aria-hidden="true" className={styles.fallback()}>
        {fallback ?? (label ? getInitials(label) : null)}
      </BaseAvatar.Fallback>
    </BaseAvatar.Root>
  );
}
