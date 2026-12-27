import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";
import { Button } from "../button/Button";
import { Table } from "../table/Table";
import { Card, type CardRootProps } from "./Card";

const meta = {
  title: "Layout/Card",
  component: Card.Root,
  args: {
    className: "w-80",
  },
  render: (args: CardRootProps) => (
    <Card.Root {...args}>
      <Card.Header>
        <Card.Title>Monthly report</Card.Title>
        <Card.Description>Sales from the last 30 days.</Card.Description>
      </Card.Header>
      <Card.Body>Revenue grew 12% compared with the previous month.</Card.Body>
    </Card.Root>
  ),
} satisfies Meta<typeof Card.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The computed `rgb()` of a CSS color, to compare it with an element's computed color. */
function colorOf(color: string, parent: Element = document.body) {
  const probe = document.createElement("span");
  probe.style.color = color;
  parent.append(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
}

/** Every style rule of the page, also the ones nested in `@media`, `@layer` or `@supports`. */
function cssRules(): CSSRule[] {
  const walk = (rules: CSSRuleList): CSSRule[] =>
    Array.from(rules).flatMap((rule) => ("cssRules" in rule ? [rule, ...walk((rule as CSSGroupingRule).cssRules)] : [rule]));
  return Array.from(document.styleSheets).flatMap((sheet) => {
    try {
      return walk(sheet.cssRules);
    } catch {
      return [];
    }
  });
}

/** The default variant: a border on the surface color, no shadow. */
export const Outlined: Story = {
  args: { "data-testid": "card" } as CardRootProps,
  play: async ({ canvas }) => {
    const card = canvas.getByTestId("card");
    await expect(card).toHaveClass("border-(length:--mz-border-width-default)", "border-(--mz-card-border-color)", "bg-surface");
    await expect(card).not.toHaveClass("shadow-md");
    // The default padding (`md`) and the gap between parts.
    await expect(card).toHaveClass("p-6", "gap-4");
    // The border token defaults to the semantic border color: no visual change.
    await expect(getComputedStyle(card).borderTopColor).toBe(colorOf("var(--mz-color-border-default)"));
    // The title is a heading by default (level 3) and the description is plain text.
    await expect(canvas.getByRole("heading", { name: "Monthly report", level: 3 })).toBeVisible();
    await expect(canvas.getByText("Sales from the last 30 days.").tagName).toBe("P");
  },
};

/** Lifted off the page with a shadow, on the raised surface color. */
export const Elevated: Story = {
  args: { variant: "elevated", "data-testid": "card" } as CardRootProps,
  play: async ({ canvas }) => {
    const card = canvas.getByTestId("card");
    await expect(card).toHaveClass("shadow-md", "bg-surface-raised");
    await expect(card).not.toHaveClass("border-(length:--mz-border-width-default)");
  },
};

/** `render` turns the title into the heading level that fits the page outline. */
export const TitleAsH2: Story = {
  render: (args: CardRootProps) => (
    <Card.Root {...args}>
      <Card.Header>
        <Card.Title render={<h2 />}>Account settings</Card.Title>
      </Card.Header>
      <Card.Body>Manage your profile and preferences.</Card.Body>
    </Card.Root>
  ),
  play: async ({ canvas }) => {
    const heading = canvas.getByRole("heading", { name: "Account settings", level: 2 });
    await expect(heading.tagName).toBe("H2");
    // The title keeps its styles on the new element.
    await expect(heading).toHaveClass("font-semibold");
  },
};

/** Every part is optional: a body alone is a valid card. */
export const BodyOnly: Story = {
  args: { "data-testid": "card" } as CardRootProps,
  render: (args: CardRootProps) => (
    <Card.Root {...args}>
      <Card.Body>Just some grouped content.</Card.Body>
    </Card.Root>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId("card")).toHaveTextContent("Just some grouped content.");
    await expect(canvas.queryByRole("heading")).not.toBeInTheDocument();
  },
};

/** The footer holds the card's actions, aligned to the end. */
export const WithFooterActions: Story = {
  render: (args: CardRootProps) => (
    <Card.Root {...args}>
      <Card.Header>
        <Card.Title>Delete project?</Card.Title>
        <Card.Description>This removes every file in the project.</Card.Description>
      </Card.Header>
      <Card.Footer>
        <Button variant="secondary">Cancel</Button>
        <Button variant="danger">Delete</Button>
      </Card.Footer>
    </Card.Root>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Cancel" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Delete" })).toBeVisible();
  },
};

