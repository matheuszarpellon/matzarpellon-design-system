import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type FormEvent } from "react";
import { expect, fn, userEvent } from "storybook/test";
import { Button } from "../button/Button";
import { Field } from "../field/Field";
import { Switch, type SwitchProps } from "./Switch";

const meta = {
  title: "Forms/Switch",
  component: Switch,
  args: {
    name: "notifications",
    onCheckedChange: fn(),
  },
  render: (args) => (
    <Field.Root>
      <Field.Label>
        <Switch {...args} />
        Notifications
      </Field.Label>
      <Field.Description>Takes effect right away.</Field.Description>
    </Field.Root>
  ),
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Wrap the switch in `Field.Label` to name it; `Field.Description` describes it. */
export const Default: Story = {
  play: async ({ args, canvas }) => {
    const toggle = canvas.getByRole("switch", { name: "Notifications" });
    await expect(toggle).not.toBeChecked();
    await expect(toggle).toHaveAccessibleDescription("Takes effect right away.");
    await userEvent.tab();
    await expect(toggle).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(toggle).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenLastCalledWith(true, expect.anything());
    await userEvent.keyboard(" ");
    await expect(toggle).not.toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenLastCalledWith(false, expect.anything());
  },
};

export const Checked: Story = {
  args: { defaultChecked: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("switch", { name: "Notifications" })).toBeChecked();
  },
};

/** Clicking the label text toggles the switch. */
export const LabelClick: Story = {
  play: async ({ args, canvas }) => {
    const toggle = canvas.getByRole("switch", { name: "Notifications" });
    await userEvent.click(canvas.getByText("Notifications"));
    await expect(toggle).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenCalledTimes(1);
  },
};

/** Hover darkens the border. Hover the switch to see it (visual only). */
export const Hover: Story = {
  play: async ({ canvas }) => {
    await userEvent.hover(canvas.getByRole("switch", { name: "Notifications" }));
  },
};

export const Focus: Story = {
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("switch", { name: "Notifications" })).toHaveFocus();
  },
};

export const Invalid: Story = {
  render: (args) => (
    <Field.Root invalid>
      <Field.Label>
        <Switch {...args} name="sync" />
        Sync over mobile data
      </Field.Label>
      <Field.Error>Sync needs a Wi-Fi connection first.</Field.Error>
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const toggle = canvas.getByRole("switch", { name: "Sync over mobile data" });
    await expect(toggle).toBeInvalid();
    await expect(toggle).toHaveAccessibleDescription("Sync needs a Wi-Fi connection first.");
  },
};

export const Disabled: Story = {
  args: { defaultChecked: true },
  render: (args) => (
    <Field.Root disabled>
      <Field.Label>
        <Switch {...args} />
        Notifications
      </Field.Label>
    </Field.Root>
  ),
  play: async ({ args, canvas }) => {
    const toggle = canvas.getByRole("switch", { name: "Notifications" });
    // A `<span role="switch">` is disabled through `aria-disabled`.
    await expect(toggle).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(toggle);
    await expect(toggle).toBeChecked();
    await expect(args.onCheckedChange).not.toHaveBeenCalled();
    await userEvent.tab();
    await expect(toggle).not.toHaveFocus();
  },
};

/** Without a `Field`, name the switch with `aria-label` (or a native `<label>`). */
export const Standalone: Story = {
  render: (args) => <Switch {...args} aria-label="Dark mode" />,
  play: async ({ args, canvas }) => {
    const toggle = canvas.getByRole("switch", { name: "Dark mode" });
    await userEvent.click(toggle);
    await expect(toggle).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
  },
};

function ControlledSwitch(props: SwitchProps) {
  const [on, setOn] = useState(false);
  return (
    <Field.Root>
      <Field.Label>
        <Switch
          {...props}
          name="wifi"
          checked={on}
          onCheckedChange={(checked, details) => {
            setOn(checked);
            props.onCheckedChange?.(checked, details);
          }}
        />
        Wi-Fi
      </Field.Label>
      <Field.Description>Wi-Fi is {on ? "on" : "off"}.</Field.Description>
    </Field.Root>
  );
}

/** The parent owns the state and reacts to each change immediately. */
export const Controlled: Story = {
  render: (args) => <ControlledSwitch {...args} />,
  play: async ({ args, canvas }) => {
    const toggle = canvas.getByRole("switch", { name: "Wi-Fi" });
    await expect(toggle).toHaveAccessibleDescription("Wi-Fi is off.");
    await userEvent.click(toggle);
    await expect(toggle).toBeChecked();
    await expect(toggle).toHaveAccessibleDescription("Wi-Fi is on.");
    await expect(args.onCheckedChange).toHaveBeenCalledTimes(1);
  },
};

const onSubmit = fn();

/** Submits `value` (default "on") under `name` with a native form when on. */
export const FormSubmission: Story = {
  render: (args) => (
    <form
      className="flex flex-col items-start gap-4"
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        onSubmit(Object.fromEntries(new FormData(event.currentTarget)));
      }}
    >
      <Field.Root>
        <Field.Label>
          <Switch {...args} value="enabled" />
          Notifications
        </Field.Label>
      </Field.Root>
      <Button type="submit">Save</Button>
    </form>
  ),
  play: async ({ canvas }) => {
    onSubmit.mockClear();
    const save = canvas.getByRole("button", { name: "Save" });
    await userEvent.click(save);
    await expect(onSubmit).toHaveBeenLastCalledWith({});
    await userEvent.click(canvas.getByRole("switch", { name: "Notifications" }));
    await userEvent.click(save);
    await expect(onSubmit).toHaveBeenLastCalledWith({ notifications: "enabled" });
  },
};
