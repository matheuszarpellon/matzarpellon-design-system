"use client";

import { useRender } from "@base-ui/react/use-render";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, GripVertical } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { focusRing } from "../control/focusRing";
import { IconButton, type IconButtonProps } from "../icon-button/IconButton";
import type { PartProps } from "../../utils/createPart";

/** How far, in pixels, the pointer must move before a press on the handle turns into a drag (mouse) or a scroll (touch). */
const MOVE_TOLERANCE = 6;

/** The value that identifies an item: usually its id. */
export type SortableListValue = string | number;

/** How the order changed. `cancel` is the Escape key during a drag, which puts the items back. */
export type SortableListChangeReason = "drag" | "button" | "keyboard" | "cancel";

/** Details passed with every change of order. */
export interface SortableListChangeDetails<Value extends SortableListValue = SortableListValue> {
  /** The item that moved. */
  item: Value;
  /** Its position before this change, starting at 0. */
  from: number;
  /** Its position after this change, starting at 0. */
  to: number;
  /** What moved it. */
  reason: SortableListChangeReason;
}

/** Details passed when a new order is final: after a button or key press, or when a drag ends. */
export interface SortableListCommitDetails<Value extends SortableListValue = SortableListValue> {
  /** The item that moved. */
  item: Value;
  /** Its position before the move (for a drag, where the drag started), starting at 0. */
  from: number;
  /** Its final position, starting at 0. */
  to: number;
  /** What moved it. */
  reason: Exclude<SortableListChangeReason, "cancel">;
}

/** The control that keeps the focus after a move: a move button or the handle. */
type FocusTarget = "previous" | "next" | "handle";

const sortableListVariants = tv({
  slots: {
    root: "m-0 list-none p-0",
    item: [
      "relative min-w-0",
      "transition-[opacity,box-shadow] duration-(--mz-motion-duration-fast) ease-standard motion-reduce:transition-none",
      "data-dragging:z-10 data-dragging:opacity-60",
    ],
    handle: [
      "inline-flex shrink-0 cursor-grab items-center justify-center rounded-md text-fg-muted select-none",
      "transition-colors not-disabled:hover:bg-muted not-disabled:hover:text-fg active:cursor-grabbing",
      // Long-press on iOS would open the callout menu for the element instead of starting the drag.
      "[-webkit-touch-callout:none]",
      "disabled:cursor-not-allowed disabled:opacity-50",
      "[&_svg]:pointer-events-none [&_svg]:shrink-0",
      focusRing,
    ],
    moveButtons: "inline-flex shrink-0 items-center gap-1",
    // Mirrors the left and right chevrons in right-to-left text, where "previous" is on the right.
    moveIcon: "inline-flex rtl:-scale-x-100",
  },
  variants: {
    layout: {
      list: { root: "flex flex-col gap-2" },
      grid: { root: "grid grid-cols-2 gap-3" },
    },
    size: {
      sm: { handle: "size-8 [&_svg]:size-4" },
      md: { handle: "size-10 [&_svg]:size-5" },
      touch: { handle: "size-11 [&_svg]:size-5" },
    },
    // Without the touch delay the drag starts as soon as a finger moves, so the handle cannot scroll the page.
    immediateTouch: {
      true: { handle: "touch-none" },
    },
  },
  defaultVariants: {
    layout: "list",
    size: "md",
  },
});

const styles = sortableListVariants();

type Layout = NonNullable<VariantProps<typeof sortableListVariants>["layout"]>;

interface SortableListContextValue {
  values: readonly SortableListValue[];
  layout: Layout;
  disabled: boolean;
  touchDelay: number;
  draggingValue: SortableListValue | null;
  instructionsId: string;
  registerItem: (value: SortableListValue, element: HTMLElement | null) => void;
  registerLabel: (value: SortableListValue, label: string | null) => void;
  move: (item: SortableListValue, to: number, reason: "button" | "keyboard", focus: FocusTarget) => void;
  startDrag: (event: PointerEvent<HTMLElement>, item: SortableListValue) => void;
}

