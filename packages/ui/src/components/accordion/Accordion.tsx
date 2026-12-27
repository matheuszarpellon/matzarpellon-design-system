"use client";

import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { tv } from "tailwind-variants";
import { focusRing } from "../control/focusRing";

const accordionVariants = tv({
  slots: {
    root: "flex w-full flex-col",
    item: "border-b-(length:--mz-border-width-divider) border-border",
    header: "m-0 flex",
    trigger: [
      "flex flex-1 cursor-pointer items-center justify-between gap-4 rounded-sm py-4 text-start",
      "text-sm font-medium text-fg",
      "not-data-disabled:hover:underline underline-offset-2",
      "data-disabled:cursor-not-allowed data-disabled:opacity-50",
      focusRing,
    ],
    // Any icon library works: an <svg> passed as `icon` gets the same size and rotation.
    icon: [
      "inline-flex shrink-0 items-center text-fg-muted [&_svg]:size-4",
      "transition-transform duration-(--mz-motion-duration-fast) ease-standard motion-reduce:transition-none",
      "group-data-panel-open/trigger:rotate-180",
    ],
    // Base UI measures the content and exposes its height, so the panel can animate
    // from and to zero with CSS only.
    panel: [
      "h-(--accordion-panel-height) overflow-hidden text-sm text-fg",
      "transition-[height] duration-(--mz-motion-duration-normal) ease-standard motion-reduce:transition-none",
      "data-starting-style:h-0 data-ending-style:h-0",
    ],
    content: "pb-4",
  },
});

const styles = accordionVariants();

export interface AccordionRootProps
  extends Omit<BaseAccordion.Root.Props, "className" | "orientation" | "loopFocus"> {
  /** The values of the open items, for a controlled accordion. Pair it with `onValueChange`. */
  value?: BaseAccordion.Root.Props["value"];
  /** The values of the items that start open, for an uncontrolled accordion. */
  defaultValue?: BaseAccordion.Root.Props["defaultValue"];
  /** Called with the values of the open items when one opens or closes. */
  onValueChange?: BaseAccordion.Root.Props["onValueChange"];
  /**
   * Whether several items can be open at the same time. Otherwise opening one closes the others.
   * @default false
   */
  multiple?: boolean;
  /**
   * Whether every item ignores user interaction.
   * @default false
   */
  disabled?: boolean;
  /**
   * Lets the browser's find in page search the closed panels and open the one that
   * matches.
   * @default false
   */
  hiddenUntilFound?: boolean;
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * A stack of sections that open and close to show their content. Works controlled
 * (`value` + `onValueChange`) or uncontrolled (`defaultValue`). `ref` and native props
 * go to the `<div>`.
 */
function AccordionRoot({ className, ...props }: AccordionRootProps) {
  return <BaseAccordion.Root {...props} className={styles.root({ className })} />;
}

export interface AccordionItemProps extends Omit<BaseAccordion.Item.Props, "className"> {
  /** The value that identifies the item in `value` and `defaultValue`. Generated when omitted. */
  value?: BaseAccordion.Item.Props["value"];
  /**
   * Whether the item ignores user interaction.
   * @default false
   */
  disabled?: boolean;
  /** Extra classes, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/** One section: a `Accordion.Trigger` and its `Accordion.Panel`, with a line under it. */
function AccordionItem({ className, ...props }: AccordionItemProps) {
  return <BaseAccordion.Item {...props} className={styles.item({ className })} />;
}

export interface AccordionTriggerProps extends Omit<BaseAccordion.Trigger.Props, "className"> {
  /**
   * The heading level that wraps the trigger. An accordion cannot know where it sits in
   * the page outline, so pick the level that fits.
   * @default 3
   */
  level?: 2 | 3 | 4 | 5 | 6;
  /**
   * The mark at the end of the trigger, rotated when the item is open.
   * @default a chevron icon from lucide-react
   */
  icon?: ReactNode;
  /** Extra classes for the button, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * The button that opens and closes the item, inside a heading. It is announced with
 * its expanded state and controls the panel. Enter and Space toggle it; Tab moves to
 * the next trigger. `ref` and native props go to the `<button>`.
 */
function AccordionTrigger({ level = 3, icon, className, children, ...props }: AccordionTriggerProps) {
  const Heading = `h${level}` as const;
  return (
    <BaseAccordion.Header render={<Heading />} className={styles.header()}>
      <BaseAccordion.Trigger {...props} className={styles.trigger({ className: ["group/trigger", className] })}>
        {children}
        <span aria-hidden="true" className={styles.icon()}>
          {icon ?? <ChevronDown />}
        </span>
      </BaseAccordion.Trigger>
    </BaseAccordion.Header>
  );
}

export interface AccordionPanelProps extends Omit<BaseAccordion.Panel.Props, "className"> {
  /**
   * Whether to keep the panel in the DOM while it is closed.
   * @default false
   */
  keepMounted?: boolean;
  /** Extra classes for the content, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * The content of the item, a region named by its trigger. It slides open and closed
 * with CSS, and not at all when the user prefers reduced motion. `ref` and native
 * props go to the panel.
 */
function AccordionPanel({ className, children, ...props }: AccordionPanelProps) {
  return (
    <BaseAccordion.Panel {...props} className={styles.panel()}>
      <div className={styles.content({ className })}>{children}</div>
    </BaseAccordion.Panel>
  );
}

/**
 * Accordion parts.
 *
 * ```tsx
 * <Accordion.Root>
 *   <Accordion.Item value="shipping">
 *     <Accordion.Trigger>Shipping</Accordion.Trigger>
 *     <Accordion.Panel>Orders ship in two days.</Accordion.Panel>
 *   </Accordion.Item>
 * </Accordion.Root>
 * ```
 */
export const Accordion = {
  Root: AccordionRoot,
  Item: AccordionItem,
  Trigger: AccordionTrigger,
  Panel: AccordionPanel,
};
