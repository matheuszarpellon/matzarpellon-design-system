import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type FormEvent } from "react";
import { expect, fn, userEvent } from "storybook/test";
import { Button } from "../button/Button";
import { Field } from "../field/Field";
import { CheckboxGroup, type CheckboxGroupRootProps } from "./CheckboxGroup";

const meta = {
  title: "Forms/CheckboxGroup",
  component: CheckboxGroup.Root,
  args: {
    onValueChange: fn(),
  },
  render: (args: CheckboxGroupRootProps) => (
    <Field.Root>
      <CheckboxGroup.Root {...args}>
        <CheckboxGroup.Label>Notifications</CheckboxGroup.Label>
        <CheckboxGroup.Item name="channels" value="email">
          Email
        </CheckboxGroup.Item>
        <CheckboxGroup.Item name="channels" value="sms">
          SMS
        </CheckboxGroup.Item>
        <CheckboxGroup.Item name="channels" value="push">
          Push
        </CheckboxGroup.Item>
      </CheckboxGroup.Root>
      <Field.Description>Where we send alerts.</Field.Description>
    </Field.Root>
  ),
} satisfies Meta<CheckboxGroupRootProps>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Tab moves between the checkboxes and Space toggles the focused one. */
export const Default: Story = {
  play: async ({ args, canvas }) => {
    const group = canvas.getByRole("group", { name: "Notifications" });
    await expect(group).toHaveAccessibleDescription("Where we send alerts.");
    const email = canvas.getByRole("checkbox", { name: "Email" });
    const sms = canvas.getByRole("checkbox", { name: "SMS" });
    await userEvent.tab();
    await expect(email).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(email).toBeChecked();
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["email"], expect.anything());
    await userEvent.tab();
    await expect(sms).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(sms).toBeChecked();
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["email", "sms"], expect.anything());
    await userEvent.keyboard(" ");
    await expect(sms).not.toBeChecked();
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["email"], expect.anything());
  },
};

export const DefaultValue: Story = {
  args: { defaultValue: ["sms", "push"] },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole("checkbox", { name: "Email" })).not.toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: "SMS" })).toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: "Push" })).toBeChecked();
    // Clicking a label toggles its item.
    await userEvent.click(canvas.getByText("Push"));
    await expect(canvas.getByRole("checkbox", { name: "Push" })).not.toBeChecked();
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["sms"], expect.anything());
  },
};

/** The same story in dark mode, so axe also checks the dark colors. */
export const DefaultValueDark: Story = {
  ...DefaultValue,
  globals: { theme: "dark" },
  play: async (context) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await DefaultValue.play?.(context);
  },
};

/** `disabled` on the group (or on `Field.Root`) disables every item. */
export const Disabled: Story = {
  args: { disabled: true, defaultValue: ["email"] },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole("group", { name: "Notifications" })).toHaveAttribute("aria-disabled", "true");
    const email = canvas.getByRole("checkbox", { name: "Email" });
    const sms = canvas.getByRole("checkbox", { name: "SMS" });
    await expect(email).toHaveAttribute("aria-disabled", "true");
    await expect(sms).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(sms);
    await expect(sms).not.toBeChecked();
    await expect(email).toBeChecked();
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.tab();
    await expect(email).not.toHaveFocus();
  },
};

/** `disabled` on an item: Tab skips it and the other items stay usable. */
export const DisabledItem: Story = {
  render: (args: CheckboxGroupRootProps) => (
    <Field.Root>
      <CheckboxGroup.Root {...args}>
        <CheckboxGroup.Label>Notifications</CheckboxGroup.Label>
        <CheckboxGroup.Item value="email">Email</CheckboxGroup.Item>
        <CheckboxGroup.Item value="sms" disabled>
          SMS
        </CheckboxGroup.Item>
        <CheckboxGroup.Item value="push">Push</CheckboxGroup.Item>
      </CheckboxGroup.Root>
    </Field.Root>
  ),
  play: async ({ args, canvas }) => {
    const sms = canvas.getByRole("checkbox", { name: "SMS" });
    await expect(sms).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(sms);
    await expect(sms).not.toBeChecked();
    await userEvent.tab();
    await expect(canvas.getByRole("checkbox", { name: "Email" })).toHaveFocus();
    await userEvent.tab();
    const push = canvas.getByRole("checkbox", { name: "Push" });
    await expect(push).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(push).toBeChecked();
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["push"], expect.anything());
  },
};

