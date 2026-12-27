import type { Meta, StoryObj } from "@storybook/react-vite";
import { Trash2 } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { expect, fireEvent, fn, userEvent, waitFor } from "storybook/test";
import { reducedMotionDeclarations } from "../../test/reducedMotion";
import { IconButton } from "../icon-button/IconButton";
import { SortableList, type SortableListRootProps } from "./SortableList";

const banners = ["Summer sale", "New arrivals", "Free shipping", "Gift cards"];

const photos = [
  { id: "p1", tone: "bg-primary-subtle" },
  { id: "p2", tone: "bg-success-subtle" },
  { id: "p3", tone: "bg-warning-subtle" },
  { id: "p4", tone: "bg-danger-subtle" },
];

type ListArgs = Partial<SortableListRootProps<string>>;

/** A list of banners with a handle and move buttons on each row, as in a store's admin panel. */
function BannerList(args: ListArgs) {
  const [order, setOrder] = useState(banners);
  return (
    <SortableList.Root
      aria-label="Banners"
      {...args}
      value={order}
      onValueChange={(value, details) => {
        setOrder(value);
        args.onValueChange?.(value, details);
      }}
      className="w-md"
    >
      {order.map((title) => (
        <SortableList.Item
          key={title}
          value={title}
          label={title}
          className="flex items-center gap-2 rounded-lg border border-border bg-surface p-2"
        >
          <SortableList.Handle />
          <span data-title className="flex-1 text-sm font-medium text-fg">{title}</span>
          <SortableList.MoveButtons size="sm" />
        </SortableList.Item>
      ))}
    </SortableList.Root>
  );
}

const meta = {
  title: "Display/SortableList",
  component: SortableList.Root,
  args: {
    value: banners,
    onValueChange: fn(),
    onValueCommitted: fn(),
  },
  render: (args) => <BannerList {...(args as ListArgs)} />,
} satisfies Meta<typeof SortableList.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

function rowTexts(canvasElement: HTMLElement) {
  return Array.from(canvasElement.querySelectorAll("li")).map((item) => item.querySelector("[data-title]")?.textContent);
}

function liveRegion(canvasElement: HTMLElement) {
  return canvasElement.querySelector<HTMLElement>('[aria-live="polite"]')!;
}

/** The text color a utility class gives, read from a probe element. */
function colorOf(className: string, container: HTMLElement) {
  const probe = document.createElement("span");
  probe.className = className;
  container.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

/** Whether every shadow of the element is transparent (or there is none). */
function hasNoShadow(element: Element) {
  const shadow = getComputedStyle(element).boxShadow;
  return shadow === "none" || (shadow.match(/rgba?\([^)]*\)/g) ?? []).every((color) => /rgba\(.*,\s*0\)/.test(color));
}

function center(element: Element) {
  const rect = element.getBoundingClientRect();
  return { clientX: rect.left + rect.width / 2, clientY: rect.top + rect.height / 2 };
}

/**
 * A named list. Each row has a handle (a button that drags the row, or moves it with the arrow keys) and two
 * buttons that move it one place up or down. The first row cannot go up, and the last cannot go down.
 */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    const list = canvas.getByRole("list", { name: "Banners" });
    await expect(list.children).toHaveLength(4);
    await expect(canvas.getByRole("button", { name: "Reorder Summer sale" })).toHaveAccessibleDescription(
      "Use the arrow keys to move it. Home and End move it to the start or the end.",
    );
    await expect(canvas.getByRole("button", { name: "Move Summer sale up" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Move Gift cards down" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Move Summer sale down" })).toBeEnabled();

    // The component tokens keep the look the list had before them.
    await expect(getComputedStyle(list).rowGap).toBe("8px");
    const handle = canvas.getByRole("button", { name: "Reorder Summer sale" });
    await expect(getComputedStyle(handle).color).toBe(colorOf("text-fg-muted", canvasElement));
    const up = canvas.getByRole("button", { name: "Move Summer sale up" });
    const down = canvas.getByRole("button", { name: "Move Summer sale down" });
    await expect(getComputedStyle(down).borderTopLeftRadius).toBe("6px");
    await expect(getComputedStyle(down).borderTopWidth).toBe("1px");
    await expect(hasNoShadow(down)).toBe(true);
    await expect(getComputedStyle(up).opacity).toBe("0.5");
  },
};

/**
 * The move buttons reorder the rows. The focus stays on the button pressed, now in the row's new place; at the
 * end of the list, where that button is disabled, it goes to the other one. Each move is announced.
 */
