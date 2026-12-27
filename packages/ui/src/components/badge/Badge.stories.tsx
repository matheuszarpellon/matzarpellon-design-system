import type { Meta, StoryObj } from "@storybook/react-vite";
import { Check } from "lucide-react";
import { createRef, type CSSProperties } from "react";
import { expect } from "storybook/test";
import { Table } from "../table/Table";
import { Badge, badgeTones, type BadgeProps } from "./Badge";

const variants = ["solid", "subtle", "dashed"] as const satisfies BadgeProps["variant"][];
const sizes = ["xs", "sm", "md", "lg"] as const satisfies BadgeProps["size"][];

const meta = {
  title: "Feedback/Badge",
  component: Badge,
  args: {
    children: "Badge",
  },
  argTypes: {
    tone: { control: "inline-radio", options: badgeTones },
    variant: { control: "inline-radio", options: variants },
    size: { control: "inline-radio", options: sizes },
    inline: { control: "boolean" },
    uppercase: { control: "boolean" },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const badge = canvas.getByText("Badge");
    await expect(badge).toBeVisible();
    await expect(badge.tagName).toBe("SPAN");
  },
};

export const Tones: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      {badgeTones.map((tone) => (
        <Badge key={tone} {...args} tone={tone}>
          {tone}
        </Badge>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const tone of badgeTones) {
      await expect(canvas.getByText(tone)).toBeVisible();
    }
  },
};

