import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fireEvent, fn, userEvent, waitFor } from "storybook/test";
import { reducedMotionDeclarations } from "../../test/reducedMotion";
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

function center(element: Element) {
  const rect = element.getBoundingClientRect();
  return { clientX: rect.left + rect.width / 2, clientY: rect.top + rect.height / 2 };
}

/**
 * A named list. Each row has a handle (a button that drags the row, or moves it with the arrow keys) and two
 * buttons that move it one place up or down. The first row cannot go up, and the last cannot go down.
 */
export const Default: Story = {
  play: async ({ canvas }) => {
    const list = canvas.getByRole("list", { name: "Banners" });
    await expect(list.children).toHaveLength(4);
    await expect(canvas.getByRole("button", { name: "Reorder Summer sale" })).toHaveAccessibleDescription(
      "Use the arrow keys to move it. Home and End move it to the start or the end.",
    );
    await expect(canvas.getByRole("button", { name: "Move Summer sale up" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Move Gift cards down" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Move Summer sale down" })).toBeEnabled();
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