export const MoveButtons: Story = {
  play: async ({ args, canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Move Summer sale down" }));
    await expect(rowTexts(canvasElement)).toEqual(["New arrivals", "Summer sale", "Free shipping", "Gift cards"]);
    await expect(canvas.getByRole("button", { name: "Move Summer sale down" })).toHaveFocus();
    await expect(liveRegion(canvasElement)).toHaveTextContent("Summer sale: position 2 of 4");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(
      ["New arrivals", "Summer sale", "Free shipping", "Gift cards"],
      { item: "Summer sale", from: 0, to: 1, reason: "button" },
    );
    await expect(args.onValueCommitted).toHaveBeenLastCalledWith(
      ["New arrivals", "Summer sale", "Free shipping", "Gift cards"],
      { item: "Summer sale", from: 0, to: 1, reason: "button" },
    );

    // Keep pressing with the keyboard: the focus follows the row down to the end, then moves to "up".
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard("{Enter}");
    await expect(rowTexts(canvasElement)).toEqual(["New arrivals", "Free shipping", "Gift cards", "Summer sale"]);
    await expect(canvas.getByRole("button", { name: "Move Summer sale down" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Move Summer sale up" })).toHaveFocus();
    await expect(liveRegion(canvasElement)).toHaveTextContent("Summer sale: position 4 of 4");

    await userEvent.keyboard(" ");
    await expect(rowTexts(canvasElement)).toEqual(["New arrivals", "Free shipping", "Summer sale", "Gift cards"]);
    await expect(canvas.getByRole("button", { name: "Move Summer sale up" })).toHaveFocus();
  },
};

/** Tab reaches the handle, then the move buttons of each row, in order. */
export const KeyboardNavigation: Story = {
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Reorder Summer sale" })).toHaveFocus();
    // The disabled "up" of the first row is skipped.
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Move Summer sale down" })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Reorder New arrivals" })).toHaveFocus();
  },
};

/**
 * On a focused handle, the arrow keys move the row one place and Home and End move it to the start or the end.
 * The focus stays on the handle.
 */
export const HandleKeys: Story = {
  play: async ({ args, canvas, canvasElement }) => {
    const handle = canvas.getByRole("button", { name: "Reorder Summer sale" });
    handle.focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(rowTexts(canvasElement)[1]).toBe("Summer sale");
    await expect(canvas.getByRole("button", { name: "Reorder Summer sale" })).toHaveFocus();
    await expect(args.onValueCommitted).toHaveBeenLastCalledWith(expect.any(Array), {
      item: "Summer sale",
      from: 0,
      to: 1,
      reason: "keyboard",
    });

    await userEvent.keyboard("{End}");
    await expect(rowTexts(canvasElement)[3]).toBe("Summer sale");
    await expect(canvas.getByRole("button", { name: "Reorder Summer sale" })).toHaveFocus();
    await expect(liveRegion(canvasElement)).toHaveTextContent("Summer sale: position 4 of 4");

    await userEvent.keyboard("{ArrowUp}");
    await expect(rowTexts(canvasElement)[2]).toBe("Summer sale");
    await userEvent.keyboard("{Home}");
    await expect(rowTexts(canvasElement)).toEqual(banners);
    await expect(canvas.getByRole("button", { name: "Reorder Summer sale" })).toHaveFocus();
  },
};

/**
 * Dragging the handle with a mouse: the row follows the pointer (`onValueChange` on each step) and the final
 * order is committed and announced once the button is released.
 */
export const MouseDrag: Story = {
  play: async ({ args, canvas, canvasElement }) => {
    const handle = canvas.getByRole("button", { name: "Reorder Summer sale" });
    const start = center(handle);
    const pointer = { pointerId: 1, isPrimary: true, button: 0, pointerType: "mouse" };
    fireEvent.pointerDown(handle, { ...pointer, ...start });
    const target = center(canvasElement.querySelectorAll("li")[2]!);
    fireEvent.pointerMove(window, { ...pointer, clientX: start.clientX, clientY: target.clientY + 4 });

    await waitFor(() => expect(rowTexts(canvasElement)[2]).toBe("Summer sale"));
    await expect(canvasElement.querySelectorAll("li")[2]).toHaveAttribute("data-dragging");
    await waitFor(() => expect(getComputedStyle(canvasElement.querySelectorAll("li")[2]!).opacity).toBe("0.6"));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(expect.any(Array), {
      item: "Summer sale",
      from: 0,
      to: 2,
      reason: "drag",
    });
    await expect(args.onValueCommitted).not.toHaveBeenCalled();

    fireEvent.pointerUp(window, { ...pointer, clientX: start.clientX, clientY: target.clientY + 4 });
    await waitFor(() => expect(canvasElement.querySelector("[data-dragging]")).toBeNull());
    await expect(args.onValueCommitted).toHaveBeenCalledExactlyOnceWith(
      ["New arrivals", "Free shipping", "Summer sale", "Gift cards"],
      { item: "Summer sale", from: 0, to: 2, reason: "drag" },
    );
    await expect(liveRegion(canvasElement)).toHaveTextContent("Summer sale: position 3 of 4");
  },
};

