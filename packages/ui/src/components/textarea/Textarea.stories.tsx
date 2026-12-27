import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type CSSProperties, type FormEvent } from "react";
import { expect, fn, userEvent } from "storybook/test";
import { Button } from "../button/Button";
import { Field } from "../field/Field";
import { Input } from "../input/Input";
import { Textarea, type TextareaProps } from "./Textarea";

const sizes = ["sm", "md", "lg"] as const satisfies TextareaProps["size"][];

const meta = {
  title: "Forms/Textarea",
  component: Textarea,
  args: {
    name: "message",
    placeholder: "Tell us more…",
    onValueChange: fn(),
  },
  argTypes: {
    size: { control: "inline-radio", options: sizes },
  },
  render: (args) => (
    <Field.Root className="w-80">
      <Field.Label>Message</Field.Label>
      <Textarea {...args} />
      <Field.Description>Up to 500 characters.</Field.Description>
    </Field.Root>
  ),
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas }) => {
    const textarea = canvas.getByRole("textbox", { name: "Message" });
    await expect(textarea).toHaveAccessibleDescription("Up to 500 characters.");
    await userEvent.tab();
    await expect(textarea).toHaveFocus();
    // Enter adds a new line instead of submitting.
    await userEvent.keyboard("Hello{Enter}world");
    await expect(textarea).toHaveValue("Hello\nworld");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("Hello\nworld", expect.anything());
  },
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex w-80 flex-col gap-4">
      {sizes.map((size) => (
        <Field.Root key={size}>
          <Field.Label>Size {size}</Field.Label>
          <Textarea {...args} size={size} />
        </Field.Root>
      ))}
    </div>
  ),
};

/** Sits next to an Input with the same border, background, radius and text. */
export const WithInput: Story = {
  render: (args) => (
    <div className="flex w-80 flex-col gap-4">
      <Field.Root>
        <Field.Label>Subject</Field.Label>
        <Input name="subject" />
      </Field.Root>
      <Field.Root>
        <Field.Label>Message</Field.Label>
        <Textarea {...args} />
      </Field.Root>
    </div>
  ),
};

/** Hover darkens the border. Hover the textarea to see it (visual only). */
export const Hover: Story = {
  play: async ({ canvas }) => {
    await userEvent.hover(canvas.getByRole("textbox", { name: "Message" }));
  },
};

export const Focus: Story = {
  play: async ({ canvas }) => {
    const textarea = canvas.getByRole("textbox", { name: "Message" });
    await userEvent.tab();
    await expect(textarea).toHaveFocus();
    await userEvent.tab();
    await expect(textarea).not.toHaveFocus();
  },
};

export const Invalid: Story = {
  args: { defaultValue: "Hi" },
  render: (args) => (
    <Field.Root invalid className="w-80">
      <Field.Label>Message</Field.Label>
      <Textarea {...args} />
      <Field.Error>Write at least 10 characters.</Field.Error>
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const textarea = canvas.getByRole("textbox", { name: "Message" });
    await expect(textarea).toBeInvalid();
    await expect(textarea).toHaveAccessibleDescription("Write at least 10 characters.");
    await expect(textarea).toHaveAttribute("data-invalid");
  },
};

export const Disabled: Story = {
  args: { defaultValue: "Thanks for the help." },
  render: (args) => (
    <Field.Root disabled className="w-80">
      <Field.Label>Message</Field.Label>
      <Textarea {...args} />
    </Field.Root>
  ),
  play: async ({ args, canvas }) => {
    const textarea = canvas.getByRole("textbox", { name: "Message" });
    await expect(textarea).toBeDisabled();
    await expect(textarea).toHaveAttribute("data-disabled");
    await userEvent.type(textarea, "more");
    await expect(textarea).toHaveValue("Thanks for the help.");
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.tab();
    await expect(textarea).not.toHaveFocus();
  },
};

