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

/** The computed `rgb()` of a CSS color, to compare it with an element's computed color. */
function colorOf(color: string, parent: Element = document.body) {
  const probe = document.createElement("span");
  probe.style.color = color;
  parent.append(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
}

/** The default layout: actions aligned to the end, on the surface color with a top border. */
export const Default: Story = {
  play: async ({ canvas }) => {
    const bar = canvas.getByTestId("action-bar");
    await expect(bar).toHaveClass(
      "border-t-[length:var(--mz-action-bar-border-width,var(--mz-border-width-divider))]",
      "border-border",
      "bg-[color:var(--mz-action-bar-background,var(--mz-color-bg-surface))]",
      "justify-end",
    );
    // The bottom padding adds the device safe area to the regular padding.
    await expect(bar.className).toContain("env(safe-area-inset-bottom)");
    // The component tokens reproduce the earlier fixed values: the divider width, the
    // surface color, 16px at the sides, 12px above and below, and 8px between the actions.
    const style = getComputedStyle(bar);
    await expect(style.borderTopWidth).toBe("1px");
    await expect(style.backgroundColor).toBe(colorOf("var(--mz-color-bg-surface)", bar));
    await expect(style.paddingLeft).toBe("16px");
    await expect(style.paddingRight).toBe("16px");
    await expect(style.paddingTop).toBe("12px");
    await expect(style.paddingBottom).toBe("12px");
    await expect(style.columnGap).toBe("8px");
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

/**
 * A theme restyles the bar with its component tokens only: a 3px top border (while the
 * table dividers keep `--mz-border-width-divider`), another background, 14px at the sides,
 * 10px above and below, and 12px between the actions.
 */
export const ThemedTokens: Story = {
  args: { align: "stretch", className: "w-80" },
  render: (args: ActionBarProps) => (
    <div
      style={
        {
          "--mz-action-bar-border-width": "3px",
          "--mz-action-bar-background": "var(--mz-color-bg-canvas)",
          "--mz-action-bar-padding-x": "0.875rem",
          "--mz-action-bar-padding-y": "0.625rem",
          "--mz-action-bar-gap": "0.75rem",
        } as React.CSSProperties
      }
    >
      <ActionBar {...args}>
        <Button variant="secondary">Cancel</Button>
        <Button>Save</Button>
      </ActionBar>
    </div>
  ),
  play: async ({ canvas }) => {
    const bar = canvas.getByTestId("action-bar");
    const style = getComputedStyle(bar);
    await expect(style.borderTopWidth).toBe("3px");
    await expect(style.backgroundColor).toBe(colorOf("var(--mz-color-bg-canvas)", bar));
    await expect(style.paddingLeft).toBe("14px");
    await expect(style.paddingTop).toBe("10px");
    await expect(style.paddingBottom).toBe("10px");
    await expect(style.columnGap).toBe("12px");
  },
};

/**
 * A theme set in a class of an area (like the `.brand-bold` example of the Theme guide) changes
 * the semantic tokens the bar's optional tokens fall back to. The fallbacks are resolved on the
 * bar itself, so the bar follows the area: a 2px divider, the muted surface and a larger grid.
 */
export const AreaTheme: Story = {
  render: (args: ActionBarProps) => (
    <>
      <style>{`.action-bar-area-theme {
  --mz-border-width-divider: 2px;
  --mz-color-bg-surface: var(--mz-color-bg-muted);
  --mz-spacing-base: 0.3125rem;
}`}</style>
      <div className="action-bar-area-theme">
        <ActionBar {...args}>
          <Button variant="secondary">Cancel</Button>
          <Button>Save</Button>
        </ActionBar>
      </div>
    </>
  ),
  play: async ({ canvas }) => {
    const bar = canvas.getByTestId("action-bar");
    const style = getComputedStyle(bar);
    await expect(style.borderTopWidth).toBe("2px");
    await expect(style.backgroundColor).toBe(colorOf("var(--mz-color-bg-muted)", bar));
    // 5px grid: 4, 3 and 2 steps.
    await expect(style.paddingLeft).toBe("20px");
    await expect(style.paddingTop).toBe("15px");
    await expect(style.paddingBottom).toBe("15px");
    await expect(style.columnGap).toBe("10px");
  },
};
