import type { Meta, StoryObj } from "@storybook/react-vite";
import { Inbox, Plus, SearchX } from "lucide-react";
import { useState } from "react";
import { expect, fn, userEvent } from "storybook/test";
import { Button } from "../button/Button";
import { EmptyState, type EmptyStateRootProps } from "./EmptyState";

const onClear = fn();

const meta = {
  title: "Feedback/EmptyState",
  component: EmptyState.Root,
  args: { className: "w-96", "data-testid": "empty" } as EmptyStateRootProps,
  argTypes: {
    variant: { control: "inline-radio", options: ["plain", "dashed"] },
  },
  render: (args: EmptyStateRootProps) => (
    <EmptyState.Root {...args}>
      <EmptyState.Media>
        <SearchX />
      </EmptyState.Media>
      <EmptyState.Title>No products found</EmptyState.Title>
      <EmptyState.Description>Try another search or clear the filters.</EmptyState.Description>
      <EmptyState.Actions>
        <Button variant="secondary" onClick={onClear}>
          Clear search and filters
        </Button>
      </EmptyState.Actions>
    </EmptyState.Root>
  ),
} satisfies Meta<typeof EmptyState.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The default: no frame, an icon in a round badge, title, description and an action. */
export const Plain: Story = {
  play: async ({ canvas }) => {
    const root = canvas.getByTestId("empty");
    await expect(root.tagName).toBe("DIV");
    await expect(root).not.toHaveClass("border-dashed");
    // Not a live region by default.
    await expect(root).not.toHaveAttribute("role");
    await expect(canvas.getByRole("heading", { name: "No products found", level: 3 })).toBeVisible();
    await expect(canvas.getByText("Try another search or clear the filters.").tagName).toBe("P");
    // The icon is decorative: hidden from screen readers, sized and framed.
    const media = root.querySelector("svg")?.parentElement;
    await expect(media).toHaveAttribute("aria-hidden", "true");
    await expect(media).toHaveClass("rounded-full", "bg-muted");
  },
};

/** `variant="dashed"` draws a dashed border, for the area of an empty list or drop zone. */
export const Dashed: Story = {
  args: { variant: "dashed" },
  play: async ({ canvas }) => {
    const root = canvas.getByTestId("empty");
    await expect(root).toHaveClass("border-(length:--mz-border-width-default)", "border-dashed", "border-border-strong");
    await expect(getComputedStyle(root).borderTopStyle).toBe("dashed");
  },
};

/** Both variants in dark mode; axe checks the contrast there too. */
export const Dark: Story = {
  globals: { theme: "dark" },
  render: (args: EmptyStateRootProps) => (
    <div className="flex flex-col gap-4">
      {(["plain", "dashed"] as const).map((variant) => (
        <EmptyState.Root key={variant} {...args} variant={variant} data-testid={variant}>
          <EmptyState.Media>
            <Inbox />
          </EmptyState.Media>
          <EmptyState.Title>No messages</EmptyState.Title>
          <EmptyState.Description>New messages show up here.</EmptyState.Description>
        </EmptyState.Root>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await expect(canvas.getAllByRole("heading", { name: "No messages" })).toHaveLength(2);
  },
};

/** The action stays in the Tab order and works with the keyboard. */
export const KeyboardAction: Story = {
  play: async ({ canvas }) => {
    onClear.mockClear();
    const clear = canvas.getByRole("button", { name: "Clear search and filters" });
    await userEvent.tab();
    await expect(clear).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(onClear).toHaveBeenCalledTimes(1);
  },
};

/** Several actions wrap and stay centered. */
export const SeveralActions: Story = {
  args: { variant: "dashed" },
  render: (args: EmptyStateRootProps) => (
    <EmptyState.Root {...args}>
      <EmptyState.Media>
        <Inbox />
      </EmptyState.Media>
      <EmptyState.Title>No products yet</EmptyState.Title>
      <EmptyState.Description>Add your first product or import a spreadsheet.</EmptyState.Description>
      <EmptyState.Actions>
        <Button>
          <Plus /> New product
        </Button>
        <Button variant="secondary">Import</Button>
      </EmptyState.Actions>
    </EmptyState.Root>
  ),
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "New product" })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Import" })).toHaveFocus();
  },
};