const SortableListContext = createContext<SortableListContextValue | null>(null);

function useSortableListContext(part: string) {
  const context = useContext(SortableListContext);
  if (context == null) throw new Error(`SortableList.${part} must be used inside a SortableList.Root.`);
  return context;
}

interface SortableListItemContextValue {
  value: SortableListValue;
  label: string;
  index: number;
}

const SortableListItemContext = createContext<SortableListItemContextValue | null>(null);

function useSortableListItemContext(part: string) {
  const context = useContext(SortableListItemContext);
  if (context == null) throw new Error(`SortableList.${part} must be used inside a SortableList.Item.`);
  return context;
}

/** `list` with the item at `from` moved to `to`. */
function moveItem<Value>(list: readonly Value[], from: number, to: number): Value[] {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item as Value);
  return next;
}

export interface SortableListRootProps<Value extends SortableListValue = SortableListValue>
  extends Omit<PartProps<"ul">, "defaultValue" | "onChange"> {
  /**
   * The values of the items (usually their ids), in the order shown. The list is always controlled: render the
   * `SortableList.Item` elements in this order and update it in `onValueChange`.
   */
  value: readonly Value[];
  /**
   * Called with the new order every time it changes: on each step of a drag (so the items follow the pointer),
   * after a move button or key press, and when Escape cancels a drag.
   */
  onValueChange: (value: Value[], details: SortableListChangeDetails<Value>) => void;
  /**
   * Called once a new order is final: after a move button or key press, and when a drag ends somewhere other
   * than where it started. Save the order here.
   */
  onValueCommitted?: (value: Value[], details: SortableListCommitDetails<Value>) => void;
  /**
   * How the items are laid out: `list` stacks them (moves go up and down), `grid` puts them in columns (moves go
   * left and right, in reading order). Change the columns of the grid with `className`, for example
   * `grid-cols-3`.
   * @default "list"
   */
  layout?: Layout;
  /**
   * How long, in milliseconds, a finger must hold the handle before the drag starts. Until then the page scrolls
   * as usual, so a handle under the finger does not get in the way of scrolling. With `0` the drag starts at
   * once, and the handle cannot scroll the page. A mouse always starts the drag as soon as it moves.
   * @default 250
   */
  touchDelay?: number;
  /**
   * Whether the order is locked: handles and move buttons are disabled.
   * @default false
   */
  disabled?: boolean;
  /**
   * What screen readers announce after an item moves. Override it to localize the text.
   * @default (label, position, total) => `${label}: position ${position} of ${total}`
   */
  getAnnouncement?: (label: string, position: number, total: number) => string;
  /**
   * How to use a focused handle, read by screen readers as its description. Override it to localize the text.
   * @default "Use the arrow keys to move it. Home and End move it to the start or the end."
   */
  instructions?: string;
}

/**
 * A list whose items the user can put in another order: by dragging an item by its `SortableList.Handle`, with
 * a mouse or with a finger (holding it for a moment first, so it does not fight the scroll), and with the
 * keyboard, through the handle's arrow keys or the `SortableList.MoveButtons` of each item. Each move is
 * announced to screen readers, and the focus follows the item that moved.
 *
 * Renders a `<ul>`; `ref` and native props go to it. Name it with `aria-label` or `aria-labelledby`.
 *
 * ```tsx
 * const [photos, setPhotos] = useState(["a", "b", "c"]);
 *
 * <SortableList.Root aria-label="Photos" value={photos} onValueChange={setPhotos}>
 *   {photos.map((id, index) => (
 *     <SortableList.Item key={id} value={id} label={`Photo ${index + 1}`}>
 *       <SortableList.Handle />
 *       …
 *       <SortableList.MoveButtons />
 *     </SortableList.Item>
 *   ))}
 * </SortableList.Root>
 * ```
 */
