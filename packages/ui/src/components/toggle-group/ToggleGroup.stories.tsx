import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlignCenter, AlignLeft, AlignRight, Bold, Italic, LayoutGrid, List, Underline } from "lucide-react";
import { createRef, useState, type CSSProperties } from "react";
import { expect, fn, userEvent, waitFor } from "storybook/test";
import { ToggleGroup, toggleGroupTones, type ToggleGroupRootProps } from "./ToggleGroup";

/** The color an element with the given utility classes gets, to compare with an item state. */
function colorOf(classes: string, property: "backgroundColor" | "color" | "borderTopColor") {
  const probe = document.createElement("div");
  probe.className = `border ${classes}`;
  document.body.append(probe);
  const value = getComputedStyle(probe)[property];
  probe.remove();
  return value;
}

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

/**
 * The three sizes match the Button heights: 32, 40 and 48 pixels (the item height for
 * `ghost` and `chip`, the track height for `outline` and `segmented`).
 */
export const Sizes: Story = {
  args: { "aria-label": "View" },
  render: (args) => (
    <div className="flex flex-col items-start gap-4">
      {(["sm", "md", "lg"] as const).map((size) =>
        (["outline", "ghost", "segmented", "chip"] as const).map((variant) => (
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
      for (const variant of ["outline", "ghost", "segmented", "chip"]) {
        const group = canvas.getByTestId(`${size}-${variant}`);
        await expect(group.getBoundingClientRect().height).toBe(height);
      }
      for (const variant of ["ghost", "chip"]) {
        const item = canvas.getByTestId(`${size}-${variant}`).querySelector("button");
        await expect(item?.getBoundingClientRect().height).toBe(height);
      }
      // Segmented items fill the track inside its 4px padding.
      const segmentedItem = canvas.getByTestId(`${size}-segmented`).querySelector("button");
      await expect(segmentedItem?.getBoundingClientRect().height).toBe(height - 8);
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

/**
 * `variant="segmented"`: equal-width items on a muted track; the pressed item is a raised
 * surface with a shadow. Meant for two to four mutually exclusive options, with single
 * selection.
 */
export const Segmented: Story = {
  args: { variant: "segmented", defaultValue: ["expense"], onValueChange: fn(), "aria-label": "Transaction type" },
  render: (args) => (
    <ToggleGroup.Root {...args}>
      <ToggleGroup.Item value="expense">Expense</ToggleGroup.Item>
      <ToggleGroup.Item value="income">Income</ToggleGroup.Item>
      <ToggleGroup.Item value="transfer">Transfer between accounts</ToggleGroup.Item>
    </ToggleGroup.Root>
  ),
  play: async ({ args, canvas }) => {
    const expense = canvas.getByRole("button", { name: "Expense" });
    const income = canvas.getByRole("button", { name: "Income" });
    const transfer = canvas.getByRole("button", { name: "Transfer between accounts" });
    await expect(expense).toHaveAttribute("aria-pressed", "true");

    // Every item is as wide as the widest one.
    const width = transfer.getBoundingClientRect().width;
    await expect(expense.getBoundingClientRect().width).toBeCloseTo(width, 0);
    await expect(income.getBoundingClientRect().width).toBeCloseTo(width, 0);

    // Only the pressed item is raised.
    await expect(getComputedStyle(expense).boxShadow).not.toBe("none");
    await expect(getComputedStyle(income).boxShadow).toBe("none");

    await userEvent.click(income);
    await expect(income).toHaveAttribute("aria-pressed", "true");
    await expect(expense).toHaveAttribute("aria-pressed", "false");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["income"], expect.anything());
  },
};

/** With `className="w-full"` the track fills its container and the items share it equally. */
export const SegmentedFullWidth: Story = {
  args: { variant: "segmented", defaultValue: ["expense"], "aria-label": "Transaction type", className: "w-full" },
  render: (args) => (
    <div className="w-80" data-testid="container">
      <ToggleGroup.Root {...args}>
        <ToggleGroup.Item value="expense">Expense</ToggleGroup.Item>
        <ToggleGroup.Item value="income">Income</ToggleGroup.Item>
      </ToggleGroup.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    const container = canvas.getByTestId("container").getBoundingClientRect().width;
    const group = canvas.getByRole("group", { name: "Transaction type" });
    await expect(group.getBoundingClientRect().width).toBe(container);
    const [first, second] = canvas.getAllByRole("button");
    await expect(first?.getBoundingClientRect().width).toBeCloseTo(second?.getBoundingClientRect().width ?? 0, 0);
  },
};

/**
 * Segmented keyboard: Tab focuses one item, the arrow keys move between items, Space or
 * Enter presses the focused one, and the focus ring stays visible inside the track.
 */
export const SegmentedKeyboardNavigation: Story = {
  args: { variant: "segmented", defaultValue: ["expense"], "aria-label": "Transaction type" },
  render: (args) => (
    <div className="flex items-center gap-4">
      <button type="button">Before</button>
      <ToggleGroup.Root {...args}>
        <ToggleGroup.Item value="expense">Expense</ToggleGroup.Item>
        <ToggleGroup.Item value="income">Income</ToggleGroup.Item>
      </ToggleGroup.Root>
      <button type="button">After</button>
    </div>
  ),
  play: async ({ canvas }) => {
    const expense = canvas.getByRole("button", { name: "Expense" });
    const income = canvas.getByRole("button", { name: "Income" });

    await userEvent.click(canvas.getByRole("button", { name: "Before" }));
    await userEvent.tab();
    await expect(expense).toHaveFocus();
    await expect(getComputedStyle(expense).outlineStyle).toBe("solid");
    await userEvent.keyboard("{ArrowRight}");
    await expect(income).toHaveFocus();
    await expect(getComputedStyle(income).outlineStyle).toBe("solid");
    await userEvent.keyboard(" ");
    await expect(income).toHaveAttribute("aria-pressed", "true");
    await expect(expense).toHaveAttribute("aria-pressed", "false");
    await userEvent.keyboard("{ArrowRight}");
    await expect(expense).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(expense).toHaveAttribute("aria-pressed", "true");

    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "After" })).toHaveFocus();
  },
};

/**
 * `variant="chip"`: rounded pills; the pressed one gets a primary background and border.
 * With single selection, pressing a chip releases the one pressed before.
 */
export const Chip: Story = {
  args: { variant: "chip", defaultValue: ["food"], onValueChange: fn(), "aria-label": "Category" },
  render: (args) => (
    <ToggleGroup.Root {...args}>
      <ToggleGroup.Item value="food">Food</ToggleGroup.Item>
      <ToggleGroup.Item value="transport">Transport</ToggleGroup.Item>
      <ToggleGroup.Item value="health">Health</ToggleGroup.Item>
    </ToggleGroup.Root>
  ),
  play: async ({ args, canvas }) => {
    const food = canvas.getByRole("button", { name: "Food" });
    const transport = canvas.getByRole("button", { name: "Transport" });
    // Screen readers announce the state through aria-pressed.
    await expect(food).toHaveAttribute("aria-pressed", "true");
    await expect(transport).toHaveAttribute("aria-pressed", "false");
    await expect(getComputedStyle(food).borderTopColor).not.toBe(getComputedStyle(transport).borderTopColor);

    await userEvent.click(transport);
    await expect(transport).toHaveAttribute("aria-pressed", "true");
    await expect(food).toHaveAttribute("aria-pressed", "false");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["transport"], expect.anything());
  },
};

/** Chips with `multiple`: each chip is pressed and released on its own. */
export const ChipMultiple: Story = {
  args: { variant: "chip", multiple: true, defaultValue: ["mon", "wed"], onValueChange: fn(), "aria-label": "Weekdays" },
  render: (args) => (
    <ToggleGroup.Root {...args}>
      {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
        <ToggleGroup.Item key={day} value={day.toLowerCase()}>
          {day}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  ),
  play: async ({ args, canvas }) => {
    const mon = canvas.getByRole("button", { name: "Mon" });
    const fri = canvas.getByRole("button", { name: "Fri" });
    await userEvent.click(fri);
    await expect(fri).toHaveAttribute("aria-pressed", "true");
    await expect(mon).toHaveAttribute("aria-pressed", "true");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["mon", "wed", "fri"], expect.anything());

    await userEvent.click(mon);
    await expect(mon).toHaveAttribute("aria-pressed", "false");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["wed", "fri"], expect.anything());
  },
};