/** Escape during a drag puts the rows back where they were, and nothing is committed. */
export const CancelDrag: Story = {
  play: async ({ args, canvas, canvasElement }) => {
    const handle = canvas.getByRole("button", { name: "Reorder Summer sale" });
    const start = center(handle);
    const pointer = { pointerId: 1, isPrimary: true, button: 0, pointerType: "mouse" };
    fireEvent.pointerDown(handle, { ...pointer, ...start });
    const last = center(canvasElement.querySelectorAll("li")[3]!);
    fireEvent.pointerMove(window, { ...pointer, clientX: start.clientX, clientY: last.clientY + 4 });
    await waitFor(() => expect(rowTexts(canvasElement)[3]).toBe("Summer sale"));

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(rowTexts(canvasElement)).toEqual(banners));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(banners, {
      item: "Summer sale",
      from: 3,
      to: 0,
      reason: "cancel",
    });
    fireEvent.pointerUp(window, { ...pointer, ...start });
    await expect(args.onValueCommitted).not.toHaveBeenCalled();
  },
};

/**
 * With a finger, the drag starts only after holding the handle still for `touchDelay` milliseconds. A finger
 * that moves before that is scrolling the page, and the order does not change.
 */
export const TouchHold: Story = {
  args: { touchDelay: 150 },
  play: async ({ args, canvas, canvasElement }) => {
    const pointer = { pointerId: 2, isPrimary: true, button: 0, pointerType: "touch" };
    const handle = canvas.getByRole("button", { name: "Reorder Summer sale" });
    const start = center(handle);
    const third = center(canvasElement.querySelectorAll("li")[2]!);

    // Moving at once: a scroll, not a drag.
    fireEvent.pointerDown(handle, { ...pointer, ...start });
    fireEvent.pointerMove(window, { ...pointer, clientX: start.clientX, clientY: third.clientY + 4 });
    fireEvent.pointerUp(window, { ...pointer, clientX: start.clientX, clientY: third.clientY + 4 });
    await expect(rowTexts(canvasElement)).toEqual(banners);
    await expect(args.onValueChange).not.toHaveBeenCalled();

    // Holding first: a drag.
    fireEvent.pointerDown(handle, { ...pointer, ...start });
    await new Promise((resolve) => setTimeout(resolve, 250));
    await waitFor(() => expect(canvasElement.querySelector("li")).toHaveAttribute("data-dragging"));
    fireEvent.pointerMove(window, { ...pointer, clientX: start.clientX, clientY: third.clientY + 4 });
    fireEvent.pointerUp(window, { ...pointer, clientX: start.clientX, clientY: third.clientY + 4 });
    await waitFor(() => expect(rowTexts(canvasElement)[2]).toBe("Summer sale"));
    await expect(args.onValueCommitted).toHaveBeenCalledOnce();
  },
};

/**
 * `layout="grid"` puts the items in columns (two by default; change them with `className`). The move buttons go
 * left and right, in reading order, as in a product's photos where the first one is the cover.
 */
export const Grid: Story = {
  render: function Render(args) {
    const [order, setOrder] = useState(photos.map((photo) => photo.id));
    return (
      <SortableList.Root
        aria-label="Product photos"
        {...(args as ListArgs)}
        layout="grid"
        value={order}
        onValueChange={(value, details) => {
          setOrder(value);
          args.onValueChange(value, details);
        }}
        getAnnouncement={(label, position, total) =>
          `${label}: position ${position} of ${total}${position === 1 ? ", now the cover" : ""}`
        }
        className="w-md"
      >
        {order.map((id, index) => {
          const photo = photos.find((item) => item.id === id)!;
          return (
            <SortableList.Item key={id} value={id} label={`Photo ${id.slice(1)}`} className="flex flex-col gap-2">
              <div className={`relative flex aspect-square items-center justify-center rounded-lg ${photo.tone}`}>
                <span className="text-sm font-medium text-fg">
                  {index === 0 ? "Cover" : `Photo ${id.slice(1)}`}
                </span>
                <SortableList.Handle size="touch" className="absolute right-1 bottom-1" />
              </div>
              <SortableList.MoveButtons size="touch" />
            </SortableList.Item>
          );
        })}
      </SortableList.Root>
    );
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("list", { name: "Product photos" })).toHaveAttribute("data-layout", "grid");
    await expect(getComputedStyle(canvas.getByRole("list", { name: "Product photos" })).rowGap).toBe("12px");
    await expect(canvas.getByRole("button", { name: "Move Photo 1 left" })).toBeDisabled();

    await userEvent.click(canvas.getByRole("button", { name: "Move Photo 2 left" }));
    await expect(canvas.getByRole("button", { name: "Move Photo 2 right" })).toHaveFocus();
    await expect(liveRegion(canvasElement)).toHaveTextContent("Photo 2: position 1 of 4, now the cover");
    await expect(canvasElement.querySelector("li")).toHaveTextContent("Cover");

    // In a grid the handle also takes left and right.
    canvas.getByRole("button", { name: "Reorder Photo 4" }).focus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(canvasElement.querySelectorAll("li")[2]).toHaveTextContent("Photo 4");
    await expect(canvas.getByRole("button", { name: "Reorder Photo 4" })).toHaveFocus();

    // Dragging over another item takes its place.
    const handle = canvas.getByRole("button", { name: "Reorder Photo 4" });
    const pointer = { pointerId: 1, isPrimary: true, button: 0, pointerType: "mouse" };
    fireEvent.pointerDown(handle, { ...pointer, ...center(handle) });
    const first = center(canvasElement.querySelector("li")!);
    fireEvent.pointerMove(window, { ...pointer, ...first });
    fireEvent.pointerUp(window, { ...pointer, ...first });
    await waitFor(() => expect(canvasElement.querySelector("li")).toHaveTextContent("Photo 4"));
  },
};

