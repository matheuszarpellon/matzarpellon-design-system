import type { Meta, StoryObj } from "@storybook/react-vite";
import { Plus, Settings, Trash2 } from "lucide-react";
import { type CSSProperties, useState } from "react";
import { expect, fn, userEvent, waitFor } from "storybook/test";
import { IconButton, type IconButtonProps } from "./IconButton";

const variants = [
  "primary",
  "secondary",
  "ghost",
  "danger",
  "primary-outline",
  "danger-outline",
  "accent",
  "accent-2",
  "accent-3",
] as const satisfies IconButtonProps["variant"][];
const sizes = ["sm", "md", "touch", "lg", "xl"] as const satisfies IconButtonProps["size"][];

/**
 * The side of each button size, in rem (`size-8`, `size-10`, `size-11`, `size-12`, `size-13`),
 * matching the Button heights.
 */
const sideRem = { sm: 2, md: 2.5, touch: 2.75, lg: 3, xl: 3.25 } as const;
/** The size Tailwind gives each icon, per button size (`size-4` = 1rem, `size-5` = 1.25rem). */
const iconRem = { sm: 1, md: 1, touch: 1, lg: 1.25, xl: 1.25 } as const;

function rootFontSize() {
  return Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
}

const meta = {
  title: "Actions/IconButton",
  component: IconButton,
  args: {
    label: "Settings",
    children: <Settings />,
    onClick: fn(),
  },
  argTypes: {
    variant: { control: "inline-radio", options: variants },
    size: { control: "inline-radio", options: sizes },
    children: { control: false },
  },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The accessible name is the `label`; the icon itself is hidden from screen readers. */
export const Primary: Story = {
  play: async ({ args, canvas }) => {
    const button = canvas.getByRole("button", { name: "Settings" });
    await expect(button).toHaveAccessibleName("Settings");
    const icon = button.querySelector("svg");
    await expect(icon?.closest("[aria-hidden='true']")).not.toBeNull();
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};

export const Variants: Story = {
  render: (args) => (
    <div className="flex gap-3">
      {variants.map((variant) => (
        <IconButton key={variant} {...args} variant={variant} label={`Add ${variant}`}>
          <Plus />
        </IconButton>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const variant of variants) {
      await expect(canvas.getByRole("button", { name: `Add ${variant}` })).toBeVisible();
    }
  },
};

/** Square in every size: the width equals the Button height for that size, and the icon is sized to match. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      {sizes.map((size) => (
        <IconButton key={size} {...args} size={size} label={`Settings ${size}`} />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const rem = rootFontSize();
    for (const size of sizes) {
      const button = canvas.getByRole("button", { name: `Settings ${size}` });
      const { width, height } = button.getBoundingClientRect();
      await expect(width).toBeCloseTo(sideRem[size] * rem, 0);
      await expect(height).toBeCloseTo(sideRem[size] * rem, 0);
      const icon = button.querySelector("svg")!.getBoundingClientRect();
      await expect(icon.width).toBeCloseTo(iconRem[size] * rem, 0);
      await expect(icon.height).toBeCloseTo(iconRem[size] * rem, 0);
    }
  },
};

/** Every variant in every size, to compare them side by side in light and dark mode. */
export const VariantsBySize: Story = {
  render: (args) => (
    <div className="flex flex-col gap-3">
      {sizes.map((size) => (
        <div key={size} className="flex items-center gap-3">
          {variants.map((variant) => (
            <IconButton key={variant} {...args} variant={variant} size={size} label={`Delete ${variant} ${size}`}>
              <Trash2 />
            </IconButton>
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const size of sizes) {
      for (const variant of variants) {
        await expect(canvas.getByRole("button", { name: `Delete ${variant} ${size}` })).toBeVisible();
      }
    }
  },
};

/** The same stories in dark mode, so axe also checks the dark colors. */
export const VariantsBySizeDark: Story = {
  ...VariantsBySize,
  globals: { theme: "dark" },
  play: async (context) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await VariantsBySize.play?.(context);
  },
};

/** Any icon works, not only lucide-react: a plain `<svg>` gets the same size and is hidden too. */
export const WithCustomIcon: Story = {
  args: {
    label: "Record",
    children: (
      <svg viewBox="0 0 24 24" fill="currentColor" data-testid="custom-icon">
        <circle cx="12" cy="12" r="6" />
      </svg>
    ),
  },
  play: async ({ canvas }) => {
    const icon = canvas.getByTestId("custom-icon");
    await expect(icon.getBoundingClientRect().width).toBeCloseTo(rootFontSize(), 0);
    await expect(icon.closest("[aria-hidden='true']")).not.toBeNull();
    await expect(canvas.getByRole("button", { name: "Record" })).toBeVisible();
  },
};

/** The icon can also be passed through the `icon` prop. */
export const IconProp: Story = {
  args: { label: "Add", icon: <Plus data-testid="plus" />, children: undefined },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Add" });
    await expect(button).toContainElement(canvas.getByTestId("plus"));
  },
};

export const Loading: Story = {
  args: { loading: true, label: "Save" },
  play: async ({ args, canvas }) => {
    const button = canvas.getByRole("button", { name: /Save/ });
    await expect(button).toHaveAttribute("aria-busy", "true");
    await expect(button).toHaveAttribute("aria-disabled", "true");
    await expect(button).toHaveAccessibleName("Save Loading…");
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const LoadingLabel: Story = {
  name: "Loading (custom label)",
  args: { loading: true, label: "Salvar", loadingLabel: "Salvando…" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button")).toHaveAccessibleName("Salvar Salvando…");
  },
};

/** Toggling `loading` keeps the button square and keeps focus on it. */
export const LoadingKeepsSize: Story = {
  render: function Render(args) {
    const [loading, setLoading] = useState(false);
    return (
      <IconButton
        {...args}
        loading={loading}
        onClick={(event) => {
          args.onClick?.(event);
          setLoading(true);
        }}
      />
    );
  },
  play: async ({ args, canvas }) => {
    const button = canvas.getByRole("button", { name: "Settings" });
    const before = button.getBoundingClientRect();
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await expect(args.onClick).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(button).toHaveAttribute("aria-busy", "true"));
    const after = button.getBoundingClientRect();
    await expect(after.width).toBe(before.width);
    await expect(after.height).toBe(before.height);
    await expect(button).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ args, canvas }) => {
    const button = canvas.getByRole("button", { name: "Settings" });
    await expect(button).toBeDisabled();
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
    await userEvent.tab();
    await expect(button).not.toHaveFocus();
  },
};

/** A disabled icon button that stays in the Tab order, so it can explain why it is disabled. */
export const FocusableWhenDisabled: Story = {
  args: {
    disabled: true,
    focusableWhenDisabled: true,
    label: "Delete",
    children: <Trash2 />,
    "aria-describedby": "delete-hint",
  },
  render: (args) => (
    <div className="flex flex-col items-start gap-2">
      <IconButton {...args} />
      <p id="delete-hint" className="text-sm text-fg-muted">
        Only the owner can delete this project.
      </p>
    </div>
  ),
  play: async ({ args, canvas }) => {
    const button = canvas.getByRole("button", { name: "Delete" });
    await expect(button).toHaveAttribute("aria-disabled", "true");
    await expect(button).toHaveAccessibleDescription("Only the owner can delete this project.");
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const KeyboardActivation: Story = {
  play: async ({ args, canvas }) => {
    const button = canvas.getByRole("button", { name: "Settings" });
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onClick).toHaveBeenCalledTimes(1);
    await userEvent.keyboard(" ");
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
};

/** The side follows `--mz-button-height-<size>`, so a theme resizes Button and IconButton together. */
export const HeightToken: Story = {
  render: (args) => (
    <div className="flex items-center gap-3" style={{ "--mz-button-height-md": "3rem" } as CSSProperties}>
      <IconButton {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
    const { width, height } = canvas.getByRole("button", { name: "Settings" }).getBoundingClientRect();
    await expect(width).toBeCloseTo(3 * rem, 0);
    await expect(height).toBeCloseTo(3 * rem, 0);
  },
};

/** The consumer's `className` wins over the variant classes. */
export const CustomClassName: Story = {
  args: { className: "rounded-full" },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Settings" });
    await expect(button).toHaveClass("rounded-full");
    await expect(button).not.toHaveClass("rounded-md");
  },
};

/** `ref` and native props reach the underlying `<button>`. */
export const RefAndNativeProps: Story = {
  render: function Render(args) {
    const [tag, setTag] = useState("");
    return (
      <div className="flex items-center gap-3">
        <IconButton
          {...args}
          type="submit"
          data-testid="native"
          ref={(node) => {
            if (node) setTag(node.tagName);
          }}
        />
        <output>{tag}</output>
      </div>
    );
  },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Settings" });
    await expect(button).toHaveAttribute("type", "submit");
    await expect(button).toHaveAttribute("data-testid", "native");
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("BUTTON"));
  },
};