export const ReadOnly: Story = {
  args: { defaultValue: "Thanks for the help.", readOnly: true },
  play: async ({ args, canvas }) => {
    const textarea = canvas.getByRole("textbox", { name: "Message" });
    await expect(textarea).toHaveAttribute("data-readonly");
    await userEvent.tab();
    await expect(textarea).toHaveFocus();
    await userEvent.keyboard("more");
    await expect(textarea).toHaveValue("Thanks for the help.");
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

export const Required: Story = {
  render: (args) => (
    <Field.Root required className="w-80">
      <Field.Label>Message</Field.Label>
      <Textarea {...args} />
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    // The visible "*" is hidden from assistive technology: the name stays "Message".
    await expect(canvas.getByRole("textbox", { name: "Message" })).toBeRequired();
  },
};

function ControlledTextarea(props: TextareaProps) {
  const [value, setValue] = useState("");
  return (
    <Field.Root className="w-80">
      <Field.Label>Bio</Field.Label>
      <Textarea
        {...props}
        name="bio"
        placeholder=""
        value={value}
        onValueChange={(next, details) => {
          setValue(next.slice(0, 5));
          props.onValueChange?.(next, details);
        }}
      />
      <Field.Description>{value.length}/5 characters</Field.Description>
    </Field.Root>
  );
}

/** The parent owns the value (here it keeps at most 5 characters). */
export const Controlled: Story = {
  render: (args) => <ControlledTextarea {...args} />,
  play: async ({ args, canvas }) => {
    const textarea = canvas.getByRole("textbox", { name: "Bio" });
    await userEvent.type(textarea, "Hello!!");
    await expect(textarea).toHaveValue("Hello");
    await expect(textarea).toHaveAccessibleDescription("5/5 characters");
    await expect(args.onValueChange).toHaveBeenCalledTimes(7);
  },
};

const onSubmit = fn();

/** Submits the value with a native form, through `name`. */
export const FormSubmission: Story = {
  render: (args) => (
    <form
      className="flex w-80 flex-col gap-4"
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        onSubmit(Object.fromEntries(new FormData(event.currentTarget)));
      }}
    >
      <Field.Root required>
        <Field.Label>Message</Field.Label>
        <Textarea {...args} />
      </Field.Root>
      <Button type="submit">Send</Button>
    </form>
  ),
  play: async ({ canvas }) => {
    onSubmit.mockClear();
    await userEvent.type(canvas.getByRole("textbox", { name: "Message" }), "Line one{Enter}Line two");
    await userEvent.click(canvas.getByRole("button", { name: "Send" }));
    await expect(onSubmit).toHaveBeenCalledWith({ message: "Line one\nLine two" });
  },
};

/**
 * O `Textarea` lê os mesmos tokens `--mz-control-*` do `Input` (raio, espaçamento lateral,
 * tamanho e peso do texto), então um tema muda os dois de uma vez.
 */
export const ThemedControl: Story = {
  render: (args) => (
    <Field.Root
      className="w-72"
      style={
        {
          "--mz-control-radius": "var(--mz-radius-xl)",
          "--mz-control-padding-x-md": "0.875rem",
          "--mz-control-font-weight": "var(--mz-font-weight-bold)",
        } as CSSProperties
      }
    >
      <Field.Label>Message</Field.Label>
      <Textarea {...args} />
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const textarea = getComputedStyle(canvas.getByRole("textbox", { name: "Message" }));
    await expect(textarea.borderTopLeftRadius).toBe("12px");
    await expect(textarea.paddingLeft).toBe("14px");
    await expect(textarea.fontWeight).toBe("700");
  },
};

/** Sem tema, os valores de antes: `rounded-md`, `px-3`, `text-sm` e o peso do texto em volta. */
export const DefaultControlTokens: Story = {
  render: (args) => (
    <Field.Root className="w-72 font-semibold">
      <Field.Label>Message</Field.Label>
      <Textarea {...args} />
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const textarea = getComputedStyle(canvas.getByRole("textbox", { name: "Message" }));
    await expect(textarea.borderTopLeftRadius).toBe("6px");
    await expect(textarea.paddingLeft).toBe("12px");
    await expect(textarea.fontSize).toBe("14px");
    await expect(textarea.lineHeight).toBe("20px");
    await expect(textarea.fontWeight).toBe("600");
  },
};

