import type { Meta, StoryObj } from "@storybook/react-vite";
import { Rocket } from "lucide-react";
import { useState } from "react";
import { expect, fn, userEvent } from "storybook/test";
import { Button } from "../button/Button";
import { Alert, type AlertRootProps } from "./Alert";
import { alertTones } from "./alertTones";

const onRetry = fn();

/** The decorative icon of an alert (its only <svg>). */
function canvasIcon(alert: HTMLElement) {
  return alert.querySelector("svg");
}

const meta = {
  title: "Feedback/Alert",
  component: Alert.Root,
  args: { tone: "info" },
  argTypes: {
    tone: { control: "inline-radio", options: alertTones },
  },
  render: (args) => (
    <Alert.Root {...args}>
      <Alert.Title>Heads up</Alert.Title>
      <Alert.Description>Your session expires in five minutes.</Alert.Description>
    </Alert.Root>
  ),
} satisfies Meta<typeof Alert.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

/** `info` is not urgent: it is a polite live region (`role="status"`). */
export const Info: Story = {
  play: async ({ canvas }) => {
    const alert = canvas.getByRole("status");
    await expect(alert).toHaveTextContent("Heads up");
    await expect(alert).toHaveTextContent("Your session expires in five minutes.");
    await expect(canvasIcon(alert)).toHaveClass("lucide-info");
    await expect(canvasIcon(alert)?.closest("[aria-hidden='true']")).not.toBeNull();
  },
};

/** `success` confirms something worked: polite (`role="status"`). */
export const Success: Story = {
  args: { tone: "success" },
  render: (args) => (
    <Alert.Root {...args}>
      <Alert.Title>Import complete</Alert.Title>
      <Alert.Description>128 contacts were added to your list.</Alert.Description>
    </Alert.Root>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent("Import complete");
    await expect(canvasIcon(canvas.getByRole("status"))).toHaveClass("lucide-circle-check");
  },
};

/** `warning` needs attention soon: assertive (`role="alert"`). */
export const Warning: Story = {
  args: { tone: "warning" },
  render: (args) => (
    <Alert.Root {...args}>
      <Alert.Title>Storage almost full</Alert.Title>
      <Alert.Description>You have used 95% of your storage.</Alert.Description>
    </Alert.Root>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent("Storage almost full");
    await expect(canvasIcon(canvas.getByRole("alert"))).toHaveClass("lucide-triangle-alert");
  },
};

/** `danger` reports a failure: assertive (`role="alert"`). */
export const Danger: Story = {
  args: { tone: "danger" },
  render: (args) => (
    <Alert.Root {...args}>
      <Alert.Title>Payment failed</Alert.Title>
      <Alert.Description>Check your card details and try again.</Alert.Description>
    </Alert.Root>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent("Payment failed");
    await expect(canvasIcon(canvas.getByRole("alert"))).toHaveClass("lucide-circle-alert");
  },
};

/** Every tone side by side, to compare them in light and dark mode. */
export const Tones: Story = {
  render: (args) => (
    <div className="flex w-96 flex-col gap-3">
      {alertTones.map((tone) => (
        <Alert.Root key={tone} {...args} tone={tone}>
          <Alert.Title>Tone {tone}</Alert.Title>
          <Alert.Description>The default icon and colors of the {tone} tone.</Alert.Description>
        </Alert.Root>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("status")).toHaveLength(2);
    await expect(canvas.getAllByRole("alert")).toHaveLength(2);
  },
};

/** Every tone in dark mode; axe checks the contrast there too. */
export const TonesDark: Story = {
  ...Tones,
  globals: { theme: "dark" },
  play: async (context) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await Tones.play?.(context);
  },
};

/** The title is optional: a description alone is enough for short messages. */
export const WithoutTitle: Story = {
  render: (args) => (
    <Alert.Root {...args}>
      <Alert.Description>Changes are saved automatically.</Alert.Description>
    </Alert.Root>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent("Changes are saved automatically.");
  },
};

/** `icon` replaces the tone's icon with any icon component. */
export const CustomIcon: Story = {
  args: { icon: <Rocket data-testid="custom-icon" /> },
  play: async ({ canvas }) => {
    const icon = canvas.getByTestId("custom-icon");
    await expect(canvas.getByRole("status")).toContainElement(icon);
    await expect(canvas.getByRole("status").querySelectorAll("svg")).toHaveLength(1);
    await expect(icon.closest("[aria-hidden='true']")).not.toBeNull();
  },
};

/** `icon={null}` shows no icon. */
export const WithoutIcon: Story = {
  args: { icon: null },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status").querySelector("svg")).toBeNull();
  },
};

/** `Alert.Action` holds a button the user can reach with Tab. */
export const WithAction: Story = {
  args: { tone: "danger" },
  render: (args) => (
    <Alert.Root {...args} className="w-96">
      <Alert.Title>Payment failed</Alert.Title>
      <Alert.Description>Check your card details and try again.</Alert.Description>
      <Alert.Action>
        <Button size="sm" variant="secondary" onClick={onRetry}>
          Retry
        </Button>
      </Alert.Action>
    </Alert.Root>
  ),
  play: async ({ canvas }) => {
    onRetry.mockClear();
    const retry = canvas.getByRole("button", { name: "Retry" });
    await expect(canvas.getByRole("alert")).toContainElement(retry);
    await userEvent.tab();
    await expect(retry).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(onRetry).toHaveBeenCalledTimes(1);
  },
};

/** The plainest form: no title, no icon, with an action. */
export const Minimal: Story = {
  args: { icon: null },
  render: (args) => (
    <Alert.Root {...args} className="w-96">
      <Alert.Description>A new version is available.</Alert.Description>
      <Alert.Action>
        <Button size="sm" variant="secondary">
          Reload
        </Button>
      </Alert.Action>
    </Alert.Root>
  ),
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Reload" })).toHaveFocus();
  },
};

/**
 * `role` overrides the tone's role, for example a `danger` message that is already on
 * the page when it loads and should not interrupt (`role="status"`), or one that
 * should not be a live region at all (`role="note"`).
 */
export const RoleOverride: Story = {
  args: { tone: "danger", role: "status" },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("alert")).toBeNull();
    await expect(canvas.getByRole("status")).toHaveAttribute("data-tone", "danger");
  },
};

/** `className` is merged with the default classes, and the project wins on conflicts. */
export const ClassNameMerge: Story = {
  args: { className: "p-6", id: "notice" },
  play: async ({ canvas }) => {
    const alert = canvas.getByRole("status");
    await expect(alert).toHaveClass("p-6");
    await expect(alert).not.toHaveClass("p-4");
    await expect(alert).toHaveAttribute("id", "notice");
  },
};

/** `ref` reaches the root element. */
export const ForwardsRef: Story = {
  render: (args) => <RefProbe {...args} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId("ref-target")).toHaveTextContent("DIV");
  },
};

function RefProbe(props: AlertRootProps) {
  const [tag, setTag] = useState("");
  return (
    <div>
      <Alert.Root {...props} ref={(node) => setTag(node?.tagName ?? "")}>
        <Alert.Description>Ref probe.</Alert.Description>
      </Alert.Root>
      <span data-testid="ref-target">{tag}</span>
    </div>
  );
}
