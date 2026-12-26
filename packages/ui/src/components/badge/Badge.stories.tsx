import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRef } from "react";
import { expect } from "storybook/test";
import { Badge, badgeTones, type BadgeProps } from "./Badge";

const variants = ["solid", "subtle"] as const satisfies BadgeProps["variant"][];
const sizes = ["sm", "md"] as const satisfies BadgeProps["size"][];

const meta = {
  title: "Feedback/Badge",
  component: Badge,
  args: {
    children: "Badge",
  },
  argTypes: {
    tone: { control: "inline-radio", options: badgeTones },
    variant: { control: "inline-radio", options: variants },
    size: { control: "inline-radio", options: sizes },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const badge = canvas.getByText("Badge");
    await expect(badge).toBeVisible();
    await expect(badge.tagName).toBe("SPAN");
  },
};

export const Tones: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      {badgeTones.map((tone) => (
        <Badge key={tone} {...args} tone={tone}>
          {tone}
        </Badge>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const tone of badgeTones) {
      await expect(canvas.getByText(tone)).toBeVisible();
    }
  },
};

export const Variants: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      {variants.map((variant) => (
        <Badge key={variant} {...args} variant={variant}>
          {variant}
        </Badge>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    // The two variants of a tone must look different.
    const solid = getComputedStyle(canvas.getByText("solid")).backgroundColor;
    const subtle = getComputedStyle(canvas.getByText("subtle")).backgroundColor;
    await expect(solid).not.toBe(subtle);
  },
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      {sizes.map((size) => (
        <Badge key={size} {...args} size={size}>
          Size {size}
        </Badge>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const sm = canvas.getByText("Size sm").getBoundingClientRect().height;
    const md = canvas.getByText("Size md").getBoundingClientRect().height;
    await expect(sm).toBeLessThan(md);
  },
};

/** Every tone in every variant and size, to compare them side by side in light and dark mode. */
export const AllCombinations: Story = {
  render: (args) => (
    <div className="flex flex-col gap-3">
      {sizes.flatMap((size) =>
        variants.map((variant) => (
          <div key={`${size}-${variant}`} className="flex items-center gap-3">
            {badgeTones.map((tone) => (
              <Badge key={tone} {...args} tone={tone} variant={variant} size={size}>
                {tone} {variant} {size}
              </Badge>
            ))}
          </div>
        )),
      )}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const size of sizes) {
      for (const variant of variants) {
        for (const tone of badgeTones) {
          await expect(canvas.getByText(`${tone} ${variant} ${size}`)).toBeVisible();
        }
      }
    }
  },
};

/** The same stories in dark mode, so axe also checks the dark colors. */
export const AllCombinationsDark: Story = {
  ...AllCombinations,
  globals: { theme: "dark" },
  play: async (context) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await AllCombinations.play?.(context);
  },
};

/**
 * A badge with a count. When the number alone is unclear, add visually hidden text
 * (`aria-label` is not allowed on a `<span>` without a role).
 */
export const Count: Story = {
  render: (args) => (
    <p className="flex items-center gap-2 text-sm text-fg">
      Inbox
      <Badge {...args} tone="info" variant="solid" size="sm" data-testid="count">
        3<span className="sr-only"> unread messages</span>
      </Badge>
    </p>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId("count")).toHaveTextContent("3 unread messages");
  },
};

const badgeRef = createRef<HTMLSpanElement>();

/** Native props and `ref` reach the `<span>`, and the project's `className` wins on conflicts. */
export const NativePropsAndClassName: Story = {
  render: (args) => (
    <Badge {...args} ref={badgeRef} id="release-status" data-testid="badge" title="Released" className="rounded-none">
      Released
    </Badge>
  ),
  play: async ({ canvas }) => {
    const badge = canvas.getByTestId("badge");
    await expect(badgeRef.current).toBe(badge);
    await expect(badge).toHaveAttribute("id", "release-status");
    await expect(badge).toHaveAttribute("title", "Released");
    await expect(badge).toHaveClass("rounded-none");
    await expect(badge).not.toHaveClass("rounded-full");
    await expect(getComputedStyle(badge).borderTopLeftRadius).toBe("0px");
  },
};