const categories = [
  "Food",
  "Groceries",
  "Transport",
  "Health",
  "Housing",
  "Education",
  "Leisure",
  "Clothing",
  "Pets",
  "Gifts",
  "Subscriptions",
  "Travel",
];

/** Many chips wrap onto more lines inside a narrow container. */
export const ChipWrapping: Story = {
  args: { variant: "chip", defaultValue: ["groceries"], "aria-label": "Category" },
  render: (args) => (
    <div className="w-72">
      <ToggleGroup.Root {...args}>
        {categories.map((category) => (
          <ToggleGroup.Item key={category} value={category.toLowerCase()}>
            {category}
          </ToggleGroup.Item>
        ))}
      </ToggleGroup.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    const first = canvas.getByRole("button", { name: "Food" });
    const last = canvas.getByRole("button", { name: "Travel" });
    await expect(last.getBoundingClientRect().top).toBeGreaterThan(first.getBoundingClientRect().bottom);
    const group = canvas.getByRole("group", { name: "Category" });
    await expect(group.getBoundingClientRect().width).toBeLessThanOrEqual(288);
  },
};

/**
 * Chip keyboard: the arrow keys follow the reading order across the wrapped lines (and
 * wrap at the ends), Space or Enter presses or releases the focused chip.
 */
export const ChipKeyboardNavigation: Story = {
  args: { variant: "chip", multiple: true, "aria-label": "Category" },
  render: (args) => (
    <div className="flex w-72 flex-col items-start gap-4">
      <button type="button">Before</button>
      <ToggleGroup.Root {...args}>
        {categories.map((category) => (
          <ToggleGroup.Item key={category} value={category.toLowerCase()}>
            {category}
          </ToggleGroup.Item>
        ))}
      </ToggleGroup.Root>
      <button type="button">After</button>
    </div>
  ),
  play: async ({ canvas }) => {
    const chips = categories.map((name) => canvas.getByRole("button", { name }));
    const [food, groceries] = chips as [HTMLElement, HTMLElement];
    const travel = chips.at(-1) as HTMLElement;

    await userEvent.click(canvas.getByRole("button", { name: "Before" }));
    await userEvent.tab();
    await expect(food).toHaveFocus();
    await expect(getComputedStyle(food).outlineStyle).toBe("solid");
    await userEvent.keyboard("{ArrowLeft}");
    await expect(travel).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await expect(groceries).toHaveFocus();

    await userEvent.keyboard(" ");
    await expect(groceries).toHaveAttribute("aria-pressed", "true");
    await userEvent.keyboard("{ArrowLeft}{Enter}");
    await expect(food).toHaveAttribute("aria-pressed", "true");
    await expect(groceries).toHaveAttribute("aria-pressed", "true");
    await userEvent.keyboard(" ");
    await expect(food).toHaveAttribute("aria-pressed", "false");

    // Every chip after a line break is reached with ArrowRight too.
    for (const chip of chips.slice(1)) {
      await userEvent.keyboard("{ArrowRight}");
      await expect(chip).toHaveFocus();
    }

    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "After" })).toHaveFocus();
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

