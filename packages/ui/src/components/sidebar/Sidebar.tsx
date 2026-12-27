"use client";

import { useRender } from "@base-ui/react/use-render";
import { createContext, useContext, useId, useLayoutEffect, useState, type ReactNode } from "react";
import { tv } from "tailwind-variants";
import { focusRing } from "../control/focusRing";
import { createPart, type PartProps } from "../../utils/createPart";

const sidebarVariants = tv({
  slots: {
    // Full height of its container and a fixed width. Showing it only on wide screens
    // (and a BottomNav on narrow ones) is up to the layout that uses it.
    root: "flex h-full w-64 shrink-0 flex-col gap-2 border-e-(length:--mz-border-width-divider) border-border bg-surface p-3 text-fg",
    header: "flex items-center gap-2 px-3 py-2",
    // Takes the remaining height and scrolls on its own, so the header and footer stay put.
    content: "flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto",
    group: "flex flex-col gap-1",
    groupLabel: "px-3 py-1 text-xs font-semibold text-fg-muted",
    list: "m-0 flex list-none flex-col gap-1 p-0",
    listItem: "flex",
    item: [
      "relative flex min-h-10 flex-1 items-center gap-3 rounded-md px-3 py-2",
      "text-sm font-medium text-fg-muted no-underline",
      "transition-colors duration-(--mz-motion-duration-fast) ease-standard motion-reduce:transition-none",
      "hover:bg-muted hover:text-fg",
      // The current page: stronger text on a tinted background, plus a bar on the start
      // edge so it does not rely on the background color alone.
      "aria-[current=page]:bg-muted aria-[current=page]:font-semibold aria-[current=page]:text-fg",
      "before:absolute before:inset-y-2 before:start-0 before:w-0.5 before:rounded-full before:bg-primary before:opacity-0",
      "aria-[current=page]:before:opacity-100",
      focusRing,
    ],
    // Any icon library works: an <svg> passed as `icon` gets the same size.
    icon: "inline-flex shrink-0 items-center [&_svg]:size-5 [&_svg]:shrink-0",
    label: "min-w-0 flex-1 truncate",
    footer: "mt-auto flex flex-col gap-1 border-t-(length:--mz-border-width-divider) border-border pt-2",
  },
});

const styles = sidebarVariants();

/** Lets `Sidebar.GroupLabel` register its `id` so the group can be named by it. */
const SidebarGroupLabelContext = createContext<{
  labelId: string;
  setLabelId: (id: string | undefined) => void;
} | null>(null);

export interface SidebarRootProps extends PartProps<"nav"> {
  /**
   * Accessible name of the navigation landmark. Override it to localize the text, or to
   * tell it apart from other navigation landmarks on the page.
   * @default "Main"
   */
  label?: string;
}

/**
 * The side navigation landmark: a `<nav>` named by `label`. It fills the height of its
 * container with a fixed width, and never hides itself: pick between `Sidebar` and a
 * narrow-screen navigation in the layout. `ref` and native props go to the `<nav>`.
 */
function SidebarRoot({ label = "Main", className, render, ...props }: SidebarRootProps) {
  return useRender({
    render,
    defaultTagName: "nav",
    props: { "aria-label": label, ...props, className: styles.root({ className }) },
  });
}

/** Props of `Sidebar.Header`. Renders a `<div>` by default. */
export type SidebarHeaderProps = PartProps<"div">;

/** The top of the sidebar, for the app's logo or name. */
const SidebarHeader = createPart("div", styles.header, "Sidebar.Header");

/** Props of `Sidebar.Content`. Renders a `<div>` by default. */
export type SidebarContentProps = PartProps<"div">;

/** The main area with the groups of links. Scrolls on its own when the links do not fit. */
const SidebarContent = createPart("div", styles.content, "Sidebar.Content");

/** Props of `Sidebar.Group`. Renders a `<div>` by default. */
export type SidebarGroupProps = PartProps<"div">;

/**
 * A set of related links. With a `Sidebar.GroupLabel` inside, it is announced as a group
 * named by that label.
 */
function SidebarGroup({ className, render, ...props }: SidebarGroupProps) {
  const generatedId = useId();
  const [labelId, setLabelId] = useState<string | undefined>(undefined);
  const element = useRender({
    render,
    defaultTagName: "div",
    props: {
      ...(labelId ? { role: "group", "aria-labelledby": labelId } : {}),
      ...props,
      className: styles.group({ className }),
    },
  });
  return (
    <SidebarGroupLabelContext.Provider value={{ labelId: generatedId, setLabelId }}>
      {element}
    </SidebarGroupLabelContext.Provider>
  );
}

