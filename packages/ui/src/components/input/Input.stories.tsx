import type { Meta, StoryObj } from "@storybook/react-vite";
import { Mail, Search } from "lucide-react";
import { useState, type FormEvent } from "react";
import { expect, fn, userEvent } from "storybook/test";
import { Button } from "../button/Button";
import { Field } from "../field/Field";
import { Input, type InputProps } from "./Input";

const sizes = ["sm", "md", "lg"] as const satisfies InputProps["size"][];

const meta = {
  title: "Forms/Input",
  component: Input,
  args: {
    name: "email",
    placeholder: "you@example.com",
    onValueChange: fn(),
  },
  argTypes: {
    size: { control: "inline-radio", options: sizes },
  },
  render: (args) => (
    <Field.Root className="w-72">
      <Field.Label>Email</Field.Label>
      <Input {...args} />
      <Field.Description>We only use it to send receipts.</Field.Description>
    </Field.Root>
  ),
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Email" });
    await expect(input).toHaveAccessibleDescription("We only use it to send receipts.");
    await userEvent.tab();
    await expect(input).toHaveFocus();
    await userEvent.keyboard("ana@example.com");
    await expect(input).toHaveValue("ana@example.com");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("ana@example.com", expect.anything());
  },
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex w-72 flex-col gap-4">
      {sizes.map((size) => (
        <Field.Root key={size}>
          <Field.Label>Size {size}</Field.Label>
          <Input {...args} size={size} />
        </Field.Root>
      ))}
    </div>
  ),
};

export const Adornments: Story = {
  render: (args) => (
    <div className="flex w-72 flex-col gap-4">
      <Field.Root>
        <Field.Label>Search</Field.Label>
        <Input {...args} name="query" type="search" placeholder="Search…" startAdornment={<Search />} />
      </Field.Root>
      <Field.Root>
        <Field.Label>Email</Field.Label>
        <Input {...args} type="email" startAdornment={<Mail />} />
      </Field.Root>
      <Field.Root>
        <Field.Label>Price</Field.Label>
        <Input {...args} name="price" placeholder="0.00" inputMode="decimal" startAdornment="$" endAdornment="USD" />
      </Field.Root>
      <Field.Root>
        <Field.Label>Weight</Field.Label>
        <Input {...args} name="weight" placeholder="0" inputMode="decimal" endAdornment="kg" />
      </Field.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    const weight = canvas.getByRole("textbox", { name: "Weight" });
    // Pressing the adornment focuses the input instead of leaving the focus nowhere.
    await userEvent.click(canvas.getByText("kg"));
    await expect(weight).toHaveFocus();
    await userEvent.keyboard("12");
    await expect(weight).toHaveValue("12");
  },
};

/** Hover darkens the border. Hover the input to see it (visual only). */
export const Hover: Story = {
  play: async ({ canvas }) => {
    await userEvent.hover(canvas.getByRole("textbox", { name: "Email" }));
  },
};

export const Focus: Story = {
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Email" });
    await userEvent.tab();
    await expect(input).toHaveFocus();
  },
};

export const Invalid: Story = {
  args: { defaultValue: "ana@" },
  render: (args) => (
    <Field.Root invalid className="w-72">
      <Field.Label>Email</Field.Label>
      <Input {...args} />
      <Field.Error>Enter a valid email address.</Field.Error>
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Email" });
    await expect(input).toBeInvalid();
    await expect(input).toHaveAccessibleDescription("Enter a valid email address.");
  },
};

export const Disabled: Story = {
  args: { defaultValue: "ana@example.com" },
  render: (args) => (
    <Field.Root disabled className="w-72">
      <Field.Label>Email</Field.Label>
      <Input {...args} />
    </Field.Root>
  ),
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Email" });
    await expect(input).toBeDisabled();
    await userEvent.type(input, "more");
    await expect(input).toHaveValue("ana@example.com");
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.tab();
    await expect(input).not.toHaveFocus();
  },
};

export const ReadOnly: Story = {
  args: { defaultValue: "ana@example.com", readOnly: true },
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Email" });
    await userEvent.tab();
    await expect(input).toHaveFocus();
    await userEvent.keyboard("more");
    await expect(input).toHaveValue("ana@example.com");
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

export const Required: Story = {
  render: (args) => (
    <Field.Root required className="w-72">
      <Field.Label>Email</Field.Label>
      <Input {...args} />
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    // The visible "*" is hidden from assistive technology: the name stays "Email".
    await expect(canvas.getByRole("textbox", { name: "Email" })).toBeRequired();
  },
};

function ControlledInput(props: InputProps) {
  const [value, setValue] = useState("");
  return (
    <Field.Root className="w-72">
      <Field.Label>Username</Field.Label>
      <Input
        {...props}
        name="username"
        placeholder=""
        value={value}
        onValueChange={(next, details) => {
          setValue(next.toLowerCase());
          props.onValueChange?.(next, details);
        }}
      />
      <Field.Description>Saved as: {value || "—"}</Field.Description>
    </Field.Root>
  );
}

/** The parent owns the value (here it lowercases what is typed). */
export const Controlled: Story = {
  render: (args) => <ControlledInput {...args} />,
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Username" });
    await userEvent.type(input, "Ana");
    await expect(input).toHaveValue("ana");
    await expect(input).toHaveAccessibleDescription("Saved as: ana");
    await expect(args.onValueChange).toHaveBeenCalledTimes(3);
  },
};

const onSubmit = fn();

/** Submits the value with a native form, through `name`. */
export const FormSubmission: Story = {
  render: (args) => (
    <form
      className="flex w-72 flex-col gap-4"
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        onSubmit(Object.fromEntries(new FormData(event.currentTarget)));
      }}
    >
      <Field.Root required>
        <Field.Label>Email</Field.Label>
        <Input {...args} type="email" />
      </Field.Root>
      <Button type="submit">Subscribe</Button>
    </form>
  ),
  play: async ({ canvas }) => {
    onSubmit.mockClear();
    await userEvent.type(canvas.getByRole("textbox", { name: "Email" }), "ana@example.com");
    await userEvent.click(canvas.getByRole("button", { name: "Subscribe" }));
    await expect(onSubmit).toHaveBeenCalledWith({ email: "ana@example.com" });
  },
};
