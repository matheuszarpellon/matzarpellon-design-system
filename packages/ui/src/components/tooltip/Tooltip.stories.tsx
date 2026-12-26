import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bold, Italic, Underline } from "lucide-react";
import { useState } from "react";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";
import { Button } from "../button/Button";
import { reducedMotionDeclarations } from "../../test/reducedMotion";
import { Tooltip, type TooltipRootProps } from "./Tooltip";

const hint = "Saves your changes (Ctrl+S)";

const meta = {
  title: "Overlay/Tooltip",
  component: Tooltip.Root,
  args: {
    onOpenChange: fn(),
  },
  // Tooltips open after a hover delay; the stories open them right away.
  render: (args) => (
    <Tooltip.Provider delay={0}>
      <Tooltip.Root {...args}>
        <Tooltip.Trigger render={<Button variant="secondary">Save</Button>} />
        <Tooltip.Content>{hint}</Tooltip.Content>
      </Tooltip.Root>
    </Tooltip.Provider>
  ),
} satisfies Meta<typeof Tooltip.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The tooltip renders in a portal, outside the story canvas. */
function queryTooltip() {
  return screen.queryByRole("tooltip");
}

/** Focusing the trigger with the keyboard opens the tooltip, which describes the trigger. */
export const Default: Story = {
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Save" });
    await expect(trigger).not.toHaveAccessibleDescription();
    await expect(queryTooltip()).toBeNull();

    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    const tooltip = await screen.findByRole("tooltip");
    await expect(tooltip).toHaveTextContent(hint);
    await expect(trigger).toHaveAccessibleDescription(hint);
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(
      true,
      expect.objectContaining({ reason: "trigger-focus" }),
    );
    // The positioner sits on the tooltip layer (`--mz-z-index-tooltip`).
    const layer = getComputedStyle(document.documentElement).getPropertyValue("--mz-z-index-tooltip").trim();
    await expect(getComputedStyle(tooltip.parentElement!).zIndex).toBe(layer);
  },
};

/** Hovering the trigger opens the tooltip; moving the pointer away closes it. */
export const Hover: Story = {
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Save" });
    await userEvent.hover(trigger);
    await expect(await screen.findByRole("tooltip")).toHaveTextContent(hint);
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(
      true,
      expect.objectContaining({ reason: "trigger-hover" }),
    );

    await userEvent.unhover(trigger);
    await waitFor(() => expect(queryTooltip()).toBeNull());
    await expect(trigger).not.toHaveAccessibleDescription();
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false, expect.anything());
  },
};

/** Escape closes the tooltip and keeps the focus on the trigger. */
export const Escape: Story = {
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Save" });
    await userEvent.tab();
    await screen.findByRole("tooltip");

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(queryTooltip()).toBeNull());
    await expect(trigger).toHaveFocus();
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(
      false,
      expect.objectContaining({ reason: "escape-key" }),
    );
  },
};

/** Moving the focus away from the trigger closes the tooltip. */
export const Blur: Story = {
  render: (args) => (
    <Tooltip.Provider delay={0}>
      <div className="flex gap-2">
        <Tooltip.Root {...args}>
          <Tooltip.Trigger render={<Button variant="secondary">Save</Button>} />
          <Tooltip.Content>{hint}</Tooltip.Content>
        </Tooltip.Root>
        <Button variant="secondary">Cancel</Button>
      </div>
    </Tooltip.Provider>
  ),
  play: async ({ args, canvas }) => {
    await userEvent.tab();
    await screen.findByRole("tooltip");

    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Cancel" })).toHaveFocus();
    await waitFor(() => expect(queryTooltip()).toBeNull());
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false, expect.anything());
  },
};

/** `side` and `align` place the tooltip around the trigger. */
export const Sides: Story = {
  render: (args) => (
    <Tooltip.Provider delay={0}>
      <div className="flex flex-col items-center gap-12 py-12">
        {(["top", "right", "bottom", "left"] as const).map((side) => (
          <Tooltip.Root key={side} {...args}>
            <Tooltip.Trigger render={<Button variant="secondary">{side}</Button>} />
            <Tooltip.Content side={side}>Shown on the {side}</Tooltip.Content>
          </Tooltip.Root>
        ))}
      </div>
    </Tooltip.Provider>
  ),
  play: async ({ canvas }) => {
    for (const side of ["top", "right", "bottom", "left"]) {
      await userEvent.hover(canvas.getByRole("button", { name: side }));
      const tooltip = await screen.findByRole("tooltip", { name: `Shown on the ${side}` });
      await waitFor(() => expect(tooltip).toHaveAttribute("data-side", side));
      await userEvent.unhover(canvas.getByRole("button", { name: side }));
      await waitFor(() => expect(queryTooltip()).toBeNull());
    }
  },
};

/** Near the top edge, a tooltip asked for `side="top"` flips to the bottom to stay visible. */
export const FlipsNearEdge: Story = {
  parameters: { layout: "fullscreen" },
  render: (args) => (
    <Tooltip.Provider delay={0}>
      <div className="p-2">
        <Tooltip.Root {...args}>
          <Tooltip.Trigger render={<Button variant="secondary">Save</Button>} />
          <Tooltip.Content side="top">{hint}</Tooltip.Content>
        </Tooltip.Root>
      </div>
    </Tooltip.Provider>
  ),
  play: async () => {
    await userEvent.tab();
    const tooltip = await screen.findByRole("tooltip");
    await waitFor(() => expect(tooltip).toHaveAttribute("data-side", "bottom"));
  },
};

