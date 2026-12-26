import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlignCenter, AlignLeft, AlignRight, Bold, Italic, LayoutGrid, List, Underline } from "lucide-react";
import { createRef, useState } from "react";
import { expect, fn, userEvent } from "storybook/test";
import { ToggleGroup, type ToggleGroupRootProps } from "./ToggleGroup";

const meta = {
  title: "Actions/ToggleGroup",
  component: ToggleGroup.Root,
} satisfies Meta<typeof ToggleGroup.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Single selection (the default): pressing an item releases the one pressed before. */
export const Default: Story = {
  args: { defaultValue: ["list"], onValueChange: fn(), "aria-label": "View" },
  render: (args) => (
    <ToggleGroup.Root {...args}>
      <ToggleGroup.Item value="list">
        <List aria-hidden="true" />
        List
      </ToggleGroup.Item>
      <ToggleGroup.Item value="grid">
        <LayoutGrid aria-hidden="true" />
        Grid
      </ToggleGroup.Item>
    </ToggleGroup.Root>
  ),
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole("group", { name: "View" })).toBeInTheDocument();
    const list = canvas.getByRole("button", { name: "List" });
    const grid = canvas.getByRole("button", { name: "Grid" });
    await expect(list).toHaveAttribute("aria-pressed", "true");
    await expect(grid).toHaveAttribute("aria-pressed", "false");

    await userEvent.click(grid);
    await expect(grid).toHaveAttribute("aria-pressed", "true");
    await expect(list).toHaveAttribute("aria-pressed", "false");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["grid"], expect.anything());
  },
};

/** With `multiple`, each item is pressed and released on its own. */
export const Multiple: Story = {
  args: { multiple: true, defaultValue: ["bold"], onValueChange: fn(), "aria-label": "Text formatting" },
  render: (args) => (
    <ToggleGroup.Root {...args}>
      <ToggleGroup.Item value="bold" label="Bold">
        <Bold />
      </ToggleGroup.Item>
      <ToggleGroup.Item value="italic" label="Italic">
        <Italic />
      </ToggleGroup.Item>
      <ToggleGroup.Item value="underline" label="Underline">
        <Underline />
      </ToggleGroup.Item>
    </ToggleGroup.Root>
  ),
  play: async ({ args, canvas }) => {
    const bold = canvas.getByRole("button", { name: "Bold" });
    const italic = canvas.getByRole("button", { name: "Italic" });
    await userEvent.click(italic);
    await expect(bold).toHaveAttribute("aria-pressed", "true");
    await expect(italic).toHaveAttribute("aria-pressed", "true");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["bold", "italic"], expect.anything());

    await userEvent.click(bold);
    await expect(bold).toHaveAttribute("aria-pressed", "false");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["italic"], expect.anything());
  },
};

/**
 * Icon-only items: `label` gives each one its accessible name (as `aria-label`) and
 * makes it square.
 */
export const IconOnly: Story = {
  args: { defaultValue: ["left"], "aria-label": "Text alignment" },
  render: (args) => (
    <ToggleGroup.Root {...args}>
      <ToggleGroup.Item value="left" label="Align left">
        <AlignLeft />
      </ToggleGroup.Item>
      <ToggleGroup.Item value="center" label="Align center">
        <AlignCenter />
      </ToggleGroup.Item>
      <ToggleGroup.Item value="right" label="Align right">
        <AlignRight />
      </ToggleGroup.Item>
    </ToggleGroup.Root>
  ),
  play: async ({ canvas }) => {
    const left = canvas.getByRole("button", { name: "Align left" });
    await expect(left).toHaveAttribute("aria-label", "Align left");
    await expect(left).toHaveAttribute("aria-pressed", "true");
    const box = left.getBoundingClientRect();
    await expect(box.width).toBe(40);
    await expect(left.querySelector("svg")?.getBoundingClientRect().width).toBe(16);
  },
};