/** Every text read by screen readers can be replaced, for example to localize the list to Portuguese. */
export const Localized: Story = {
  render: function Render(args) {
    const [order, setOrder] = useState(["Promoção de verão", "Novidades"]);
    return (
      <SortableList.Root
        aria-label="Banners"
        {...(args as ListArgs)}
        value={order}
        onValueChange={setOrder}
        getAnnouncement={(label, position, total) => `${label}: agora na posição ${position} de ${total}.`}
        instructions="Use as setas para mover. Home e End levam ao começo ou ao fim."
        className="w-md"
      >
        {order.map((title) => (
          <SortableList.Item
            key={title}
            value={title}
            label={title}
            className="flex items-center gap-2 rounded-lg border border-border bg-surface p-2"
          >
            <SortableList.Handle getLabel={(label) => `Arrastar ${label}`} />
            <span className="flex-1 text-sm text-fg">{title}</span>
            <SortableList.MoveButtons
              size="sm"
              getPreviousLabel={(label) => `Subir ${label}`}
              getNextLabel={(label) => `Descer ${label}`}
            />
          </SortableList.Item>
        ))}
      </SortableList.Root>
    );
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("button", { name: "Arrastar Novidades" })).toHaveAccessibleDescription(
      "Use as setas para mover. Home e End levam ao começo ou ao fim.",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Subir Novidades" }));
    await expect(liveRegion(canvasElement)).toHaveTextContent("Novidades: agora na posição 1 de 2.");
    await expect(canvas.getByRole("button", { name: "Descer Novidades" })).toHaveFocus();
  },
};

