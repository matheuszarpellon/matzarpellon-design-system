"use client";

import { useRender } from "@base-ui/react/use-render";
import { tv, type VariantProps } from "tailwind-variants";
import type { PartProps } from "../../utils/createPart";

const actionBarVariants = tv({
  base: [
    "flex items-center gap-2 border-t-(length:--mz-border-width-divider) border-border bg-surface text-fg",
    "px-4 pt-3",
    // Keeps the actions above the device's home indicator: the regular bottom padding
    // plus the safe area inset (zero on devices without one). Needs
    // `viewport-fit=cover` in the page's viewport meta tag to take effect.
    "pb-[calc(var(--spacing)*3+env(safe-area-inset-bottom))]",
  ],
  variants: {
    position: {
      // The sticky z-index token keeps the bar above the page content but below
      // dropdowns, overlays and modals.
      fixed: "fixed inset-x-0 bottom-0 z-(--mz-z-index-sticky)",
      sticky: "sticky bottom-0 z-(--mz-z-index-sticky)",
      static: "static",
    },
    align: {
      end: "justify-end",
      between: "justify-between",
      // A grid of equal columns, so every action gets exactly the same width (with
      // flex, a bordered button would come out wider by its border).
      stretch: "grid auto-cols-fr grid-flow-col",
    },
  },
  defaultVariants: {
    position: "fixed",
    align: "end",
  },
});

type ActionBarVariants = VariantProps<typeof actionBarVariants>;

export interface ActionBarProps extends PartProps<"div"> {
  /**
   * How the bar is placed. `fixed` pins it to the bottom of the viewport; `sticky` keeps
   * it at the bottom of its scroll container while the container is in view; `static`
   * leaves it in the normal flow (useful inside previews and tests).
   * @default "fixed"
   */
  position?: NonNullable<ActionBarVariants["position"]>;
  /**
   * How the actions are laid out. `end` aligns them to the end, `between` pushes the
   * first and last apart, and `stretch` makes every action share the width equally.
   * @default "end"
   */
  align?: NonNullable<ActionBarVariants["align"]>;
  /**
   * Replaces the rendered element, keeping the bar's styles and props. For example,
   * `render={<footer />}`.
   * @default <div />
   */
  render?: PartProps<"div">["render"];
}

/**
 * A bar pinned to the bottom of the screen that holds the actions of a form or screen
 * on narrow viewports, such as "Cancel" and "Save". It draws the surface color with a
 * top border, and its bottom padding includes the device safe area
 * (`env(safe-area-inset-bottom)`).
 *
 * A fixed bar covers the end of the page, so add bottom padding to the page (at least
 * the bar's height) to keep the last content reachable. The bar does not hide itself at
 * any breakpoint: show it only where it fits.
 *
 * To name the group for screen readers, pass `role="group"` with an `aria-label`. `ref`
 * and native props go to the root element.
 *
 * ```tsx
 * <ActionBar align="stretch">
 *   <Button variant="secondary">Cancel</Button>
 *   <Button type="submit" form="expense-form">Save</Button>
 * </ActionBar>
 * ```
 */
export function ActionBar({ position, align, className, render, ...props }: ActionBarProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: { ...props, className: actionBarVariants({ position, align, className }) },
  });
}
