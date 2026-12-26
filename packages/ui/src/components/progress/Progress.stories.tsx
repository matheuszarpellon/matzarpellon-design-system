import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRef } from "react";
import { expect } from "storybook/test";
import { reducedMotionDeclarations } from "../../test/reducedMotion";
import { Progress } from "./Progress";

const meta = {
  title: "Feedback/Progress",
  component: Progress,
  args: {
    value: 40,
    label: "Uploading files",
  },
  render: (args) => (
    <div className="w-80">
      <Progress {...args} />
    </div>
  ),
} satisfies Meta<typeof Progress>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The track is the rounded child of the bar (Base UI also appends a hidden helper). */
function trackOf(bar: HTMLElement) {
  return Array.from(bar.children).find((child) => child.classList.contains("rounded-full")) as HTMLElement;
}

function indicatorOf(bar: HTMLElement) {
  return trackOf(bar).firstElementChild as HTMLElement;
}

/** A progress bar named by its label, with its value exposed to screen readers. */
export const Default: Story = {
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("progressbar", { name: "Uploading files" });
    await expect(bar).toHaveAttribute("aria-valuenow", "40");
    await expect(bar).toHaveAttribute("aria-valuemin", "0");
    await expect(bar).toHaveAttribute("aria-valuemax", "100");
    // The indicator covers 40% of the track.
    const track = trackOf(bar);
    const ratio = indicatorOf(bar).getBoundingClientRect().width / track.getBoundingClientRect().width;
    await expect(ratio).toBeCloseTo(0.4, 2);
  },
};

/** `showValue` prints the formatted value next to the label. */
export const WithValue: Story = {
  args: { showValue: true, value: 72 },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("72%")).toBeVisible();
  },
};

/** `value={null}`: an indeterminate bar, for work whose length is unknown. */
export const Indeterminate: Story = {
  args: { value: null, showValue: true, label: "Connecting" },
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("progressbar", { name: "Connecting" });
    await expect(bar).not.toHaveAttribute("aria-valuenow");
    await expect(bar).toHaveAttribute("data-indeterminate");
    // No value text while the length is unknown.
    await expect(canvas.queryByText(/%/)).toBeNull();
  },
};

/** At the maximum the bar is complete and fills the track. */
export const Complete: Story = {
  args: { value: 100, showValue: true, label: "Upload complete" },
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("progressbar", { name: "Upload complete" });
    await expect(bar).toHaveAttribute("data-complete");
    await expect(canvas.getByText("100%")).toBeVisible();
  },
};

/** Without a visible label, `aria-label` names the bar. */
export const WithoutVisibleLabel: Story = {
  args: { label: undefined, "aria-label": "Profile completion", value: 60, size: "sm" },
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("progressbar", { name: "Profile completion" });
    await expect(trackOf(bar).getBoundingClientRect().height).toBe(4);
  },
};

/** The bar width animates when the value changes, but not under reduced motion. */
export const ReducedMotion: Story = {
  args: { value: null, label: "Connecting" },
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("progressbar", { name: "Connecting" });
    const indicator = indicatorOf(bar);
    const reduced = reducedMotionDeclarations(indicator);
    await expect(reduced["animation"] ?? reduced["animation-name"]).toMatch(/none/);
    await expect(reduced["transition-property"]).toBe("none");
  },
};

/** Label, value and bar in dark mode, so axe checks the dark colors. */
export const DarkMode: Story = {
  args: { showValue: true },
  globals: { theme: "dark" },
  render: (args) => (
    <div className="w-80 rounded-lg bg-canvas p-6">
      <Progress {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await expect(canvas.getByRole("progressbar", { name: "Uploading files" })).toBeVisible();
  },
};

const progressRef = createRef<HTMLDivElement>();

/** Native props and `ref` reach the outer element, and the project's `className` wins on conflicts. */
export const NativePropsAndClassName: Story = {
  render: (args) => <Progress {...args} ref={progressRef} data-testid="progress" className="w-40" />,
  play: async ({ canvas }) => {
    const progress = canvas.getByTestId("progress");
    await expect(progressRef.current).toBe(progress);
    await expect(progress).toHaveClass("w-40");
    await expect(progress).not.toHaveClass("w-full");
  },
};
