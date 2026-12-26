import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type FormEvent } from "react";
import { expect, fn, userEvent } from "storybook/test";
import { Button } from "../button/Button";
import { Field } from "../field/Field";
import { Radio, type RadioGroupProps } from "./Radio";

const meta = {
  title: "Forms/Radio",
  component: Radio.Group,
  args: {
    name: "plan",
    onValueChange: fn(),
  },
  render: (args: RadioGroupProps) => (
    <Field.Root>
      <Radio.Group {...args}>
        <Radio.GroupLabel>Plan</Radio.GroupLabel>
        <Radio.Item value="free">Free</Radio.Item>
        <Radio.Item value="pro">Pro</Radio.Item>
        <Radio.Item value="team">Team</Radio.Item>
      </Radio.Group>
      <Field.Description>You can change it later.</Field.Description>
    </Field.Root>
  ),
} satisfies Meta<RadioGroupProps>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Tab enters the group; the arrow keys move the selection between the options. */
export const Default: Story = {
  play: async ({ args, canvas }) => {
    const group = canvas.getByRole("radiogroup", { name: "Plan" });
    await expect(group).toHaveAccessibleDescription("You can change it later.");
    const free = canvas.getByRole("radio", { name: "Free" });
    const pro = canvas.getByRole("radio", { name: "Pro" });
    await expect(free).not.toBeChecked();
    await userEvent.tab();
    await expect(free).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(pro).toHaveFocus();
    await expect(pro).toBeChecked();
    await expect(free).not.toBeChecked();
    await expect(args.onValueChange).toHaveBeenLastCalledWith("pro", expect.anything());
    await userEvent.keyboard("{ArrowUp}");
    await expect(free).toBeChecked();
    await expect(args.onValueChange).toHaveBeenLastCalledWith("free", expect.anything());
  },
};

export const Selected: Story = {
  args: { defaultValue: "pro" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("radio", { name: "Pro" })).toBeChecked();
    // Tab lands on the selected option.
    await userEvent.tab();
    await expect(canvas.getByRole("radio", { name: "Pro" })).toHaveFocus();
  },
};

/** Clicking an option's label selects it. */
export const LabelClick: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByText("Team"));
    await expect(canvas.getByRole("radio", { name: "Team" })).toBeChecked();
    await expect(args.onValueChange).toHaveBeenCalledTimes(1);
    await expect(args.onValueChange).toHaveBeenCalledWith("team", expect.anything());
  },
};

/** Hover darkens the border. Hover an option to see it (visual only). */
export const Hover: Story = {
  play: async ({ canvas }) => {
    await userEvent.hover(canvas.getByRole("radio", { name: "Free" }));
  },
};

export const Focus: Story = {
  args: { defaultValue: "free" },
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("radio", { name: "Free" })).toHaveFocus();
  },
};

/** `disabled` on the group (or on `Field.Root`) disables every option. */
export const Disabled: Story = {
  args: { disabled: true, defaultValue: "free" },
  play: async ({ args, canvas }) => {
    const free = canvas.getByRole("radio", { name: "Free" });
    const pro = canvas.getByRole("radio", { name: "Pro" });
    await expect(free).toHaveAttribute("aria-disabled", "true");
    await expect(pro).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(pro);
    await expect(pro).not.toBeChecked();
    await expect(free).toBeChecked();
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.tab();
    await expect(free).not.toHaveFocus();
  },
};

/** `disabled` on an option: the arrow keys skip it and the other options stay usable. */
export const DisabledOption: Story = {
  render: (args: RadioGroupProps) => (
    <Field.Root>
      <Radio.Group {...args}>
        <Radio.GroupLabel>Plan</Radio.GroupLabel>
        <Radio.Item value="free">Free</Radio.Item>
        <Radio.Item value="pro" disabled>
          Pro
        </Radio.Item>
        <Radio.Item value="team">Team</Radio.Item>
      </Radio.Group>
    </Field.Root>
  ),
  play: async ({ args, canvas }) => {
    const pro = canvas.getByRole("radio", { name: "Pro" });
    await expect(pro).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(pro);
    await expect(pro).not.toBeChecked();
    await userEvent.tab();
    await expect(canvas.getByRole("radio", { name: "Free" })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("radio", { name: "Team" })).toBeChecked();
    await expect(args.onValueChange).toHaveBeenLastCalledWith("team", expect.anything());
  },
};

export const Invalid: Story = {
  render: (args: RadioGroupProps) => (
    <Field.Root invalid>
      <Radio.Group {...args}>
        <Radio.GroupLabel>Plan</Radio.GroupLabel>
        <Radio.Item value="free">Free</Radio.Item>
        <Radio.Item value="pro">Pro</Radio.Item>
      </Radio.Group>
      <Field.Error>Choose a plan.</Field.Error>
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const group = canvas.getByRole("radiogroup", { name: "Plan" });
    await expect(group).toHaveAttribute("aria-invalid", "true");
    await expect(group).toHaveAccessibleDescription("Choose a plan.");
    await expect(canvas.getByRole("radio", { name: "Free" })).toHaveAttribute("data-invalid");
  },
};

