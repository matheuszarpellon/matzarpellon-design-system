import type { Meta, StoryObj } from "@storybook/react-vite";
import { Inbox, Plus, SearchX } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { expect, fn, userEvent } from "storybook/test";
import { Button } from "../button/Button";
import { EmptyState, type EmptyStateRootProps } from "./EmptyState";

const onClear = fn();

/** The computed color of a `--mz-*` color token inside `element`. */
function resolvedColor(element: HTMLElement, token: string) {
  const probe = document.createElement("span");
  probe.style.color = `var(${token})`;
  element.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

const meta = {
  title: "Feedback/EmptyState",
  component: EmptyState.Root,
  args: { className: "w-96", "data-testid": "empty" } as EmptyStateRootProps,
  argTypes: {
    variant: { control: "inline-radio", options: ["plain", "dashed"] },
    align: { control: "inline-radio", options: ["center", "start"] },
    density: { control: "inline-radio", options: ["default", "compact"] },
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
    await expect(root).toHaveClass(
      "border-(length:--mz-border-width-default)",
      "border-dashed",
      "border-[color:var(--mz-empty-state-border-color,var(--mz-color-border-strong))]",
    );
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

/**
 * By default it is centered, with 24px × 40px of padding, an 8px radius, no background, a
 * title in the font around it and a muted 14px description.
 */
export const DefaultLayout: Story = {
  args: { variant: "dashed" },
  play: async ({ canvas }) => {
    const root = canvas.getByTestId("empty");
    const style = getComputedStyle(root);
    await expect(root).toHaveAttribute("data-align", "center");
    await expect(style.alignItems).toBe("center");
    await expect(style.textAlign).toBe("center");
    await expect(style.paddingLeft).toBe("24px");
    await expect(style.paddingTop).toBe("40px");
    await expect(style.rowGap).toBe("16px");
    await expect(style.borderTopLeftRadius).toBe("8px");
    await expect(style.backgroundColor).toBe("rgba(0, 0, 0, 0)");
    await expect(getComputedStyle(canvas.getByRole("heading")).fontFamily).toBe(style.fontFamily);
    const description = getComputedStyle(canvas.getByText("Try another search or clear the filters."));
    await expect(description.fontSize).toBe("14px");
    await expect(getComputedStyle(canvas.getByRole("button").parentElement as HTMLElement).justifyContent).toBe("center");
  },
};

/**
 * `density="compact"` and `align="start"` fit a small area, such as a section of a form,
 * lined up with the content around it.
 */
export const CompactStart: Story = {
  args: { variant: "dashed", density: "compact", align: "start" },
  render: (args: EmptyStateRootProps) => (
    <EmptyState.Root {...args}>
      <EmptyState.Description>No one has removed a background yet.</EmptyState.Description>
      <EmptyState.Actions>
        <Button size="sm" variant="secondary">
          Try it
        </Button>
      </EmptyState.Actions>
    </EmptyState.Root>
  ),
  play: async ({ canvas }) => {
    const root = canvas.getByTestId("empty");
    const style = getComputedStyle(root);
    // Tailwind's items-start writes the logical keyword where the browser supports it.
    await expect(["flex-start", "flow-start", "start"]).toContain(style.alignItems);
    await expect(style.textAlign).toBe("start");
    await expect(style.paddingTop).toBe("12px");
    await expect(style.rowGap).toBe("8px");
    const actions = canvas.getByRole("button").parentElement as HTMLElement;
    await expect(["flex-start", "flow-start", "start"]).toContain(getComputedStyle(actions).justifyContent);
    await expect(Math.round(actions.getBoundingClientRect().left)).toBe(
      Math.round(canvas.getByRole("button").getBoundingClientRect().left),
    );
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Try it" })).toHaveFocus();
  },
};

/**
 * A theme changes the radius, the dashed border, the compact padding, the background,
 * the title font and the description with the `--mz-empty-state-*` tokens. Here: a larger
 * radius, a muted background, a serif title, a border and a description in the text color,
 * and 15px text.
 */
export const Themed: Story = {
  args: { variant: "dashed", density: "compact", align: "start" },
  render: (args: EmptyStateRootProps) => (
    <div
      style={
        {
          "--mz-empty-state-radius": "0.875rem",
          "--mz-empty-state-border-color": "var(--mz-color-fg-default)",
          "--mz-empty-state-padding-compact": "calc(var(--mz-spacing-base) * 3.5)",
          "--mz-empty-state-description-color": "var(--mz-color-fg-default)",
          "--mz-empty-state-description-font-size": "0.9375rem",
          "--mz-empty-state-bg": "var(--mz-color-bg-muted)",
          "--mz-empty-state-title-font-family": "Georgia, serif",
        } as CSSProperties
      }
    >
      <EmptyState.Root {...args}>
        <EmptyState.Title>No backgrounds removed</EmptyState.Title>
        <EmptyState.Description>No one has removed a background yet.</EmptyState.Description>
      </EmptyState.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    const root = canvas.getByTestId("empty");
    const style = getComputedStyle(root);
    await expect(style.borderTopLeftRadius).toBe("14px");
    await expect(style.paddingTop).toBe("14px");
    await expect(style.borderTopColor).toBe(style.color);
    await expect(style.backgroundColor).toBe(resolvedColor(root, "--mz-color-bg-muted"));
    await expect(getComputedStyle(canvas.getByRole("heading", { name: "No backgrounds removed" })).fontFamily).toContain("Georgia");
    const description = getComputedStyle(canvas.getByText("No one has removed a background yet."));
    await expect(description.fontSize).toBe("15px");
    await expect(description.color).toBe(style.color);
  },
};

/** The themed empty state in dark mode; axe checks the contrast on the themed background there too. */
export const ThemedDark: Story = {
  ...Themed,
  globals: { theme: "dark" },
  play: async (context) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await Themed.play?.(context);
  },
};

/**
 * A theme set in a class of an area that changes only semantic tokens: the large radius, the strong
 * border, the muted text and the grid unit. The `--mz-empty-state-*` tokens are optional and fall back
 * to them on the empty state itself, so it follows the area.
 */
export const AreaTheme: Story = {
  args: { variant: "dashed", density: "compact" },
  render: (args: EmptyStateRootProps) => (
    <>
      <style>{`.empty-state-area-theme {
  --mz-radius-lg: 0px;
  --mz-color-border-strong: var(--mz-color-fg-default);
  --mz-color-fg-muted: var(--mz-color-fg-default);
  --mz-spacing-base: 0.3125rem;
}`}</style>
      <div className="empty-state-area-theme">
        <EmptyState.Root {...args}>
          <EmptyState.Description>No one has removed a background yet.</EmptyState.Description>
        </EmptyState.Root>
      </div>
    </>
  ),
  play: async ({ canvas }) => {
    const root = canvas.getByTestId("empty");
    const style = getComputedStyle(root);
    await expect(style.borderTopLeftRadius).toBe("0px");
    await expect(style.borderTopColor).toBe(style.color);
    await expect(style.paddingTop).toBe("15px");
    await expect(getComputedStyle(canvas.getByText("No one has removed a background yet.")).color).toBe(style.color);
  },
};
