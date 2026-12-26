import type { Meta, StoryObj } from "@storybook/react-vite";
import { Slash } from "lucide-react";
import { createRef } from "react";
import { expect, userEvent } from "storybook/test";
import { Breadcrumb } from "./Breadcrumb";

const meta = {
  title: "Navigation/Breadcrumb",
  component: Breadcrumb.Root,
  render: (args) => (
    <Breadcrumb.Root {...args}>
      <Breadcrumb.List>
        <Breadcrumb.Item>
          <Breadcrumb.Link href="#home">Home</Breadcrumb.Link>
        </Breadcrumb.Item>
        <Breadcrumb.Separator />
        <Breadcrumb.Item>
          <Breadcrumb.Link href="#projects">Projects</Breadcrumb.Link>
        </Breadcrumb.Item>
        <Breadcrumb.Separator />
        <Breadcrumb.Item>
          <Breadcrumb.Current>Settings</Breadcrumb.Current>
        </Breadcrumb.Item>
      </Breadcrumb.List>
    </Breadcrumb.Root>
  ),
} satisfies Meta<typeof Breadcrumb.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A named navigation landmark with an ordered list. The separators are hidden from
 * screen readers, and the last step is the current page.
 */
export const Default: Story = {
  play: async ({ canvas }) => {
    const nav = canvas.getByRole("navigation", { name: "Breadcrumb" });
    await expect(nav.querySelector("ol")).not.toBeNull();
    // Only the three steps are list items for assistive technology.
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
    await expect(canvas.getAllByRole("link")).toHaveLength(2);
    const current = canvas.getByText("Settings");
    await expect(current).toHaveAttribute("aria-current", "page");
    await expect(current.closest("a")).toBeNull();
  },
};

/** Tab moves through the links only, with the focus ring on each. */
export const KeyboardNavigation: Story = {
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("link", { name: "Home" })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("link", { name: "Projects" })).toHaveFocus();
    await expect(getComputedStyle(canvas.getByRole("link", { name: "Projects" })).outlineStyle).toBe("solid");
  },
};

/** `label` renames the landmark (to localize it), and any icon can be the separator. */
export const CustomLabelAndSeparator: Story = {
  args: { label: "Você está aqui" },
  render: (args) => (
    <Breadcrumb.Root {...args}>
      <Breadcrumb.List>
        <Breadcrumb.Item>
          <Breadcrumb.Link href="#inicio">Início</Breadcrumb.Link>
        </Breadcrumb.Item>
        <Breadcrumb.Separator data-testid="separator">
          <Slash />
        </Breadcrumb.Separator>
        <Breadcrumb.Item>
          <Breadcrumb.Current>Conta</Breadcrumb.Current>
        </Breadcrumb.Item>
      </Breadcrumb.List>
    </Breadcrumb.Root>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: "Você está aqui" })).toBeInTheDocument();
    const separator = canvas.getByTestId("separator");
    await expect(separator).toHaveAttribute("aria-hidden", "true");
    await expect(separator.querySelector("svg")).not.toBeNull();
  },
};

/** The same trail in dark mode, so axe checks the dark colors. */
export const DarkMode: Story = {
  globals: { theme: "dark" },
  render: (args) => <div className="rounded-lg bg-canvas p-6">{meta.render(args)}</div>,
  play: async ({ canvas }) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await expect(canvas.getByText("Settings")).toBeVisible();
  },
};

const linkRef = createRef<HTMLAnchorElement>();

/** `render` swaps the element (for a framework link), and `ref`, native props and `className` pass through. */
export const RenderAndClassName: Story = {
  render: (args) => (
    <Breadcrumb.Root {...args}>
      <Breadcrumb.List>
        <Breadcrumb.Item>
          <Breadcrumb.Link ref={linkRef} render={<a href="#custom" data-router="true" />} className="font-semibold">
            Custom
          </Breadcrumb.Link>
        </Breadcrumb.Item>
      </Breadcrumb.List>
    </Breadcrumb.Root>
  ),
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "Custom" });
    await expect(linkRef.current).toBe(link);
    await expect(link).toHaveAttribute("data-router", "true");
    await expect(link).toHaveClass("font-semibold");
  },
};