/**
 * A disabled `Button` with `focusableWhenDisabled` stays in the Tab order, so a tooltip
 * can tell keyboard and pointer users why it is disabled.
 */
export const DisabledButtonReason: Story = {
  render: (args) => (
    <Tooltip.Provider delay={0}>
      <Tooltip.Root {...args}>
        <Tooltip.Trigger
          render={
            <Button disabled focusableWhenDisabled>
              Publish
            </Button>
          }
        />
        <Tooltip.Content>Fill in the title before publishing</Tooltip.Content>
      </Tooltip.Root>
    </Tooltip.Provider>
  ),
  play: async ({ canvas }) => {
    const publish = canvas.getByRole("button", { name: "Publish" });
    await expect(publish).toHaveAttribute("aria-disabled", "true");

    await userEvent.tab();
    await expect(publish).toHaveFocus();
    await expect(await screen.findByRole("tooltip")).toHaveTextContent("Fill in the title before publishing");
    await expect(publish).toHaveAccessibleDescription("Fill in the title before publishing");
  },
};

/**
 * One `Provider` groups the tooltips of a toolbar: once one is open, moving to the next
 * trigger opens its tooltip instantly. Icon-only triggers keep their own `aria-label`.
 */
export const Toolbar: Story = {
  render: (args) => (
    <Tooltip.Provider delay={0}>
      <div role="toolbar" aria-label="Formatting" className="flex gap-1">
        {[
          { label: "Bold", icon: <Bold />, keys: "Ctrl+B" },
          { label: "Italic", icon: <Italic />, keys: "Ctrl+I" },
          { label: "Underline", icon: <Underline />, keys: "Ctrl+U" },
        ].map(({ label, icon, keys }) => (
          <Tooltip.Root key={label} {...args}>
            <Tooltip.Trigger
              render={
                <Button variant="ghost" size="sm" aria-label={label}>
                  {icon}
                </Button>
              }
            />
            <Tooltip.Content>
              {label} ({keys})
            </Tooltip.Content>
          </Tooltip.Root>
        ))}
      </div>
    </Tooltip.Provider>
  ),
  play: async ({ canvas }) => {
    await userEvent.hover(canvas.getByRole("button", { name: "Bold" }));
    await expect(await screen.findByRole("tooltip")).toHaveTextContent("Bold (Ctrl+B)");
    await userEvent.hover(canvas.getByRole("button", { name: "Italic" }));
    await waitFor(() => expect(screen.getByRole("tooltip")).toHaveTextContent("Italic (Ctrl+I)"));
    await expect(canvas.getByRole("button", { name: "Italic" })).toHaveAccessibleDescription("Italic (Ctrl+I)");
  },
};

function ControlledTooltip(props: TooltipRootProps) {
  const [open, setOpen] = useState(false);
  return (
    <Tooltip.Provider delay={0}>
      <div className="flex flex-col items-center gap-4">
        <Tooltip.Root
          {...props}
          open={open}
          onOpenChange={(nextOpen, details) => {
            setOpen(nextOpen);
            props.onOpenChange?.(nextOpen, details);
          }}
        >
          <Tooltip.Trigger render={<Button variant="secondary">Save</Button>} />
          <Tooltip.Content>{hint}</Tooltip.Content>
        </Tooltip.Root>
        <p className="text-sm text-fg">The tooltip is {open ? "open" : "closed"}.</p>
      </div>
    </Tooltip.Provider>
  );
}

/** The parent owns the open state through `open` and `onOpenChange`. */
export const Controlled: Story = {
  render: (args) => <ControlledTooltip {...args} />,
  play: async ({ args, canvas }) => {
    await expect(canvas.getByText("The tooltip is closed.")).toBeVisible();
    await userEvent.tab();
    await screen.findByRole("tooltip");
    await expect(canvas.getByText("The tooltip is open.")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Save" })).toHaveAccessibleDescription(hint);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(queryTooltip()).toBeNull());
    await expect(canvas.getByText("The tooltip is closed.")).toBeVisible();
    await expect(args.onOpenChange).toHaveBeenCalledTimes(2);
  },
};

/** `disabled` on the root keeps the tooltip from opening. */
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ args, canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Save" })).toHaveFocus();
    await userEvent.hover(canvas.getByRole("button", { name: "Save" }));
    // Give an (unexpected) open a chance to happen before asserting it did not.
    await new Promise((resolve) => setTimeout(resolve, 100));
    await expect(queryTooltip()).toBeNull();
    await expect(args.onOpenChange).not.toHaveBeenCalled();
  },
};

/**
 * The tooltip fades and scales in and out with CSS transitions, which are turned off when
 * the user prefers reduced motion.
 */
export const ReducedMotion: Story = {
  args: { defaultOpen: true },
  play: async () => {
    const tooltip = await screen.findByRole("tooltip");
    await expect(getComputedStyle(tooltip).transitionProperty).not.toBe("none");
    await expect(reducedMotionDeclarations(tooltip)).toMatchObject({ "transition-property": "none" });
  },
};