/**
 * Tab focuses one item (the first, as Base UI's roving focus does), ArrowRight and ArrowLeft move between items (wrapping
 * at the ends), Space or Enter presses the focused item, and Tab leaves the group.
 */
export const KeyboardNavigation: Story = {
  args: { defaultValue: ["center"], "aria-label": "Text alignment" },
  render: (args) => (
    <div className="flex items-center gap-4">
      <button type="button">Before</button>
      {IconOnly.render?.(args, {} as never)}
      <button type="button">After</button>
    </div>
  ),
  play: async ({ canvas }) => {
    const before = canvas.getByRole("button", { name: "Before" });
    const left = canvas.getByRole("button", { name: "Align left" });
    const center = canvas.getByRole("button", { name: "Align center" });
    const right = canvas.getByRole("button", { name: "Align right" });

    await userEvent.click(before);
    await userEvent.tab();
    await expect(left).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(center).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(right).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(left).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(right).toHaveFocus();

    await userEvent.keyboard(" ");
    await expect(right).toHaveAttribute("aria-pressed", "true");
    await expect(center).toHaveAttribute("aria-pressed", "false");
    await userEvent.keyboard("{ArrowLeft}");
    await userEvent.keyboard("{Enter}");
    await expect(center).toHaveAttribute("aria-pressed", "true");

    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "After" })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(center).toHaveFocus();
  },
};

/** A disabled item cannot be pressed, and the arrow keys skip over it. */
export const DisabledItem: Story = {
  args: { defaultValue: ["left"], onValueChange: fn(), "aria-label": "Text alignment" },
  render: (args) => (
    <ToggleGroup.Root {...args}>
      <ToggleGroup.Item value="left" label="Align left">
        <AlignLeft />
      </ToggleGroup.Item>
      <ToggleGroup.Item value="center" label="Align center" disabled>
        <AlignCenter />
      </ToggleGroup.Item>
      <ToggleGroup.Item value="right" label="Align right">
        <AlignRight />
      </ToggleGroup.Item>
    </ToggleGroup.Root>
  ),
  play: async ({ args, canvas }) => {
    const left = canvas.getByRole("button", { name: "Align left" });
    const center = canvas.getByRole("button", { name: "Align center" });
    const right = canvas.getByRole("button", { name: "Align right" });
    await expect(center).toHaveAttribute("data-disabled");

    await userEvent.click(center);
    await expect(center).toHaveAttribute("aria-pressed", "false");
    await expect(args.onValueChange).not.toHaveBeenCalled();

    await userEvent.click(left);
    await expect(left).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(right).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(left).toHaveFocus();
  },
};

