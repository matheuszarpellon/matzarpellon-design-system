import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { BrandExample, ColorModeExample, InstallExample, NestedModeExample, ShapeExample } from "./GuideExamples";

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

/** The shape tokens reach the components: the default area keeps 1px, `.brand-bold` changes them. */
export const Shape: Story = {
  render: () => <ShapeExample />,
  play: async ({ canvas }) => {
    const shapeOf = (testId: string) => {
      const area = within(canvas.getByTestId(testId));
      const save = getComputedStyle(area.getByRole("button", { name: "Salvar" }));
      const cancel = getComputedStyle(area.getByRole("button", { name: "Cancelar" }));
      // The visible box of the Input wraps the native input.
      const input = getComputedStyle(area.getByRole("textbox", { name: "Nome" }).parentElement as HTMLElement);
      const title = area.getByText("Novo produto");
      const card = getComputedStyle(title.closest("[class*='mz-card-radius']") as HTMLElement);
      return {
        cardBorder: card.borderTopWidth,
        cardRadius: card.borderTopLeftRadius,
        controlBorder: cancel.borderTopWidth,
        inputBorder: input.borderTopWidth,
        buttonRadius: save.borderTopLeftRadius,
        buttonWeight: save.fontWeight,
        titleFont: getComputedStyle(title).fontFamily,
      };
    };
    const base = shapeOf("default");
    await expect(base).toMatchObject({
      cardBorder: "1px",
      cardRadius: "8px",
      controlBorder: "1px",
      inputBorder: "1px",
      buttonRadius: "6px",
      buttonWeight: "500",
    });
    await expect(base.titleFont).not.toContain("Georgia");
    await expect(shapeOf("bold")).toMatchObject({
      cardBorder: "3px",
      cardRadius: "16px",
      controlBorder: "3px",
      inputBorder: "3px",
      buttonRadius: "12px",
      buttonWeight: "900",
      titleFont: expect.stringContaining("Georgia"),
    });
  },
};