/**
 * `variant="illustration"` on `EmptyState.Media` shows an image as it is, without the
 * round badge. A meaningful image gets `aria-hidden={false}` and a text alternative.
 */
export const Illustration: Story = {
  render: (args: EmptyStateRootProps) => (
    <EmptyState.Root {...args}>
      <EmptyState.Media variant="illustration" aria-hidden={false}>
        <svg role="img" aria-label="An empty galaxy" viewBox="0 0 120 80" className="h-20 w-32 text-primary-text">
          <circle cx="60" cy="40" r="18" fill="none" stroke="currentColor" strokeWidth="3" />
          <ellipse cx="60" cy="40" rx="44" ry="10" fill="none" stroke="currentColor" strokeWidth="2" />
          <circle cx="16" cy="14" r="2" fill="currentColor" />
          <circle cx="104" cy="66" r="2" fill="currentColor" />
        </svg>
      </EmptyState.Media>
      <EmptyState.Title>Nothing here in this galaxy</EmptyState.Title>
    </EmptyState.Root>
  ),
  play: async ({ canvas }) => {
    const image = canvas.getByRole("img", { name: "An empty galaxy" });
    const media = image.parentElement;
    await expect(media).toHaveAttribute("aria-hidden", "false");
    await expect(media).not.toHaveClass("rounded-full");
    // The illustration keeps its own size.
    await expect(image).toHaveClass("h-20", "w-32");
  },
};

/** Only a title: every other part is optional. */
export const TitleOnly: Story = {
  render: (args: EmptyStateRootProps) => (
    <EmptyState.Root {...args}>
      <EmptyState.Title>No results</EmptyState.Title>
    </EmptyState.Root>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId("empty").children).toHaveLength(1);
  },
};

/**
 * `render` picks the heading level of the title (or turns it into plain text) and the
 * root element. `role="status"` announces the empty state when it replaces a list.
 */
export const RenderAndRole: Story = {
  args: { render: <section />, role: "status" } as EmptyStateRootProps,
  render: (args: EmptyStateRootProps) => (
    <EmptyState.Root {...args}>
      <EmptyState.Title render={<h2 />}>No orders</EmptyState.Title>
    </EmptyState.Root>
  ),
  play: async ({ canvas }) => {
    const root = canvas.getByRole("status");
    await expect(root.tagName).toBe("SECTION");
    const heading = canvas.getByRole("heading", { name: "No orders", level: 2 });
    await expect(heading).toHaveClass("font-semibold");
  },
};

/** `className` is merged on every part, and the project wins on conflicts. */
export const ClassNameMerge: Story = {
  render: (args: EmptyStateRootProps) => (
    <EmptyState.Root {...args} className="py-4">
      <EmptyState.Media className="size-16" data-testid="media">
        <Inbox />
      </EmptyState.Media>
      <EmptyState.Title className="text-xl">Empty</EmptyState.Title>
    </EmptyState.Root>
  ),
  play: async ({ canvas }) => {
    const root = canvas.getByTestId("empty");
    await expect(root).toHaveClass("py-4");
    await expect(root).not.toHaveClass("py-10");
    const media = canvas.getByTestId("media");
    await expect(media).toHaveClass("size-16");
    await expect(media).not.toHaveClass("size-12");
    const title = canvas.getByRole("heading", { name: "Empty" });
    await expect(title).toHaveClass("text-xl");
    await expect(title).not.toHaveClass("text-lg");
  },
};

/** `ref` reaches the root element. */
export const ForwardsRef: Story = {
  render: (args: EmptyStateRootProps) => <RefProbe {...args} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId("ref-target")).toHaveTextContent("DIV");
  },
};

function RefProbe(props: EmptyStateRootProps) {
  const [tag, setTag] = useState("");
  return (
    <div>
      <EmptyState.Root {...props} ref={(node: HTMLElement | null) => setTag(node?.tagName ?? "")}>
        <EmptyState.Title>Ref probe</EmptyState.Title>
      </EmptyState.Root>
      <span data-testid="ref-target">{tag}</span>
    </div>
  );
}
