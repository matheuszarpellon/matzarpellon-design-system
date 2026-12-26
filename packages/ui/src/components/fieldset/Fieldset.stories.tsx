import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";
import { Checkbox } from "../checkbox/Checkbox";
import { Field } from "../field/Field";
import { Input } from "../input/Input";
import { Radio } from "../radio/Radio";
import { Fieldset, type FieldsetRootProps } from "./Fieldset";

const meta = {
  title: "Forms/Fieldset",
  component: Fieldset.Root,
  render: (args: FieldsetRootProps) => (
    <Fieldset.Root {...args} className="max-w-sm">
      <Fieldset.Legend>Billing details</Fieldset.Legend>
      <Fieldset.Description>Shown on your invoices.</Fieldset.Description>
      <Field.Root>
        <Field.Label>Company</Field.Label>
        <Input name="company" />
      </Field.Root>
      <Field.Root>
        <Field.Label>Tax ID</Field.Label>
        <Input name="taxId" />
      </Field.Root>
      <Field.Root>
        <Field.Label>
          <Checkbox name="paper" />
          Also send a paper copy
        </Field.Label>
      </Field.Root>
    </Fieldset.Root>
  ),
} satisfies Meta<FieldsetRootProps>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The legend names the group and the description describes it. */
export const Default: Story = {
  play: async ({ canvas }) => {
    const group = canvas.getByRole("group", { name: "Billing details" });
    await expect(group.tagName).toBe("FIELDSET");
    await expect(group).toHaveAccessibleDescription("Shown on your invoices.");
    await userEvent.tab();
    await expect(canvas.getByRole("textbox", { name: "Company" })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("textbox", { name: "Tax ID" })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("checkbox", { name: "Also send a paper copy" })).toHaveFocus();
  },
};

/** `disabled` on the fieldset disables every control inside it and dims the labels. */
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    const group = canvas.getByRole("group", { name: "Billing details" });
    await expect(group).toBeDisabled();
    const company = canvas.getByRole("textbox", { name: "Company" });
    await expect(company).toBeDisabled();
    await expect(canvas.getByRole("textbox", { name: "Tax ID" })).toBeDisabled();
    const paper = canvas.getByRole("checkbox", { name: "Also send a paper copy" });
    await expect(paper).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(paper);
    await expect(paper).not.toBeChecked();
    await userEvent.tab();
    await expect(company).not.toHaveFocus();
    await expect(paper).not.toHaveFocus();
    await expect(canvas.getByText("Billing details")).toHaveAttribute("data-disabled");
  },
};

/** The same story in dark mode, so axe also checks the dark colors. */
export const DefaultDark: Story = {
  ...Default,
  globals: { theme: "dark" },
  play: async (context) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await Default.play?.(context);
  },
};

/** A disabled fieldset also disables groups inside it, such as `Radio.Group`. */
export const DisabledWithGroup: Story = {
  args: { disabled: true },
  render: (args: FieldsetRootProps) => (
    <Fieldset.Root {...args}>
      <Fieldset.Legend>Shipping</Fieldset.Legend>
      <Field.Root>
        <Radio.Group name="speed" defaultValue="standard">
          <Radio.GroupLabel>Speed</Radio.GroupLabel>
          <Radio.Item value="standard">Standard</Radio.Item>
          <Radio.Item value="express">Express</Radio.Item>
        </Radio.Group>
      </Field.Root>
    </Fieldset.Root>
  ),
  play: async ({ canvas }) => {
    const express = canvas.getByRole("radio", { name: "Express" });
    await expect(express).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(express);
    await expect(express).not.toBeChecked();
    await expect(canvas.getByRole("radio", { name: "Standard" })).toBeChecked();
  },
};

/** `className` merges with the defaults (a border here) and native props pass through. */
export const NativePropsAndClassName: Story = {
  render: () => (
    <Fieldset.Root className="rounded-md border border-border p-4" data-testid="billing" name="billing">
      <Fieldset.Legend className="text-base">Billing details</Fieldset.Legend>
      <Field.Root>
        <Field.Label>Company</Field.Label>
        <Input name="company" />
      </Field.Root>
    </Fieldset.Root>
  ),
  play: async ({ canvas }) => {
    const group = canvas.getByTestId("billing");
    await expect(group).toHaveAttribute("name", "billing");
    await expect(group).toHaveClass("border", "p-4", "flex");
    await expect(group).not.toHaveClass("p-0", "border-0");
    await expect(canvas.getByText("Billing details")).toHaveClass("text-base");
    await expect(canvas.getByText("Billing details")).not.toHaveClass("text-sm");
  },
};
