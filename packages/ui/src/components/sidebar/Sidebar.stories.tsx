import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChartPie, CreditCard, House, Settings, Wallet } from "lucide-react";
import { createRef } from "react";
import { expect, userEvent } from "storybook/test";
import { Sidebar } from "./Sidebar";

const meta = {
  title: "Navigation/Sidebar",
  component: Sidebar.Root,
  render: (args) => (
    <div className="h-128 rounded-lg border border-border">
      <Sidebar.Root {...args}>
        <Sidebar.Header>
          <span className="text-base font-semibold">Acme</span>
        </Sidebar.Header>
        <Sidebar.Content>
          <Sidebar.Group>
            <Sidebar.GroupLabel>Finance</Sidebar.GroupLabel>
            <Sidebar.List>
              <Sidebar.Item href="#overview" icon={<House />} current>
                Overview
              </Sidebar.Item>
              <Sidebar.Item href="#accounts" icon={<Wallet />}>
                Accounts
              </Sidebar.Item>
              <Sidebar.Item href="#cards" icon={<CreditCard />}>
                Cards
              </Sidebar.Item>
            </Sidebar.List>
          </Sidebar.Group>
          <Sidebar.Group>
            <Sidebar.GroupLabel>Insights</Sidebar.GroupLabel>
            <Sidebar.List>
              <Sidebar.Item href="#reports" icon={<ChartPie />}>
                Reports
              </Sidebar.Item>
            </Sidebar.List>
          </Sidebar.Group>
        </Sidebar.Content>
        <Sidebar.Footer>
          <Sidebar.List>
            <Sidebar.Item href="#settings" icon={<Settings />}>
              Settings
            </Sidebar.Item>
          </Sidebar.List>
        </Sidebar.Footer>
      </Sidebar.Root>
    </div>
  ),
} satisfies Meta<typeof Sidebar.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A named navigation landmark with groups of links. Each group is named by its label,
 * the icons are hidden from screen readers, and the current page is marked.
 */
export const Default: Story = {
  play: async ({ canvas }) => {
    const nav = canvas.getByRole("navigation", { name: "Main" });
    await expect(nav.tagName).toBe("NAV");
    await expect(canvas.getByRole("group", { name: "Finance" })).toBeInTheDocument();
    await expect(canvas.getByRole("group", { name: "Insights" })).toBeInTheDocument();
    await expect(canvas.getAllByRole("list")).toHaveLength(3);
    await expect(canvas.getAllByRole("link")).toHaveLength(5);

    const current = canvas.getByRole("link", { name: "Overview" });
    await expect(current).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByRole("link", { name: "Accounts" })).not.toHaveAttribute("aria-current");
    await expect(current.querySelector("[aria-hidden='true'] svg")).not.toBeNull();
  },
};

/** Tab moves through the links in order, with the focus ring on each. */
export const KeyboardNavigation: Story = {
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("link", { name: "Overview" })).toHaveFocus();
    await userEvent.tab();
    const accounts = canvas.getByRole("link", { name: "Accounts" });
    await expect(accounts).toHaveFocus();
    await expect(getComputedStyle(accounts).outlineStyle).toBe("solid");
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    await expect(canvas.getByRole("link", { name: "Settings" })).toHaveFocus();
  },
};

/** `label` renames the landmark (to localize it), and every text comes from the children. */
export const CustomLabel: Story = {
  args: { label: "Navegação principal" },
  render: (args) => (
    <div className="h-80 rounded-lg border border-border">
      <Sidebar.Root {...args}>
        <Sidebar.Content>
          <Sidebar.Group>
            <Sidebar.GroupLabel render={<h2 />}>Finanças</Sidebar.GroupLabel>
            <Sidebar.List>
              <Sidebar.Item href="#inicio" current>
                Início
              </Sidebar.Item>
              <Sidebar.Item href="#contas">Contas</Sidebar.Item>
            </Sidebar.List>
          </Sidebar.Group>
        </Sidebar.Content>
      </Sidebar.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: "Navegação principal" })).toBeInTheDocument();
    await expect(canvas.getByRole("heading", { level: 2, name: "Finanças" })).toBeInTheDocument();
    await expect(canvas.getByRole("group", { name: "Finanças" })).toBeInTheDocument();
    // Without an icon, the link holds only its label.
    await expect(canvas.getByRole("link", { name: "Início" }).querySelector("svg")).toBeNull();
  },
};

/** A group without a label is a plain container, not an unnamed group. */
export const GroupWithoutLabel: Story = {
  render: (args) => (
    <div className="h-64 rounded-lg border border-border">
      <Sidebar.Root {...args}>
        <Sidebar.Content>
          <Sidebar.Group data-testid="group">
            <Sidebar.List>
              <Sidebar.Item href="#home" icon={<House />}>
                Home
              </Sidebar.Item>
            </Sidebar.List>
          </Sidebar.Group>
        </Sidebar.Content>
      </Sidebar.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    const group = canvas.getByTestId("group");
    await expect(group).not.toHaveAttribute("role");
    await expect(group).not.toHaveAttribute("aria-labelledby");
  },
};

/** The same sidebar in dark mode, so axe checks the dark colors. */
export const DarkMode: Story = {
  globals: { theme: "dark" },
  render: (args) => <div className="rounded-lg bg-canvas p-6">{meta.render(args)}</div>,
  play: async ({ canvas }) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await expect(canvas.getByRole("link", { name: "Overview" })).toBeVisible();
  },
};

const linkRef = createRef<HTMLAnchorElement>();

/** `render` swaps the link (for a framework link), and `ref`, native props and `className` pass through. */
export const RenderAndClassName: Story = {
  render: (args) => (
    <div className="h-64 rounded-lg border border-border">
      <Sidebar.Root {...args} className="w-56" data-testid="root">
        <Sidebar.Content>
          <Sidebar.List>
            <Sidebar.Item
              ref={linkRef}
              render={<a href="#custom" data-router="true" />}
              className="font-semibold"
              current
            >
              Custom
            </Sidebar.Item>
          </Sidebar.List>
        </Sidebar.Content>
      </Sidebar.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "Custom" });
    await expect(linkRef.current).toBe(link);
    await expect(link).toHaveAttribute("data-router", "true");
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toHaveClass("font-semibold");
    await expect(link.parentElement?.tagName).toBe("LI");
    const root = canvas.getByTestId("root");
    await expect(root).toHaveClass("w-56");
    await expect(root).not.toHaveClass("w-64");
  },
};
