import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";
import { Button } from "../button/Button";
import { ActionBar, type ActionBarProps } from "./ActionBar";

const meta = {
  title: "Actions/ActionBar",
  component: ActionBar,
  args: {
    position: "static",
    "data-testid": "action-bar",
  } as ActionBarProps,
  render: (args: ActionBarProps) => (
    <ActionBar {...args}>
      <Button variant="secondary">Cancel</Button>
      <Button>Save</Button>
    </ActionBar>
  ),
} satisfies Meta<typeof ActionBar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The default layout: actions aligned to the end, on the surface color with a top border. */
export const Default: Story = {
  play: async ({ canvas }) => {
    const bar = canvas.getByTestId("action-bar");
    await expect(bar).toHaveClass("border-t-(length:--mz-border-width-divider)", "border-border", "bg-surface", "justify-end");
    // The bottom padding adds the device safe area to the spacing scale.
    await expect(bar.className).toContain("env(safe-area-inset-bottom)");
    await expect(canvas.getByRole("button", { name: "Cancel" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Save" })).toBeVisible();
  },
};

/** `align="stretch"` makes the actions share the width equally, a common mobile layout. */
export const Stretch: Story = {
  args: { align: "stretch", className: "w-80" },
  play: async ({ canvas }) => {
    const cancel = canvas.getByRole("button", { name: "Cancel" });
    const save = canvas.getByRole("button", { name: "Save" });
    const cancelWidth = cancel.getBoundingClientRect().width;
    const saveWidth = save.getBoundingClientRect().width;
    await expect(Math.abs(cancelWidth - saveWidth)).toBeLessThan(1);
  },
};

/** `align="between"` pushes a secondary action to the start and the main one to the end. */
export const Between: Story = {
  args: { align: "between" },
  render: (args: ActionBarProps) => (
    <ActionBar {...args}>
      <Button variant="danger">Delete</Button>
      <Button>Save</Button>
    </ActionBar>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId("action-bar")).toHaveClass("justify-between");
  },
};

/**
 * The default `position="fixed"` pins the bar to the bottom of the viewport, above the
 * page content (sticky z-index token). The page adds bottom padding so its last line is
 * not hidden behind the bar.
 */
export const Fixed: Story = {
  args: { position: "fixed" },
  parameters: { layout: "fullscreen" },
  render: (args: ActionBarProps) => (
    <div className="bg-canvas p-4 pb-24 text-fg">
      <h1 className="text-lg font-semibold">New expense</h1>
      <p className="text-sm text-fg-muted">The actions stay at the bottom of the screen.</p>
      <ActionBar {...args} align="stretch">
        <Button variant="secondary">Cancel</Button>
        <Button>Save</Button>
      </ActionBar>
    </div>
  ),
  play: async ({ canvas }) => {
    const bar = canvas.getByTestId("action-bar");
    await expect(getComputedStyle(bar).position).toBe("fixed");
    await expect(bar).toHaveClass("z-(--mz-z-index-sticky)");
    const { bottom } = bar.getBoundingClientRect();
    await expect(Math.abs(bottom - window.innerHeight)).toBeLessThan(1);
  },
};

/** `position="sticky"` keeps the bar at the bottom of its scroll container. */
export const Sticky: Story = {
  args: { position: "sticky" },
  render: (args: ActionBarProps) => (
    <div className="h-64 w-80 overflow-auto rounded-lg border border-border bg-canvas text-fg" tabIndex={0} aria-label="Form">
      <div className="flex flex-col gap-4 p-4">
        {Array.from({ length: 12 }, (_, index) => (
          <p key={index} className="text-sm">
            Field {index + 1}
          </p>
        ))}
      </div>
      <ActionBar {...args}>
        <Button variant="secondary">Cancel</Button>
        <Button>Save</Button>
      </ActionBar>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(getComputedStyle(canvas.getByTestId("action-bar")).position).toBe("sticky");
  },
};

/** The bar adds no tab stops of its own: focus moves straight through its actions. */
export const KeyboardFocus: Story = {
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Cancel" })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Save" })).toHaveFocus();
  },
};

/**
 * Native props reach the root, `className` merges with the defaults (the consumer wins),
 * and `render` swaps the element. Here the bar is a named group rendered as a `<footer>`.
 */
export const CustomElementAndClasses: Story = {
  args: { role: "group", "aria-label": "Form actions", className: "px-8" } as ActionBarProps,
  render: (args: ActionBarProps) => (
    <ActionBar {...args} render={<footer />}>
      <Button variant="secondary">Cancel</Button>
      <Button>Save</Button>
    </ActionBar>
  ),
  play: async ({ canvas }) => {
    const group = canvas.getByRole("group", { name: "Form actions" });
    await expect(group.tagName).toBe("FOOTER");
    await expect(group).toHaveClass("px-8");
    await expect(group).not.toHaveClass("px-4");
  },
};

/** The bar in dark mode. Switch the toolbar theme to compare with light mode. */
export const DarkMode: Story = {
  globals: { theme: "dark" },
  args: { align: "stretch" },
  render: (args: ActionBarProps) => (
    <div className="bg-canvas p-4">
      <ActionBar {...args}>
        <Button variant="secondary">Cancel</Button>
        <Button>Save</Button>
      </ActionBar>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId("action-bar")).toBeVisible();
    await expect(document.documentElement.dataset.theme).toBe("dark");
  },
};