/** `disabled` on `Field.Root` disables the whole group too. */
export const DisabledField: Story = {
  render: (args: CheckboxGroupRootProps) => (
    <Field.Root disabled>
      <CheckboxGroup.Root {...args} defaultValue={["email"]}>
        <CheckboxGroup.Label>Notifications</CheckboxGroup.Label>
        <CheckboxGroup.Item value="email">Email</CheckboxGroup.Item>
        <CheckboxGroup.Item value="sms">SMS</CheckboxGroup.Item>
      </CheckboxGroup.Root>
    </Field.Root>
  ),
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole("group", { name: "Notifications" })).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(canvas.getByRole("checkbox", { name: "SMS" }));
    await expect(canvas.getByRole("checkbox", { name: "SMS" })).not.toBeChecked();
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

const fruits = ["fuji", "gala", "granny-smith"];

/**
 * A `parent` item with `allValues` on the root checks or unchecks every item, and is
 * mixed while only some are checked.
 */
export const SelectAll: Story = {
  args: { allValues: fruits, defaultValue: ["gala"] },
  render: (args: CheckboxGroupRootProps) => (
    <Field.Root>
      <CheckboxGroup.Root {...args}>
        <CheckboxGroup.Label>Apples</CheckboxGroup.Label>
        <CheckboxGroup.Item parent>All apples</CheckboxGroup.Item>
        <div className="flex flex-col gap-2 ps-6">
          <CheckboxGroup.Item name="apples" value="fuji">
            Fuji
          </CheckboxGroup.Item>
          <CheckboxGroup.Item name="apples" value="gala">
            Gala
          </CheckboxGroup.Item>
          <CheckboxGroup.Item name="apples" value="granny-smith">
            Granny Smith
          </CheckboxGroup.Item>
        </div>
      </CheckboxGroup.Root>
    </Field.Root>
  ),
  play: async ({ args, canvas }) => {
    const all = canvas.getByRole("checkbox", { name: "All apples" });
    const fuji = canvas.getByRole("checkbox", { name: "Fuji" });
    const gala = canvas.getByRole("checkbox", { name: "Gala" });
    const granny = canvas.getByRole("checkbox", { name: "Granny Smith" });
    await expect(all).toHaveAttribute("aria-checked", "mixed");
    await userEvent.click(all);
    await expect(all).toBeChecked();
    await expect(fuji).toBeChecked();
    await expect(gala).toBeChecked();
    await expect(granny).toBeChecked();
    await expect(args.onValueChange).toHaveBeenLastCalledWith(fruits, expect.anything());
    await userEvent.click(all);
    await expect(all).not.toBeChecked();
    await expect(gala).not.toBeChecked();
    await expect(args.onValueChange).toHaveBeenLastCalledWith([], expect.anything());
    await userEvent.click(fuji);
    await expect(all).toHaveAttribute("aria-checked", "mixed");
    await userEvent.click(gala);
    await userEvent.click(granny);
    await expect(all).toBeChecked();
  },
};

export const SelectAllDark: Story = {
  ...SelectAll,
  globals: { theme: "dark" },
  play: async (context) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await SelectAll.play?.(context);
  },
};

export const Invalid: Story = {
  render: (args: CheckboxGroupRootProps) => (
    <Field.Root invalid>
      <CheckboxGroup.Root {...args}>
        <CheckboxGroup.Label>Notifications</CheckboxGroup.Label>
        <CheckboxGroup.Item value="email">Email</CheckboxGroup.Item>
        <CheckboxGroup.Item value="sms">SMS</CheckboxGroup.Item>
      </CheckboxGroup.Root>
      <Field.Error>Choose at least one channel.</Field.Error>
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const group = canvas.getByRole("group", { name: "Notifications" });
    await expect(group).toHaveAccessibleDescription("Choose at least one channel.");
    await expect(group).toHaveAttribute("data-invalid");
    await expect(canvas.getByRole("checkbox", { name: "Email" })).toHaveAttribute("data-invalid");
  },
};

export const InvalidDark: Story = {
  ...Invalid,
  globals: { theme: "dark" },
  play: async (context) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await Invalid.play?.(context);
  },
};

/**
 * `required` on `Field.Root` shows the indicator, but does not make each item required:
 * check the selection yourself and mark the field `invalid`.
 */
export const Required: Story = {
  render: (args: CheckboxGroupRootProps) => (
    <Field.Root required>
      <CheckboxGroup.Root {...args}>
        <CheckboxGroup.Label>Notifications</CheckboxGroup.Label>
        <CheckboxGroup.Item value="email">Email</CheckboxGroup.Item>
        <CheckboxGroup.Item value="sms">SMS</CheckboxGroup.Item>
      </CheckboxGroup.Root>
      <Field.Description>Choose at least one channel.</Field.Description>
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("*")).toBeVisible();
    await expect(canvas.getByRole("checkbox", { name: "Email" })).not.toBeRequired();
  },
};

/** `orientation="horizontal"` lays the items out in a row, below the label. */
export const Horizontal: Story = {
  args: { orientation: "horizontal" },
  play: async ({ canvas }) => {
    const group = canvas.getByRole("group", { name: "Notifications" });
    await expect(group).toHaveClass("flex-row");
    await expect(group).toHaveAttribute("data-orientation", "horizontal");
  },
};