function SortableListRoot<Value extends SortableListValue>({
  value,
  onValueChange,
  onValueCommitted,
  layout = "list",
  touchDelay = 250,
  disabled = false,
  getAnnouncement = (label, position, total) => `${label}: position ${position} of ${total}`,
  instructions = "Use the arrow keys to move it. Home and End move it to the start or the end.",
  className,
  render,
  ref,
  children,
  ...props
}: SortableListRootProps<Value>) {
  const rootRef = useRef<HTMLUListElement>(null);
  const instructionsId = useId();
  const [announcement, setAnnouncement] = useState("");
  const [draggingValue, setDraggingValue] = useState<SortableListValue | null>(null);
  const items = useRef(new Map<SortableListValue, HTMLElement>());
  const labels = useRef(new Map<SortableListValue, string>());
  const pendingFocus = useRef<{ item: SortableListValue; target: FocusTarget } | null>(null);
  const stopDrag = useRef<(() => void) | null>(null);
  /** True while a finger drags: the page must not scroll then. */
  const touchDragging = useRef(false);

  // The pointer listeners outlive the render that added them, so they read the latest props from here.
  const latest = useRef({ value, onValueChange, onValueCommitted, getAnnouncement });
  useLayoutEffect(() => {
    latest.current = { value, onValueChange, onValueCommitted, getAnnouncement };
  });

  const registerItem = useCallback((item: SortableListValue, element: HTMLElement | null) => {
    if (element) items.current.set(item, element);
    else items.current.delete(item);
  }, []);

  const registerLabel = useCallback((item: SortableListValue, label: string | null) => {
    if (label === null) labels.current.delete(item);
    else labels.current.set(item, label);
  }, []);

  const announce = (item: SortableListValue, to: number, total: number) => {
    const label = labels.current.get(item) ?? String(item);
    setAnnouncement(latest.current.getAnnouncement(label, to + 1, total));
  };

  /**
   * Moving an item moves its element in the page, and the browser drops the focus from it. Once the new order is
   * rendered, the focus goes back to the same control of the same item; at the ends, where that move button is
   * now disabled, to the other one.
   */
  useLayoutEffect(() => {
    const pending = pendingFocus.current;
    if (!pending) return;
    pendingFocus.current = null;
    // Announced only now, so a label that depends on the position (such as "Photo 2") is already the new one.
    announce(pending.item, latest.current.value.indexOf(pending.item as Value), latest.current.value.length);
    const element = items.current.get(pending.item);
    if (!element) return;
    const find = (target: FocusTarget) =>
      element.querySelector<HTMLButtonElement>(`[data-sortable-control="${target}"]`);
    const same = find(pending.target);
    if (same && !same.disabled) return same.focus();
    const other = find(pending.target === "previous" ? "next" : "previous");
    if (other && !other.disabled) other.focus();
  }, [value]);

  const move = (item: SortableListValue, to: number, reason: "button" | "keyboard", focus: FocusTarget) => {
    const current = latest.current.value;
    const from = current.indexOf(item as Value);
    if (from < 0 || to < 0 || to >= current.length || to === from) return;
    const next = moveItem(current, from, to);
    pendingFocus.current = { item, target: focus };
    latest.current.onValueChange(next, { item: item as Value, from, to, reason });
    latest.current.onValueCommitted?.(next, { item: item as Value, from, to, reason });
  };

  /** Where the pointer would put the dragged item, or -1 when it is not over a place in the list. */
  const dropIndex = (dragged: SortableListValue, clientX: number, clientY: number) => {
    const order = latest.current.value;
    const rects = order.map((item) => items.current.get(item)?.getBoundingClientRect());
    if (layout === "list") {
      // Past how many of the other items' middles the pointer has gone: this also works in the gaps.
      return order.filter((item, index) => {
        const rect = rects[index];
        return item !== dragged && rect != null && clientY > rect.top + rect.height / 2;
      }).length;
    }
    return rects.findIndex(
      (rect) =>
        rect != null && clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom,
    );
  };

  /**
   * The drag follows the pointer on the window, not on the handle: each move re-orders the elements, and the
   * handle would lose the pointer. A mouse starts dragging after moving a little; a finger after holding still
   * for `touchDelay`, and moving before that is a scroll.
   */
  const startDrag = (event: PointerEvent<HTMLElement>, item: SortableListValue) => {
    if (disabled || !event.isPrimary || event.button !== 0 || latest.current.value.length < 2) return;
    stopDrag.current?.();
    const { pointerId, clientX, clientY } = event;
    const touch = event.pointerType !== "mouse";
    // A mouse press on the handle must not start selecting the text around it.
    if (!touch) event.preventDefault();
    const initial = latest.current.value;
    const controller = new AbortController();
    const options = { signal: controller.signal };
    let dragging = false;

    const begin = () => {
      dragging = true;
      touchDragging.current = touch;
      setDraggingValue(item);
    };
    const timer = touch && touchDelay > 0 ? window.setTimeout(begin, touchDelay) : undefined;
    if (touch && touchDelay <= 0) begin();

    const stop = () => {
      window.clearTimeout(timer);
      controller.abort();
      touchDragging.current = false;
      stopDrag.current = null;
      setDraggingValue(null);
    };
    stopDrag.current = stop;

    const finish = () => {
      stop();
      if (!dragging) return;
      const order = latest.current.value;
      const from = initial.indexOf(item as Value);
      const to = order.indexOf(item as Value);
      if (from === to || to < 0) return;
      announce(item, to, order.length);
      latest.current.onValueCommitted?.([...order], { item: item as Value, from, to, reason: "drag" });
    };

    window.addEventListener(
      "pointermove",
      (moveEvent) => {
        if (moveEvent.pointerId !== pointerId) return;
        if (!dragging) {
          if (Math.hypot(moveEvent.clientX - clientX, moveEvent.clientY - clientY) < MOVE_TOLERANCE) return;
          // A finger that moves before the delay is scrolling the page.
          if (touch) return stop();
          begin();
        }
        const current = latest.current.value;
        const from = current.indexOf(item as Value);
        const to = dropIndex(item, moveEvent.clientX, moveEvent.clientY);
        if (from < 0 || to < 0 || to === from) return;
        latest.current.onValueChange(moveItem(current, from, to), { item: item as Value, from, to, reason: "drag" });
      },
      options,
    );
    window.addEventListener(
      "pointerup",
      (upEvent) => {
        if (upEvent.pointerId === pointerId) finish();
      },
      options,
    );
    window.addEventListener(
      "pointercancel",
      (cancelEvent) => {
        if (cancelEvent.pointerId === pointerId) finish();
      },
      options,
    );
    // Escape puts the items back where they were before the drag.
    window.addEventListener(
      "keydown",
      (keyEvent) => {
        if (keyEvent.key !== "Escape" || !dragging) return;
        keyEvent.preventDefault();
        stop();
        const current = latest.current.value;
        const from = current.indexOf(item as Value);
        const to = initial.indexOf(item as Value);
        if (from !== to) latest.current.onValueChange([...initial], { item: item as Value, from, to, reason: "cancel" });
      },
      options,
    );
    // Holding a finger down opens the context menu on some phones; during the hold it would cover the drag.
    if (touch) window.addEventListener("contextmenu", (menuEvent) => menuEvent.preventDefault(), options);
  };

  useEffect(() => () => stopDrag.current?.(), []);

  /*
   * While a finger drags, the page does not scroll. The listener is on the list from the start: added only when
   * the finger lands, the browser has sometimes already decided to scroll and sends moves it cannot cancel.
   */
  useEffect(() => {
    const element = rootRef.current;
    if (!element) return;
    const holdScroll = (event: TouchEvent) => {
      if (touchDragging.current) event.preventDefault();
    };
    element.addEventListener("touchmove", holdScroll, { passive: false });
    return () => element.removeEventListener("touchmove", holdScroll);
  }, []);

  const context: SortableListContextValue = {
    values: value,
    layout,
    disabled,
    touchDelay,
    draggingValue,
    instructionsId,
    registerItem,
    registerLabel,
    move,
    startDrag,
  };

  const element = useRender({
    render,
    ref: ref ? [rootRef, ref] : rootRef,
    defaultTagName: "ul",
    props: {
      ...props,
      "data-layout": layout,
      className: styles.root({ layout, className }),
      children,
    },
  });

  return (
    <SortableListContext.Provider value={context}>
      {element}
      <span hidden id={instructionsId}>
        {instructions}
      </span>
      <span aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </span>
    </SortableListContext.Provider>
  );
}