/** The whole group can be disabled. */
export const DisabledGroup: Story = {
  args: { ...Default.args, disabled: true },
  render: Default.render,
  play: async ({ args, canvas }) => {
    const grid = canvas.getByRole("button", { name: "Grid" });
    await userEvent.click(grid);
    await expect(grid).toHaveAttribute("aria-pressed", "false");
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

/** The three sizes match the Button heights: 32, 40 and 48 pixels. */
export const Sizes: Story = {
  args: { "aria-label": "View" },
  render: (args) => (
    <div className="flex flex-col items-start gap-4">
      {(["sm", "md", "lg"] as const).map((size) =>
        (["outline", "ghost"] as const).map((variant) => (
          <ToggleGroup.Root
            key={`${size}-${variant}`}
            {...args}
            size={size}
            variant={variant}
            defaultValue={["list"]}
            aria-label={`View ${size} ${variant}`}
            data-testid={`${size}-${variant}`}
          >
            <ToggleGroup.Item value="list">List</ToggleGroup.Item>
            <ToggleGroup.Item value="grid">Grid</ToggleGroup.Item>
          </ToggleGroup.Root>
        )),
      )}
    </div>
  ),
  play: async ({ canvas }) => {
    const heights = { sm: 32, md: 40, lg: 48 };
    for (const [size, height] of Object.entries(heights)) {
      for (const variant of ["outline", "ghost"]) {
        const group = canvas.getByTestId(`${size}-${variant}`);
        await expect(group.getBoundingClientRect().height).toBe(height);
      }
      const ghostItem = canvas.getByTestId(`${size}-ghost`).querySelector("button");
      await expect(ghostItem?.getBoundingClientRect().height).toBe(height);
    }
  },
};

/** `variant="ghost"`: separate borderless buttons with a small gap. */
export const Ghost: Story = {
  args: { ...Default.args, variant: "ghost" },
  render: Default.render,
  play: async ({ canvas }) => {
    const group = canvas.getByRole("group", { name: "View" });
    await expect(getComputedStyle(group).borderTopWidth).toBe("0px");
    await expect(canvas.getByRole("button", { name: "List" })).toHaveAttribute("aria-pressed", "true");
  },
};

function ControlledToggleGroup(props: ToggleGroupRootProps) {
  const [value, setValue] = useState<string[]>(["list"]);
  return (
    <div className="flex flex-col items-start gap-2">
      <ToggleGroup.Root
        {...props}
        value={value}
        onValueChange={(next, details) => {
          setValue(next);
          props.onValueChange?.(next, details);
        }}
      >
        <ToggleGroup.Item value="list">List</ToggleGroup.Item>
        <ToggleGroup.Item value="grid">Grid</ToggleGroup.Item>
      </ToggleGroup.Root>
      <p className="text-sm text-fg-muted">Showing: {value.join(", ") || "nothing"}</p>
    </div>
  );
}

/** The parent owns the pressed items through `value` and `onValueChange`. */
export const Controlled: Story = {
  args: { onValueChange: fn(), "aria-label": "View" },
  render: (args) => <ControlledToggleGroup {...args} />,
  play: async ({ args, canvas }) => {
    await expect(canvas.getByText("Showing: list")).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Grid" }));
    await expect(args.onValueChange).toHaveBeenCalledTimes(1);
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["grid"], expect.anything());
    await expect(canvas.getByText("Showing: grid")).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Grid" })).toHaveAttribute("aria-pressed", "true");
  },
};

/** Both variants in dark mode: borders, text and the pressed state come from semantic tokens. */
export const DarkMode: Story = {
  args: { defaultValue: ["grid"], "aria-label": "View" },
  globals: { theme: "dark" },
  render: (args) => (
    <div className="flex flex-col items-start gap-4 rounded-lg bg-canvas p-6">
      {Default.render?.(args, {} as never)}
      {Default.render?.({ ...args, variant: "ghost", "aria-label": "View ghost" }, {} as never)}
    </div>
  ),
  play: async ({ canvas }) => {
    const pressed = canvas.getAllByRole("button", { pressed: true });
    await expect(pressed).toHaveLength(2);
  },
};

const rootRef = createRef<HTMLDivElement>();
const itemRef = createRef<HTMLButtonElement>();

/** `ref`, native props and `className` reach each part's element; consumer classes win. */
export const NativePropsAndClassName: Story = {
  args: { "aria-label": "View" },
  render: (args) => (
    <ToggleGroup.Root {...args} ref={rootRef} id="view-switch" data-testid="root" className="rounded-none">
      <ToggleGroup.Item value="list" ref={itemRef} title="List view" className="px-6">
        List
      </ToggleGroup.Item>
      <ToggleGroup.Item value="grid">Grid</ToggleGroup.Item>
    </ToggleGroup.Root>
  ),
  play: async ({ canvas }) => {
    const root = canvas.getByTestId("root");
    const item = canvas.getByRole("button", { name: "List" });
    await expect(rootRef.current).toBe(root);
    await expect(itemRef.current).toBe(item);
    await expect(root).toHaveAttribute("id", "view-switch");
    await expect(root).toHaveClass("rounded-none");
    await expect(root).not.toHaveClass("rounded-md");
    await expect(item).toHaveAttribute("title", "List view");
    await expect(item).toHaveClass("px-6");
    await expect(item).not.toHaveClass("px-3");
  },
};
