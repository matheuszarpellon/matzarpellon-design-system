import type { Meta, StoryObj } from "@storybook/react-vite";
import { BrandExample, ColorModeExample, InstallExample, NestedModeExample } from "./GuideExamples";

// The live examples of the guides, as stories, so the axe checks cover them in both modes.
// Hidden from the sidebar (`!dev`): the guides are where people read them.
const meta = {
  title: "Guias/Examples",
  tags: ["!dev", "!autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const dark = { theme: "dark" };

export const Installation: Story = { render: () => <InstallExample /> };
export const InstallationDark: Story = { ...Installation, globals: dark };

export const Brand: Story = { render: () => <BrandExample /> };
export const BrandDark: Story = { ...Brand, globals: dark };

export const ColorModes: Story = { render: () => <ColorModeExample /> };
export const ColorModesDark: Story = { ...ColorModes, globals: dark };

export const NestedModes: Story = { render: () => <NestedModeExample /> };
export const NestedModesDark: Story = { ...NestedModes, globals: dark };