export interface SortableListItemProps extends PartProps<"li"> {
  /** The value that identifies the item in the root's `value`, usually its id. */
  value: SortableListValue;
  /**
   * A short name for the item, already localized (for example "Photo 2" or the title of a banner). It goes
   * into the accessible names of the handle and the move buttons and into the announcement after a move.
   */
  label: string;
}

/**
 * One item of the list: an `<li>` with any content. While it is dragged it gets `data-dragging` (dimmed by
 * default). `ref` and native props go to the `<li>`.
 */
function SortableListItem({ value, label, className, render, ref, ...props }: SortableListItemProps) {
  const { values, draggingValue, registerItem, registerLabel } = useSortableListContext("Item");
  const index = values.indexOf(value);
  const dragging = draggingValue === value;

  // The root names the item that moved in its announcement.
  useLayoutEffect(() => {
    registerLabel(value, label);
    return () => registerLabel(value, null);
  }, [registerLabel, value, label]);

  const itemRef = useCallback(
    (element: HTMLLIElement | null) => {
      registerItem(value, element);
    },
    [registerItem, value],
  );

  const element = useRender({
    render,
    ref: ref ? [itemRef, ref] : itemRef,
    defaultTagName: "li",
    props: {
      ...props,
      "data-dragging": dragging ? "" : undefined,
      className: styles.item({ className }),
    },
  });

  return (
    <SortableListItemContext.Provider value={{ value, label, index }}>{element}</SortableListItemContext.Provider>
  );
}

