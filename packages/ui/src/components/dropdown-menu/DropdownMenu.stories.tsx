import type { Meta, StoryObj } from "@storybook/react-vite";
import { Copy, Pencil, Trash2 } from "lucide-react";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";
import { Button } from "../button/Button";
import { reducedMotionDeclarations } from "../../test/reducedMotion";
import { DropdownMenu, type DropdownMenuRootProps } from "./DropdownMenu";

const meta = {
  title: "Overlay/DropdownMenu",
  component: DropdownMenu.Root,
  args: {
    onOpenChange: fn(),
  },
  render: (args) => (
    <DropdownMenu.Root {...args}>
      <DropdownMenu.Trigger render={<Button variant="secondary">Actions</Button>} />
      <DropdownMenu.Content>
        <DropdownMenu.Item>Edit</DropdownMenu.Item>
        <DropdownMenu.Item>Duplicate</DropdownMenu.Item>
        <DropdownMenu.Item>Archive</DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  ),
} satisfies Meta<typeof DropdownMenu.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Stories that also spy on the items' `onClick`. */
type ActionArgs = DropdownMenuRootProps & {
  onEdit: () => void;
  onDuplicate: () => void;
  onArchive: () => void;
};
type ActionStory = StoryObj<ActionArgs>;

/** The menu renders in a portal, outside the story canvas. */
function queryMenu() {
  return screen.queryByRole("menu");
}

/** Clicking the trigger opens the menu of actions, on the dropdown layer. */
export const Default: Story = {
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Actions" });
    await expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    await expect(queryMenu()).toBeNull();

    await userEvent.click(trigger);
    const menu = await screen.findByRole("menu");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(screen.getAllByRole("menuitem").map((item) => item.textContent)).toEqual([
      "Edit",
      "Duplicate",
      "Archive",
    ]);
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true, expect.anything());
    // The positioner sits on the popover layer (`--mz-z-index-popover`), above a Dialog.
    const layer = getComputedStyle(document.documentElement).getPropertyValue("--mz-z-index-popover").trim();
    await expect(getComputedStyle(menu.parentElement!).zIndex).toBe(layer);

    await userEvent.click(screen.getByRole("menuitem", { name: "Edit" }));
    await waitFor(() => expect(queryMenu()).toBeNull());
  },
};

/**
 * Enter, Space and ArrowDown open the menu from a focused trigger and highlight the
 * first item. Escape closes it and returns the focus to the trigger.
 */
export const KeyboardOpen: Story = {
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Actions" });
    for (const key of ["{Enter}", " ", "{ArrowDown}"]) {
      await userEvent.tab();
      await expect(trigger).toHaveFocus();
      await userEvent.keyboard(key);
      await screen.findByRole("menu");
      await waitFor(() => expect(screen.getByRole("menuitem", { name: "Edit" })).toHaveFocus());

      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(queryMenu()).toBeNull());
      await expect(trigger).toHaveFocus();
      await expect(args.onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: "escape-key" }),
      );
      await userEvent.tab({ shift: true });
    }
  },
};

/**
 * The arrow keys move the highlight between the items (wrapping around), Home and End
 * jump to the ends, and Enter runs the highlighted item's `onClick` and closes the menu.
 */
export const NavigationAndActivation: ActionStory = {
  args: { onEdit: fn(), onDuplicate: fn(), onArchive: fn() },
  render: ({ onEdit, onDuplicate, onArchive, ...rootArgs }) => {
    return (
      <DropdownMenu.Root {...rootArgs}>
        <DropdownMenu.Trigger render={<Button variant="secondary">Actions</Button>} />
        <DropdownMenu.Content>
          <DropdownMenu.Item onClick={onEdit}>Edit</DropdownMenu.Item>
          <DropdownMenu.Item onClick={onDuplicate}>Duplicate</DropdownMenu.Item>
          <DropdownMenu.Item onClick={onArchive}>Archive</DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    );
  },
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Actions" });
    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}");
    const item = (name: string) => screen.getByRole("menuitem", { name });
    await waitFor(() => expect(item("Edit")).toHaveFocus());
    await expect(item("Edit")).toHaveAttribute("data-highlighted");

    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(item("Duplicate")).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(item("Archive")).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(item("Edit")).toHaveFocus());
    await userEvent.keyboard("{ArrowUp}");
    await waitFor(() => expect(item("Archive")).toHaveFocus());
    await userEvent.keyboard("{Home}");
    await waitFor(() => expect(item("Edit")).toHaveFocus());
    await userEvent.keyboard("{End}");
    await waitFor(() => expect(item("Archive")).toHaveFocus());
    await userEvent.keyboard("{ArrowUp}");
    await waitFor(() => expect(item("Duplicate")).toHaveFocus());

    await userEvent.keyboard("{Enter}");
    await expect(args.onDuplicate).toHaveBeenCalledOnce();
    await expect(args.onEdit).not.toHaveBeenCalled();
    await expect(args.onArchive).not.toHaveBeenCalled();
    await waitFor(() => expect(queryMenu()).toBeNull());
    await expect(trigger).toHaveFocus();
  },
};

