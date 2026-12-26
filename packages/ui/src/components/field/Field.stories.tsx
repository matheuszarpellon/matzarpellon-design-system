import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";
import { Button } from "../button/Button";
import { Input } from "../input/Input";
import { Field, type FieldRootProps } from "./Field";

const meta = {
  title: "Forms/Field",
  component: Field.Root,
  args: {
    className: "w-72",
  },
  render: (args: FieldRootProps) => (
    <Field.Root {...args}>
      <Field.Label>Full name</Field.Label>
      <Input name="name" />
      <Field.Description>As it appears on your ID.</Field.Description>
      <Field.Error>Enter your full name.</Field.Error>
    </Field.Root>
  ),
} satisfies Meta<typeof Field.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Label and description are linked to the control without manual `id`s. */
export const Default: Story = {
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Full name" });
    await expect(input).toHaveAccessibleDescription("As it appears on your ID.");
    await expect(canvas.queryByText("Enter your full name.")).not.toBeInTheDocument();
    // Clicking the label focuses the control.
    await userEvent.click(canvas.getByText("Full name"));
    await expect(input).toHaveFocus();
  },
};

/** `required` on the root reaches the control and adds the indicator to the label. */
export const Required: Story = {
  args: { required: true },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Full name" });
    await expect(input).toBeRequired();
    await expect(canvas.getByText("*")).toBeVisible();
  },
};

/** `invalid` on the root marks the control as invalid and shows the error. */
export const Invalid: Story = {
  args: { invalid: true },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Full name" });
    await expect(input).toBeInvalid();
    await expect(input).toHaveAccessibleDescription(
      expect.stringContaining("Enter your full name."),
    );
  },
};

/** `disabled` on the root disables the control and dims the label. */
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Full name" });
    await expect(input).toBeDisabled();
    await userEvent.type(input, "Ana");
    await expect(input).toHaveValue("");
  },
};

/**
 * Without `invalid`, native validation drives the error. Here it runs on blur, after the
 * user changed the value: type a letter, erase it and leave the field.
 */
export const NativeValidation: Story = {
  args: { required: true, validationMode: "onBlur" },
  render: (args: FieldRootProps) => (
    <div className="flex flex-col gap-4">
      <Field.Root {...args}>
        <Field.Label>Full name</Field.Label>
        <Input name="name" />
        <Field.Error match="valueMissing">Enter your full name.</Field.Error>
      </Field.Root>
      <Button variant="secondary" className="self-start">
        Next
      </Button>
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Full name" });
    // Base UI reports a missing value only after the user changed the field.
    await userEvent.type(input, "A");
    await userEvent.clear(input);
    await userEvent.tab();
    await expect(input).not.toHaveFocus();
    await expect(await canvas.findByText("Enter your full name.")).toBeVisible();
    await expect(input).toHaveAccessibleDescription("Enter your full name.");
    await userEvent.type(input, "Ana Souza");
    await userEvent.tab();
    await expect(input).toBeValid();
    await expect(canvas.queryByText("Enter your full name.")).not.toBeInTheDocument();
  },
};
