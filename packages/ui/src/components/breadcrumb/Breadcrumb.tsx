"use client";

import { useRender } from "@base-ui/react/use-render";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { tv } from "tailwind-variants";
import { focusRing } from "../control/focusRing";
import { createPart, type PartProps } from "../../utils/createPart";

const breadcrumbVariants = tv({
  slots: {
    root: "",
    list: "flex flex-wrap items-center gap-1.5 text-sm text-fg-muted",
    item: "inline-flex items-center gap-1.5",
    link: [
      "rounded-sm text-fg-muted underline-offset-2 transition-colors hover:text-fg hover:underline",
      focusRing,
    ],
    current: "font-medium text-fg",
    // Any icon library works: an <svg> passed as `children` gets the same size.
    separator: "inline-flex items-center text-fg-muted [&_svg]:size-4 [&_svg]:shrink-0",
  },
});

const styles = breadcrumbVariants();

export interface BreadcrumbRootProps extends PartProps<"nav"> {
  /**
   * Accessible name of the navigation landmark. Override it to localize the text.
   * @default "Breadcrumb"
   */
  label?: string;
}

/**
 * The breadcrumb landmark: a `<nav>` named by `label`, so screen reader users can find
 * it among the page's landmarks.
 */
function BreadcrumbRoot({ label = "Breadcrumb", className, render, ...props }: BreadcrumbRootProps) {
  return useRender({
    render,
    defaultTagName: "nav",
    props: { "aria-label": label, ...props, className: styles.root({ className }) },
  });
}

/** Props of `Breadcrumb.List`. Renders an `<ol>` by default. */
export type BreadcrumbListProps = PartProps<"ol">;

/** The ordered list of steps, from the top of the hierarchy to the current page. It wraps on narrow screens. */
const BreadcrumbList = createPart("ol", styles.list, "Breadcrumb.List");

/** Props of `Breadcrumb.Item`. Renders an `<li>` by default. */
export type BreadcrumbItemProps = PartProps<"li">;

/** One step of the trail. Holds a `Breadcrumb.Link`, or the `Breadcrumb.Current` page. */
const BreadcrumbItem = createPart("li", styles.item, "Breadcrumb.Item");

export interface BreadcrumbLinkProps extends PartProps<"a"> {
  /**
   * Replaces the rendered element, keeping the link's styles and props. Use it for a
   * framework's link component, for example `render={<NextLink href="/docs" />}`.
   * @default <a />
   */
  render?: PartProps<"a">["render"];
}

/** A link to a step above the current page. `ref` and native props go to the `<a>`. */
const BreadcrumbLink: (props: BreadcrumbLinkProps) => React.ReactElement = createPart(
  "a",
  styles.link,
  "Breadcrumb.Link",
);

/** Props of `Breadcrumb.Current`. Renders a `<span>` by default. */
export type BreadcrumbCurrentProps = PartProps<"span">;

/**
 * The current page, the last step of the trail. Not a link, and marked
 * `aria-current="page"` so screen readers announce it as the current page.
 */
function BreadcrumbCurrent({ className, render, ...props }: BreadcrumbCurrentProps) {
  return useRender({
    render,
    defaultTagName: "span",
    props: { "aria-current": "page", ...props, className: styles.current({ className }) },
  });
}

export interface BreadcrumbSeparatorProps extends Omit<PartProps<"li">, "children"> {
  /**
   * The mark between two steps. Any icon or text works.
   * @default a chevron icon from lucide-react
   */
  children?: ReactNode;
}

/**
 * The mark between two steps. A list item hidden from screen readers, which already
 * announce the list structure. Place one between each pair of `Breadcrumb.Item`.
 */
function BreadcrumbSeparator({ className, render, children, ...props }: BreadcrumbSeparatorProps) {
  return useRender({
    render,
    defaultTagName: "li",
    props: {
      role: "presentation",
      "aria-hidden": true,
      ...props,
      className: styles.separator({ className }),
      children: children ?? <ChevronRight />,
    },
  });
}

/**
 * Breadcrumb parts. Shows where the current page sits in the site's hierarchy.
 *
 * ```tsx
 * <Breadcrumb.Root>
 *   <Breadcrumb.List>
 *     <Breadcrumb.Item>
 *       <Breadcrumb.Link href="/">Home</Breadcrumb.Link>
 *     </Breadcrumb.Item>
 *     <Breadcrumb.Separator />
 *     <Breadcrumb.Item>
 *       <Breadcrumb.Current>Settings</Breadcrumb.Current>
 *     </Breadcrumb.Item>
 *   </Breadcrumb.List>
 * </Breadcrumb.Root>
 * ```
 */
export const Breadcrumb = {
  Root: BreadcrumbRoot,
  List: BreadcrumbList,
  Item: BreadcrumbItem,
  Link: BreadcrumbLink,
  Current: BreadcrumbCurrent,
  Separator: BreadcrumbSeparator,
};