/**
 * Sem `size`, o campo tem o tamanho `md`: o mesmo texto, o mesmo espaçamento e a mesma altura
 * (que segue `rows`) do `size="md"` explícito.
 */
export const WithoutSize: Story = {
  render: (args) => (
    <div className="flex w-80 flex-col gap-4">
      <Field.Root>
        <Field.Label>Default size</Field.Label>
        <Textarea {...args} />
      </Field.Root>
      <Field.Root>
        <Field.Label>Medium size</Field.Label>
        <Textarea {...args} size="md" />
      </Field.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    const box = getComputedStyle(canvas.getByRole("textbox", { name: "Default size" }));
    const md = getComputedStyle(canvas.getByRole("textbox", { name: "Medium size" }));
    await expect(box.fontSize).toBe("14px");
    for (const property of ["height", "fontSize", "lineHeight", "paddingLeft", "paddingTop"] as const) {
      await expect(box[property]).toBe(md[property]);
    }
  },
};

/**
 * Tokens próprios do `Textarea`: o peso (`--mz-control-textarea-font-weight`, que vale por cima
 * de `--mz-control-font-weight`), a cor do placeholder e a sombra da caixa.
 */
export const ThemedKindTokens: Story = {
  render: (args) => (
    <Field.Root
      className="w-72"
      style={
        {
          "--mz-control-font-weight": "500",
          "--mz-control-textarea-font-weight": "700",
          "--mz-control-placeholder-color": "var(--mz-color-fg-default)",
          "--mz-control-shadow": "3px 3px 0 var(--mz-color-fg-default)",
        } as CSSProperties
      }
    >
      <Field.Label>Message</Field.Label>
      <Textarea {...args} />
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const textarea = canvas.getByRole("textbox", { name: "Message" });
    const box = getComputedStyle(textarea);
    await expect(box.fontWeight).toBe("700");
    await expect(getComputedStyle(textarea, "::placeholder").color).toBe(box.color);
    await expect(box.boxShadow.endsWith(`${box.color} 3px 3px 0px 0px`)).toBe(true);
  },
};

/** Sem tema, o placeholder tem a cor apagada do texto e não há sombra, como antes. */
export const DefaultPlaceholderAndShadow: Story = {
  render: (args) => (
    <Field.Root className="w-72">
      <Field.Label>Message</Field.Label>
      <Textarea {...args} />
      <span data-testid="muted" className="text-fg-muted" />
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const textarea = canvas.getByRole("textbox", { name: "Message" });
    await expect(getComputedStyle(textarea, "::placeholder").color).toBe(getComputedStyle(canvas.getByTestId("muted")).color);
    await expect(getComputedStyle(textarea).boxShadow).toMatch(/^rgba\(0, 0, 0, 0\) 0px 0px 0px 0px(, rgba\(0, 0, 0, 0\) 0px 0px 0px 0px)*$/);
  },
};

/** Um tema numa classe de uma área que muda a cor apagada chega ao placeholder. */
export const PlaceholderAreaTheme: Story = {
  render: (args) => (
    <>
      <style>{`.textarea-area-theme { --mz-color-fg-muted: var(--mz-color-fg-default); }`}</style>
      <Field.Root className="textarea-area-theme w-72">
        <Field.Label>Message</Field.Label>
        <Textarea {...args} />
      </Field.Root>
    </>
  ),
  play: async ({ canvas }) => {
    const textarea = canvas.getByRole("textbox", { name: "Message" });
    await expect(getComputedStyle(textarea, "::placeholder").color).toBe(getComputedStyle(textarea).color);
  },
};
