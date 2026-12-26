import type { Meta, StoryObj } from "@storybook/react-vite";
import { Plus } from "lucide-react";
import { useState } from "react";
import { expect, fn, userEvent, waitFor } from "storybook/test";
import { reducedMotionDeclarations } from "../../test/reducedMotion";
import { Accordion, type AccordionRootProps } from "./Accordion";

const faq = [
  { value: "shipping", question: "How long does shipping take?", answer: "Orders ship within two business days." },
  { value: "returns", question: "Can I return an item?", answer: "Yes, within 30 days of delivery." },
  { value: "support", question: "How do I contact support?", answer: "Write to us from the help page." },
];

function Items({ disabled }: { disabled?: string }) {
  return faq.map((entry) => (
    <Accordion.Item key={entry.value} value={entry.value} disabled={entry.value === disabled}>
      <Accordion.Trigger>{entry.question}</Accordion.Trigger>
      <Accordion.Panel>{entry.answer}</Accordion.Panel>
    </Accordion.Item>
  ));
}

const meta = {
  title: "Layout/Accordion",
  component: Accordion.Root,
  args: {
    onValueChange: fn(),
  },
  render: (args) => (
    <Accordion.Root {...args} className="w-96">
      <Items />
    </Accordion.Root>
  ),
} satisfies Meta<typeof Accordion.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Each trigger is a button inside a heading, announced as collapsed or expanded. Opening
 * one item closes the other.
 */
export const Default: Story = {
  play: async ({ args, canvas }) => {
    const shipping = canvas.getByRole("button", { name: faq[0]!.question });
    const returns = canvas.getByRole("button", { name: faq[1]!.question });
    await expect(shipping.parentElement?.tagName).toBe("H3");
    await expect(shipping).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByText(faq[0]!.answer)).toBeNull();

    await userEvent.click(shipping);
    await expect(shipping).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByRole("region", { name: faq[0]!.question })).toHaveTextContent(faq[0]!.answer);
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["shipping"], expect.anything());

    await userEvent.click(returns);
    await expect(returns).toHaveAttribute("aria-expanded", "true");
    await waitFor(() => expect(shipping).toHaveAttribute("aria-expanded", "false"));
    await waitFor(() => expect(canvas.queryByText(faq[0]!.answer)).toBeNull());
  },
};

/** Tab moves between the triggers; Enter and Space open and close the focused item. */
export const KeyboardNavigation: Story = {
  play: async ({ canvas }) => {
    const shipping = canvas.getByRole("button", { name: faq[0]!.question });
    const returns = canvas.getByRole("button", { name: faq[1]!.question });
    await userEvent.tab();
    await expect(shipping).toHaveFocus();
    await expect(getComputedStyle(shipping).outlineStyle).toBe("solid");
    await userEvent.keyboard("{Enter}");
    await expect(shipping).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard(" ");
    await expect(shipping).toHaveAttribute("aria-expanded", "false");
    await userEvent.tab();
    await expect(returns).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(returns).toHaveAttribute("aria-expanded", "true");
  },
};

/** `multiple` keeps several items open, and `defaultValue` opens some at the start. */
export const Multiple: Story = {
  args: { multiple: true, defaultValue: ["shipping"] },
  play: async ({ canvas }) => {
    const shipping = canvas.getByRole("button", { name: faq[0]!.question });
    await expect(shipping).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(canvas.getByRole("button", { name: faq[2]!.question }));
    await expect(shipping).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getAllByRole("region")).toHaveLength(2);
  },
};

/** A disabled item cannot be opened. */
export const DisabledItem: Story = {
  render: (args) => (
    <Accordion.Root {...args} className="w-96">
      <Items disabled="returns" />
    </Accordion.Root>
  ),
  play: async ({ args, canvas }) => {
    const returns = canvas.getByRole("button", { name: faq[1]!.question });
    await userEvent.click(returns);
    await expect(returns).toHaveAttribute("aria-expanded", "false");
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

function ControlledAccordion(props: AccordionRootProps) {
  const [value, setValue] = useState<unknown[]>(["support"]);
  return (
    <div className="flex w-96 flex-col gap-2">
      <Accordion.Root
        {...props}
        value={value}
        onValueChange={(next, details) => {
          setValue(next);
          props.onValueChange?.(next, details);
        }}
      >
        <Items />
      </Accordion.Root>
      <p className="text-sm text-fg-muted">Open: {value.join(", ") || "none"}</p>
    </div>
  );
}

/** The parent owns the open items through `value` and `onValueChange`. */
export const Controlled: Story = {
  render: (args) => <ControlledAccordion {...args} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Open: support")).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: faq[0]!.question }));
    await expect(canvas.getByText("Open: shipping")).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: faq[0]!.question }));
    await expect(canvas.getByText("Open: none")).toBeInTheDocument();
  },
};

/** `level` sets the heading level, and `icon` replaces the chevron. */
export const LevelAndIcon: Story = {
  render: (args) => (
    <Accordion.Root {...args} className="w-96">
      <Accordion.Item value="plans">
        <Accordion.Trigger level={2} icon={<Plus />}>
          Plans
        </Accordion.Trigger>
        <Accordion.Panel>Free, Pro and Team.</Accordion.Panel>
      </Accordion.Item>
    </Accordion.Root>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Plans" });
    await expect(trigger.parentElement?.tagName).toBe("H2");
    await expect(trigger.querySelector("[aria-hidden='true'] svg")).not.toBeNull();
  },
};

/** The panel slides and the chevron turns, but neither moves under reduced motion. */
export const ReducedMotion: Story = {
  args: { defaultValue: ["shipping"] },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: faq[0]!.question });
    const panel = canvas.getByRole("region", { name: faq[0]!.question });
    await expect(reducedMotionDeclarations(panel)["transition-property"]).toBe("none");
    const icon = trigger.querySelector<HTMLElement>("[aria-hidden='true']")!;
    await expect(reducedMotionDeclarations(icon)["transition-property"]).toBe("none");
    await expect(getComputedStyle(icon).rotate).toBe("180deg");
  },
};

/** The same accordion in dark mode, so axe checks the dark colors. */
export const DarkMode: Story = {
  args: { defaultValue: ["returns"] },
  globals: { theme: "dark" },
  render: (args) => <div className="rounded-lg bg-canvas p-6">{meta.render(args)}</div>,
  play: async ({ canvas }) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await expect(canvas.getByText(faq[1]!.answer)).toBeVisible();
  },
};