export const Variants: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      {variants.map((variant) => (
        <Badge key={variant} {...args} variant={variant}>
          {variant}
        </Badge>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    // The two variants of a tone must look different.
    const solid = getComputedStyle(canvas.getByText("solid")).backgroundColor;
    const subtle = getComputedStyle(canvas.getByText("subtle")).backgroundColor;
    await expect(solid).not.toBe(subtle);
  },
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      {sizes.map((size) => (
        <Badge key={size} {...args} size={size}>
          Size {size}
        </Badge>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const xs = canvas.getByText("Size xs").getBoundingClientRect().height;
    const sm = canvas.getByText("Size sm").getBoundingClientRect().height;
    const md = canvas.getByText("Size md").getBoundingClientRect().height;
    const lg = canvas.getByText("Size lg").getBoundingClientRect().height;
    await expect(xs).toBeLessThan(sm);
    await expect(sm).toBeLessThan(md);
    await expect(md).toBeLessThan(lg);
  },
};

/** The largest size, for a badge over a big photo: 16px text on a 28px pill. */
export const Large: Story = {
  args: { size: "lg", tone: "accent", variant: "solid", children: "New" },
  play: async ({ canvas }) => {
    const style = getComputedStyle(canvas.getByText("New"));
    await expect(style.fontSize).toBe("16px");
    await expect(style.fontWeight).toBe("500");
    await expect(style.height).toBe("28px");
    await expect(style.paddingLeft).toBe("12px");
  },
};

/**
 * `uppercase` shows the text in capital letters. Only the look changes: the text in the
 * DOM, read by screen readers, stays as written.
 */
export const Uppercase: Story = {
  args: { uppercase: true, tone: "primary", variant: "solid", children: "New" },
  play: async ({ canvas }) => {
    const badge = canvas.getByText("New");
    await expect(getComputedStyle(badge).textTransform).toBe("uppercase");
    await expect(badge).toHaveTextContent("New");
  },
};

/**
 * Test: by default the solid and subtle badges have no border, the dashed one has the
 * 1px of \`--mz-border-width-default\`, and the text is medium (semibold in \`xs\`), not
 * capitalized.
 */
export const DefaultTokens: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      {variants.map((variant) => (
        <Badge key={variant} {...args} variant={variant}>
          {variant}
        </Badge>
      ))}
      <Badge {...args} size="xs">
        compact
      </Badge>
    </div>
  ),
  play: async ({ canvas }) => {
    for (const variant of ["solid", "subtle"]) {
      await expect(getComputedStyle(canvas.getByText(variant)).borderTopWidth).toBe("0px");
    }
    await expect(getComputedStyle(canvas.getByText("dashed")).borderTopWidth).toBe("1px");
    await expect(getComputedStyle(canvas.getByText("solid")).fontWeight).toBe("500");
    await expect(getComputedStyle(canvas.getByText("solid")).textTransform).toBe("none");
    await expect(getComputedStyle(canvas.getByText("compact")).fontWeight).toBe("600");
  },
};

/** A theme's Badge tokens, set here on a wrapper as a theme sets them on \`:root\`. */
const themedBadges = {
  "--mz-badge-border-width": "2px",
  "--mz-badge-border-color": "var(--mz-color-fg-default)",
  "--mz-badge-dashed-border-width": "2px",
  "--mz-badge-font-weight": "var(--mz-font-weight-black)",
  "--mz-badge-xs-font-weight": "var(--mz-font-weight-black)",
} as CSSProperties;

/**
 * A theme outlines every badge and makes the text heavier through the Badge tokens
 * (\`--mz-badge-border-width\`, \`--mz-badge-border-color\`, \`--mz-badge-dashed-border-width\`,
 * \`--mz-badge-font-weight\`, \`--mz-badge-xs-font-weight\`), with no \`className\`. The \`xs\`
 * badge gives up the border width in its padding, so it keeps its height.
 */
export const ThemedTokens: Story = {
  render: (args) => (
    <div className="flex flex-col gap-3" style={themedBadges}>
      {sizes.map((size) => (
        <div key={size} className="flex items-center gap-3">
          <Badge {...args} size={size} tone="accent" variant="solid" uppercase>
            New {size}
          </Badge>
          <Badge {...args} size={size} tone="primary" variant="subtle" uppercase>
            Edition {size}
          </Badge>
          <Badge {...args} size={size} variant="dashed" uppercase>
            Hidden {size}
          </Badge>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const size of sizes) {
      const solid = getComputedStyle(canvas.getByText(`New ${size}`));
      await expect(solid.borderTopWidth).toBe("2px");
      await expect(solid.borderTopStyle).toBe("solid");
      await expect(solid.fontWeight).toBe("900");
      await expect(solid.textTransform).toBe("uppercase");
      const dashed = getComputedStyle(canvas.getByText(`Hidden ${size}`));
      await expect(dashed.borderTopWidth).toBe("2px");
      await expect(dashed.borderTopStyle).toBe("dashed");
      await expect(dashed.borderTopColor).toBe(dashed.color);
    }
    const xs = getComputedStyle(canvas.getByText("New xs"));
    await expect(xs.paddingTop).toBe("1px");
    await expect(xs.height).toBe(`${parseFloat(xs.lineHeight) + 6}px`);
  },
};

/**
 * The compact size for status labels: 11px semibold text and 3px × 8px padding. It has no
 * fixed height: the line height of the text plus the padding sets it.
 */
export const ExtraSmall: Story = {
  args: { size: "xs", tone: "info", children: "Open" },
  play: async ({ canvas }) => {
    const style = getComputedStyle(canvas.getByText("Open"));
    await expect(style.fontSize).toBe("11px");
    await expect(style.fontWeight).toBe("600");
    await expect(style.paddingTop).toBe("3px");
    await expect(style.paddingBottom).toBe("3px");
    await expect(style.paddingLeft).toBe("8px");
    await expect(style.paddingRight).toBe("8px");
    await expect(style.height).toBe(`${parseFloat(style.lineHeight) + 6}px`);
  },
};

/**
 * `dashed`: the soft background of `subtle` with a dashed border in the text color, for a
 * state that should stand apart from a filled badge by its shape too (for example, "No
 * photo" or "Hidden"). It keeps the height of the other variants in every size.
 */
export const Dashed: Story = {
  render: (args) => (
    <div className="flex flex-col gap-3">
      {sizes.map((size) => (
        <div key={size} className="flex items-center gap-3">
          <Badge {...args} size={size} variant="subtle">
            Subtle {size}
          </Badge>
          <Badge {...args} size={size} variant="dashed">
            No photo {size}
          </Badge>
          <Badge {...args} size={size} variant="dashed" tone="warning">
            Hidden {size}
          </Badge>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const size of sizes) {
      const subtle = canvas.getByText(`Subtle ${size}`);
      const dashed = canvas.getByText(`No photo ${size}`);
      const style = getComputedStyle(dashed);
      await expect(style.borderTopStyle).toBe("dashed");
      await expect(style.borderTopColor).toBe(style.color);
      await expect(style.backgroundColor).toBe(getComputedStyle(subtle).backgroundColor);
      await expect(dashed.getBoundingClientRect().height).toBeCloseTo(subtle.getBoundingClientRect().height, 1);
    }
  },
};

/**
 * `truncate` keeps the badge on one line and ends the text with an ellipsis when it does
 * not fit, here a long label over a narrow photo. The whole text stays in the DOM, so
 * screen readers (and `getByText`) still get all of it.
 */
export const Truncate: Story = {
  render: (args) => (
    <div className="flex w-40 flex-col items-start gap-2 rounded-lg bg-muted p-2" data-testid="photo">
      <Badge {...args} tone="accent" variant="solid" size="xs" truncate data-testid="badge">
        Limited edition: Cosmic Capybara spring collection
      </Badge>
      <Badge {...args} truncate>
        Short
      </Badge>
    </div>
  ),
  play: async ({ canvas }) => {
    const text = canvas.getByText("Limited edition: Cosmic Capybara spring collection");
    const badge = canvas.getByTestId("badge");
    const photo = canvas.getByTestId("photo");
    await expect(badge).toHaveTextContent("Limited edition: Cosmic Capybara spring collection");
    // One line, no wider than the container, and the text overflows behind an ellipsis.
    await expect(badge.getBoundingClientRect().width).toBeLessThanOrEqual(photo.clientWidth);
    await expect(getComputedStyle(text).textOverflow).toBe("ellipsis");
    await expect(getComputedStyle(text).whiteSpace).toBe("nowrap");
    await expect(text.scrollWidth).toBeGreaterThan(text.clientWidth);
    // A short text fits and is not cut.
    const short = canvas.getByText("Short");
    await expect(short.scrollWidth).toBeLessThanOrEqual(short.clientWidth);
  },
};

/** Every tone in every variant and size, to compare them side by side in light and dark mode. */
export const AllCombinations: Story = {
  render: (args) => (
    <div className="flex flex-col gap-3">
      {sizes.flatMap((size) =>
        variants.map((variant) => (
          <div key={`${size}-${variant}`} className="flex items-center gap-3">
            {badgeTones.map((tone) => (
              <Badge key={tone} {...args} tone={tone} variant={variant} size={size}>
                {tone} {variant} {size}
              </Badge>
            ))}
          </div>
        )),
      )}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const size of sizes) {
      for (const variant of variants) {
        for (const tone of badgeTones) {
          await expect(canvas.getByText(`${tone} ${variant} ${size}`)).toBeVisible();
        }
      }
    }
  },
};

/** The same stories in dark mode, so axe also checks the dark colors. */
export const AllCombinationsDark: Story = {
  ...AllCombinations,
  globals: { theme: "dark" },
  play: async (context) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await AllCombinations.play?.(context);
  },
};

/**
 * A badge with a count. When the number alone is unclear, add visually hidden text
 * (`aria-label` is not allowed on a `<span>` without a role).
 */
export const Count: Story = {
  render: (args) => (
    <p className="flex items-center gap-2 text-sm text-fg">
      Inbox
      <Badge {...args} tone="info" variant="solid" size="sm" data-testid="count">
        3<span className="sr-only"> unread messages</span>
      </Badge>
    </p>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId("count")).toHaveTextContent("3 unread messages");
  },
};

/** Distance from the top of the viewport to the baseline of the line `marker` sits on. */
function baselineOf(marker: HTMLElement) {
  // An empty inline-block sits with its bottom edge on the baseline.
  return marker.getBoundingClientRect().bottom;
}

/**
 * `inline` puts the badge on the baseline of the surrounding text, for a badge in the
 * middle of a sentence. Without it the badge is centered on the line (`vertical-align: middle`),
 * which is what you want next to an icon or a heading.
 */
export const InSentence: Story = {
  render: (args) => (
    <p className="max-w-md text-sm text-fg">
      The March invoice is{" "}
      <Badge {...args} tone="warning" size="xs" inline>
        Open
      </Badge>{" "}
      and the purchase at the bookstore is in{" "}
      <Badge {...args} tone="info" size="xs" inline>
        Installment 2/6
      </Badge>
      . The refund shows as{" "}
      <Badge {...args} tone="success" size="xs" inline>
        Refund
      </Badge>{" "}
      on the next invoice.
    </p>
  ),
  play: async ({ canvas }) => {
    for (const label of ["Open", "Installment 2/6", "Refund"]) {
      await expect(getComputedStyle(canvas.getByText(label)).verticalAlign).toBe("baseline");
    }
  },
};

/** A badge with `inline` inside a table cell, next to the cell text. */
export const InTableCell: Story = {
  render: (args) => (
    <Table.Root>
      <Table.Header>
        <Table.Row>
          <Table.HeaderCell>Description</Table.HeaderCell>
          <Table.HeaderCell numeric>Amount</Table.HeaderCell>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        <Table.Row>
          <Table.Cell>
            Bookstore{" "}
            <Badge {...args} tone="info" size="xs" inline>
              Installment 2/6
            </Badge>
          </Table.Cell>
          <Table.Cell numeric>$42.90</Table.Cell>
        </Table.Row>
        <Table.Row>
          <Table.Cell>
            Pharmacy{" "}
            <Badge {...args} tone="success" size="xs" inline>
              Refund
            </Badge>
          </Table.Cell>
          <Table.Cell numeric>-$18.00</Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table.Root>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("cell", { name: "Bookstore Installment 2/6" })).toBeVisible();
    await expect(canvas.getByRole("cell", { name: "Pharmacy Refund" })).toBeVisible();
  },
};

/**
 * Test: with `inline` the text of the badge, with or without an icon first, shares the
 * baseline of the surrounding text in every size. Without it the badge keeps
 * `vertical-align: middle`, as before.
 */
export const InlineBaseline: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4 text-base text-fg">
      {sizes.map((size) => (
        <p key={size}>
          Text
          <span data-testid={`outside-${size}`} className="inline-block" />{" "}
          <Badge {...args} size={size} inline data-testid={`badge-${size}`}>
            <Check aria-hidden />
            Paid
            <span data-testid={`inside-${size}`} className="inline-block" />
          </Badge>
        </p>
      ))}
      <p>
        Text <Badge {...args} data-testid="centered">Centered</Badge>
      </p>
    </div>
  ),
  play: async ({ canvas }) => {
    for (const size of sizes) {
      const outside = baselineOf(canvas.getByTestId(`outside-${size}`));
      const inside = baselineOf(canvas.getByTestId(`inside-${size}`));
      await expect(Math.abs(outside - inside)).toBeLessThanOrEqual(1);
      await expect(getComputedStyle(canvas.getByTestId(`badge-${size}`)).verticalAlign).toBe("baseline");
    }
    await expect(getComputedStyle(canvas.getByTestId("centered")).verticalAlign).toBe("middle");
  },
};

