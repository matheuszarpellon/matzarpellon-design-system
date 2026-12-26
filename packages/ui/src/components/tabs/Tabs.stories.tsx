import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent } from "storybook/test";
import { reducedMotionDeclarations } from "../../test/reducedMotion";
import { Tabs, type TabsRootProps } from "./Tabs";

const meta = {
  title: "Navigation/Tabs",
  component: Tabs.Root,
} satisfies Meta<typeof Tabs.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Uncontrolled: `defaultValue` picks the first active tab. */
export const Default: Story = {
  args: { defaultValue: "overview" },
  render: (args) => (
    <Tabs.Root {...args} className="w-96">
      <Tabs.List aria-label="Project">
        <Tabs.Tab value="overview">Overview</Tabs.Tab>
        <Tabs.Tab value="activity">Activity</Tabs.Tab>
        <Tabs.Tab value="settings">Settings</Tabs.Tab>
        <Tabs.Indicator />
      </Tabs.List>
      <Tabs.Panel value="overview">The project at a glance.</Tabs.Panel>
      <Tabs.Panel value="activity">Recent changes.</Tabs.Panel>
      <Tabs.Panel value="settings">Project preferences.</Tabs.Panel>
    </Tabs.Root>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("tablist", { name: "Project" })).toBeInTheDocument();
    const overview = canvas.getByRole("tab", { name: "Overview" });
    await expect(overview).toHaveAttribute("aria-selected", "true");
    await expect(canvas.getByRole("tabpanel", { name: "Overview" })).toHaveTextContent(
      "The project at a glance.",
    );
    await userEvent.click(canvas.getByRole("tab", { name: "Activity" }));
    await expect(canvas.getByRole("tab", { name: "Activity" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(overview).toHaveAttribute("aria-selected", "false");
    await expect(canvas.getByRole("tabpanel", { name: "Activity" })).toHaveTextContent(
      "Recent changes.",
    );
  },
};

/**
 * ArrowRight and ArrowLeft move focus between the tabs (wrapping at the ends), Enter or
 * Space activates the focused tab, and Tab moves focus into the active panel.
 */
export const KeyboardNavigation: Story = {
  args: { defaultValue: "overview" },
  render: Default.render,
  play: async ({ canvas }) => {
    const overview = canvas.getByRole("tab", { name: "Overview" });
    const activity = canvas.getByRole("tab", { name: "Activity" });
    const settings = canvas.getByRole("tab", { name: "Settings" });

    await userEvent.tab();
    await expect(overview).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(activity).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(settings).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(overview).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(settings).toHaveFocus();

    await userEvent.keyboard("{Enter}");
    await expect(settings).toHaveAttribute("aria-selected", "true");

    await userEvent.tab();
    await expect(canvas.getByRole("tabpanel", { name: "Settings" })).toHaveFocus();
  },
};

/** A disabled tab cannot be activated, and the arrow keys skip over it. */
export const DisabledTab: Story = {
  args: { defaultValue: "overview", onValueChange: fn() },
  render: (args) => (
    <Tabs.Root {...args} className="w-96">
      <Tabs.List aria-label="Project">
        <Tabs.Tab value="overview">Overview</Tabs.Tab>
        <Tabs.Tab value="activity" disabled>
          Activity
        </Tabs.Tab>
        <Tabs.Tab value="settings">Settings</Tabs.Tab>
        <Tabs.Indicator />
      </Tabs.List>
      <Tabs.Panel value="overview">The project at a glance.</Tabs.Panel>
      <Tabs.Panel value="activity">Recent changes.</Tabs.Panel>
      <Tabs.Panel value="settings">Project preferences.</Tabs.Panel>
    </Tabs.Root>
  ),
  play: async ({ args, canvas }) => {
    const overview = canvas.getByRole("tab", { name: "Overview" });
    const activity = canvas.getByRole("tab", { name: "Activity" });
    const settings = canvas.getByRole("tab", { name: "Settings" });
    // Base UI marks a disabled tab with `aria-disabled`, so screen readers still list it.
    await expect(activity).toHaveAttribute("aria-disabled", "true");

    await userEvent.tab();
    await expect(overview).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(settings).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(overview).toHaveFocus();
    await userEvent.keyboard("{End}");
    await expect(settings).toHaveFocus();

    await userEvent.keyboard(" ");
    await expect(settings).toHaveAttribute("aria-selected", "true");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("settings", expect.anything());
    await userEvent.tab();
    await expect(canvas.getByRole("tabpanel", { name: "Settings" })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(settings).toHaveFocus();
    (args.onValueChange as ReturnType<typeof fn>).mockClear();

    await userEvent.click(activity);
    await expect(activity).toHaveAttribute("aria-selected", "false");
    await expect(settings).toHaveAttribute("aria-selected", "true");
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

function ControlledTabs(props: TabsRootProps) {
  const [value, setValue] = useState<string>("overview");
  return (
    <div className="flex w-96 flex-col gap-2">
      <Tabs.Root
        {...props}
        value={value}
        onValueChange={(next, details) => {
          setValue(next as string);
          props.onValueChange?.(next, details);
        }}
      >
        <Tabs.List aria-label="Project">
          <Tabs.Tab value="overview">Overview</Tabs.Tab>
          <Tabs.Tab value="activity">Activity</Tabs.Tab>
          <Tabs.Tab value="settings">Settings</Tabs.Tab>
          <Tabs.Indicator />
        </Tabs.List>
        <Tabs.Panel value="overview">The project at a glance.</Tabs.Panel>
        <Tabs.Panel value="activity">Recent changes.</Tabs.Panel>
        <Tabs.Panel value="settings">Project preferences.</Tabs.Panel>
      </Tabs.Root>
      <p className="text-sm text-fg-muted">Showing: {value}</p>
    </div>
  );
}

/** The parent owns the active tab through `value` and `onValueChange`. */
export const Controlled: Story = {
  args: { onValueChange: fn() },
  render: (args) => <ControlledTabs {...args} />,
  play: async ({ args, canvas }) => {
    await expect(canvas.getByText("Showing: overview")).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("tab", { name: "Settings" }));
    await expect(args.onValueChange).toHaveBeenCalledTimes(1);
    await expect(args.onValueChange).toHaveBeenLastCalledWith("settings", expect.anything());
    await expect(canvas.getByRole("tab", { name: "Settings" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(canvas.getByText("Showing: settings")).toBeInTheDocument();

    await userEvent.keyboard("{ArrowLeft}");
    await userEvent.keyboard(" ");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("activity", expect.anything());
    await expect(canvas.getByRole("tabpanel", { name: "Activity" })).toBeInTheDocument();
  },
};

/** The same tabs in dark mode: text, border and indicator come from semantic tokens. */
export const DarkMode: Story = {
  args: { defaultValue: "activity" },
  globals: { theme: "dark" },
  render: (args) => (
    <div className="rounded-lg bg-canvas p-6">
      {Default.render?.(args, {} as never)}
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("tab", { name: "Activity" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  },
};

/**
 * The indicator slides to the active tab with a short transition, which is turned off
 * when the user prefers reduced motion.
 */
export const IndicatorMotion: Story = {
  args: { defaultValue: "overview" },
  render: (args) => (
    <Tabs.Root {...args} className="w-96">
      <Tabs.List aria-label="Project">
        <Tabs.Tab value="overview">Overview</Tabs.Tab>
        <Tabs.Tab value="activity">Activity</Tabs.Tab>
        <Tabs.Indicator data-testid="indicator" />
      </Tabs.List>
      <Tabs.Panel value="overview">The project at a glance.</Tabs.Panel>
      <Tabs.Panel value="activity">Recent changes.</Tabs.Panel>
    </Tabs.Root>
  ),
  play: async ({ canvas }) => {
    const indicator = canvas.getByTestId("indicator");
    const style = getComputedStyle(indicator);
    await expect(style.transitionProperty).toBe("left, width");
    const fast = getComputedStyle(document.documentElement).getPropertyValue("--mz-motion-duration-fast").trim();
    await expect(style.transitionDuration).toBe(fast.endsWith("ms") ? `${parseFloat(fast) / 1000}s` : fast);
    await expect(reducedMotionDeclarations(indicator)).toMatchObject({ "transition-property": "none" });
  },
};