/**
 * Parts forward native props and `ref`, and `className` merges with the defaults
 * (the consumer wins on conflicts). `render` on the root turns it into an `article`.
 */
export const CustomElementAndClasses: Story = {
  render: (args: CardRootProps) => (
    <Card.Root {...args} render={<article />} aria-labelledby="card-title" className="w-80 p-8">
      <Card.Title id="card-title">Release notes</Card.Title>
      <Card.Body>Version 0.2 adds the Card.</Card.Body>
    </Card.Root>
  ),
  play: async ({ canvas }) => {
    const article = canvas.getByRole("article", { name: "Release notes" });
    await expect(article).toHaveClass("p-8");
    await expect(article).not.toHaveClass("p-6");
  },
};

/** Both variants in dark mode. Switch the toolbar theme to compare with light mode. */
export const DarkMode: Story = {
  globals: { theme: "dark" },
  render: (args: CardRootProps) => (
    <div className="flex flex-col gap-4 bg-canvas p-4">
      <Card.Root {...args} variant="outlined">
        <Card.Header>
          <Card.Title>Outlined</Card.Title>
          <Card.Description>Border on the surface color.</Card.Description>
        </Card.Header>
      </Card.Root>
      <Card.Root {...args} variant="elevated">
        <Card.Header>
          <Card.Title>Elevated</Card.Title>
          <Card.Description>Shadow on the raised surface.</Card.Description>
        </Card.Header>
      </Card.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("heading")).toHaveLength(2);
    await expect(document.documentElement.dataset.theme).toBe("dark");
  },
};