/** Without a visible label, name the group with `aria-label`. A `Field` is optional. */
export const Standalone: Story = {
  render: (args: CheckboxGroupRootProps) => (
    <CheckboxGroup.Root {...args} aria-label="Toppings" defaultValue={["cheese"]}>
      <CheckboxGroup.Item value="cheese">Cheese</CheckboxGroup.Item>
      <CheckboxGroup.Item value="olives">Olives</CheckboxGroup.Item>
    </CheckboxGroup.Root>
  ),
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole("group", { name: "Toppings" })).toBeVisible();
    await userEvent.click(canvas.getByRole("checkbox", { name: "Olives" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["cheese", "olives"], expect.anything());
  },
};

function ControlledCheckboxGroup(props: CheckboxGroupRootProps) {
  const [value, setValue] = useState<string[]>(["email"]);
  return (
    <div className="flex flex-col items-start gap-4">
      <Field.Root>
        <CheckboxGroup.Root
          {...props}
          value={value}
          onValueChange={(next, details) => {
            setValue(next);
            props.onValueChange?.(next, details);
          }}
        >
          <CheckboxGroup.Label>Notifications</CheckboxGroup.Label>
          <CheckboxGroup.Item value="email">Email</CheckboxGroup.Item>
          <CheckboxGroup.Item value="sms">SMS</CheckboxGroup.Item>
        </CheckboxGroup.Root>
      </Field.Root>
      <p>Selected: {value.join(", ") || "none"}</p>
      <Button variant="secondary" onClick={() => setValue(["email", "sms"])}>
        Enable all
      </Button>
    </div>
  );
}

/** The parent owns the value (`value` + `onValueChange`) and can change it from outside. */
export const Controlled: Story = {
  render: (args: CheckboxGroupRootProps) => <ControlledCheckboxGroup {...args} />,
  play: async ({ args, canvas }) => {
    const email = canvas.getByRole("checkbox", { name: "Email" });
    const sms = canvas.getByRole("checkbox", { name: "SMS" });
    await expect(email).toBeChecked();
    await expect(sms).not.toBeChecked();
    await userEvent.click(canvas.getByRole("button", { name: "Enable all" }));
    await expect(sms).toBeChecked();
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.click(email);
    await expect(email).not.toBeChecked();
    await expect(canvas.getByText("Selected: sms")).toBeVisible();
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["sms"], expect.anything());
  },
};

const onSubmit = fn();

/** Each checked item submits its `value` under its `name` with a native form. */
export const FormSubmission: Story = {
  render: (args: CheckboxGroupRootProps) => (
    <form
      className="flex flex-col items-start gap-4"
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        onSubmit(new FormData(event.currentTarget).getAll("channels"));
      }}
    >
      <Field.Root>
        <CheckboxGroup.Root {...args}>
          <CheckboxGroup.Label>Notifications</CheckboxGroup.Label>
          <CheckboxGroup.Item name="channels" value="email">
            Email
          </CheckboxGroup.Item>
          <CheckboxGroup.Item name="channels" value="sms">
            SMS
          </CheckboxGroup.Item>
        </CheckboxGroup.Root>
      </Field.Root>
      <Button type="submit">Save</Button>
    </form>
  ),
  play: async ({ canvas }) => {
    onSubmit.mockClear();
    const save = canvas.getByRole("button", { name: "Save" });
    await userEvent.click(save);
    await expect(onSubmit).toHaveBeenLastCalledWith([]);
    await userEvent.click(canvas.getByRole("checkbox", { name: "Email" }));
    await userEvent.click(canvas.getByRole("checkbox", { name: "SMS" }));
    await userEvent.click(save);
    await expect(onSubmit).toHaveBeenLastCalledWith(["email", "sms"]);
  },
};

/** `className` merges with the defaults and native props reach the group and the box. */
export const NativePropsAndClassName: Story = {
  render: (args: CheckboxGroupRootProps) => (
    <CheckboxGroup.Root {...args} aria-label="Toppings" className="gap-4" data-testid="toppings">
      <CheckboxGroup.Item value="cheese" className="rounded-none" data-testid="cheese">
        Cheese
      </CheckboxGroup.Item>
    </CheckboxGroup.Root>
  ),
  play: async ({ canvas }) => {
    const group = canvas.getByTestId("toppings");
    await expect(group).toHaveClass("gap-4", "flex-col");
    await expect(group).not.toHaveClass("gap-2");
    const box = canvas.getByTestId("cheese");
    await expect(box).toHaveRole("checkbox");
    await expect(box).toHaveClass("rounded-none");
    await expect(box).not.toHaveClass("rounded-sm");
  },
};