const badgeRef = createRef<HTMLSpanElement>();

/** Native props and `ref` reach the `<span>`, and the project's `className` wins on conflicts. */
export const NativePropsAndClassName: Story = {
  render: (args) => (
    <Badge {...args} ref={badgeRef} id="release-status" data-testid="badge" title="Released" className="rounded-none">
      Released
    </Badge>
  ),
  play: async ({ canvas }) => {
    const badge = canvas.getByTestId("badge");
    await expect(badgeRef.current).toBe(badge);
    await expect(badge).toHaveAttribute("id", "release-status");
    await expect(badge).toHaveAttribute("title", "Released");
    await expect(badge).toHaveClass("rounded-none");
    await expect(badge).not.toHaveClass("rounded-full");
    await expect(getComputedStyle(badge).borderTopLeftRadius).toBe("0px");
  },
};

/**
 * A theme set in a class of an area that changes semantic tokens (the default border width, the medium
 * and semibold weights, the default text color) and the declared `--mz-badge-border-width`. The other
 * Badge tokens are optional and fall back to the semantic tokens on the badge itself, so the badges
 * follow the area.
 */
export const AreaTheme: Story = {
  render: (args) => (
    <>
      <style>{`.badge-area-theme {
  --mz-border-width-default: 3px;
  --mz-font-weight-medium: 800;
  --mz-font-weight-semibold: 900;
  --mz-color-fg-default: var(--mz-color-danger-text);
  --mz-badge-border-width: 2px;
}`}</style>
      <div className="badge-area-theme flex items-center gap-3">
        <Badge {...args} variant="solid">
          solid
        </Badge>
        <Badge {...args} variant="dashed">
          dashed
        </Badge>
        <Badge {...args} size="xs">
          compact
        </Badge>
      </div>
    </>
  ),
  play: async ({ canvas }) => {
    const solid = canvas.getByText("solid");
    const probe = document.createElement("span");
    probe.style.color = "var(--mz-color-danger-text)";
    solid.append(probe);
    const danger = getComputedStyle(probe).color;
    probe.remove();
    await expect(getComputedStyle(solid).borderTopWidth).toBe("2px");
    await expect(getComputedStyle(solid).borderTopColor).toBe(danger);
    await expect(getComputedStyle(solid).fontWeight).toBe("800");
    await expect(getComputedStyle(canvas.getByText("dashed")).borderTopWidth).toBe("3px");
    await expect(getComputedStyle(canvas.getByText("compact")).fontWeight).toBe("900");
  },
};
