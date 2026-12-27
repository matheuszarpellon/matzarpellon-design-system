import { useRender } from "@base-ui/react/use-render";
import { tv } from "tailwind-variants";
import type { PartProps } from "../../utils/createPart";

/** How a dialog footer lays out its buttons. */
export type DialogFooterLayout = "inline" | "stacked";

/**
 * The footer of `Dialog` and `AlertDialog`. `inline` puts the buttons in a row aligned to
 * the end, wrapping on narrow screens; `stacked` puts them one under the other, each as
 * wide as the panel.
 */
export const dialogFooterVariants = tv({
  base: "flex gap-2",
  variants: {
    layout: {
      inline: "flex-wrap items-center justify-end",
      stacked: "flex-col items-stretch",
    },
  },
  defaultVariants: {
    layout: "inline",
  },
});

/** Props shared by `Dialog.Footer` and `AlertDialog.Footer`. Renders a `<div>` by default. */
export type DialogFooterBaseProps = PartProps<"div"> & {
  /**
   * `inline` puts the buttons in a row aligned to the end, wrapping on narrow screens.
   * `stacked` puts them one under the other, full width, in the order they are written.
   * @default "inline"
   */
  layout?: DialogFooterLayout;
};

/** Builds the footer part of a dialog, named `displayName` in React DevTools. */
export function createDialogFooter(displayName: string) {
  function Footer({ layout, className, render, ...props }: DialogFooterBaseProps) {
    return useRender({
      render,
      defaultTagName: "div",
      props: { ...props, className: dialogFooterVariants({ layout, className }) },
    });
  }
  Footer.displayName = displayName;
  return Footer;
}
