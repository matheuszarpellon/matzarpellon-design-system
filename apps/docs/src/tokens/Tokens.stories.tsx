import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import {
  BorderWidthTokens,
  ColorTokens,
  DurationTokens,
  EasingTokens,
  FocusRingTokens,
  FontFamilyTokens,
  FontSizeTokens,
  FontWeightTokens,
  RadiusTokens,
  ShadowTokens,
  SpacingTokens,
  ZIndexTokens,
} from "./TokenTables";
import { type ColorMode, tokensWithPrefix } from "./tokens";

// The token tables of the Tokens docs pages, as stories: MDX pages do not run as tests,
// so these keep the pages under the axe checks, in both color modes.
// Hidden from the sidebar (`!dev`): the docs pages are where people read them.
const meta = {
  title: "Tokens/Tables",
  tags: ["!dev", "!autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const dark = { theme: "dark" };

/** Every semantic color resolves, in the live CSS, to the compiled value of the active mode. */
async function expectColorsOf(mode: ColorMode) {
  await waitFor(() => expect(document.documentElement.dataset.theme).toBe(mode));
  const styles = getComputedStyle(document.documentElement);
  for (const token of tokensWithPrefix("color")) {
    await expect(styles.getPropertyValue(`--${token.name}`).trim(), token.name).toBe(token[mode]);
  }
}

export const Colors: Story = {
  render: () => <ColorTokens />,
  play: () => expectColorsOf("light"),
};
export const ColorsDark: Story = {
  render: () => <ColorTokens />,
  globals: dark,
  play: () => expectColorsOf("dark"),
};

const Typography = () => (
  <>
    <FontFamilyTokens />
    <FontWeightTokens />
    <FontSizeTokens />
  </>
);
export const Type: Story = { render: Typography };
export const TypeDark: Story = { render: Typography, globals: dark };

const Others = () => (
  <>
    <SpacingTokens />
    <RadiusTokens />
    <BorderWidthTokens />
    <FocusRingTokens />
    <ShadowTokens />
    <DurationTokens />
    <EasingTokens />
    <ZIndexTokens />
  </>
);
export const SpacingRadiusShadowMotion: Story = { render: Others };
export const SpacingRadiusShadowMotionDark: Story = { render: Others, globals: dark };
