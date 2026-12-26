"use client";

import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { tv } from "tailwind-variants";

/** The same focus ring as the Button and the form controls. */
const focusRing =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus";

const tabsVariants = tv({
  slots: {
    root: "flex flex-col gap-4",
    list: "relative flex items-center gap-1 border-b border-border",
    tab: [
      "inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md px-3",
      "text-sm font-medium whitespace-nowrap text-fg-muted select-none transition-colors",
      "not-data-disabled:hover:text-fg data-active:text-fg",
      "data-disabled:cursor-not-allowed data-disabled:opacity-50",
      "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
      focusRing,
    ],
    // Base UI measures the active tab and exposes its position as CSS variables.
    indicator: [
      "pointer-events-none absolute -bottom-px left-(--active-tab-left) h-0.5 w-(--active-tab-width) rounded-full bg-primary",
      "transition-[left,width] duration-(--mz-motion-duration-fast) ease-standard motion-reduce:transition-none",
    ],
    panel: ["text-sm text-fg", focusRing],
  },
});

const styles = tabsVariants();

export interface TabsRootProps extends Omit<BaseTabs.Root.Props, "className" | "orientation"> {
  /**
   * The value of the active tab. Use with `onValueChange` to control the tabs.
   * `null` leaves no tab active.
   */
  value?: BaseTabs.Root.Props["value"];
  /**
   * The value of the tab that starts active, when the tabs are not controlled.
   * @default 0
   */
  defaultValue?: BaseTabs.Root.Props["defaultValue"];
  /** Called with the new value when the user activates another tab. */
  onValueChange?: BaseTabs.Root.Props["onValueChange"];
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * Groups the tab list and the panels. Works controlled (`value` + `onValueChange`)
 * or uncontrolled (`defaultValue`). Horizontal only.
 */
function TabsRoot({ className, ...props }: TabsRootProps) {
  return <BaseTabs.Root className={styles.root({ className })} {...props} orientation="horizontal" />;
}

export interface TabsListProps extends Omit<BaseTabs.List.Props, "className"> {
  /**
   * Whether moving focus with the arrow keys also activates the tab. Otherwise the
   * focused tab is activated with Enter or Space.
   * @default false
   */
  activateOnFocus?: boolean;
  /**
   * Whether the arrow keys wrap from the last tab to the first and back.
   * @default true
   */
  loopFocus?: boolean;
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

type ListKeyboardEvent = Parameters<NonNullable<BaseTabs.List.Props["onKeyDownCapture"]>>[0];

/**
 * The row of tabs, announced as a tablist. ArrowLeft and ArrowRight move between the
 * enabled tabs, Home and End jump to the first and last. Name it with `aria-label`
 * (or `aria-labelledby`) when the page has more than one set of tabs.
 */
function TabsList({ className, loopFocus = true, onKeyDownCapture, ...props }: TabsListProps) {
  /*
   * Base UI keeps disabled tabs focusable (with `aria-disabled`) and lands on them with
   * the arrow keys. The design system skips them instead, so the list moves focus itself.
   * Focusing a tab lets Base UI update the roving `tabindex` (and activate the tab
   * when `activateOnFocus` is set).
   */
  function handleKeyDownCapture(event: ListKeyboardEvent) {
    onKeyDownCapture?.(event);
    if (event.defaultPrevented) return;

    const list = event.currentTarget;
    const tabs = Array.from(list.querySelectorAll<HTMLElement>('[role="tab"]')).filter(
      (tab) => tab.closest('[role="tablist"]') === list,
    );
    const current = tabs.indexOf(event.target as HTMLElement);
    if (current === -1) return;

    const enabled = tabs.filter((tab) => tab.getAttribute("aria-disabled") !== "true");
    const rtl = getComputedStyle(list).direction === "rtl";
    let next: HTMLElement | undefined;

    if (event.key === "Home") {
      next = enabled[0];
    } else if (event.key === "End") {
      next = enabled.at(-1);
    } else if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      const step = (event.key === "ArrowRight") !== rtl ? 1 : -1;
      for (let offset = 1; offset < tabs.length; offset++) {
        let index = current + step * offset;
        if (loopFocus) index = (index + tabs.length) % tabs.length;
        const candidate = tabs[index];
        if (!candidate) break;
        if (enabled.includes(candidate)) {
          next = candidate;
          break;
        }
      }
    } else {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    next?.focus();
  }

  return (
    <BaseTabs.List
      className={styles.list({ className })}
      loopFocus={loopFocus}
      onKeyDownCapture={handleKeyDownCapture}
      {...props}
    />
  );
}

export interface TabsTabProps extends Omit<BaseTabs.Tab.Props, "className"> {
  /** The value that links the tab to the `Tabs.Panel` with the same `value`. */
  value: BaseTabs.Tab.Props["value"];
  /**
   * Whether the tab ignores user interaction. Disabled tabs are skipped by the arrow keys.
   * @default false
   */
  disabled?: boolean;
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/** A tab, announced with its selected state. Its text names the linked panel. */
function TabsTab({ className, ...props }: TabsTabProps) {
  return <BaseTabs.Tab className={styles.tab({ className })} {...props} />;
}

export interface TabsIndicatorProps extends Omit<BaseTabs.Indicator.Props, "className"> {
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * Optional line under the active tab. Place it inside `Tabs.List`; it slides to the
 * new tab with a short transition, which is turned off under "reduce motion".
 */
function TabsIndicator({ className, ...props }: TabsIndicatorProps) {
  return <BaseTabs.Indicator className={styles.indicator({ className })} {...props} />;
}

export interface TabsPanelProps extends Omit<BaseTabs.Panel.Props, "className"> {
  /** The value of the `Tabs.Tab` that shows this panel. */
  value: BaseTabs.Panel.Props["value"];
  /**
   * Whether to keep the panel in the DOM while it is hidden.
   * @default false
   */
  keepMounted?: boolean;
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/** The content of a tab, announced as a tabpanel named by its tab. Tab moves focus into it. */
function TabsPanel({ className, ...props }: TabsPanelProps) {
  return <BaseTabs.Panel className={styles.panel({ className })} {...props} />;
}

/**
 * Tabs parts. Each `Tabs.Tab` shows the `Tabs.Panel` with the same `value`.
 * `ref`, `className` and native props go to each part's element.
 *
 * ```tsx
 * <Tabs.Root defaultValue="overview">
 *   <Tabs.List aria-label="Project">
 *     <Tabs.Tab value="overview">Overview</Tabs.Tab>
 *     <Tabs.Tab value="activity">Activity</Tabs.Tab>
 *     <Tabs.Indicator />
 *   </Tabs.List>
 *   <Tabs.Panel value="overview">…</Tabs.Panel>
 *   <Tabs.Panel value="activity">…</Tabs.Panel>
 * </Tabs.Root>
 * ```
 */
export const Tabs = {
  Root: TabsRoot,
  List: TabsList,
  Tab: TabsTab,
  Indicator: TabsIndicator,
  Panel: TabsPanel,
};
