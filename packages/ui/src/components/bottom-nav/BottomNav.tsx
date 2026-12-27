"use client";

import { useRender } from "@base-ui/react/use-render";
import type { ReactNode } from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { focusRing } from "../control/focusRing";
import type { PartProps } from "../../utils/createPart";

const bottomNavVariants = tv({
  slots: {
    // The bottom padding keeps the items above the device's home indicator (safe area).
    // It needs `viewport-fit=cover` in the page's viewport meta tag to be non-zero.
    root: "inset-x-0 bottom-0 border-t-(length:--mz-border-width-divider) border-border bg-surface pb-[env(safe-area-inset-bottom)]",
    list: "flex items-stretch gap-1 px-2 py-1",
    listItem: "flex min-w-0 flex-1",
    item: [
      "group flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-md px-1 py-1",
      "text-xs font-medium text-fg-muted",
      "transition-colors duration-(--mz-motion-duration-fast) ease-standard motion-reduce:transition-none",
      "hover:text-fg aria-[current=page]:text-primary-text",
      focusRing,
    ],
    // Any icon library works: an <svg> passed as `icon` gets the same size.
    icon: [
      "inline-flex h-7 w-12 items-center justify-center rounded-full [&_svg]:size-5 [&_svg]:shrink-0",
      "transition-colors duration-(--mz-motion-duration-fast) ease-standard motion-reduce:transition-none",
      "group-hover:bg-muted group-aria-[current=page]:bg-primary-subtle",
    ],
    label: "max-w-full truncate",
  },
  variants: {
    position: {
      fixed: { root: "fixed z-(--mz-z-index-sticky)" },
      static: { root: "relative" },
    },
  },
  defaultVariants: {
    position: "fixed",
  },
});

const styles = bottomNavVariants();

export interface BottomNavRootProps
  extends PartProps<"nav">,
    VariantProps<typeof bottomNavVariants> {
  /**
   * Accessible name of the navigation landmark. Override it to localize the text, or to
   * tell it apart from other navigation landmarks on the page.
   * @default "Main"
   */
  label?: string;
  /**
   * `fixed` pins the bar to the bottom of the viewport, above the page content (sticky
   * z-index token). `static` leaves it in the flow, for previews or a custom layout.
   * Leave room at the end of the page so the fixed bar does not cover content.
   * @default "fixed"
   */
  position?: "fixed" | "static";
  /** Extra classes for the inner `<ul>` that lays out the items. */
  listClassName?: string;
}

/**
 * The bar: a `<nav>` landmark named by `label`, with the items in a list. It does not hide
 * itself on wide screens: choosing between BottomNav and Sidebar by viewport is up to the
 * page.
 */
function BottomNavRoot({
  label = "Main",
  position,
  className,
  listClassName,
  render,
  children,
  ...props
}: BottomNavRootProps) {
  return useRender({
    render,
    defaultTagName: "nav",
    props: {
      "aria-label": label,
      ...props,
      className: styles.root({ position, className }),
      children: <ul className={styles.list({ className: listClassName })}>{children}</ul>,
    },
  });
}

export interface BottomNavItemProps extends Omit<PartProps<"a">, "children"> {
  /** The destination's icon, hidden from screen readers. Any icon library works. */
  icon: ReactNode;
  /** The visible text of the destination, which is also its accessible name. */
  label: ReactNode;
  /**
   * Marks the destination as the current page (`aria-current="page"`), highlighted in the
   * primary color.
   * @default false
   */
  current?: boolean;
  /**
   * Replaces the rendered link, keeping its styles and props. Use it for a framework's
   * link component, for example `render={<NextLink href="/home" />}`.
   * @default <a />
   */
  render?: PartProps<"a">["render"];
  /** Extra classes for the `<li>` that wraps the link. */
  listItemClassName?: string;
}

/**
 * One destination: a link with an icon above its label, inside a list item. The touch
 * target is at least 44px tall. `ref` and native props go to the link; `className` too.
 * Use three to five items per bar.
 */
function BottomNavItem({
  icon,
  label,
  current = false,
  className,
  listItemClassName,
  render,
  ...props
}: BottomNavItemProps) {
  const link = useRender({
    render,
    defaultTagName: "a",
    props: {
      "aria-current": current ? "page" : undefined,
      ...props,
      className: styles.item({ className }),
      children: (
        <>
          <span aria-hidden="true" className={styles.icon()}>
            {icon}
          </span>
          <span className={styles.label()}>{label}</span>
        </>
      ),
    },
  });
  return <li className={styles.listItem({ className: listItemClassName })}>{link}</li>;
}

/**
 * BottomNav parts. The main navigation of an app on narrow screens: a bar fixed to the
 * bottom of the viewport with three to five destinations. It is navigation (links with
 * `aria-current="page"`), not tabs.
 *
 * ```tsx
 * <BottomNav.Root>
 *   <BottomNav.Item href="/" icon={<House />} label="Home" current />
 *   <BottomNav.Item href="/search" icon={<Search />} label="Search" />
 *   <BottomNav.Item href="/profile" icon={<User />} label="Profile" />
 * </BottomNav.Root>
 * ```
 */
export const BottomNav = {
  Root: BottomNavRoot,
  Item: BottomNavItem,
};
