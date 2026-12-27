import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor } from "storybook/test";
import { MonthStepper, type MonthStepperProps, type YearMonth } from "./MonthStepper";

const sizes = ["sm", "md", "lg"] as const satisfies MonthStepperProps["size"][];

const meta = {
  title: "Forms/MonthStepper",
  component: MonthStepper,
  args: {
    defaultValue: { year: 2026, month: 12 },
    locale: "en-US",
    onValueChange: fn(),
  },
  argTypes: {
    size: { control: "inline-radio", options: sizes },
  },
} satisfies Meta<typeof MonthStepper>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The buttons move one month at a time, across the year boundary too. */
export const Default: Story = {
  play: async ({ args, canvas }) => {
    const group = canvas.getByRole("group", { name: "Month" });
    await expect(group).toHaveTextContent("December 2026");
    const label = canvas.getByText("December 2026");
    await expect(label).toHaveAttribute("aria-live", "polite");

    await userEvent.click(canvas.getByRole("button", { name: "Next month" }));
    await expect(label).toHaveTextContent("January 2027");
    await expect(args.onValueChange).toHaveBeenLastCalledWith({ year: 2027, month: 1 });

    await userEvent.click(canvas.getByRole("button", { name: "Previous month" }));
    await userEvent.click(canvas.getByRole("button", { name: "Previous month" }));
    await expect(label).toHaveTextContent("November 2026");
    await expect(args.onValueChange).toHaveBeenLastCalledWith({ year: 2026, month: 11 });
  },
};

/** Tab reaches the previous button and then the next one; Enter and Space press them. */
export const Keyboard: Story = {
  play: async ({ args, canvas }) => {
    const previous = canvas.getByRole("button", { name: "Previous month" });
    const next = canvas.getByRole("button", { name: "Next month" });
    await userEvent.tab();
    await expect(previous).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith({ year: 2026, month: 11 });
    await userEvent.tab();
    await expect(next).toHaveFocus();
    await userEvent.keyboard(" ");
    await userEvent.keyboard("{Enter}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith({ year: 2027, month: 1 });
    await expect(canvas.getByRole("group")).toHaveTextContent("January 2027");
  },
};

/**
 * At `min` and `max` the matching button is disabled. It stays focusable, so the focus is
 * not lost when the user reaches the bound with the keyboard.
 */
export const MinAndMax: Story = {
  args: {
    defaultValue: { year: 2026, month: 11 },
    min: { year: 2026, month: 10 },
    max: { year: 2026, month: 12 },
  },
  play: async ({ args, canvas }) => {
    const previous = canvas.getByRole("button", { name: "Previous month" });
    const next = canvas.getByRole("button", { name: "Next month" });
    await expect(previous).not.toHaveAttribute("aria-disabled");
    await expect(next).not.toHaveAttribute("aria-disabled");

    await userEvent.tab();
    await userEvent.tab();
    await expect(next).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(next).toHaveAttribute("aria-disabled", "true");
    await expect(next).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await userEvent.click(next);
    await expect(args.onValueChange).toHaveBeenCalledTimes(1);
    await expect(canvas.getByRole("group")).toHaveTextContent("December 2026");

    await userEvent.click(previous);
    await userEvent.click(previous);
    await expect(previous).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(previous);
    await expect(args.onValueChange).toHaveBeenCalledTimes(3);
    await expect(canvas.getByRole("group")).toHaveTextContent("October 2026");
  },
};

/** Controlled: the parent keeps the month. */
export const Controlled: Story = {
  render: function Render(args) {
    const [month, setMonth] = useState<YearMonth>({ year: 2026, month: 6 });
    return (
      <div className="flex flex-col items-start gap-2">
        <MonthStepper
          {...args}
          defaultValue={undefined}
          value={month}
          onValueChange={(next) => {
            args.onValueChange?.(next);
            setMonth(next);
          }}
        />
        <output>{`${month.year}-${month.month}`}</output>
      </div>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Next month" }));
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("2026-7"));
    await expect(canvas.getByRole("group")).toHaveTextContent("July 2026");
  },
};

/** Every text can be localized: the month by `locale` and `format`, the names by props. */
export const Localized: Story = {
  args: {
    locale: "pt-BR",
    format: { month: "short", year: "numeric" },
    previousLabel: "Mês anterior",
    nextLabel: "Próximo mês",
    "aria-label": "Mês da fatura",
  },
  play: async ({ canvas }) => {
    const group = canvas.getByRole("group", { name: "Mês da fatura" });
    const expected = new Intl.DateTimeFormat("pt-BR", { month: "short", year: "numeric" }).format(
      new Date(2026, 11, 1),
    );
    await expect(group).toHaveTextContent(expected);
    await expect(canvas.getByRole("button", { name: "Mês anterior" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Próximo mês" })).toBeVisible();
  },
};

/** The button heights match the Button sizes. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col items-start gap-3">
      {sizes.map((size) => (
        <MonthStepper key={size} {...args} size={size} aria-label={`Month ${size}`} />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const size of sizes) {
      await expect(canvas.getByRole("group", { name: `Month ${size}` })).toBeVisible();
    }
  },
};

/** The buttons do not move when the month name changes length. */
export const StableLayout: Story = {
  args: { defaultValue: { year: 2026, month: 4 } },
  play: async ({ canvas }) => {
    const next = canvas.getByRole("button", { name: "Next month" });
    const before = next.getBoundingClientRect().left;
    await userEvent.click(next);
    await expect(canvas.getByRole("group")).toHaveTextContent("May 2026");
    await expect(next.getBoundingClientRect().left).toBe(before);
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole("button", { name: "Previous month" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Next month" })).toBeDisabled();
    await userEvent.tab();
    await expect(document.activeElement).toBe(document.body);
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

/** The consumer's `className` and native props reach the group. */
export const CustomClassName: Story = {
  render: (args) => <MonthStepper {...args} className="gap-4" data-testid="stepper" />,
  play: async ({ canvas }) => {
    const group = canvas.getByTestId("stepper");
    await expect(group).toHaveClass("gap-4");
    await expect(group).not.toHaveClass("gap-1");
  },
};

/** Dark mode, so axe also checks the dark colors. */
export const DarkMode: Story = {
  globals: { theme: "dark" },
  args: { min: { year: 2026, month: 12 } },
  play: async ({ canvas }) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await expect(canvas.getByRole("button", { name: "Previous month" })).toHaveAttribute("aria-disabled", "true");
  },
};
