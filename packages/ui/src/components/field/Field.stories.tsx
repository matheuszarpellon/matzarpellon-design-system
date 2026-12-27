import type { Meta, StoryObj } from "@storybook/react-vite";
import { CircleAlert } from "lucide-react";
import type { CSSProperties } from "react";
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

/** `icon` on `Field.Error` shows an icon before the message. Screen readers read only the text. */
export const ErrorWithIcon: Story = {
  args: { invalid: true },
  render: (args: FieldRootProps) => (
    <Field.Root {...args}>
      <Field.Label>Full name</Field.Label>
      <Input name="name" />
      <Field.Error icon={<CircleAlert />}>Enter your full name.</Field.Error>
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Full name" });
    await expect(input).toHaveAccessibleDescription("Enter your full name.");
    const error = canvas.getByText("Enter your full name.").parentElement as HTMLElement;
    await expect(error).toHaveClass("flex");
    const icon = error.querySelector("svg");
    await expect(icon).toHaveClass("lucide-circle-alert");
    await expect(icon?.closest("[aria-hidden='true']")).not.toBeNull();
  },
};

/** By default the label is medium, and the description and the error are regular, all at `sm`. */
export const DefaultTypography: Story = {
  args: { invalid: true },
  render: (args: FieldRootProps) => (
    <Field.Root {...args}>
      <Field.Label>Full name</Field.Label>
      <Field.Description>As it appears on your ID.</Field.Description>
      <Input name="name" />
      <Field.Error>Enter your full name.</Field.Error>
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const label = getComputedStyle(canvas.getByText("Full name"));
    await expect(label.fontSize).toBe("14px");
    await expect(label.lineHeight).toBe("20px");
    await expect(label.fontWeight).toBe("500");
    const description = canvas.getByText("As it appears on your ID.");
    await expect(getComputedStyle(description).fontWeight).toBe("400");
    // Right after the label, the gap is the same as between the other parts.
    await expect(getComputedStyle(description).marginTop).toBe("0px");
    await expect(getComputedStyle(canvas.getByText("Enter your full name.")).fontWeight).toBe("400");
    await expect(getComputedStyle(description.parentElement as HTMLElement).rowGap).toBe("6px");
  },
};

/**
 * A theme changes the size and weight of each part, and the gaps, with the
 * `--mz-field-*` tokens. Here: a heavier, larger label, a bold description close to it,
 * and an extrabold error.
 */
export const ThemedTypography: Story = {
  args: { invalid: true },
  render: (args: FieldRootProps) => (
    <div
      style={
        {
          "--mz-field-gap": "calc(var(--mz-spacing-base) * 1)",
          "--mz-field-label-description-gap": "0px",
          "--mz-field-label-font-size": "0.9375rem",
          "--mz-field-label-font-weight": "var(--mz-font-weight-black)",
          "--mz-field-description-font-size": "0.8125rem",
          "--mz-field-description-font-weight": "var(--mz-font-weight-bold)",
          "--mz-field-error-font-weight": "var(--mz-font-weight-extrabold)",
        } as CSSProperties
      }
    >
      <Field.Root {...args}>
        <Field.Label>Full name</Field.Label>
        <Field.Description>As it appears on your ID.</Field.Description>
        <Input name="name" />
        <Field.Error icon={<CircleAlert />}>Enter your full name.</Field.Error>
      </Field.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    const label = getComputedStyle(canvas.getByText("Full name"));
    await expect(label.fontSize).toBe("15px");
    await expect(label.fontWeight).toBe("900");
    const description = canvas.getByText("As it appears on your ID.");
    await expect(getComputedStyle(description).fontSize).toBe("13px");
    await expect(getComputedStyle(description).fontWeight).toBe("700");
    // The gap is 4px, and the description sits right under the label.
    await expect(getComputedStyle(description.parentElement as HTMLElement).rowGap).toBe("4px");
    await expect(getComputedStyle(description).marginTop).toBe("-4px");
    await expect(getComputedStyle(canvas.getByText("Enter your full name.")).fontWeight).toBe("800");
  },
};

/**
 * A theme set in a class of an area that changes semantic tokens: the `sm` text step, the medium weight
 * and the grid unit. The `--mz-field-*` tokens are optional and fall back to them on each part, so the
 * label, the description and the gaps follow the area.
 */
export const AreaTheme: Story = {
  args: { invalid: true },
  render: (args: FieldRootProps) => (
    <>
      <style>{`.field-area-theme {
  --mz-font-size-sm: 0.9375rem;
  --mz-font-weight-medium: 700;
  --mz-spacing-base: 0.3125rem;
}`}</style>
      <div className="field-area-theme">
        <Field.Root {...args}>
          <Field.Label>Full name</Field.Label>
          <Field.Description>As it appears on your ID.</Field.Description>
          <Input name="name" />
          <Field.Error>Enter your full name.</Field.Error>
        </Field.Root>
      </div>
    </>
  ),
  play: async ({ canvas }) => {
    const label = getComputedStyle(canvas.getByText("Full name"));
    await expect(label.fontSize).toBe("15px");
    await expect(label.fontWeight).toBe("700");
    const description = canvas.getByText("As it appears on your ID.");
    await expect(getComputedStyle(description).fontSize).toBe("15px");
    await expect(getComputedStyle(canvas.getByText("Enter your full name.")).fontSize).toBe("15px");
    // 1.5 units of a 5px grid.
    await expect(getComputedStyle(description.parentElement as HTMLElement).rowGap).toBe("7.5px");
  },
};
