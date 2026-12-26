import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { reducedMotionDeclarations } from "../../test/reducedMotion";
import { Skeleton, type SkeletonProps } from "./Skeleton";

const shapes = ["text", "rect", "circle"] as const satisfies SkeletonProps["shape"][];

const meta = {
  title: "Feedback/Skeleton",
  component: Skeleton,
  argTypes: {
    shape: { control: "inline-radio", options: shapes },
    className: { control: "text" },
  },
  decorators: [
    (Story) => (
      <div className="w-64">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => <Skeleton {...args} data-testid="skeleton" />,
  play: async ({ canvas }) => {
    const skeleton = canvas.getByTestId("skeleton");
    await expect(skeleton).toHaveAttribute("aria-hidden", "true");
    await expect(skeleton).toHaveAttribute("data-shape", "text");
    await expect(skeleton).toBeVisible();
  },
};

export const Shapes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-3">
      {shapes.map((shape) => (
        <Skeleton key={shape} {...args} shape={shape} data-testid={shape} />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const text = canvas.getByTestId("text").getBoundingClientRect();
    const rect = canvas.getByTestId("rect").getBoundingClientRect();
    const circle = canvas.getByTestId("circle").getBoundingClientRect();
    // A text line is full width and shorter than a block; a circle is square and round.
    await expect(text.height).toBeLessThan(rect.height);
    await expect(text.width).toBe(rect.width);
    await expect(circle.width).toBe(circle.height);
    await expect(getComputedStyle(canvas.getByTestId("circle")).borderRadius).not.toBe("0px");
    for (const shape of shapes) {
      await expect(canvas.getByTestId(shape)).toHaveAttribute("aria-hidden", "true");
    }
  },
};

/** Set the dimensions with `className`: the consumer's classes win over the shape defaults. */
export const CustomSize: Story = {
  render: (args) => (
    <div className="flex flex-col gap-3">
      <Skeleton {...args} shape="text" className="w-1/2" data-testid="half" />
      <Skeleton {...args} shape="rect" className="h-8" data-testid="short" />
      <Skeleton {...args} shape="circle" className="size-16" data-testid="big" />
    </div>
  ),
  play: async ({ canvas }) => {
    const container = canvas.getByTestId("half").parentElement!.getBoundingClientRect();
    await expect(canvas.getByTestId("half").getBoundingClientRect().width).toBe(container.width / 2);
    const short = canvas.getByTestId("short").getBoundingClientRect();
    const big = canvas.getByTestId("big").getBoundingClientRect();
    await expect(short.height).toBeLessThan(big.height);
    await expect(big.width).toBe(big.height);
  },
};

/**
 * The Skeleton is hidden from screen readers, so the loading region announces itself:
 * it carries `aria-busy="true"` and a visually hidden loading text.
 */
export const LoadingCard: Story = {
  render: (args) => (
    <div
      aria-busy="true"
      aria-labelledby="loading-card-label"
      role="group"
      className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4"
    >
      <span id="loading-card-label" className="sr-only">
        Loading profile…
      </span>
      <div className="flex items-center gap-3">
        <Skeleton {...args} shape="circle" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton {...args} shape="text" className="w-2/3" />
          <Skeleton {...args} shape="text" className="w-1/3" />
        </div>
      </div>
      <Skeleton {...args} shape="rect" />
    </div>
  ),
  play: async ({ canvas }) => {
    const region = canvas.getByRole("group", { name: "Loading profile…" });
    await expect(region).toHaveAttribute("aria-busy", "true");
    // Only the loading text reaches assistive technology, never the placeholders.
    await expect(region.querySelectorAll('[aria-hidden="true"]')).toHaveLength(4);
  },
};

/**
 * The Skeleton pulses, and stays still when the user prefers reduced motion. To see it,
 * turn on "reduce motion" in the operating system or emulate it in the browser dev tools.
 */
export const ReducedMotion: Story = {
  render: (args) => <Skeleton {...args} data-testid="skeleton" />,
  play: async ({ canvas }) => {
    const skeleton = canvas.getByTestId("skeleton");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    await expect(getComputedStyle(skeleton).animationName).toBe(reduced ? "none" : "pulse");
    // Whatever the test browser prefers, the reduced-motion rule stops the animation.
    await expect(reducedMotionDeclarations(skeleton)).toMatchObject({ "animation-name": "none" });
  },
};