export interface SortableListHandleProps extends Omit<PartProps<"button">, "children"> {
  /**
   * The accessible name of the handle. Override it to localize the text.
   * @default (label) => `Reorder ${label}`
   */
  getLabel?: (label: string) => string;
  /**
   * The icon. Any icon component works.
   * @default a grip from lucide-react
   */
  icon?: ReactNode;
  /**
   * Side of the square handle. `touch` is the 44px touch target.
   * @default "md"
   */
  size?: "sm" | "md" | "touch";
}

/**
 * The grip that drags the item, a `<button>`. Hold it and move: with a mouse the drag starts right away, with a
 * finger after holding still for the root's `touchDelay`. Focused, the arrow keys move the item one place and
 * Home and End move it to the start or the end. When the item also has `SortableList.MoveButtons`, you may take
 * the handle out of the Tab order with `tabIndex={-1}`. `ref` and native props go to the `<button>`.
 */
function SortableListHandle({
  getLabel = (label) => `Reorder ${label}`,
  icon,
  size,
  className,
  render,
  ref,
  disabled: disabledProp,
  onPointerDown,
  onKeyDown,
  ...props
}: SortableListHandleProps) {
  const { values, layout, disabled: rootDisabled, touchDelay, instructionsId, move, startDrag } =
    useSortableListContext("Handle");
  const { value, label, index } = useSortableListItemContext("Handle");
  const disabled = rootDisabled || disabledProp === true;

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented || disabled) return;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const steps: Record<string, number> = {
      ArrowUp: -1,
      ArrowDown: 1,
      ArrowLeft: rtl ? 1 : -1,
      ArrowRight: rtl ? -1 : 1,
    };
    let to: number | undefined;
    if (event.key === "Home") to = 0;
    else if (event.key === "End") to = values.length - 1;
    else if (event.key in steps) to = index + (steps[event.key] ?? 0);
    if (to === undefined) return;
    event.preventDefault();
    move(value, to, "keyboard", "handle");
  }

  return useRender({
    render,
    ref,
    defaultTagName: "button",
    props: {
      type: "button",
      "aria-label": getLabel(label),
      "aria-describedby": instructionsId,
      ...props,
      disabled,
      "data-sortable-control": "handle",
      "data-layout": layout,
      className: styles.handle({ size, immediateTouch: touchDelay <= 0, className }),
      onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
        onPointerDown?.(event);
        if (!event.defaultPrevented) startDrag(event, value);
      },
      onKeyDown: handleKeyDown,
      children: <span aria-hidden="true">{icon ?? <GripVertical />}</span>,
    },
  });
}