/** The same stories in dark mode, so axe also checks the dark colors. */
export const InvalidDark: Story = {
  ...Invalid,
  globals: { theme: "dark" },
  play: async (context) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await Invalid.play?.(context);
  },
};

export const Required: Story = {
  render: (args: RadioGroupProps) => (
    <Field.Root required>
      <Radio.Group {...args}>
        <Radio.GroupLabel>Plan</Radio.GroupLabel>
        <Radio.Item value="free">Free</Radio.Item>
        <Radio.Item value="pro">Pro</Radio.Item>
      </Radio.Group>
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    // The visible "*" is hidden from assistive technology.
    const group = canvas.getByRole("radiogroup", { name: "Plan" });
    await expect(group).toHaveAttribute("aria-required", "true");
    await expect(canvas.getByText("*")).toBeVisible();
  },
};

/** Without a visible label, name the group with `aria-label`. A `Field` is optional. */
export const Standalone: Story = {
  render: (args: RadioGroupProps) => (
    <Radio.Group {...args} aria-label="Density" defaultValue="comfortable">
      <Radio.Item value="compact">Compact</Radio.Item>
      <Radio.Item value="comfortable">Comfortable</Radio.Item>
    </Radio.Group>
  ),
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole("radiogroup", { name: "Density" })).toBeVisible();
    await userEvent.click(canvas.getByRole("radio", { name: "Compact" }));
    await expect(canvas.getByRole("radio", { name: "Compact" })).toBeChecked();
    await expect(args.onValueChange).toHaveBeenCalledWith("compact", expect.anything());
  },
};

/** `disabled` on `Field.Root` disables the whole group too. */
export const DisabledField: Story = {
  render: (args: RadioGroupProps) => (
    <Field.Root disabled>
      <Radio.Group {...args} defaultValue="free">
        <Radio.GroupLabel>Plan</Radio.GroupLabel>
        <Radio.Item value="free">Free</Radio.Item>
        <Radio.Item value="pro">Pro</Radio.Item>
      </Radio.Group>
    </Field.Root>
  ),
  play: async ({ args, canvas }) => {
    const group = canvas.getByRole("radiogroup", { name: "Plan" });
    await expect(group).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(canvas.getByRole("radio", { name: "Pro" }));
    await expect(canvas.getByRole("radio", { name: "Free" })).toBeChecked();
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

function ControlledRadio(props: RadioGroupProps) {
  const [value, setValue] = useState("free");
  return (
    <div className="flex flex-col items-start gap-4">
      <Field.Root>
        <Radio.Group
          {...props}
          value={value}
          onValueChange={(next, details) => {
            setValue(next);
            props.onValueChange?.(next, details);
          }}
        >
          <Radio.GroupLabel>Plan</Radio.GroupLabel>
          <Radio.Item value="free">Free</Radio.Item>
          <Radio.Item value="pro">Pro</Radio.Item>
        </Radio.Group>
      </Field.Root>
      <p>Selected: {value}</p>
      <Button variant="secondary" onClick={() => setValue("pro")}>
        Upgrade
      </Button>
    </div>
  );
}

/** The parent owns the value (`value` + `onValueChange`) and can change it from outside. */
export const Controlled: Story = {
  render: (args: RadioGroupProps) => <ControlledRadio {...args} />,
  play: async ({ args, canvas }) => {
    const free = canvas.getByRole("radio", { name: "Free" });
    const pro = canvas.getByRole("radio", { name: "Pro" });
    await expect(free).toBeChecked();
    await userEvent.click(canvas.getByRole("button", { name: "Upgrade" }));
    await expect(pro).toBeChecked();
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.click(free);
    await expect(free).toBeChecked();
    await expect(canvas.getByText("Selected: free")).toBeVisible();
    await expect(args.onValueChange).toHaveBeenLastCalledWith("free", expect.anything());
  },
};

const onSubmit = fn();

/** Submits the selected option's `value` under `name` with a native form. */
export const FormSubmission: Story = {
  render: (args: RadioGroupProps) => (
    <form
      className="flex flex-col items-start gap-4"
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        onSubmit(Object.fromEntries(new FormData(event.currentTarget)));
      }}
    >
      <Field.Root>
        <Radio.Group {...args}>
          <Radio.GroupLabel>Plan</Radio.GroupLabel>
          <Radio.Item value="free">Free</Radio.Item>
          <Radio.Item value="pro">Pro</Radio.Item>
        </Radio.Group>
      </Field.Root>
      <Button type="submit">Save</Button>
    </form>
  ),
  play: async ({ canvas }) => {
    onSubmit.mockClear();
    const save = canvas.getByRole("button", { name: "Save" });
    await userEvent.click(save);
    await expect(onSubmit).toHaveBeenLastCalledWith({});
    await userEvent.click(canvas.getByRole("radio", { name: "Pro" }));
    await userEvent.click(save);
    await expect(onSubmit).toHaveBeenLastCalledWith({ plan: "pro" });
  },
};
