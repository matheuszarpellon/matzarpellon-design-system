import type { Meta, StoryObj } from "@storybook/react-vite";
import { Rocket } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { expect, fn, userEvent } from "storybook/test";
import { Button } from "../button/Button";
import { Alert, type AlertRootProps } from "./Alert";
import { alertTones } from "./alertTones";

const onRetry = fn();

/** The computed color of a `--mz-*` color token inside `element`. */
function resolvedColor(element: HTMLElement, token: string) {
  const probe = document.createElement("span");
  probe.style.color = `var(${token})`;
  element.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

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
    await expect(alert).not.toHaveClass("px-[var(--mz-alert-padding-x,var(--mz-alert-padding,--spacing(4)))]");
    await expect(alert).not.toHaveClass("py-[var(--mz-alert-padding-y,var(--mz-alert-padding,--spacing(4)))]");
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

/**
 * By default the icon has its own column, with 16px of padding, 12px of gap, 4px between
 * the title and the description and a 6px radius.
 */
export const DefaultLayout: Story = {
  args: { tone: "danger" },
  play: async ({ canvas }) => {
    const alert = canvas.getByRole("alert");
    const style = getComputedStyle(alert);
    await expect(style.display).toBe("flex");
    await expect(style.paddingTop).toBe("16px");
    await expect(style.paddingBottom).toBe("16px");
    await expect(style.paddingLeft).toBe("16px");
    await expect(style.paddingRight).toBe("16px");
    await expect(style.columnGap).toBe("12px");
    await expect(getComputedStyle(canvas.getByText("Heads up").parentElement as HTMLElement).rowGap).toBe("4px");
    await expect(style.borderTopLeftRadius).toBe("6px");
    await expect(style.fontSize).toBe("14px");
    const title = getComputedStyle(canvas.getByText("Heads up"));
    await expect(title.fontWeight).toBe("500");
    await expect(title.color).toBe(style.color);
  },
};

/**
 * `iconPlacement="title"` puts the icon on the first line, next to `Alert.Title`, and the
 * description below it, across the full width.
 */
export const IconInTitle: Story = {
  args: { tone: "danger", iconPlacement: "title" },
  render: (args) => (
    <Alert.Root {...args} className="w-96">
      <Alert.Title>Payment failed</Alert.Title>
      <Alert.Description>Check your card details and try again.</Alert.Description>
      <Alert.Action>
        <Button size="sm" variant="secondary">
          Retry
        </Button>
      </Alert.Action>
    </Alert.Root>
  ),
  play: async ({ canvas }) => {
    const alert = canvas.getByRole("alert");
    await expect(getComputedStyle(alert).display).toBe("grid");
    await expect(getComputedStyle(alert).rowGap).toBe("4px");
    const icon = canvasIcon(alert)?.parentElement as HTMLElement;
    const title = canvas.getByText("Payment failed");
    const description = canvas.getByText("Check your card details and try again.");
    // The icon and the title share the first line; the description starts under the icon.
    await expect(icon.getBoundingClientRect().right).toBeLessThan(title.getBoundingClientRect().left);
    await expect(description.getBoundingClientRect().top).toBeGreaterThanOrEqual(title.getBoundingClientRect().bottom);
    await expect(Math.round(description.getBoundingClientRect().left)).toBe(Math.round(icon.getBoundingClientRect().left));
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Retry" })).toHaveFocus();
  },
};

/**
 * A theme changes the radius, the padding (all sides, or `-padding-x` and `-padding-y`),
 * the space between the title and the description, the text, the title and the colors of each
 * tone with the `--mz-alert-*` tokens. Here: a white box with a border in the tone's
 * color, the title in the body font and the tone's color, and larger text.
 */
export const Themed: Story = {
  render: () => (
    <div
      className="flex w-96 flex-col gap-3"
      style={
        {
          "--mz-alert-radius": "0.875rem",
          "--mz-alert-gap": "calc(var(--mz-spacing-base) * 2)",
          "--mz-alert-padding-x": "calc(var(--mz-spacing-base) * 3.5)",
          "--mz-alert-padding-y": "calc(var(--mz-spacing-base) * 3)",
          "--mz-alert-content-gap": "calc(var(--mz-spacing-base) * 0.5)",
          "--mz-alert-font-size": "0.9375rem",
          "--mz-alert-line-height": "1.45",
          "--mz-alert-title-font-family": "var(--mz-font-family-sans)",
          "--mz-alert-title-font-size": "var(--mz-font-size-base)",
          "--mz-alert-title-font-weight": "var(--mz-font-weight-extrabold)",
          "--mz-alert-danger-bg": "var(--mz-color-bg-surface)",
          "--mz-alert-danger-border-color": "var(--mz-color-border-danger)",
          "--mz-alert-danger-title-color": "var(--mz-color-danger-text)",
          "--mz-alert-success-border-color": "var(--mz-color-fg-default)",
        } as CSSProperties
      }
    >
      <Alert.Root tone="danger" iconPlacement="title">
        <Alert.Title>Payment failed</Alert.Title>
        <Alert.Description>Check your card details and try again.</Alert.Description>
      </Alert.Root>
      <Alert.Root tone="success" iconPlacement="title">
        <Alert.Title>Import complete</Alert.Title>
        <Alert.Description>128 contacts were added to your list.</Alert.Description>
      </Alert.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    const danger = canvas.getByRole("alert");
    const style = getComputedStyle(danger);
    await expect(style.borderTopLeftRadius).toBe("14px");
    await expect(style.paddingLeft).toBe("14px");
    await expect(style.paddingRight).toBe("14px");
    await expect(style.paddingTop).toBe("12px");
    await expect(style.paddingBottom).toBe("12px");
    await expect(style.rowGap).toBe("2px");
    await expect(style.fontSize).toBe("15px");
    await expect(style.backgroundColor).toBe(resolvedColor(danger, "--mz-color-bg-surface"));
    await expect(style.borderTopColor).toBe(resolvedColor(danger, "--mz-color-border-danger"));
    const title = getComputedStyle(canvas.getByText("Payment failed"));
    await expect(title.color).toBe(resolvedColor(danger, "--mz-color-danger-text"));
    await expect(title.fontSize).toBe("16px");
    await expect(title.fontWeight).toBe("800");
  },
};

/**
 * A theme set in a class of an area that changes only semantic tokens: the danger background, the
 * default border, the medium radius, the grid unit, the title font and the medium weight. The
 * `--mz-alert-*` tokens are optional and fall back to them on the alert itself, so it follows the area.
 */
export const AreaTheme: Story = {
  render: () => (
    <>
      <style>{`.alert-area-theme {
  --mz-color-danger-subtle: var(--mz-color-bg-surface);
  --mz-color-border-default: var(--mz-color-fg-default);
  --mz-radius-md: 0px;
  --mz-spacing-base: 0.3125rem;
  --mz-font-family-display: Georgia, serif;
  --mz-font-weight-medium: 700;
}`}</style>
      <div className="alert-area-theme w-96">
        <Alert.Root tone="danger">
          <Alert.Title>Payment failed</Alert.Title>
          <Alert.Description>Check your card details and try again.</Alert.Description>
        </Alert.Root>
      </div>
    </>
  ),
  play: async ({ canvas }) => {
    const danger = canvas.getByRole("alert");
    const style = getComputedStyle(danger);
    await expect(style.backgroundColor).toBe(resolvedColor(danger, "--mz-color-bg-surface"));
    await expect(style.borderTopColor).toBe(resolvedColor(danger, "--mz-color-fg-default"));
    await expect(style.borderTopLeftRadius).toBe("0px");
    await expect(style.paddingTop).toBe("20px");
    await expect(style.paddingLeft).toBe("20px");
    await expect(getComputedStyle(canvas.getByText("Payment failed").parentElement as HTMLElement).rowGap).toBe("5px");
    const title = getComputedStyle(canvas.getByText("Payment failed"));
    await expect(title.fontFamily).toContain("Georgia");
    await expect(title.fontWeight).toBe("700");
  },
};

/**
 * `--mz-alert-padding-x` and `--mz-alert-padding-y` fall back to `--mz-alert-padding`, so a
 * theme can set the padding on every side and change only one axis.
 */
export const PaddingAxes: Story = {
  render: () => (
    <div
      className="w-96"
      style={{ "--mz-alert-padding": "0.625rem", "--mz-alert-padding-x": "1.25rem" } as CSSProperties}
    >
      <Alert.Root>
        <Alert.Description>Changes are saved automatically.</Alert.Description>
      </Alert.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    const style = getComputedStyle(canvas.getByRole("status"));
    await expect(style.paddingTop).toBe("10px");
    await expect(style.paddingBottom).toBe("10px");
    await expect(style.paddingLeft).toBe("20px");
    await expect(style.paddingRight).toBe("20px");
  },
};
