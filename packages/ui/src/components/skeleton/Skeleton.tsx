import type { ComponentPropsWithRef } from "react";
import { tv, type VariantProps } from "tailwind-variants";

const skeletonVariants = tv({
  base: [
    "block shrink-0 bg-muted",
    // Slow pulse tied to the motion tokens, so themes that retime motion retime it too.
    "motion-safe:animate-pulse motion-safe:[animation-duration:calc(var(--mz-motion-duration-slow)*6)]",
    // Under reduced motion the placeholder stays as a static block: no pulse at all.
    "motion-reduce:animate-none",
  ],
  variants: {
    shape: {
      text: "h-4 w-full rounded-sm",
      rect: "h-24 w-full rounded-md",
      circle: "size-10 rounded-full",
    },
  },
  defaultVariants: {
    shape: "text",
  },
});

export interface SkeletonProps
  extends Omit<ComponentPropsWithRef<"span">, "className" | "children" | "aria-hidden">,
    VariantProps<typeof skeletonVariants> {
  /**
   * Placeholder shape. `text` is a single line of text (full width, one line tall),
   * `rect` is a block such as an image or a card (full width), and `circle` is an avatar.
   * Adjust the dimensions with `className` (for example `w-1/2`, `h-8` or `size-12`).
   * @default "text"
   */
  shape?: VariantProps<typeof skeletonVariants>["shape"];
  /**
   * Extra classes, merged with the variant classes (consumer wins on conflicts).
   * Use it to set the width and height of the placeholder.
   */
  className?: string;
}

/**
 * Placeholder that mirrors the layout while content loads. It pulses slowly, and stays
 * still when the user prefers reduced motion.
 *
 * The Skeleton is always hidden from assistive technology (`aria-hidden`), so it does not
 * announce anything by itself. Mark the loading region with `aria-busy="true"` and put a
 * visually hidden text in it (for example `<span className="sr-only">Loading…</span>`), so
 * screen reader users know the content is on its way.
 */
export function Skeleton({ shape, className, ...props }: SkeletonProps) {
  return (
    <span
      data-shape={shape ?? "text"}
      className={skeletonVariants({ shape, className })}
      {...props}
      aria-hidden="true"
    />
  );
}
