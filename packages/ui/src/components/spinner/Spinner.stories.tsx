import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Spinner, type SpinnerProps } from "./Spinner";

const sizes = ["sm", "md", "lg"] as const satisfies SpinnerProps["size"][];

const meta = {
  title: "Feedback/Spinner",
  component: Spinner,
  argTypes: {
    size: { control: "inline-radio", options: sizes },
    label: { control: "text" },
  },
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status", { name: "Loading…" })).toBeVisible();
  },
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      {sizes.map((size) => (
        <Spinner key={size} {...args} size={size} label={`Loading (${size})…`} />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("status")).toHaveLength(sizes.length);
  },
};

export const CustomLabel: Story = {
  args: { label: "Carregando…" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status", { name: "Carregando…" })).toBeVisible();
    await expect(canvas.queryByRole("status", { name: "Loading…" })).not.toBeInTheDocument();
  },
};

export const InheritsTextColor: Story = {
  render: (args) => (
    <div className="flex flex-col gap-2 text-sm">
      <p className="flex items-center gap-2 text-primary-text">
        <Spinner {...args} size="sm" /> Saving changes
      </p>
      <p className="flex items-center gap-2 text-danger-text">
        <Spinner {...args} size="sm" label="Retrying…" /> Connection lost
      </p>
    </div>
  ),
};
