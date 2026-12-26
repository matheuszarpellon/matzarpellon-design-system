import { tv, type VariantProps } from "tailwind-variants";

/**
 * Shared building blocks for every overlay (Tooltip, Dialog, DropdownMenu, Select, Toast).
 * Each overlay wraps the Base UI `Portal` + `Positioner` + `Popup` parts and takes
 * three things from here, so they look and behave the same way (ADR 0017):
 *
 * - **Layer**: the stacking order, from the `--mz-z-index-*` tokens (`overlayLayer`).
 * - **Motion**: the enter and exit animation, CSS only, driven by the Base UI
 *   `data-starting-style` / `data-ending-style` attributes and the motion tokens
 *   (`overlayMotion`).
 * - **Positioning**: the defaults for anchored popups, such as the gap to the trigger
 *   and the collision handling that flips the side when it does not fit
 *   (`overlayPositionerDefaults`).
 */

/**
 * The kinds of overlay, one per `--mz-z-index-*` token. A later kind stacks above an
 * earlier one: a tooltip shows above a dialog, and a toast above a dropdown.
 */
export type OverlayLayer = "dropdown" | "overlay" | "modal" | "popover" | "toast" | "tooltip";

/**
 * The z-index class of each overlay kind. Put it on the outermost positioned element
 * of the overlay (the Base UI `Positioner`, or the `Backdrop` and `Popup` of a modal).
 * Tailwind has no z-index utilities for the tokens, so the class reads the variable.
 *
 * ```tsx
 * <BaseTooltip.Positioner className={overlayLayer.tooltip} />
 * ```
 */
export const overlayLayer = {
  dropdown: "z-(--mz-z-index-dropdown)",
  overlay: "z-(--mz-z-index-overlay)",
  modal: "z-(--mz-z-index-modal)",
  popover: "z-(--mz-z-index-popover)",
  toast: "z-(--mz-z-index-toast)",
  tooltip: "z-(--mz-z-index-tooltip)",
} as const satisfies Record<OverlayLayer, string>;

/**
 * The enter and exit animation of an overlay popup. Base UI adds `data-starting-style`
 * on the first frame after opening and `data-ending-style` while closing, and waits for
 * the transition to end before unmounting, so the popup only needs a transition from
 * and to the hidden state.
 *
 * - `pop` (default): fades and scales from the trigger, using the `--transform-origin`
 *   Base UI sets on anchored popups. For Tooltip, DropdownMenu and Select.
 * - `fade`: fades only. For backdrops and popups that are not anchored (Dialog, Toast).
 *
 * `speed` picks the motion duration token. The animation is turned off when the user
 * prefers reduced motion, and when Base UI marks the change as instant (`data-instant`,
 * for example when moving between tooltips of the same `Provider`).
 *
 * ```tsx
 * <BaseTooltip.Popup className={overlayMotion({ className: "…" })} />
 * ```
 */
export const overlayMotion = tv({
  base: [
    "transition-[opacity,scale] ease-enter data-ending-style:ease-exit",
    "data-starting-style:opacity-0 data-ending-style:opacity-0",
    "data-instant:transition-none motion-reduce:transition-none",
  ],
  variants: {
    kind: {
      pop: "origin-(--transform-origin) data-starting-style:scale-95 data-ending-style:scale-95",
      fade: "",
    },
    speed: {
      fast: "duration-(--mz-motion-duration-fast)",
      normal: "duration-(--mz-motion-duration-normal)",
      slow: "duration-(--mz-motion-duration-slow)",
    },
  },
  defaultVariants: {
    kind: "pop",
    speed: "normal",
  },
});

export type OverlayMotionProps = VariantProps<typeof overlayMotion>;

/**
 * Default props for a Base UI `Positioner` (Tooltip, Popover, Menu, Select):
 *
 * - `sideOffset`: the gap between the trigger and the popup, in pixels. It matches the
 *   spacing scale (`2` × the 4px base unit).
 * - `collisionPadding`: the space kept from the viewport edge, same value.
 * - `collisionAvoidance`: flips to the opposite side when the popup does not fit on the
 *   requested one, and shifts it along the trigger to keep it in view.
 *
 * Overlays apply them through `overlayPositionerProps`, which lets the consumer's props
 * override any of them.
 */
export const overlayPositionerDefaults = {
  sideOffset: 8,
  collisionPadding: 8,
  collisionAvoidance: { side: "flip", align: "shift" },
} as const;

/**
 * The props for a Base UI `Positioner`: `overlayPositionerDefaults`, overridden by the
 * consumer's positioning props. An `undefined` prop keeps the default, so an overlay can
 * pass its props through without checking each one.
 *
 * ```tsx
 * <BaseTooltip.Positioner {...overlayPositionerProps({ side, sideOffset, align })} />
 * ```
 */
export function overlayPositionerProps<T extends object>(consumerProps: T) {
  const defined = Object.fromEntries(
    Object.entries(consumerProps).filter(([, value]) => value !== undefined),
  ) as Partial<T>;
  return { ...overlayPositionerDefaults, ...defined };
}