export interface SortableListMoveButtonsProps
  extends Omit<IconButtonProps, "label" | "icon" | "onClick" | "children" | "className"> {
  /**
   * The accessible name of the button that moves the item one place back (up in a list, left in a grid).
   * Override it to localize the text.
   * @default (label) => `Move ${label} up` in a list, `Move ${label} left` in a grid
   */
  getPreviousLabel?: (label: string) => string;
  /**
   * The accessible name of the button that moves the item one place forward (down in a list, right in a grid).
   * Override it to localize the text.
   * @default (label) => `Move ${label} down` in a list, `Move ${label} right` in a grid
   */
  getNextLabel?: (label: string) => string;
  /**
   * The icon of the "previous" button.
   * @default a chevron up (list) or left (grid) from lucide-react
   */
  previousIcon?: ReactNode;
  /**
   * The icon of the "next" button.
   * @default a chevron down (list) or right (grid) from lucide-react
   */
  nextIcon?: ReactNode;
  /** Extra classes for the wrapper of the two buttons, merged with the default classes. */
  className?: string;
}

/**
 * Two icon buttons that move the item one place back or forward: the keyboard and screen reader way to reorder,
 * and an alternative to dragging for anyone. The first item's "previous" and the last item's "next" are
 * disabled; after a move the focus stays on the button pressed (or on the other one at the ends). Secondary
 * icon buttons by default; `variant`, `size` and the other IconButton props apply to both.
 */
function SortableListMoveButtons({
  getPreviousLabel,
  getNextLabel,
  previousIcon,
  nextIcon,
  variant = "secondary",
  disabled: disabledProp,
  className,
  ...props
}: SortableListMoveButtonsProps) {
  const { values, layout, disabled: rootDisabled, move } = useSortableListContext("MoveButtons");
  const { value, label, index } = useSortableListItemContext("MoveButtons");
  const disabled = rootDisabled || disabledProp === true;
  const grid = layout === "grid";
  const previousLabel = getPreviousLabel ?? ((name: string) => `Move ${name} ${grid ? "left" : "up"}`);
  const nextLabel = getNextLabel ?? ((name: string) => `Move ${name} ${grid ? "right" : "down"}`);

  return (
    <div className={styles.moveButtons({ className })}>
      <IconButton
        {...props}
        variant={variant}
        label={previousLabel(label)}
        icon={previousIcon ?? (grid ? <span className={styles.moveIcon()}><ChevronLeft /></span> : <ChevronUp />)}
        disabled={disabled || index <= 0}
        data-sortable-control="previous"
        onClick={() => move(value, index - 1, "button", "previous")}
      />
      <IconButton
        {...props}
        variant={variant}
        label={nextLabel(label)}
        icon={nextIcon ?? (grid ? <span className={styles.moveIcon()}><ChevronRight /></span> : <ChevronDown />)}
        disabled={disabled || index >= values.length - 1}
        data-sortable-control="next"
        onClick={() => move(value, index + 1, "button", "next")}
      />
    </div>
  );
}

/**
 * Sortable list parts. A list or grid whose items the user reorders by dragging a handle (mouse or finger) or
 * with the keyboard, with each move announced to screen readers.
 */
export const SortableList = {
  Root: SortableListRoot,
  Item: SortableListItem,
  Handle: SortableListHandle,
  MoveButtons: SortableListMoveButtons,
};