/** `padding` sets the space around the content and between the parts: `sm`, `md` (default) or `lg`. */
export const PaddingSizes: Story = {
  render: (args: CardRootProps) => (
    <div className="flex flex-col gap-4">
      {(["sm", "md", "lg"] as const).map((padding) => (
        <Card.Root {...args} key={padding} padding={padding} data-testid={`card-${padding}`}>
          <Card.Header>
            <Card.Title>Padding {padding}</Card.Title>
            <Card.Description>Space around and between the parts.</Card.Description>
          </Card.Header>
          <Card.Body>Revenue grew 12% compared with the previous month.</Card.Body>
        </Card.Root>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId("card-sm")).toHaveClass("p-4", "gap-3");
    await expect(canvas.getByTestId("card-md")).toHaveClass("p-6", "gap-4");
    await expect(canvas.getByTestId("card-lg")).toHaveClass("p-8", "gap-6");
  },
};

/**
 * `padding="none"` removes the padding and the gap: the card is only the surface. The
 * root stays a flex column, so the content can set its own spacing, also by screen size
 * (`className="gap-3 p-4 md:gap-4 md:p-6"`).
 */
export const NoPadding: Story = {
  render: (args: CardRootProps) => (
    <div className="flex flex-col gap-4">
      <Card.Root {...args} padding="none" data-testid="bare">
        <Card.Body>Only the surface: no padding, no gap.</Card.Body>
      </Card.Root>
      <Card.Root {...args} padding="none" className="w-80 gap-3 p-4 md:gap-4 md:p-6" data-testid="custom">
        <Card.Header>
          <Card.Title>Monthly report</Card.Title>
          <Card.Description>Spacing set by the content, per screen size.</Card.Description>
        </Card.Header>
        <Card.Body>Revenue grew 12% compared with the previous month.</Card.Body>
      </Card.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    const bare = getComputedStyle(canvas.getByTestId("bare"));
    await expect(bare.paddingTop).toBe("0px");
    await expect(bare.paddingLeft).toBe("0px");
    await expect(bare.rowGap).toBe("normal");
    const custom = canvas.getByTestId("custom");
    await expect(custom).toHaveClass("flex", "flex-col", "gap-3", "p-4", "md:p-6");
    await expect(custom).not.toHaveClass("p-6", "gap-4");
  },
};

/**
 * A table that reaches the card's edges: `padding="none"` on the card, and padding only
 * on the header, lined up with the table cells. The table's last row has no divider, so
 * the card's border closes it.
 */
export const TableToTheEdge: Story = {
  args: { padding: "none", className: "w-96", "data-testid": "card" } as CardRootProps,
  render: (args: CardRootProps) => (
    <Card.Root {...args} render={<section />} aria-labelledby="expenses-title">
      <Card.Header className="px-4 pt-4 pb-2">
        <Card.Title id="expenses-title">Recent expenses</Card.Title>
        <Card.Description>The last four card purchases.</Card.Description>
      </Card.Header>
      <Table.Root label="Recent expenses" data-testid="table">
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell>Description</Table.HeaderCell>
            <Table.HeaderCell numeric>Amount</Table.HeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {[
            ["Groceries", "$84.20"],
            ["Bus pass", "$45.00"],
            ["Bookstore", "$23.90"],
            ["Pharmacy", "$12.35"],
          ].map(([description, amount]) => (
            <Table.Row key={description}>
              <Table.Cell>{description}</Table.Cell>
              <Table.Cell numeric>{amount}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
    </Card.Root>
  ),
  play: async ({ canvas }) => {
    const card = canvas.getByTestId("card");
    await expect(canvas.getByRole("region", { name: "Recent expenses" }).tagName).toBe("SECTION");
    // The table's container touches the card's border on both sides and at the bottom.
    const container = canvas.getByTestId("table").parentElement as HTMLElement;
    const inner = card.getBoundingClientRect();
    const border = parseFloat(getComputedStyle(card).borderTopWidth);
    const box = container.getBoundingClientRect();
    await expect(box.left).toBeCloseTo(inner.left + border, 0);
    await expect(box.right).toBeCloseTo(inner.right - border, 0);
    await expect(box.bottom).toBeCloseTo(inner.bottom - border, 0);
    await expect(canvas.getAllByRole("row")).toHaveLength(5);
  },
};

/**
 * `--mz-card-shadow` gives outlined cards a shadow, and a card rendered as a link
 * (`render={<a href />}`) can move and change its shadow while pressed, with
 * `--mz-card-active-translate` and `--mz-card-active-shadow`. All three have no effect by
 * default; here a wrapper sets a hard offset shadow.
 */
export const ThemedShadow: Story = {
  render: () => (
    <div
      className="flex gap-6 p-2"
      style={
        {
          "--mz-card-shadow": "4px 4px 0 var(--mz-color-fg-default)",
          "--mz-card-active-shadow": "1px 1px 0 var(--mz-color-fg-default)",
          "--mz-card-active-translate": "2px",
        } as React.CSSProperties
      }
    >
      <Card.Root className="w-56" data-testid="plain">
        <Card.Title>Plain card</Card.Title>
        <Card.Description>A hard shadow from the token.</Card.Description>
      </Card.Root>
      <Card.Root className="w-56 no-underline" render={<a href="#product" />}>
        <Card.Title>Card as a link</Card.Title>
        <Card.Description>Moves while pressed.</Card.Description>
      </Card.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(getComputedStyle(canvas.getByTestId("plain")).boxShadow).toContain("4px 4px 0px 0px");
    const link = canvas.getByRole("link", { name: /Card as a link/ });
    await expect(getComputedStyle(link).boxShadow).toContain("4px 4px 0px 0px");
    await expect(getComputedStyle(link).translate).toBe("none");
  },
};

/**
 * `--mz-card-border-color` is a component token: a theme can give cards a stronger
 * border than the dividers inside them. Here a wrapper sets it to the strong border
 * color, while the table rows keep the default divider color.
 */
export const ThemedBorder: Story = {
  args: { padding: "none", className: "w-80", "data-testid": "card" } as CardRootProps,
  render: (args: CardRootProps) => (
    <div style={{ "--mz-card-border-color": "var(--mz-color-border-strong)" } as React.CSSProperties}>
      <Card.Root {...args}>
        <Card.Header className="px-4 pt-4 pb-2">
          <Card.Title>Accounts</Card.Title>
        </Card.Header>
        <Table.Root label="Accounts">
          <Table.Body>
            <Table.Row>
              <Table.Cell>Checking</Table.Cell>
              <Table.Cell numeric data-testid="cell">
                $1,204.00
              </Table.Cell>
            </Table.Row>
            <Table.Row>
              <Table.Cell>Savings</Table.Cell>
              <Table.Cell numeric>$8,530.00</Table.Cell>
            </Table.Row>
          </Table.Body>
        </Table.Root>
      </Card.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    const card = canvas.getByTestId("card");
    await expect(getComputedStyle(card).borderTopColor).toBe(colorOf("var(--mz-color-border-strong)", card));
    // The dividers inside the card keep the semantic border color.
    await expect(getComputedStyle(canvas.getByTestId("cell")).borderBottomColor).toBe(
      colorOf("var(--mz-color-border-default)", card),
    );
  },
};

/**
 * The border token follows a nested `data-theme`: inside a dark area the card's border
 * takes the dark value, even when the page around it is light.
 */
export const BorderInNestedDarkArea: Story = {
  args: { "data-testid": "card" } as CardRootProps,
  render: (args: CardRootProps) => (
    <div data-theme="dark" className="bg-canvas p-4">
      <Card.Root {...args}>
        <Card.Body>A card inside a dark area of a light page.</Card.Body>
      </Card.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    const card = canvas.getByTestId("card");
    await expect(getComputedStyle(card).borderTopColor).toBe(colorOf("var(--mz-color-border-default)", card));
    await expect(getComputedStyle(card).borderTopColor).not.toBe(colorOf("var(--mz-color-border-default)"));
  },
};

/**
 * `size` picks the radius and shadow tokens: `md` reads `--mz-card-radius` and
 * `--mz-card-shadow`, `lg` reads `--mz-card-radius-lg` and `--mz-card-shadow-lg`. By default
 * `lg` follows `md`, so both cards look the same.
 */
export const Sizes: Story = {
  render: () => (
    <div className="flex gap-6 p-2">
      <Card.Root className="w-56" data-testid="md">
        <Card.Title>Regular card</Card.Title>
      </Card.Root>
      <Card.Root className="w-56" size="lg" data-testid="lg">
        <Card.Title>Large card</Card.Title>
      </Card.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    const md = getComputedStyle(canvas.getByTestId("md"));
    const lg = getComputedStyle(canvas.getByTestId("lg"));
    await expect(canvas.getByTestId("lg")).toHaveClass(
      "rounded-[var(--mz-card-radius-lg,var(--mz-card-radius))]",
      "shadow-[shadow:var(--mz-card-shadow-lg,var(--mz-card-shadow))]",
    );
    await expect(lg.borderTopLeftRadius).toBe(md.borderTopLeftRadius);
    await expect(lg.boxShadow).toBe(md.boxShadow);
    // The size does not touch the padding.
    await expect(canvas.getByTestId("lg")).toHaveClass("p-6");
  },
};

/**
 * A theme sets the size tokens to tell a featured card apart: here the regular card has a
 * 16px radius and a 4px hard shadow, and the large one 20px and 6px. A theme can also
 * change them per breakpoint, with a media query around the same declarations.
 */
export const ThemedSizes: Story = {
  render: () => (
    <div
      className="flex gap-6 p-2"
      style={
        {
          "--mz-card-radius": "1rem",
          "--mz-card-shadow": "4px 4px 0 var(--mz-color-fg-default)",
          "--mz-card-radius-lg": "1.25rem",
          "--mz-card-shadow-lg": "6px 6px 0 var(--mz-color-fg-default)",
        } as React.CSSProperties
      }
    >
      <Card.Root className="w-56" data-testid="md">
        <Card.Title>Regular card</Card.Title>
      </Card.Root>
      <Card.Root className="w-56" size="lg" data-testid="lg">
        <Card.Title>Featured card</Card.Title>
      </Card.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    const md = getComputedStyle(canvas.getByTestId("md"));
    const lg = getComputedStyle(canvas.getByTestId("lg"));
    await expect(md.borderTopLeftRadius).toBe("16px");
    await expect(md.boxShadow).toContain("4px 4px 0px 0px");
    await expect(lg.borderTopLeftRadius).toBe("20px");
    await expect(lg.boxShadow).toContain("6px 6px 0px 0px");
  },
};

/*
 * A theme set only in an area of the page, in a class inside the element with data-theme. The `lg` tokens
 * are optional and read with the `md` ones as the fallback on the card itself, so the class reaches the
 * large card too.
 */
const areaThemeCss = `
.card-area-theme {
  --mz-card-radius: var(--mz-radius-2xl);
  --mz-card-shadow: 4px 4px 0 var(--mz-color-fg-default);
}
`;

/** A theme in a nested class reaches the large card, which follows the `md` tokens by default. */
export const AreaTheme: Story = {
  render: () => (
    <div className="flex flex-col gap-6 p-2">
      <style>{areaThemeCss}</style>
      <Card.Root className="w-56" size="lg" data-testid="default-lg">
        <Card.Title>Featured card</Card.Title>
      </Card.Root>
      <div className="card-area-theme flex gap-6">
        <Card.Root className="w-56" data-testid="md">
          <Card.Title>Regular card</Card.Title>
        </Card.Root>
        <Card.Root className="w-56" size="lg" data-testid="lg">
          <Card.Title>Featured card in the area</Card.Title>
        </Card.Root>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const base = getComputedStyle(canvas.getByTestId("default-lg"));
    await expect(base.borderTopLeftRadius).toBe("8px");
    await expect(base.boxShadow).not.toMatch(/[1-9]px/);
    for (const id of ["md", "lg"]) {
      const card = getComputedStyle(canvas.getByTestId(id));
      await expect(card.borderTopLeftRadius).toBe("16px");
      await expect(card.boxShadow).toContain("4px 4px 0px 0px");
    }
  },
};

/**
 * A card rendered as a link takes `--mz-card-link-hover-color` while the pointer is over it,
 * on its text and on its title. By default it is the card's text color, so nothing changes;
 * here a wrapper sets it to the primary text color. Hover the card to see it.
 */
export const LinkHoverColor: Story = {
  render: () => (
    <div style={{ "--mz-card-link-hover-color": "var(--mz-color-primary-text)" } as React.CSSProperties}>
      <Card.Root className="w-64 no-underline" render={<a href="#product" />}>
        <Card.Title>Space capybara</Card.Title>
        <Card.Body>$ 49.90</Card.Body>
      </Card.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: /Space capybara/ });
    await expect(link).toHaveClass("[&[href]]:hover:text-[color:var(--mz-card-link-hover-color,var(--mz-color-fg-default))]");
    await expect(canvas.getByRole("heading", { name: "Space capybara" })).toHaveClass(
      "group-[[href]]/card:group-hover/card:text-[color:var(--mz-card-link-hover-color,var(--mz-color-fg-default))]",
    );
    // The hover rule resolves the token set by the wrapper.
    await expect(hoverColorOn(link)).toBe(colorOf("var(--mz-color-primary-text)", link));
    // At rest the card keeps its text color.
    await expect(getComputedStyle(link).color).toBe(colorOf("var(--mz-color-fg-default)", link));
    // Tailwind generated both hover rules (the card's and the title's), behind `(hover: hover)`.
    const hoverRules = cssRules().filter(
      (rule) => rule instanceof CSSStyleRule && rule.style.color.includes("--mz-card-link-hover-color"),
    );
    await expect(hoverRules.length).toBeGreaterThanOrEqual(2);
    await userEvent.hover(link);
  },
};

/**
 * The color of the card's hover rule (`var(--mz-card-link-hover-color, <fallback>)`), resolved on
 * an element inside `parent`, as the hovered card would compute it.
 */
function hoverColorOn(parent: Element) {
  const rule = cssRules().find(
    (rule) => rule instanceof CSSStyleRule && rule.style.color.includes("--mz-card-link-hover-color"),
  ) as CSSStyleRule | undefined;
  return colorOf(rule?.style.color ?? "", parent);
}

/**
 * The hover color token is optional (ADR 0032): unset, the hover rule falls back to the card's
 * text color, so nothing changes on hover by default.
 */
export const LinkHoverColorDefault: Story = {
  render: () => (
    <Card.Root className="w-64 no-underline" render={<a href="#product" />} data-testid="card">
      <Card.Title>Space capybara</Card.Title>
    </Card.Root>
  ),
  play: async ({ canvas }) => {
    const card = canvas.getByTestId("card");
    await expect(getComputedStyle(card).getPropertyValue("--mz-card-link-hover-color").trim()).toBe("");
    await expect(hoverColorOn(card)).toBe(colorOf("var(--mz-color-fg-default)", card));
  },
};

/**
 * A theme set in a class of an area changes `--mz-color-fg-default`. The hover color's fallback
 * is resolved on the card, so the card rendered as a link follows the area on hover too.
 */
export const LinkHoverColorAreaTheme: Story = {
  render: () => (
    <>
      <style>{`.card-area-theme { --mz-color-fg-default: var(--mz-color-primary-text); }`}</style>
      <div className="card-area-theme">
        <Card.Root className="w-64 no-underline" render={<a href="#product" />} data-testid="card">
          <Card.Title>Space capybara</Card.Title>
        </Card.Root>
      </div>
    </>
  ),
  play: async ({ canvas }) => {
    const card = canvas.getByTestId("card");
    await expect(hoverColorOn(card)).toBe(colorOf("var(--mz-color-primary-text)", document.body));
    await expect(hoverColorOn(card)).not.toBe(colorOf("var(--mz-color-fg-default)", document.body));
  },
};
