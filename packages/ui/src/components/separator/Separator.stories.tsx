import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRef } from "react";
import { expect } from "storybook/test";
import { Separator } from "./Separator";

const meta = {
  title: "Layout/Separator",
  component: Separator,
} satisfies Meta<typeof Separator>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A horizontal line between two blocks, announced as a separator. */
export const Default: Story = {
  render: (args) => (
    <div className="flex w-72 flex-col gap-3 text-sm text-fg">
      <p>Account</p>
      <Separator {...args} />
      <p>Billing</p>
    </div>
  ),
  play: async ({ canvas }) => {
    const separator = canvas.getByRole("separator");
    await expect(separator).toHaveAttribute("aria-orientation", "horizontal");
    await expect(separator.getBoundingClientRect().height).toBe(1);
    await expect(separator.getBoundingClientRect().width).toBe(288);
  },
};

/** A vertical line between items of a row, stretched to the row's height. */
export const Vertical: Story = {
  args: { orientation: "vertical" },
  render: (args) => (
    <div className="flex h-6 items-center gap-3 text-sm text-fg">
      <span>Docs</span>
      <Separator {...args} />
      <span>Blog</span>
      <Separator {...args} />
      <span>Changelog</span>
    </div>
  ),
  play: async ({ canvas }) => {
    const [first] = canvas.getAllByRole("separator");
    await expect(first).toHaveAttribute("aria-orientation", "vertical");
    await expect(first!.getBoundingClientRect().width).toBe(1);
    await expect(first!.getBoundingClientRect().height).toBe(24);
  },
};

/** The line color comes from the border token in both modes. */
export const DarkMode: Story = {
  ...Default,
  globals: { theme: "dark" },
  render: (args) => (
    <div className="rounded-lg bg-canvas p-6">{Default.render?.(args, {} as never)}</div>
  ),
  play: async ({ canvas }) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    const separator = canvas.getByRole("separator");
    const border = getComputedStyle(document.documentElement).getPropertyValue("--mz-color-border-default").trim();
    await expect(border).not.toBe("");
    await expect(getComputedStyle(separator).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
  },
};

const separatorRef = createRef<HTMLDivElement>();

/** Native props and `ref` reach the element, and the project's `className` wins on conflicts. */
export const NativePropsAndClassName: Story = {
  render: (args) => (
    <div className="w-72">
      <Separator {...args} ref={separatorRef} data-testid="separator" className="h-0.5" />
    </div>
  ),
  play: async ({ canvas }) => {
    const separator = canvas.getByTestId("separator");
    await expect(separatorRef.current).toBe(separator);
    await expect(separator).toHaveClass("h-0.5");
    await expect(separator).not.toHaveClass("h-px");
  },
};
