import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowRight, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { expect, fn, userEvent, waitFor } from "storybook/test";
import { Button, type ButtonProps } from "./Button";

const variants = ["primary", "secondary", "ghost", "danger"] as const satisfies ButtonProps["variant"][];
const sizes = ["sm", "md", "lg"] as const satisfies ButtonProps["size"][];

/** The size Tailwind gives each icon, per button size (`size-4` = 1rem, `size-5` = 1.25rem). */
const iconRem = { sm: 1, md: 1, lg: 1.25 } as const;

function rootFontSize() {
  return Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
}

const meta = {
  title: "Actions/Button",
  component: Button,
  args: {
    children: "Button",
    onClick: fn(),
  },
  argTypes: {
    variant: { control: "inline-radio", options: variants },
    size: { control: "inline-radio", options: sizes },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Button" }));
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};

export const Variants: Story = {
  render: (args) => (
    <div className="flex gap-3">
      {variants.map((variant) => (
        <Button key={variant} {...args} variant={variant}>
          {variant}
        </Button>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      {sizes.map((size) => (
        <Button key={size} {...args} size={size}>
          Size {size}
        </Button>
      ))}
    </div>
  ),
};

/** Every variant in every size, to compare them side by side in light and dark mode. */
export const VariantsBySize: Story = {
  render: (args) => (
    <div className="flex flex-col gap-3">
      {sizes.map((size) => (
        <div key={size} className="flex items-center gap-3">
          {variants.map((variant) => (
            <Button key={variant} {...args} variant={variant} size={size}>
              {variant} {size}
            </Button>
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const size of sizes) {
      for (const variant of variants) {
        await expect(canvas.getByRole("button", { name: `${variant} ${size}` })).toBeVisible();
      }
    }
  },
};

export const WithIcons: Story = {
  render: (args) => (
    <div className="flex flex-col items-start gap-3">
      {sizes.map((size) => (
        <div key={size} className="flex items-center gap-3">
          <Button {...args} size={size} startIcon={<Plus />}>
            Add {size}
          </Button>
          <Button {...args} size={size} variant="secondary" endIcon={<ArrowRight />}>
            Next {size}
          </Button>
          <Button {...args} size={size} variant="danger" startIcon={<Trash2 />} endIcon={<ArrowRight />}>
            Delete {size}
          </Button>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const rem = rootFontSize();
    for (const size of sizes) {
      const button = canvas.getByRole("button", { name: `Add ${size}` });
      const icon = button.querySelector("svg");
      await expect(icon).not.toBeNull();
      await expect(icon).toHaveAttribute("aria-hidden", "true");
      const { width, height } = icon!.getBoundingClientRect();
      await expect(width).toBeCloseTo(iconRem[size] * rem, 0);
      await expect(height).toBeCloseTo(iconRem[size] * rem, 0);
    }
  },
};

/** Any icon works, not only lucide-react: a plain `<svg>` gets the same size. */
export const WithCustomIcon: Story = {
  args: {
    startIcon: (
      <svg viewBox="0 0 24 24" fill="currentColor" data-testid="custom-icon">
        <circle cx="12" cy="12" r="6" />
      </svg>
    ),
    children: "Record",
  },
  play: async ({ canvas }) => {
    const icon = canvas.getByTestId("custom-icon");
    await expect(icon.getBoundingClientRect().width).toBeCloseTo(rootFontSize(), 0);
    await expect(canvas.getByRole("button", { name: "Record" })).toBeVisible();
  },
};

export const Loading: Story = {
  args: { loading: true, children: "Save" },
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
  args: { loading: true, loadingLabel: "Salvando…", children: "Salvar" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button")).toHaveAccessibleName("Salvar Salvando…");
  },
};

/** Toggling `loading` keeps the button width and keeps focus on it. */
export const LoadingKeepsWidth: Story = {
  render: function Render(args) {
    const [loading, setLoading] = useState(false);
    return (
      <Button
        {...args}
        loading={loading}
        startIcon={<Plus />}
        onClick={(event) => {
          args.onClick?.(event);
          setLoading(true);
        }}
      >
        Create project
      </Button>
    );
  },
  play: async ({ args, canvas }) => {
    const button = canvas.getByRole("button", { name: "Create project" });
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
    const button = canvas.getByRole("button", { name: "Button" });
    await expect(button).toBeDisabled();
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
    await userEvent.tab();
    await expect(button).not.toHaveFocus();
  },
};

/** A disabled button that stays in the Tab order, so it can explain why it is disabled. */
export const FocusableWhenDisabled: Story = {
  args: {
    disabled: true,
    focusableWhenDisabled: true,
    children: "Publish",
    "aria-describedby": "publish-hint",
  },
  render: (args) => (
    <div className="flex flex-col items-start gap-2">
      <Button {...args} />
      <p id="publish-hint" className="text-sm text-fg-muted">
        Fill in the title before publishing.
      </p>
    </div>
  ),
  play: async ({ args, canvas }) => {
    const button = canvas.getByRole("button", { name: "Publish" });
    await expect(button).toHaveAttribute("aria-disabled", "true");
    await expect(button).toHaveAccessibleDescription("Fill in the title before publishing.");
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
    const button = canvas.getByRole("button", { name: "Button" });
    await userEvent.tab();
    await expect(button).toHaveFocus();
    // The focus ring is visible: a solid outline, not only an outline width.
    await expect(getComputedStyle(button).outlineStyle).toBe("solid");
    await userEvent.keyboard("{Enter}");
    await expect(args.onClick).toHaveBeenCalledTimes(1);
    await userEvent.keyboard(" ");
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
};

/** The consumer's `className` wins over the variant classes. */
export const CustomClassName: Story = {
  args: { className: "rounded-full", children: "Rounded" },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Rounded" });
    await expect(button).toHaveClass("rounded-full");
    await expect(button).not.toHaveClass("rounded-md");
  },
};