/** The highlighted item gets the muted background, so keyboard users can see where they are. */
export const HighlightedItem: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
    // A pointer open focuses the panel itself; the arrow keys then highlight the items.
    await waitFor(() => expect(screen.getByRole("menu")).toHaveFocus());
    const edit = screen.getByRole("menuitem", { name: "Edit" });
    const duplicate = screen.getByRole("menuitem", { name: "Duplicate" });
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(edit).toHaveAttribute("data-highlighted"));
    const muted = getComputedStyle(document.documentElement).getPropertyValue("--mz-color-bg-muted").trim();
    await expect(muted).not.toBe("");
    await expect(getComputedStyle(edit).backgroundColor).not.toBe(getComputedStyle(duplicate).backgroundColor);
    await expect(edit.className).toContain("data-highlighted:bg-muted");
  },
};

/**
 * A `disabled` item stays in the menu, announced as unavailable, but the arrow keys skip
 * it and clicking it does nothing.
 */
export const DisabledItem: ActionStory = {
  args: { onEdit: fn(), onDuplicate: fn(), onArchive: fn() },
  render: ({ onEdit, onDuplicate, onArchive, ...rootArgs }) => {
    return (
      <DropdownMenu.Root {...rootArgs}>
        <DropdownMenu.Trigger render={<Button variant="secondary">Actions</Button>} />
        <DropdownMenu.Content>
          <DropdownMenu.Item onClick={onEdit}>Edit</DropdownMenu.Item>
          <DropdownMenu.Item disabled onClick={onArchive}>
            Archive
          </DropdownMenu.Item>
          <DropdownMenu.Item onClick={onDuplicate}>Duplicate</DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    );
  },
  play: async ({ args }) => {
    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}");
    const archive = await screen.findByRole("menuitem", { name: "Archive" });
    await expect(archive).toHaveAttribute("aria-disabled", "true");
    await expect(archive).toHaveAttribute("data-disabled");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Edit" })).toHaveFocus());

    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Duplicate" })).toHaveFocus());
    await userEvent.keyboard("{ArrowUp}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Edit" })).toHaveFocus());

    await userEvent.click(archive);
    await expect(args.onArchive).not.toHaveBeenCalled();
    await expect(screen.getByRole("menu")).toBeVisible();
  },
};

/** `tone="danger"` marks a destructive action, such as deleting, with the danger colors. */
export const DangerItem: Story = {
  render: (args) => (
    <DropdownMenu.Root {...args}>
      <DropdownMenu.Trigger render={<Button variant="secondary">Actions</Button>} />
      <DropdownMenu.Content>
        <DropdownMenu.Item>Edit</DropdownMenu.Item>
        <DropdownMenu.Separator />
        <DropdownMenu.Item tone="danger">Delete</DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
    await waitFor(() => expect(screen.getByRole("menu")).toHaveFocus());
    const remove = screen.getByRole("menuitem", { name: "Delete" });
    const edit = screen.getByRole("menuitem", { name: "Edit" });
    await expect(remove).toHaveAttribute("data-tone", "danger");
    await expect(getComputedStyle(remove).color).not.toBe(getComputedStyle(edit).color);

    await userEvent.keyboard("{End}");
    await waitFor(() => expect(remove).toHaveFocus());
    await expect(remove.className).toContain("data-highlighted:bg-danger-subtle");
  },
};

/**
 * `Group` and `GroupLabel` name a set of related items, and `Separator` divides the
 * sets. The arrow keys move across the groups, skipping the labels and the separators.
 */
