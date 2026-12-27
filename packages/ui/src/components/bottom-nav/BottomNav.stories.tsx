import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChartPie, House, ReceiptText, Settings, Wallet } from "lucide-react";
import { createRef } from "react";
import { expect, userEvent } from "storybook/test";
import { reducedMotionDeclarations } from "../../test/reducedMotion";
import { BottomNav } from "./BottomNav";

const meta = {
  title: "Navigation/BottomNav",
  component: BottomNav.Root,
  args: { position: "static" },
  parameters: { layout: "fullscreen" },
  render: (args) => (
    <BottomNav.Root {...args}>
      <BottomNav.Item href="#home" icon={<House />} label="Home" current />
      <BottomNav.Item href="#transactions" icon={<ReceiptText />} label="Transactions" />
      <BottomNav.Item href="#reports" icon={<ChartPie />} label="Reports" />
      <BottomNav.Item href="#settings" icon={<Settings />} label="Settings" />
    </BottomNav.Root>
  ),
} satisfies Meta<typeof BottomNav.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A named navigation landmark with a list of links. The current page is marked with
 * `aria-current="page"`, and the icons are hidden from screen readers.
 */
export const Default: Story = {
  play: async ({ canvas }) => {
    const nav = canvas.getByRole("navigation", { name: "Main" });
    await expect(nav.querySelector("ul")).not.toBeNull();
    await expect(canvas.getAllByRole("listitem")).toHaveLength(4);
    await expect(canvas.queryAllByRole("tab")).toHaveLength(0);
    const home = canvas.getByRole("link", { name: "Home" });
    await expect(home).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByRole("link", { name: "Reports" })).not.toHaveAttribute("aria-current");
    await expect(home.querySelector("[aria-hidden='true'] svg")).not.toBeNull();
  },
};

/** Every destination is a touch target at least 44px tall and wide. */
export const TouchTarget: Story = {
  play: async ({ canvas }) => {
    for (const link of canvas.getAllByRole("link")) {
      const { height, width } = link.getBoundingClientRect();
      await expect(height).toBeGreaterThanOrEqual(44);
      await expect(width).toBeGreaterThanOrEqual(44);
    }
  },
};

/** Tab moves through the links in order, with the focus ring on each. */
export const KeyboardNavigation: Story = {
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("link", { name: "Home" })).toHaveFocus();
    await userEvent.tab();
    const transactions = canvas.getByRole("link", { name: "Transactions" });
    await expect(transactions).toHaveFocus();
    await expect(getComputedStyle(transactions).outlineStyle).toBe("solid");
  },
};

/**
 * The default: pinned to the bottom of the viewport, above the page content (sticky
 * z-index token), with bottom padding for the device's safe area.
 */
export const Fixed: Story = {
  args: { position: "fixed" },
  render: (args) => (
    <div className="h-64 bg-canvas p-4 text-fg">
      <p>Page content.</p>
      {meta.render(args)}
    </div>
  ),
  play: async ({ canvas }) => {
    const nav = canvas.getByRole("navigation", { name: "Main" });
    const style = getComputedStyle(nav);
    await expect(style.position).toBe("fixed");
    await expect(style.bottom).toBe("0px");
    await expect(Number(style.zIndex)).toBeGreaterThan(0);
  },
};

/** `label` renames the landmark (to localize it), and the item labels are plain props. */
export const CustomLabels: Story = {
  args: { label: "Navegação principal" },
  render: (args) => (
    <BottomNav.Root {...args}>
      <BottomNav.Item href="#inicio" icon={<House />} label="Início" />
      <BottomNav.Item href="#carteira" icon={<Wallet />} label="Carteira" current />
      <BottomNav.Item href="#ajustes" icon={<Settings />} label="Ajustes" />
    </BottomNav.Root>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: "Navegação principal" })).toBeInTheDocument();
    await expect(canvas.getByRole("link", { name: "Carteira" })).toHaveAttribute("aria-current", "page");
  },
};

/** Five destinations, the most a bar should hold. Long labels are truncated. */
export const FiveItems: Story = {
  render: (args) => (
    <div className="w-80">
      <BottomNav.Root {...args}>
        <BottomNav.Item href="#home" icon={<House />} label="Home" />
        <BottomNav.Item href="#transactions" icon={<ReceiptText />} label="Transactions" current />
        <BottomNav.Item href="#wallet" icon={<Wallet />} label="Wallet" />
        <BottomNav.Item href="#reports" icon={<ChartPie />} label="Reports" />
        <BottomNav.Item href="#settings" icon={<Settings />} label="Settings" />
      </BottomNav.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("link")).toHaveLength(5);
  },
};

/** The same bar in dark mode, so axe checks the dark colors. */
export const DarkMode: Story = {
  globals: { theme: "dark" },
  render: (args) => <div className="bg-canvas p-6">{meta.render(args)}</div>,
  play: async ({ canvas }) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await expect(canvas.getByRole("link", { name: "Home" })).toBeVisible();
  },
};

/** The color transitions are turned off when the user prefers reduced motion. */
export const ReducedMotion: Story = {
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "Home" });
    await expect(reducedMotionDeclarations(link)).toMatchObject({ "transition-property": "none" });
  },
};

const linkRef = createRef<HTMLAnchorElement>();

/**
 * `render` swaps the link (for a framework link), and `ref`, native props and the
 * `className` props pass through.
 */
export const RenderAndClassName: Story = {
  render: (args) => (
    <BottomNav.Root {...args} className="border-border-strong" listClassName="gap-2" data-testid="root">
      <BottomNav.Item
        ref={linkRef}
        render={<a href="#custom" data-router="true" />}
        icon={<House />}
        label="Custom"
        className="font-semibold"
        listItemClassName="grow-2"
      />
      <BottomNav.Item href="#other" icon={<Settings />} label="Other" />
    </BottomNav.Root>
  ),
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "Custom" });
    await expect(linkRef.current).toBe(link);
    await expect(link).toHaveAttribute("data-router", "true");
    await expect(link).toHaveClass("font-semibold");
    await expect(link.closest("li")).toHaveClass("grow-2");
    const root = canvas.getByTestId("root");
    await expect(root).toHaveClass("border-border-strong");
    await expect(root.querySelector("ul")).toHaveClass("gap-2");
  },
};
