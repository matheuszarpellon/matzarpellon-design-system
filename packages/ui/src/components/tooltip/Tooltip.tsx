"use client";

import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { createContext, useContext, useId, useState } from "react";
import { tv } from "tailwind-variants";
import { overlayLayer, overlayMotion, overlayPositionerDefaults } from "../overlay/overlay";

const tooltipVariants = tv({
  slots: {
    positioner: overlayLayer.tooltip,
    popup: [
      "max-w-xs rounded-md bg-inverse px-2 py-1 text-xs text-fg-inverse shadow-md",
      overlayMotion({ kind: "pop", speed: "fast" }),
    ],
  },
});

const styles = tooltipVariants();

interface TooltipContextValue {
  open: boolean;
  contentId: string;
}

const TooltipContext = createContext<TooltipContextValue | null>(null);

function useTooltipContext(part: string) {
  const context = useContext(TooltipContext);
  if (context == null) {
    throw new Error(`Tooltip.${part} must be used inside a Tooltip.Root.`);
  }
  return context;
}

export interface TooltipProviderProps extends BaseTooltip.Provider.Props {
  /**
   * How long to wait, in milliseconds, before opening a tooltip on hover. Focus opens it
   * right away. Once one tooltip is open, the others in the same provider open instantly.
   * @default 600
   */
  delay?: number;
  /**
   * How long to wait, in milliseconds, before closing a tooltip.
   * @default 0
   */
  closeDelay?: number;
}

/**
 * Shares the open and close delays between the tooltips inside it, so moving the
 * pointer from one trigger to the next opens the next tooltip instantly. Wrap the app
 * (or a toolbar) in one provider.
 */
function TooltipProvider(props: TooltipProviderProps) {
  return <BaseTooltip.Provider {...props} />;
}

export interface TooltipRootProps extends BaseTooltip.Root.Props {
  /** Whether the tooltip is open, for a controlled tooltip. Pair it with `onOpenChange`. */
  open?: boolean;
  /**
   * Whether the tooltip starts open, for an uncontrolled tooltip.
   * @default false
   */
  defaultOpen?: boolean;
  /** Called when the tooltip opens or closes, with the reason in `eventDetails.reason`. */
  onOpenChange?: BaseTooltip.Root.Props["onOpenChange"];
  /**
   * Keeps the tooltip from opening.
   * @default false
   */
  disabled?: boolean;
}

/**
 * Groups a `Tooltip.Trigger` and its `Tooltip.Content`. Opens on hover (after the
 * `Provider` delay) and on keyboard focus, and closes on Escape, on blur and when the
 * pointer leaves. While open, the content describes the trigger (`aria-describedby`).
 *
 * A tooltip is a supplementary hint: it is not shown on touch devices, so never put
 * information only there, and give icon-only triggers their own `aria-label`.
 *
 * ```tsx
 * <Tooltip.Provider>
 *   <Tooltip.Root>
 *     <Tooltip.Trigger render={<Button>Save</Button>} />
 *     <Tooltip.Content>Saves your changes</Tooltip.Content>
 *   </Tooltip.Root>
 * </Tooltip.Provider>
 * ```
 */
function TooltipRoot({ open: openProp, defaultOpen = false, onOpenChange, ...props }: TooltipRootProps) {
  const contentId = useId();
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const open = openProp ?? uncontrolledOpen;

  return (
    <TooltipContext.Provider value={{ open, contentId }}>
      <BaseTooltip.Root
        open={openProp}
        defaultOpen={defaultOpen}
        onOpenChange={(nextOpen, eventDetails) => {
          setUncontrolledOpen(nextOpen);
          onOpenChange?.(nextOpen, eventDetails);
        }}
        {...props}
      />
    </TooltipContext.Provider>
  );
}

export interface TooltipTriggerProps extends BaseTooltip.Trigger.Props {
  /**
   * The element that opens the tooltip. Pass a design system component to keep its
   * style and semantics, for example `render={<Button>Save</Button>}`. Renders a plain
   * `<button>` when omitted.
   */
  render?: BaseTooltip.Trigger.Props["render"];
  /**
   * How long to wait, in milliseconds, before opening on hover. Overrides the `Provider`.
   * @default 600
   */
  delay?: number;
  /**
   * Whether clicking the trigger closes the tooltip.
   * @default true
   */
  closeOnClick?: boolean;
}

/**
 * The element the tooltip is attached to. It must be focusable, so keyboard users can
 * open the tooltip too: to explain why a `Button` is disabled, give it
 * `focusableWhenDisabled`. `ref` and native props go to the rendered element.
 */
function TooltipTrigger({ "aria-describedby": describedBy, ...props }: TooltipTriggerProps) {
  const { open, contentId } = useTooltipContext("Trigger");
  const description = [describedBy, open ? contentId : undefined].filter(Boolean).join(" ");

  return <BaseTooltip.Trigger aria-describedby={description || undefined} {...props} />;
}

export interface TooltipContentProps
  extends Omit<BaseTooltip.Popup.Props, "className" | "id">,
    Pick<
      BaseTooltip.Positioner.Props,
      "side" | "align" | "sideOffset" | "alignOffset" | "collisionPadding" | "collisionAvoidance"
    > {
  /**
   * Which side of the trigger to show the tooltip on. Flips to the opposite side when
   * it does not fit in the viewport.
   * @default "top"
   */
  side?: BaseTooltip.Positioner.Props["side"];
  /**
   * How to align the tooltip along the trigger.
   * @default "center"
   */
  align?: BaseTooltip.Positioner.Props["align"];
  /**
   * Gap between the trigger and the tooltip, in pixels.
   * @default 8
   */
  sideOffset?: BaseTooltip.Positioner.Props["sideOffset"];
  /**
   * The element to render the tooltip into.
   * @default document.body
   */
  container?: BaseTooltip.Portal.Props["container"];
  /** Extra classes for the tooltip bubble, merged with the default classes (consumer wins on conflicts). */
  className?: string;
}

/**
 * The tooltip bubble, rendered in a portal above the page (tooltip z-index token) and
 * positioned against the trigger. Animates in and out with CSS, and not at all when the
 * user prefers reduced motion. `ref`, `className` and native props go to the bubble
 * (a `<div role="tooltip">`); its `id` is managed so the trigger can reference it.
 */
function TooltipContent({
  side,
  align,
  sideOffset,
  alignOffset,
  collisionPadding,
  collisionAvoidance,
  container,
  className,
  ...props
}: TooltipContentProps) {
  const { contentId } = useTooltipContext("Content");

  return (
    <BaseTooltip.Portal container={container}>
      <BaseTooltip.Positioner
        {...overlayPositionerDefaults}
        {...definedProps({ side, align, sideOffset, alignOffset, collisionPadding, collisionAvoidance })}
        className={styles.positioner()}
      >
        <BaseTooltip.Popup role="tooltip" {...props} id={contentId} className={styles.popup({ className })} />
      </BaseTooltip.Positioner>
    </BaseTooltip.Portal>
  );
}

/** Drops `undefined` values, so they do not override the positioner defaults. */
function definedProps<T extends object>(values: T): Partial<T> {
  return Object.fromEntries(Object.entries(values).filter(([, value]) => value !== undefined)) as Partial<T>;
}

/**
 * A short hint about an element, shown on hover and on keyboard focus.
 * Compose `Tooltip.Provider`, `Tooltip.Root`, `Tooltip.Trigger` and `Tooltip.Content`.
 */
export const Tooltip = {
  Provider: TooltipProvider,
  Root: TooltipRoot,
  Trigger: TooltipTrigger,
  Content: TooltipContent,
};