export const GroupsAndSeparators: Story = {
  render: (args) => (
    <DropdownMenu.Root {...args}>
      <DropdownMenu.Trigger render={<Button variant="secondary">Document</Button>} />
      <DropdownMenu.Content>
        <DropdownMenu.Group>
          <DropdownMenu.GroupLabel>File</DropdownMenu.GroupLabel>
          <DropdownMenu.Item>New</DropdownMenu.Item>
          <DropdownMenu.Item>Open</DropdownMenu.Item>
        </DropdownMenu.Group>
        <DropdownMenu.Separator />
        <DropdownMenu.Group>
          <DropdownMenu.GroupLabel>Share</DropdownMenu.GroupLabel>
          <DropdownMenu.Item>Copy link</DropdownMenu.Item>
          <DropdownMenu.Item>Export</DropdownMenu.Item>
        </DropdownMenu.Group>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Document" }));
    const menu = await screen.findByRole("menu");
    await waitFor(() => expect(menu).toBeVisible());
    await expect(screen.getByRole("group", { name: "File" })).toBeVisible();
    await expect(screen.getByRole("group", { name: "Share" })).toBeVisible();
    await expect(screen.getByRole("separator")).toBeVisible();

    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Open" })).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Copy link" })).toHaveFocus());
  },
};

/**
 * `Shortcut` shows the keyboard shortcut of an action. It is only a visual hint, so it is
 * left out of the item's accessible name; an icon before the label is hidden too.
 */
export const ShortcutsAndIcons: Story = {
  render: (args) => (
    <DropdownMenu.Root {...args}>
      <DropdownMenu.Trigger render={<Button variant="secondary">Edit</Button>} />
      <DropdownMenu.Content>
        <DropdownMenu.Item icon={<Pencil />}>
          Rename
          <DropdownMenu.Shortcut>F2</DropdownMenu.Shortcut>
        </DropdownMenu.Item>
        <DropdownMenu.Item icon={<Copy />}>
          Copy
          <DropdownMenu.Shortcut>Ctrl+C</DropdownMenu.Shortcut>
        </DropdownMenu.Item>
        <DropdownMenu.Separator />
        <DropdownMenu.Item tone="danger" icon={<Trash2 />}>
          Delete
          <DropdownMenu.Shortcut>Del</DropdownMenu.Shortcut>
        </DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Edit" }));
    const menu = await screen.findByRole("menu");
    await waitFor(() => expect(menu).toBeVisible());
    const copy = screen.getByRole("menuitem", { name: "Copy" });
    await expect(copy).toHaveAccessibleName("Copy");
    await expect(screen.getByText("Ctrl+C")).toBeVisible();
    await expect(copy.querySelector("svg")).toBeVisible();
    await expect(screen.getByRole("menuitem", { name: "Rename" })).toHaveAccessibleName("Rename");
    await expect(screen.getByRole("menuitem", { name: "Delete" })).toHaveAccessibleName("Delete");
  },
};

/** Near the bottom edge, a menu asked for `side="bottom"` flips to the top to stay visible. */
export const FlipsNearEdge: Story = {
  parameters: { layout: "fullscreen" },
  render: (args) => (
    <div className="flex h-screen items-end p-2">
      <DropdownMenu.Root {...args}>
        <DropdownMenu.Trigger render={<Button variant="secondary">Actions</Button>} />
        <DropdownMenu.Content side="bottom">
          <DropdownMenu.Item>Edit</DropdownMenu.Item>
          <DropdownMenu.Item>Duplicate</DropdownMenu.Item>
          <DropdownMenu.Item>Archive</DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
    const menu = await screen.findByRole("menu");
    await waitFor(() => expect(menu).toHaveAttribute("data-side", "top"));
  },
};

/**
 * The menu fades and scales in and out with CSS transitions, which are turned off when the
 * user prefers reduced motion.
 */
export const ReducedMotion: Story = {
  args: { defaultOpen: true },
  play: async () => {
    const menu = await screen.findByRole("menu");
    await expect(getComputedStyle(menu).transitionProperty).not.toBe("none");
    await expect(reducedMotionDeclarations(menu)).toMatchObject({ "transition-property": "none" });
  },
};

/** In dark mode the panel, the shortcuts, the highlight and the danger item use the dark token values. */
export const DarkMode: Story = {
  globals: { theme: "dark" },
  render: ShortcutsAndIcons.render,
  play: async ({ canvas }) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await userEvent.click(canvas.getByRole("button", { name: "Edit" }));
    const menu = await screen.findByRole("menu");
    await waitFor(() => expect(menu).toBeVisible());
    await waitFor(() => expect(menu).toHaveFocus());
    // Ends on the highlighted danger item, so the accessibility check covers its contrast.
    await userEvent.keyboard("{End}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Delete" })).toHaveAttribute("data-highlighted"));
  },
};