/**
 * Test: by default a chip is a pill with medium text, the Button height of its size and,
 * when not pressed, the strong border color.
 */
export const ChipDefaultTokens: Story = {
  args: { variant: "chip", defaultValue: ["food"], "aria-label": "Category" },
  render: Chip.render,
  play: async ({ canvas }) => {
    const strong = colorOf("border-border-strong", "borderTopColor");
    const transport = getComputedStyle(canvas.getByRole("button", { name: "Transport" }));
    await expect(transport.borderTopColor).toBe(strong);
    await expect(transport.fontWeight).toBe("500");
    await expect(transport.height).toBe("40px");
    await expect(parseFloat(transport.borderTopLeftRadius)).toBeGreaterThan(1000);
    // The small text, with the line height of that size.
    await expect(transport.fontSize).toBe("14px");
    await expect(transport.lineHeight).toBe("20px");
  },
};

/**
 * Test: the chip text follows its size, small for \`sm\` and \`md\` and the base size for
 * \`lg\`, as in the other variants.
 */
export const ChipSizesText: Story = {
  args: { variant: "chip", "aria-label": "Size" },
  render: (args) => (
    <div className="flex flex-col items-start gap-4">
      {(["sm", "md", "lg"] as const).map((size) => (
        <ToggleGroup.Root key={size} {...args} size={size} aria-label={`Size ${size}`} data-testid={size}>
          <ToggleGroup.Item value="a">Option</ToggleGroup.Item>
        </ToggleGroup.Root>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const expected = { sm: ["14px", "20px"], md: ["14px", "20px"], lg: ["16px", "24px"] };
    for (const [size, [fontSize, lineHeight]] of Object.entries(expected)) {
      const item = getComputedStyle(canvas.getByTestId(size).querySelector("button")!);
      await expect(item.fontSize).toBe(fontSize);
      await expect(item.lineHeight).toBe(lineHeight);
    }
  },
};

/** A theme's chip tokens, set here on a wrapper as a theme sets them on \`:root\`. */
const themedChips = {
  "--mz-toggle-group-chip-radius": "var(--mz-radius-xl)",
  "--mz-toggle-group-chip-min-height": "2.75rem",
  "--mz-toggle-group-chip-font-weight": "var(--mz-font-weight-extrabold)",
  "--mz-toggle-group-chip-border-color": "var(--mz-color-bg-surface)",
  "--mz-toggle-group-chip-font-size-md": "0.9375rem",
} as CSSProperties;

/**
 * A theme reshapes the chips through the ToggleGroup tokens, with no \`className\`:
 * \`--mz-toggle-group-chip-radius\`, \`--mz-toggle-group-chip-min-height\` (here 44px),
 * \`--mz-toggle-group-chip-font-weight\`, \`--mz-toggle-group-chip-font-size-<size>\` (here 15px
 * for \`md\`) and \`--mz-toggle-group-chip-border-color\` (the border of a chip that is not
 * pressed; a pressed one keeps the border of its tone).
 */
export const ChipThemedTokens: Story = {
  args: { variant: "chip", tone: "inverse", defaultValue: ["food"], "aria-label": "Category" },
  render: (args) => <div style={themedChips}>{Chip.render?.(args, {} as never)}</div>,
  play: async ({ canvas }) => {
    const surface = colorOf("border-surface", "borderTopColor");
    const radius = getComputedStyle(document.documentElement).getPropertyValue("--mz-radius-xl").trim();
    const food = getComputedStyle(canvas.getByRole("button", { name: "Food" }));
    const transport = getComputedStyle(canvas.getByRole("button", { name: "Transport" }));
    await expect(transport.borderTopColor).toBe(surface);
    await expect(food.borderTopColor).not.toBe(surface);
    await expect(transport.fontWeight).toBe("800");
    await expect(transport.height).toBe("44px");
    await expect(transport.borderTopLeftRadius).toBe(`${parseFloat(radius) * 16}px`);
    await expect(transport.fontSize).toBe("15px");
  },
};

/**
 * The chip tokens are read on each chip, so one group can take its own values: set them
 * with \`className\` (or \`style\`) on its \`ToggleGroup.Root\`. Here the second group gets
 * a smaller radius and, from the \`md\` breakpoint, a border in the surface color, while the
 * first keeps the theme's chips.
 */
export const ChipPerGroupTokens: Story = {
  args: { variant: "chip", defaultValue: ["food"] },
  render: (args) => (
    <div className="flex flex-col items-start gap-4">
      <ToggleGroup.Root {...args} aria-label="Period" defaultValue={["month"]}>
        <ToggleGroup.Item value="month">Month</ToggleGroup.Item>
        <ToggleGroup.Item value="year">Year</ToggleGroup.Item>
      </ToggleGroup.Root>
      <ToggleGroup.Root
        {...args}
        aria-label="Category"
        className="[--mz-toggle-group-chip-radius:var(--mz-radius-xl)] md:[--mz-toggle-group-chip-border-color:var(--mz-color-bg-surface)]"
      >
        <ToggleGroup.Item value="food">Food</ToggleGroup.Item>
        <ToggleGroup.Item value="transport">Transport</ToggleGroup.Item>
      </ToggleGroup.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    const radius = getComputedStyle(document.documentElement).getPropertyValue("--mz-radius-xl").trim();
    const year = getComputedStyle(canvas.getByRole("button", { name: "Year" }));
    const transport = getComputedStyle(canvas.getByRole("button", { name: "Transport" }));
    await expect(parseFloat(year.borderTopLeftRadius)).toBeGreaterThan(1000);
    await expect(transport.borderTopLeftRadius).toBe(`${parseFloat(radius) * 16}px`);
    await expect(year.borderTopColor).toBe(colorOf("border-border-strong", "borderTopColor"));
    if (window.matchMedia("(min-width: 48rem)").matches) {
      await expect(transport.borderTopColor).toBe(colorOf("border-surface", "borderTopColor"));
    }
  },
};

/**
 * \`itemMinWidth\` gives every item the same minimum width, for short options such as
 * numbers. An item's own \`style\` still wins.
 */
export const ItemMinWidth: Story = {
  args: { variant: "chip", itemMinWidth: "3.25rem", defaultValue: ["12"], "aria-label": "Per page" },
  render: (args) => (
    <ToggleGroup.Root {...args}>
      <ToggleGroup.Item value="12">12</ToggleGroup.Item>
      <ToggleGroup.Item value="24">24</ToggleGroup.Item>
      <ToggleGroup.Item value="48" style={{ minWidth: "4rem" }}>
        48
      </ToggleGroup.Item>
      <ToggleGroup.Item value="all" style={() => ({ color: "inherit" })}>
        All products
      </ToggleGroup.Item>
    </ToggleGroup.Root>
  ),
  play: async ({ canvas }) => {
    const twelve = canvas.getByRole("button", { name: "12" });
    await expect(twelve.getBoundingClientRect().width).toBe(52);
    await expect(canvas.getByRole("button", { name: "24" }).getBoundingClientRect().width).toBe(52);
    await expect(canvas.getByRole("button", { name: "48" }).getBoundingClientRect().width).toBe(64);
    const all = canvas.getByRole("button", { name: "All products" });
    await expect(getComputedStyle(all).minWidth).toBe("52px");
    await expect(all.getBoundingClientRect().width).toBeGreaterThan(52);
    await userEvent.click(canvas.getByRole("button", { name: "24" }));
    await expect(canvas.getByRole("button", { name: "24" })).toHaveAttribute("aria-pressed", "true");
  },
};

/** Test: without \`itemMinWidth\`, items have no minimum width of their own. */
export const NoItemMinWidth: Story = {
  args: { variant: "chip", "aria-label": "Per page" },
  render: (args) => (
    <ToggleGroup.Root {...args}>
      <ToggleGroup.Item value="12">12</ToggleGroup.Item>
    </ToggleGroup.Root>
  ),
  play: async ({ canvas }) => {
    const item = canvas.getByRole("button", { name: "12" });
    await expect(item.style.minWidth).toBe("");
    await expect(item.getBoundingClientRect().width).toBeLessThan(52);
  },
};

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

/** Every variant in dark mode: borders, text and the pressed state come from semantic tokens. */
export const DarkMode: Story = {
  args: { defaultValue: ["grid"], "aria-label": "View" },
  globals: { theme: "dark" },
  render: (args) => (
    <div className="flex flex-col items-start gap-4 rounded-lg bg-canvas p-6">
      {(["outline", "ghost", "segmented", "chip"] as const).map((variant) => (
        <div key={variant}>{Default.render?.({ ...args, variant, "aria-label": `View ${variant}` }, {} as never)}</div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const pressed = canvas.getAllByRole("button", { pressed: true });
    await expect(pressed).toHaveLength(4);
  },
};

/**
 * `tone` colors the pressed items: the soft fill and colored text of `primary` or of the
 * theme's extra brand colors (`accent`, `accent-2`, `accent-3`), or `inverse`, the text
 * color as the fill with light text on it.
 */
export const Tones: Story = {
  args: { variant: "chip", "aria-label": "Size" },
  render: (args) => (
    <div className="flex flex-col items-start gap-3">
      {toggleGroupTones.map((tone) => (
        <ToggleGroup.Root key={tone} {...args} tone={tone} defaultValue={["m"]} aria-label={`Size ${tone}`}>
          <ToggleGroup.Item value="s">S {tone}</ToggleGroup.Item>
          <ToggleGroup.Item value="m">M {tone}</ToggleGroup.Item>
          <ToggleGroup.Item value="l">L {tone}</ToggleGroup.Item>
        </ToggleGroup.Root>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    // Full class names (not built from parts), so Tailwind generates them for the probes.
    const cases = [
      { tone: "primary", bg: "bg-primary-subtle", fg: "text-primary-text", border: "border-primary-text" },
      { tone: "accent", bg: "bg-accent-subtle", fg: "text-accent-text", border: "border-accent-text" },
      { tone: "accent-2", bg: "bg-accent-2-subtle", fg: "text-accent-2-text", border: "border-accent-2-text" },
      { tone: "accent-3", bg: "bg-accent-3-subtle", fg: "text-accent-3-text", border: "border-accent-3-text" },
      { tone: "inverse", bg: "bg-inverse", fg: "text-fg-inverse", border: "border-inverse" },
    ] as const;
    for (const { tone, bg, fg, border } of cases) {
      const pressed = getComputedStyle(canvas.getByRole("button", { name: `M ${tone}` }));
      // Probed outside `waitFor`: a probe changes the DOM, which would run the callback again.
      const expected = [colorOf(bg, "backgroundColor"), colorOf(fg, "color"), colorOf(border, "borderTopColor")];
      // Colors transition, also when the story switches the color mode: wait for the end.
      await waitFor(() =>
        expect([pressed.backgroundColor, pressed.color, pressed.borderTopColor]).toEqual(expected),
      );
    }
  },
};

/**
 * `tone="inverse"` on every variant: pressing an item gives it the text color as the
 * fill. On `segmented` a tone replaces the raised surface of the pressed item.
 */
export const InverseTone: Story = {
  args: { tone: "inverse", defaultValue: ["grid"], onValueChange: fn(), "aria-label": "View" },
  render: (args) => (
    <div className="flex flex-col items-start gap-4">
      {(["outline", "ghost", "segmented", "chip"] as const).map((variant) => (
        <div key={variant}>{Default.render?.({ ...args, variant, "aria-label": `View ${variant}` }, {} as never)}</div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    // Probed outside `waitFor`: a probe changes the DOM, which would run the callback again.
    const inverse = colorOf("bg-inverse", "backgroundColor");
    const inverseText = colorOf("text-fg-inverse", "color");
    const pressed = canvas.getAllByRole("button", { pressed: true });
    await expect(pressed).toHaveLength(4);
    // Colors transition: wait for the end.
    await waitFor(() => {
      for (const button of pressed) {
        expect(getComputedStyle(button).backgroundColor).toBe(inverse);
        expect(getComputedStyle(button).color).toBe(inverseText);
      }
    });
    const [list] = canvas.getAllByRole("button", { name: "List" });
    await userEvent.click(list as HTMLElement);
    await expect(list).toHaveAttribute("aria-pressed", "true");
    await waitFor(() => expect(getComputedStyle(list as HTMLElement).backgroundColor).toBe(inverse));
  },
};

/** The tones in dark mode, so axe also checks the dark colors. */
export const TonesDark: Story = {
  ...Tones,
  globals: { theme: "dark" },
  play: async (context) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await Tones.play?.(context);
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

/**
 * A theme set in a class of an area that changes semantic tokens: the full radius, the medium weight,
 * the strong border color and the small text. The chip tokens are optional and fall back to them on each
 * chip, so the chips follow the area.
 */
export const ChipAreaTheme: Story = {
  args: { variant: "chip", defaultValue: ["food"], "aria-label": "Category" },
  render: (args) => (
    <>
      <style>{`.chip-area-theme {
  --mz-radius-full: 0px;
  --mz-font-weight-medium: 800;
  --mz-color-border-strong: var(--mz-color-fg-default);
  --mz-font-size-sm: 1rem;
}`}</style>
      <div className="chip-area-theme">{Chip.render?.(args, {} as never)}</div>
    </>
  ),
  play: async ({ canvas }) => {
    const transport = getComputedStyle(canvas.getByRole("button", { name: "Transport" }));
    await expect(transport.borderTopLeftRadius).toBe("0px");
    await expect(transport.fontWeight).toBe("800");
    await expect(transport.borderTopColor).toBe(transport.color);
    await expect(transport.fontSize).toBe("16px");
  },
};