/** `disabled` locks the order: handles and move buttons are disabled and dragging does nothing. */
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ args, canvas, canvasElement }) => {
    for (const button of canvas.getAllByRole("button")) await expect(button).toBeDisabled();
    const handle = canvas.getByRole("button", { name: "Reorder Summer sale" });
    const pointer = { pointerId: 1, isPrimary: true, button: 0, pointerType: "mouse" };
    fireEvent.pointerDown(handle, { ...pointer, ...center(handle) });
    fireEvent.pointerMove(window, { ...pointer, ...center(canvasElement.querySelectorAll("li")[3]!) });
    fireEvent.pointerUp(window, { ...pointer });
    await expect(rowTexts(canvasElement)).toEqual(banners);
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

/** The dimming of the dragged item is a transition, turned off when the user prefers reduced motion. */
export const ReducedMotion: Story = {
  play: async ({ canvasElement }) => {
    const item = canvasElement.querySelector("li")!;
    await expect(getComputedStyle(item).transitionProperty).toContain("opacity");
    await expect(reducedMotionDeclarations(item)["transition-property"]).toBe("none");
  },
};

/**
 * A decorative handle (`decorative`) is only a grip for the mouse and the finger: a `<span>` hidden from screen
 * readers and out of the Tab order, with no hover background. The move buttons stay, and they are the keyboard
 * and screen reader way to reorder. `size="slim"` makes it a narrow strip as tall as the row.
 */
export const DecorativeHandle: Story = {
  render: function Render(args) {
    const [order, setOrder] = useState(banners);
    return (
      <SortableList.Root
        aria-label="Banners"
        {...(args as ListArgs)}
        value={order}
        onValueChange={(value, details) => {
          setOrder(value);
          args.onValueChange(value, details);
        }}
        className="w-md"
      >
        {order.map((title) => (
          <SortableList.Item
            key={title}
            value={title}
            label={title}
            className="flex items-center gap-2 rounded-lg border border-border bg-surface p-2"
          >
            <SortableList.Handle decorative size="slim" />
            <span data-title className="flex-1 text-sm font-medium text-fg">
              {title}
            </span>
            <SortableList.MoveButtons size="sm" />
          </SortableList.Item>
        ))}
      </SortableList.Root>
    );
  },
  play: async ({ args, canvas, canvasElement }) => {
    // No handle in the accessibility tree: only the move buttons.
    await expect(canvas.queryByRole("button", { name: /^Reorder/ })).toBeNull();
    const grip = canvasElement.querySelector<HTMLElement>("li [data-sortable-control='handle']")!;
    await expect(grip.tagName).toBe("SPAN");
    await expect(grip).toHaveAttribute("aria-hidden", "true");
    await expect(grip).not.toHaveAttribute("tabindex");
    await expect(getComputedStyle(grip).width).toBe("24px");
    await expect(grip.getBoundingClientRect().height).toBe(grip.closest("li")!.querySelector("button")!.getBoundingClientRect().height);

    // Tab goes straight to the move buttons, which still reorder and keep the focus.
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Move Summer sale down" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(rowTexts(canvasElement)[1]).toBe("Summer sale");
    await expect(canvas.getByRole("button", { name: "Move Summer sale down" })).toHaveFocus();
    await expect(liveRegion(canvasElement)).toHaveTextContent("Summer sale: position 2 of 4");

    // The grip drags with the mouse.
    const pointer = { pointerId: 1, isPrimary: true, button: 0, pointerType: "mouse" };
    const firstGrip = canvasElement.querySelector<HTMLElement>("li [data-sortable-control='handle']")!;
    const start = center(firstGrip);
    fireEvent.pointerDown(firstGrip, { ...pointer, ...start });
    const last = center(canvasElement.querySelectorAll("li")[3]!);
    fireEvent.pointerMove(window, { ...pointer, clientX: start.clientX, clientY: last.clientY + 4 });
    fireEvent.pointerUp(window, { ...pointer, clientX: start.clientX, clientY: last.clientY + 4 });
    await waitFor(() => expect(rowTexts(canvasElement)[3]).toBe("New arrivals"));
    await expect(args.onValueCommitted).toHaveBeenLastCalledWith(expect.any(Array), {
      item: "New arrivals",
      from: 0,
      to: 3,
      reason: "drag",
    });
  },
};

/** The photos grid, as in a product form: the whole photo drags, and the move buttons share a row with "Delete". */
function PhotoGrid(args: ListArgs) {
  const [order, setOrder] = useState(photos.map((photo) => photo.id));
  return (
    <SortableList.Root
      aria-label="Product photos"
      {...args}
      layout="grid"
      dragFrom="item"
      value={order}
      onValueChange={(value, details) => {
        setOrder(value);
        args.onValueChange?.(value, details);
      }}
      className="w-md"
    >
      {order.map((id) => {
        const photo = photos.find((item) => item.id === id)!;
        return (
          <SortableList.Item key={id} value={id} label={`Photo ${id.slice(1)}`} className="flex flex-col gap-2">
            <div
              data-photo={id}
              className={`flex aspect-square items-center justify-center rounded-lg ${photo.tone}`}
            >
              <span className="text-sm font-medium text-fg">Photo {id.slice(1)}</span>
            </div>
            <div className="flex gap-1">
              <SortableList.MoveButtons size="touch" stretch />
              <IconButton
                variant="secondary"
                size="touch"
                label={`Delete Photo ${id.slice(1)}`}
                icon={<Trash2 />}
                className="flex-1"
                onClick={() => setOrder((current) => current.filter((item) => item !== id))}
              />
            </div>
          </SortableList.Item>
        );
      })}
    </SortableList.Root>
  );
}

/**
 * With `dragFrom="item"`, the whole item drags: a mouse after moving a few pixels, a finger after holding still
 * for `touchDelay` (moving sooner scrolls the page). Presses on the buttons inside keep their own behavior. With
 * `stretch`, the move buttons grow to share the row.
 */
export const DragFromItem: Story = {
  args: { touchDelay: 150 },
  render: (args) => <PhotoGrid {...(args as ListArgs)} />,
  play: async ({ args, canvas, canvasElement }) => {
    const photoOrder = () => Array.from(canvasElement.querySelectorAll("[data-photo]")).map((el) => el.getAttribute("data-photo"));
    const mouse = { pointerId: 1, isPrimary: true, button: 0, pointerType: "mouse" };
    const first = canvasElement.querySelector<HTMLElement>("[data-photo='p1']")!;
    const start = center(first);

    // A mouse press that barely moves is not a drag.
    fireEvent.pointerDown(first, { ...mouse, ...start });
    fireEvent.pointerMove(window, { ...mouse, clientX: start.clientX + 2, clientY: start.clientY });
    await expect(canvasElement.querySelector("[data-dragging]")).toBeNull();
    fireEvent.pointerUp(window, { ...mouse, ...start });
    await expect(args.onValueChange).not.toHaveBeenCalled();

    // Moving further drags the photo onto another one's place.
    fireEvent.pointerDown(first, { ...mouse, ...start });
    const third = center(canvasElement.querySelector("[data-photo='p3']")!);
    fireEvent.pointerMove(window, { ...mouse, ...third });
    await waitFor(() => expect(photoOrder()[2]).toBe("p1"));
    fireEvent.pointerUp(window, { ...mouse, ...third });
    await expect(args.onValueCommitted).toHaveBeenLastCalledWith(["p2", "p3", "p1", "p4"], {
      item: "p1",
      from: 0,
      to: 2,
      reason: "drag",
    });

    // A press on a button inside the item does not start a drag, and the button still works.
    const deleteButton = canvas.getByRole("button", { name: "Delete Photo 4" });
    fireEvent.pointerDown(deleteButton, { ...mouse, ...center(deleteButton) });
    fireEvent.pointerMove(window, { ...mouse, ...center(canvasElement.querySelector("[data-photo='p2']")!) });
    await expect(canvasElement.querySelector("[data-dragging]")).toBeNull();
    fireEvent.pointerUp(window, { ...mouse });
    await userEvent.click(canvas.getByRole("button", { name: "Move Photo 1 right" }));
    await expect(photoOrder()).toEqual(["p2", "p3", "p4", "p1"]);
    await expect(canvas.getByRole("button", { name: "Move Photo 1 left" })).toHaveFocus();

    // A finger that moves at once scrolls; one that holds still drags.
    const touch = { pointerId: 2, isPrimary: true, button: 0, pointerType: "touch" };
    const second = canvasElement.querySelector<HTMLElement>("[data-photo='p2']")!;
    const target = center(canvasElement.querySelector("[data-photo='p4']")!);
    fireEvent.pointerDown(second, { ...touch, ...center(second) });
    fireEvent.pointerMove(window, { ...touch, ...target });
    fireEvent.pointerUp(window, { ...touch, ...target });
    await expect(photoOrder()[0]).toBe("p2");
    fireEvent.pointerDown(second, { ...touch, ...center(second) });
    await new Promise((resolve) => setTimeout(resolve, 250));
    await waitFor(() => expect(second.closest("li")).toHaveAttribute("data-dragging"));
    fireEvent.pointerMove(window, { ...touch, ...target });
    fireEvent.pointerUp(window, { ...touch, ...target });
    await waitFor(() => expect(photoOrder()[2]).toBe("p2"));

    // The stretched move buttons share the row with "Delete" in equal parts.
    const row = canvas.getByRole("button", { name: "Delete Photo 2" }).parentElement!;
    const widths = Array.from(row.querySelectorAll("button")).map((button) => Math.round(button.getBoundingClientRect().width));
    await expect(new Set(widths).size).toBe(1);
  },
};

/**
 * A theme gives the move buttons their own look with the `--mz-sortable-list-*` tokens, without `className`: here
 * a flat, thick-bordered style next to buttons that have a hard shadow, a wider gap and a lighter dimming while
 * dragging. The theme sets them on `:root` and the mode selectors; this story sets them on a wrapper.
 */
export const ThemedTokens: Story = {
  render: (args) => (
    <div
      style={
        {
          "--mz-button-shadow": "4px 4px 0 var(--mz-color-fg-default)",
          "--mz-sortable-list-list-gap": "calc(var(--mz-spacing-base) * 3)",
          "--mz-sortable-list-dragging-opacity": "0.7",
          "--mz-sortable-list-handle-color": "var(--mz-color-fg-default)",
          "--mz-sortable-list-move-button-radius": "0.625rem",
          "--mz-sortable-list-move-button-border-width": "3px",
          "--mz-sortable-list-move-button-shadow": "0 0 transparent",
          "--mz-sortable-list-move-button-active-shadow": "0 0 transparent",
          "--mz-sortable-list-move-button-disabled-opacity": "0.4",
        } as CSSProperties
      }
    >
      <BannerList {...(args as ListArgs)} />
      <IconButton variant="secondary" label="Delete" icon={<Trash2 />} className="mt-4" />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const list = canvas.getByRole("list", { name: "Banners" });
    await expect(getComputedStyle(list).rowGap).toBe("12px");
    const up = canvas.getByRole("button", { name: "Move Summer sale up" });
    const down = canvas.getByRole("button", { name: "Move Summer sale down" });
    await expect(getComputedStyle(down).borderTopLeftRadius).toBe("10px");
    await expect(getComputedStyle(down).borderTopWidth).toBe("3px");
    await expect(hasNoShadow(down)).toBe(true);
    // The other buttons keep the theme's shadow.
    await expect(hasNoShadow(canvas.getByRole("button", { name: "Delete" }))).toBe(false);
    await expect(getComputedStyle(up).opacity).toBe("0.4");
    await expect(getComputedStyle(canvas.getByRole("button", { name: "Reorder Summer sale" })).color).toBe(
      colorOf("text-fg", canvasElement),
    );

    const handle = canvas.getByRole("button", { name: "Reorder Summer sale" });
    const pointer = { pointerId: 1, isPrimary: true, button: 0, pointerType: "mouse" };
    const start = center(handle);
    fireEvent.pointerDown(handle, { ...pointer, ...start });
    fireEvent.pointerMove(window, { ...pointer, clientX: start.clientX, clientY: start.clientY + 10 });
    const item = await waitFor(() => {
      const dragged = canvasElement.querySelector<HTMLElement>("[data-dragging]");
      expect(dragged).not.toBeNull();
      return dragged!;
    });
    await waitFor(() => expect(getComputedStyle(item).opacity).toBe("0.7"));
    fireEvent.pointerUp(window, { ...pointer, ...start });
  },
};

/**
 * Unset, the move buttons follow the Button tokens wherever they are set, also in a theme applied only to an
 * area of the page: here a class-like wrapper with rounder buttons, thicker borders and a shadow.
 */
export const FollowsButtonTokens: Story = {
  render: (args) => (
    <div
      style={
        {
          "--mz-button-radius": "var(--mz-radius-2xl)",
          "--mz-border-width-control": "3px",
          "--mz-button-shadow": "4px 4px 0 var(--mz-color-fg-default)",
        } as CSSProperties
      }
    >
      <BannerList {...(args as ListArgs)} />
    </div>
  ),
  play: async ({ canvas }) => {
    const down = canvas.getByRole("button", { name: "Move Summer sale down" });
    await expect(getComputedStyle(down).borderTopLeftRadius).toBe("16px");
    await expect(getComputedStyle(down).borderTopWidth).toBe("3px");
    await expect(hasNoShadow(down)).toBe(false);
  },
};

/** `variant="ghost"` move buttons stay borderless: the border width only applies to the outlined variants. */
export const GhostMoveButtons: Story = {
  render: function Render(args) {
    const [order, setOrder] = useState(banners.slice(0, 2));
    return (
      <SortableList.Root aria-label="Banners" {...(args as ListArgs)} value={order} onValueChange={setOrder} className="w-md">
        {order.map((title) => (
          <SortableList.Item key={title} value={title} label={title} className="flex items-center gap-2">
            <span className="flex-1 text-sm text-fg">{title}</span>
            <SortableList.MoveButtons size="sm" variant="ghost" />
          </SortableList.Item>
        ))}
      </SortableList.Root>
    );
  },
  play: async ({ canvas }) => {
    await expect(getComputedStyle(canvas.getByRole("button", { name: "Move Summer sale down" })).borderTopWidth).toBe("0px");
  },
};

/** One handle of each size, in a list of four banners (the decorative `slim` one is found by its data attribute). */
function HandleSizes({ className, style }: { className?: string; style?: CSSProperties }) {
  const sizes = ["sm", "md", "touch", "slim"] as const;
  return (
    <div className={className} style={style}>
      <SortableList.Root aria-label="Banners" value={banners} onValueChange={() => {}} className="w-md">
        {banners.map((title, index) => (
          <SortableList.Item
            key={title}
            value={title}
            label={title}
            className="flex items-center gap-2 rounded-lg border border-border bg-surface p-2"
          >
            {sizes[index] === "slim" ? (
              <SortableList.Handle decorative size="slim" />
            ) : (
              <SortableList.Handle size={sizes[index]} />
            )}
            <span data-title className="flex-1 text-sm font-medium text-fg">
              {title}
            </span>
            <SortableList.MoveButtons size="sm" />
          </SortableList.Item>
        ))}
      </SortableList.Root>
    </div>
  );
}

function handleBoxes(canvasElement: HTMLElement) {
  return Array.from(canvasElement.querySelectorAll<HTMLElement>("li [data-sortable-control='handle']")).map((handle) => {
    const rect = handle.getBoundingClientRect();
    return [rect.width, rect.height];
  });
}

/**
 * Sem tema, as alças têm os tamanhos de sempre: `sm` 32px, `md` 40px, `touch` 44px e a `slim` com 24px de largura,
 * da altura da linha.
 */
export const HandleSizesDefault: Story = {
  render: () => <HandleSizes />,
  play: async ({ canvasElement }) => {
    const [sm, md, touch, slim] = handleBoxes(canvasElement);
    await expect(sm).toEqual([32, 32]);
    await expect(md).toEqual([40, 40]);
    await expect(touch).toEqual([44, 44]);
    await expect(slim![0]).toBe(24);
  },
};

/**
 * O tema muda o tamanho de cada alça com os tokens opcionais `--mz-sortable-list-handle-size-sm`, `-md` e `-touch`
 * (o lado do quadrado) e `--mz-sortable-list-handle-width-slim` (a largura da faixa): aqui, uma faixa de 20px e uma
 * alça `md` de 36px. As outras ficam como estão.
 */
export const ThemedHandleSize: Story = {
  render: () => (
    <HandleSizes
      style={{ "--mz-sortable-list-handle-width-slim": "1.25rem", "--mz-sortable-list-handle-size-md": "2.25rem" } as CSSProperties}
    />
  ),
  play: async ({ canvasElement }) => {
    const [sm, md, touch, slim] = handleBoxes(canvasElement);
    await expect(sm).toEqual([32, 32]);
    await expect(md).toEqual([36, 36]);
    await expect(touch).toEqual([44, 44]);
    await expect(slim![0]).toBe(20);
  },
};

/**
 * Um tema aplicado numa classe de uma área que muda só a unidade da grade (`--mz-spacing-base`, de 4px para 5px):
 * sem os tokens de tamanho, as alças acompanham a área, porque a reserva é lida na própria alça.
 */
export const HandleSizeAreaTheme: Story = {
  render: () => (
    <>
      <style>{`.sortable-list-area-grid { --mz-spacing-base: 0.3125rem; }`}</style>
      <HandleSizes className="sortable-list-area-grid" />
    </>
  ),
  play: async ({ canvasElement }) => {
    const [sm, md, touch, slim] = handleBoxes(canvasElement);
    await expect(sm).toEqual([40, 40]);
    await expect(md).toEqual([50, 50]);
    await expect(touch).toEqual([55, 55]);
    await expect(slim![0]).toBe(30);
  },
};

/**
 * Com `touchDelay={0}`, o arraste pelo dedo começa assim que ele se move, sem espera, e a alça não rola a página
 * (`touch-action: none`). O padrão continua `250`.
 */
export const TouchImmediate: Story = {
  args: { touchDelay: 0 },
  play: async ({ args, canvas, canvasElement }) => {
    const pointer = { pointerId: 2, isPrimary: true, button: 0, pointerType: "touch" };
    const handle = canvas.getByRole("button", { name: "Reorder Summer sale" });
    await expect(getComputedStyle(handle).touchAction).toBe("none");
    const start = center(handle);
    const third = center(canvasElement.querySelectorAll("li")[2]!);
    fireEvent.pointerDown(handle, { ...pointer, ...start });
    await waitFor(() => expect(canvasElement.querySelector("li")).toHaveAttribute("data-dragging"));
    fireEvent.pointerMove(window, { ...pointer, clientX: start.clientX, clientY: third.clientY + 4 });
    fireEvent.pointerUp(window, { ...pointer, clientX: start.clientX, clientY: third.clientY + 4 });
    await waitFor(() => expect(rowTexts(canvasElement)[2]).toBe("Summer sale"));
    await expect(args.onValueCommitted).toHaveBeenCalledOnce();
  },
};

function handleIcons(canvasElement: HTMLElement) {
  return Array.from(canvasElement.querySelectorAll<HTMLElement>("li [data-sortable-control='handle'] svg")).map((icon) => {
    const rect = icon.getBoundingClientRect();
    return [rect.width, rect.height];
  });
}

/** Sem tema, o ícone da alça tem 16px no `sm` e 20px nos outros tamanhos. */
export const HandleIconDefault: Story = {
  render: () => <HandleSizes />,
  play: async ({ canvasElement }) => {
    await expect(handleIcons(canvasElement)).toEqual([
      [16, 16],
      [20, 20],
      [20, 20],
      [20, 20],
    ]);
  },
};

/**
 * O tema muda a largura e a altura do ícone da alça com os tokens opcionais `--mz-sortable-list-handle-icon-width`
 * e `--mz-sortable-list-handle-icon-height`, por exemplo para um ícone de 14×24 numa faixa de 20px.
 */
export const ThemedHandleIcon: Story = {
  render: () => (
    <HandleSizes
      style={
        {
          "--mz-sortable-list-handle-width-slim": "1.25rem",
          "--mz-sortable-list-handle-icon-width": "0.875rem",
          "--mz-sortable-list-handle-icon-height": "1.5rem",
        } as CSSProperties
      }
    />
  ),
  play: async ({ canvasElement }) => {
    for (const icon of handleIcons(canvasElement)) await expect(icon).toEqual([14, 24]);
    await expect(handleBoxes(canvasElement)[3]![0]).toBe(20);
  },
};

/** Num tema de área que muda só `--mz-spacing-base` (5px), o ícone acompanha: 20px no `sm` e 25px nos outros. */
export const HandleIconAreaTheme: Story = {
  render: () => (
    <>
      <style>{`.sortable-list-icon-area-grid { --mz-spacing-base: 0.3125rem; }`}</style>
      <HandleSizes className="sortable-list-icon-area-grid" />
    </>
  ),
  play: async ({ canvasElement }) => {
    await expect(handleIcons(canvasElement)).toEqual([
      [20, 20],
      [25, 25],
      [25, 25],
      [25, 25],
    ]);
  },
};
