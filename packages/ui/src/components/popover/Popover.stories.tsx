import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";
import { Button } from "../button/Button";
import { Field } from "../field/Field";
import { Input } from "../input/Input";
import { reducedMotionDeclarations } from "../../test/reducedMotion";
import { Popover, type PopoverRootProps } from "./Popover";

const meta = {
  title: "Overlay/Popover",
  component: Popover.Root,
  args: {
    onOpenChange: fn(),
  },
  render: (args) => (
    <Popover.Root {...args}>
      <Popover.Trigger render={<Button variant="secondary">Share</Button>} />
      <Popover.Content>
        <Popover.Title className="pr-8">Share this page</Popover.Title>
        <Popover.Description>Anyone with the link can view it.</Popover.Description>
        <Field.Root>
          <Field.Label>Link</Field.Label>
          <Input defaultValue="https://example.com/report" readOnly />
        </Field.Root>
        <Popover.Close />
      </Popover.Content>
    </Popover.Root>
  ),
} satisfies Meta<typeof Popover.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The popover renders in a portal, outside the story canvas. */
function queryPopover() {
  return screen.queryByRole("dialog");
}

function zIndexToken(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(`--mz-z-index-${name}`).trim();
}

/**
 * The trigger opens a dialog named by its title and described by its description,
 * positioned under the trigger on the popover layer.
 */
export const Default: Story = {
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Share" });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(trigger);

    const popover = await screen.findByRole("dialog");
    await expect(popover).toHaveAccessibleName("Share this page");
    await expect(popover).toHaveAccessibleDescription("Anyone with the link can view it.");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true, expect.objectContaining({ reason: "trigger-press" }));

    const positioner = popover.parentElement!;
    await expect(getComputedStyle(positioner).zIndex).toBe(zIndexToken("popover"));
    await waitFor(() =>
      expect(popover.getBoundingClientRect().top).toBeGreaterThan(trigger.getBoundingClientRect().bottom),
    );
  },
};

/**
 * Focus moves into the popover, Tab reaches its controls, and Escape closes it and
 * returns focus to the trigger.
 */
export const KeyboardAndFocus: Story = {
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Share" });
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    const popover = await screen.findByRole("dialog");
    await waitFor(() => expect(popover.contains(document.activeElement)).toBe(true));

    await userEvent.tab();
    await expect(popover.contains(document.activeElement)).toBe(true);

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(queryPopover()).toBeNull());
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false, expect.objectContaining({ reason: "escape-key" }));
    await expect(trigger).toHaveFocus();
  },
};

/** The close button and a click outside both close the popover. */
export const Dismissal: Story = {
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Share" });
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole("button", { name: "Close" }));
    await waitFor(() => expect(queryPopover()).toBeNull());
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false, expect.objectContaining({ reason: "close-press" }));

    await userEvent.click(trigger);
    await screen.findByRole("dialog");
    await userEvent.click(document.body);
    await waitFor(() => expect(queryPopover()).toBeNull());
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false, expect.objectContaining({ reason: "outside-press" }));
  },
};

function ControlledPopover(props: PopoverRootProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col items-start gap-2">
      <Popover.Root
        {...props}
        open={open}
        onOpenChange={(next, details) => {
          setOpen(next);
          props.onOpenChange?.(next, details);
        }}
      >
        <Popover.Trigger render={<Button variant="secondary">Filters</Button>} />
        <Popover.Content aria-label="Filters" side="right" align="start">
          <p>Only open issues.</p>
          <Popover.Close render={<Button size="sm">Apply</Button>} />
        </Popover.Content>
      </Popover.Root>
      <p className="text-sm text-fg-muted">Open: {String(open)}</p>
    </div>
  );
}

/**
 * Controlled with `open` and `onOpenChange`. Without a title, `aria-label` names the
 * popover, and `render` turns the close control into any button.
 */
export const Controlled: Story = {
  render: (args) => <ControlledPopover {...args} />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Filters" }));
    const popover = await screen.findByRole("dialog", { name: "Filters" });
    await expect(canvas.getByText("Open: true")).toBeInTheDocument();
    await waitFor(() => expect(popover.parentElement).toHaveAttribute("data-side", "right"));
    await userEvent.click(screen.getByRole("button", { name: "Apply" }));
    await waitFor(() => expect(queryPopover()).toBeNull());
    await expect(canvas.getByText("Open: false")).toBeInTheDocument();
  },
};

/** The panel fades and scales in, but not under reduced motion. */
export const ReducedMotion: Story = {
  args: { defaultOpen: true },
  play: async () => {
    const popover = await screen.findByRole("dialog");
    await expect(reducedMotionDeclarations(popover)["transition-property"]).toBe("none");
  },
};

/** The panel in dark mode, so axe checks the dark colors. */
export const DarkMode: Story = {
  args: { defaultOpen: true },
  globals: { theme: "dark" },
  play: async () => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await expect(await screen.findByRole("dialog")).toBeVisible();
  },
};

/** The project's `className` and native props reach the panel. */
export const NativePropsAndClassName: Story = {
  args: { defaultOpen: true },
  render: (args) => (
    <Popover.Root {...args}>
      <Popover.Trigger render={<Button variant="secondary">Details</Button>} />
      <Popover.Content aria-label="Details" data-testid="panel" className="w-96">
        Details
      </Popover.Content>
    </Popover.Root>
  ),
  play: async () => {
    const panel = await screen.findByTestId("panel");
    await expect(panel).toHaveClass("w-96");
    await expect(panel).not.toHaveClass("w-72");
  },
};
