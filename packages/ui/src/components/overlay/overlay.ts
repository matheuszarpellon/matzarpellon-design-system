import { tv, type VariantProps } from "tailwind-variants";
import { withoutUndefined } from "../../utils/withoutUndefined";

/**
 * Shared building blocks for every overlay (Tooltip, Popover, Dialog, AlertDialog, Drawer,
 * DropdownMenu, Select, Combobox, Toast).
 * Each overlay wraps the Base UI `Portal` + `Positioner` + `Popup` parts and takes
 * three things from here, so they look and behave the same way (ADR 0017):
 *
 * - **Layer**: the stacking order, from the `--mz-z-index-*` tokens (`overlayLayer`).
 * - **Motion**: the enter and exit animation, CSS only, driven by the Base UI
 *   `data-starting-style` / `data-ending-style` attributes and the motion tokens
 *   (`overlayMotion`).
 * - **Positioning**: the defaults for anchored popups, such as the gap to the trigger
 *   and the collision handling that flips the side when it does not fit
 *   (`overlayPositionerProps`, `splitOverlayPositionProps`).
 *
 * Lists of choices inside an overlay (DropdownMenu, Select, Combobox) also share their panel,
 * item, group label and separator styles (`overlayList`).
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
 *   Base UI sets on anchored popups. For Tooltip, Popover, DropdownMenu and Select.
 * - `zoom`: fades and scales from the popup's center. For popups that are not anchored
 *   to a trigger but appear in place (Dialog, AlertDialog).
 * - `fade`: fades only. For backdrops and for popups that should not grow (Toast). Drawer
 *   panels add their own slide from the edge on top of it.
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
      zoom: "data-starting-style:scale-95 data-ending-style:scale-95",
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

/** The positioning props every anchored overlay forwards to its Base UI `Positioner`. */
const overlayPositionKeys = [
  "side",
  "align",
  "sideOffset",
  "alignOffset",
  "collisionPadding",
  "collisionAvoidance",
] as const;

/**
 * The names of the positioning props an anchored overlay takes on its `Content` part.
 * Pick them from the Base UI positioner props:
 * `Pick<BaseMenu.Positioner.Props, OverlayPositionKey>`.
 */
export type OverlayPositionKey = (typeof overlayPositionKeys)[number];

/**
 * Splits a `Content` part's props into the positioning props (for the `Positioner`)
 * and the rest (for the `Popup`).
 *
 * ```tsx
 * const [position, popupProps] = splitOverlayPositionProps(props);
 * ```
 */
export function splitOverlayPositionProps<Props extends object>(
  props: Props,
): [Pick<Props, Extract<keyof Props, OverlayPositionKey>>, Omit<Props, OverlayPositionKey>] {
  const position: Record<string, unknown> = {};
  const rest: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if ((overlayPositionKeys as readonly string[]).includes(key)) position[key] = value;
    else rest[key] = value;
  }
  return [
    position as Pick<Props, Extract<keyof Props, OverlayPositionKey>>,
    rest as Omit<Props, OverlayPositionKey>,
  ];
}

/**
 * Default props for a Base UI `Positioner` (Tooltip, Popover, Menu, Select):
 *
 * - `sideOffset`: the gap between the trigger and the popup, in pixels. It matches the
 *   spacing scale (`2` × the 4px base unit).
 * - `collisionPadding`: the space kept from the viewport edge, same value.
 * - `collisionAvoidance`: flips to the opposite side when the popup does not fit on the
 *   requested one, and shifts it along the trigger to keep it in view.
 *
 * Overlays apply them through `overlayPositionerProps`.
 */
export const overlayPositionerDefaults = {
  sideOffset: 8,
  collisionPadding: 8,
  collisionAvoidance: { side: "flip", align: "shift" },
} as const;

/**
 * The props for a Base UI `Positioner`, from the lowest priority to the highest:
 * `overlayPositionerDefaults`, then the overlay's own defaults (for example
 * `{ side: "bottom", align: "start" }` for a menu), then the consumer's props. An
 * `undefined` consumer prop keeps the default, so an overlay can pass its props through
 * without checking each one.
 *
 * ```tsx
 * <BaseMenu.Positioner {...overlayPositionerProps(position, { side: "bottom", align: "start" })} />
 * ```
 */
export function overlayPositionerProps<T extends object>(consumerProps: T, componentDefaults: Partial<T> = {}) {
  return { ...overlayPositionerDefaults, ...componentDefaults, ...withoutUndefined(consumerProps) };
}

/**
 * The shared look of a list of choices in an overlay (DropdownMenu, Select): the popup panel,
 * the items (highlighted by the keyboard or the pointer, and disabled), the group
 * labels and the separators. Each component extends it, adding classes to these slots
 * (tailwind-variants merges a slot's classes) and its own slots on top.
 *
 * ```tsx
 * const menu = tv({ extend: overlayList, slots: { shortcut: "…" } });
 * ```
 */
export const overlayList = tv({
  slots: {
    popup: "rounded-md border-(length:--mz-border-width-default) border-border bg-surface-raised text-sm text-fg shadow-md outline-none",
    item: [
      "flex items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none select-none",
      "data-highlighted:bg-muted",
      "data-disabled:cursor-not-allowed data-disabled:text-fg-disabled",
    ],
    // Any icon library works: every <svg> inside gets the same size.
    icon: "inline-flex shrink-0 items-center [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
    groupLabel: "px-2 py-1.5 text-xs font-medium text-fg-muted",
    separator: "-mx-1 my-1 h-px bg-border",
  },
});