/** Props of `Sidebar.GroupLabel`. Renders a `<div>` by default. */
export type SidebarGroupLabelProps = PartProps<"div">;

/**
 * The visible title of a `Sidebar.Group`, which also names the group for screen readers.
 * Use `render` to make it a heading (for example `render={<h2 />}`) if the page needs one.
 */
function SidebarGroupLabel({ id, className, render, ...props }: SidebarGroupLabelProps) {
  const context = useContext(SidebarGroupLabelContext);
  const labelId = id ?? context?.labelId;
  const setLabelId = context?.setLabelId;

  useLayoutEffect(() => {
    if (!setLabelId) return;
    setLabelId(labelId);
    return () => setLabelId(undefined);
  }, [labelId, setLabelId]);

  return useRender({
    render,
    defaultTagName: "div",
    props: { ...props, id: labelId, className: styles.groupLabel({ className }) },
  });
}

/** Props of `Sidebar.List`. Renders a `<ul>` by default. */
export type SidebarListProps = PartProps<"ul">;

/** The list of links, so screen readers announce how many there are. Holds `Sidebar.Item`s. */
const SidebarList = createPart("ul", styles.list, "Sidebar.List");

export interface SidebarItemProps extends PartProps<"a"> {
  /**
   * Whether the link points to the current page. Sets `aria-current="page"` and
   * highlights the link.
   * @default false
   */
  current?: boolean;
  /** An icon shown before the label, hidden from screen readers. Any icon library works. */
  icon?: ReactNode;
  /** The link's text. */
  children?: ReactNode;
  /**
   * Replaces the rendered link, keeping its styles and props. Use it for a framework's
   * link component, for example `render={<NextLink href="/reports" />}`.
   * @default <a />
   */
  render?: PartProps<"a">["render"];
}

/**
 * A link to a destination of the app, inside a list item. Place it in a `Sidebar.List`.
 * `ref`, `className`, `render` and native props go to the link, not to the `<li>`.
 */
function SidebarItem({ current = false, icon, children, className, render, ...props }: SidebarItemProps) {
  const link = useRender({
    render,
    defaultTagName: "a",
    props: {
      "aria-current": current ? "page" : undefined,
      ...props,
      className: styles.item({ className }),
      children: (
        <>
          {icon != null && (
            <span aria-hidden="true" className={styles.icon()}>
              {icon}
            </span>
          )}
          <span className={styles.label()}>{children}</span>
        </>
      ),
    },
  });
  return <li className={styles.listItem()}>{link}</li>;
}

/** Props of `Sidebar.Footer`. Renders a `<div>` by default. */
export type SidebarFooterProps = PartProps<"div">;

/** The bottom of the sidebar, below a divider, for the account or settings links. */
const SidebarFooter = createPart("div", styles.footer, "Sidebar.Footer");

/**
 * Sidebar parts. The app's main navigation on wide screens: groups of links with icons,
 * and the current page marked with `aria-current="page"`.
 *
 * ```tsx
 * <Sidebar.Root>
 *   <Sidebar.Header>Acme</Sidebar.Header>
 *   <Sidebar.Content>
 *     <Sidebar.Group>
 *       <Sidebar.GroupLabel>Finance</Sidebar.GroupLabel>
 *       <Sidebar.List>
 *         <Sidebar.Item href="/" icon={<House />} current>Overview</Sidebar.Item>
 *         <Sidebar.Item href="/reports" icon={<ChartPie />}>Reports</Sidebar.Item>
 *       </Sidebar.List>
 *     </Sidebar.Group>
 *   </Sidebar.Content>
 *   <Sidebar.Footer>
 *     <Sidebar.List>
 *       <Sidebar.Item href="/settings" icon={<Settings />}>Settings</Sidebar.Item>
 *     </Sidebar.List>
 *   </Sidebar.Footer>
 * </Sidebar.Root>
 * ```
 */
export const Sidebar = {
  Root: SidebarRoot,
  Header: SidebarHeader,
  Content: SidebarContent,
  Group: SidebarGroup,
  GroupLabel: SidebarGroupLabel,
  List: SidebarList,
  Item: SidebarItem,
  Footer: SidebarFooter,
};
