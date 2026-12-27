import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type CSSProperties, type FormEvent } from "react";
import { expect, fn, userEvent } from "storybook/test";
import { Button } from "../button/Button";
import { Field } from "../field/Field";
import { Checkbox, type CheckboxProps } from "./Checkbox";

const meta = {
  title: "Forms/Checkbox",
  component: Checkbox,
  args: {
    name: "newsletter",
    onCheckedChange: fn(),
  },
  render: (args) => (
    <Field.Root>
      <Field.Label>
        <Checkbox {...args} />
        Subscribe to the newsletter
      </Field.Label>
      <Field.Description>One email a month, no spam.</Field.Description>
    </Field.Root>
  ),
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Wrap the checkbox in `Field.Label` to name it; `Field.Description` describes it. */
export const Default: Story = {
  play: async ({ args, canvas }) => {
    const checkbox = canvas.getByRole("checkbox", { name: "Subscribe to the newsletter" });
    await expect(checkbox).not.toBeChecked();
    await expect(checkbox).toHaveAccessibleDescription("One email a month, no spam.");
    await userEvent.tab();
    await expect(checkbox).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(checkbox).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenLastCalledWith(true, expect.anything());
    await userEvent.keyboard(" ");
    await expect(checkbox).not.toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenLastCalledWith(false, expect.anything());
  },
};

export const Checked: Story = {
  args: { defaultChecked: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("checkbox", { name: "Subscribe to the newsletter" })).toBeChecked();
  },
};

/** Clicking the label text toggles the checkbox. */
export const LabelClick: Story = {
  play: async ({ args, canvas }) => {
    const checkbox = canvas.getByRole("checkbox", { name: "Subscribe to the newsletter" });
    await userEvent.click(canvas.getByText("Subscribe to the newsletter"));
    await expect(checkbox).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenCalledTimes(1);
  },
};

/**
 * Neither checked nor unchecked, announced as "mixed". Usually a parent checkbox
 * whose children are partly checked. Toggling it checks it.
 */
export const Indeterminate: Story = {
  args: { indeterminate: true },
  render: (args) => (
    <Field.Root>
      <Field.Label>
        <Checkbox {...args} name="all" />
        Select all
      </Field.Label>
    </Field.Root>
  ),
  play: async ({ args, canvas }) => {
    const checkbox = canvas.getByRole("checkbox", { name: "Select all" });
    await expect(checkbox).toBePartiallyChecked();
    await userEvent.tab();
    await userEvent.keyboard(" ");
    await expect(args.onCheckedChange).toHaveBeenLastCalledWith(true, expect.anything());
  },
};

/** Hover darkens the border. Hover the checkbox to see it (visual only). */
export const Hover: Story = {
  play: async ({ canvas }) => {
    await userEvent.hover(canvas.getByRole("checkbox", { name: "Subscribe to the newsletter" }));
  },
};

export const Focus: Story = {
  play: async ({ canvas }) => {
    await userEvent.tab();
    const checkbox = canvas.getByRole("checkbox", { name: "Subscribe to the newsletter" });
    await expect(checkbox).toHaveFocus();
    await expect(getComputedStyle(checkbox).outlineStyle).toBe("solid");
  },
};

export const Invalid: Story = {
  render: (args) => (
    <Field.Root invalid>
      <Field.Label>
        <Checkbox {...args} name="terms" />
        I accept the terms
      </Field.Label>
      <Field.Error>Accept the terms to continue.</Field.Error>
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const checkbox = canvas.getByRole("checkbox", { name: "I accept the terms" });
    await expect(checkbox).toBeInvalid();
    await expect(checkbox).toHaveAccessibleDescription("Accept the terms to continue.");
  },
};

export const Disabled: Story = {
  args: { defaultChecked: true },
  render: (args) => (
    <Field.Root disabled>
      <Field.Label>
        <Checkbox {...args} />
        Subscribe to the newsletter
      </Field.Label>
    </Field.Root>
  ),
  play: async ({ args, canvas }) => {
    const checkbox = canvas.getByRole("checkbox", { name: "Subscribe to the newsletter" });
    // A `<span role="checkbox">` is disabled through `aria-disabled`.
    await expect(checkbox).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(checkbox);
    await expect(checkbox).toBeChecked();
    await expect(args.onCheckedChange).not.toHaveBeenCalled();
    await userEvent.tab();
    await expect(checkbox).not.toHaveFocus();
  },
};

export const Required: Story = {
  render: (args) => (
    <Field.Root required>
      <Field.Label>
        <Checkbox {...args} name="terms" />
        I accept the terms
      </Field.Label>
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    // The visible "*" is hidden from assistive technology.
    await expect(canvas.getByRole("checkbox", { name: "I accept the terms" })).toBeRequired();
  },
};

/** Without a `Field`, name the checkbox with `aria-label` (or a native `<label>`). */
export const Standalone: Story = {
  render: (args) => <Checkbox {...args} aria-label="Select row" />,
  play: async ({ args, canvas }) => {
    const checkbox = canvas.getByRole("checkbox", { name: "Select row" });
    await userEvent.click(checkbox);
    await expect(checkbox).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
  },
};

const fruits = ["Apple", "Banana", "Cherry"] as const;

function ControlledCheckboxes(props: CheckboxProps) {
  const [selected, setSelected] = useState<string[]>(["Apple"]);
  const all = selected.length === fruits.length;
  return (
    <div className="flex flex-col gap-2">
      <Field.Root>
        <Field.Label>
          <Checkbox
            {...props}
            name="all"
            checked={all}
            indeterminate={selected.length > 0 && !all}
            onCheckedChange={(checked, details) => {
              setSelected(checked ? [...fruits] : []);
              props.onCheckedChange?.(checked, details);
            }}
          />
          All fruits
        </Field.Label>
      </Field.Root>
      {fruits.map((fruit) => (
        <Field.Root key={fruit} className="ps-6">
          <Field.Label>
            <Checkbox
              name="fruit"
              value={fruit}
              checked={selected.includes(fruit)}
              onCheckedChange={(checked) =>
                setSelected((current) =>
                  checked ? [...current, fruit] : current.filter((item) => item !== fruit),
                )
              }
            />
            {fruit}
          </Field.Label>
        </Field.Root>
      ))}
    </div>
  );
}

/** The parent owns the state: a "select all" checkbox driven by its children. */
export const Controlled: Story = {
  render: (args) => <ControlledCheckboxes {...args} />,
  play: async ({ args, canvas }) => {
    const all = canvas.getByRole("checkbox", { name: "All fruits" });
    await expect(all).toBePartiallyChecked();
    await userEvent.click(canvas.getByRole("checkbox", { name: "Banana" }));
    await userEvent.click(canvas.getByRole("checkbox", { name: "Cherry" }));
    await expect(all).toBeChecked();
    await userEvent.click(all);
    await expect(all).not.toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: "Apple" })).not.toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenLastCalledWith(false, expect.anything());
  },
};

const onSubmit = fn();

/** Submits `value` (default "on") under `name` with a native form when checked. */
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
          <Checkbox {...args} value="yes" />
          Subscribe to the newsletter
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
    await userEvent.click(canvas.getByRole("checkbox", { name: "Subscribe to the newsletter" }));
    await userEvent.click(save);
    await expect(onSubmit).toHaveBeenLastCalledWith({ newsletter: "yes" });
  },
};

/**
 * Sem tema, a caixa tem 16px e a marca (o visto ou o traço) 12px, as reservas de
 * `--mz-checkbox-size` e `--mz-checkbox-icon-size`.
 */
export const DefaultSize: Story = {
  args: { defaultChecked: true },
  render: (args) => <Checkbox {...args} aria-label="Select row" />,
  play: async ({ canvas }) => {
    const checkbox = canvas.getByRole("checkbox", { name: "Select row" });
    const style = getComputedStyle(checkbox);
    await expect(style.width).toBe("16px");
    await expect(style.height).toBe("16px");
    const icon = getComputedStyle(checkbox.querySelector("svg")!);
    await expect(icon.width).toBe("12px");
    await expect(icon.height).toBe("12px");
  },
};

/**
 * Um tema muda o tamanho da caixa e da marca pelos tokens, por exemplo 24px no celular e
 * 26px a partir de uma largura, com a borda mais grossa (`--mz-border-width-control`),
 * que fica por dentro do tamanho.
 */
export const SizeThemed: Story = {
  args: { defaultChecked: true },
  render: (args) => (
    <>
      <style>{`.checkbox-size-theme {
  --mz-checkbox-size: 1.5rem;
  --mz-checkbox-icon-size: 1rem;
}
@media (width >= 1px) {
  .checkbox-size-theme { --mz-checkbox-size: 1.625rem; }
}`}</style>
      <div className="checkbox-size-theme" style={{ "--mz-border-width-control": "3px" } as CSSProperties}>
        <Checkbox {...args} aria-label="Select row" />
      </div>
    </>
  ),
  play: async ({ canvas }) => {
    const checkbox = canvas.getByRole("checkbox", { name: "Select row" });
    const style = getComputedStyle(checkbox);
    await expect(style.width).toBe("26px");
    await expect(style.height).toBe("26px");
    await expect(style.borderTopWidth).toBe("3px");
    const icon = getComputedStyle(checkbox.querySelector("svg")!);
    await expect(icon.width).toBe("16px");
    await expect(icon.height).toBe("16px");
  },
};

/**
 * Um tema numa classe de uma área que muda a grade (`--mz-spacing-base`). Os tokens do
 * tamanho são opcionais e têm como reserva `--spacing(4)` e `--spacing(3)`, resolvidos na
 * própria caixa, então ela acompanha a área.
 */
export const SizeAreaTheme: Story = {
  args: { defaultChecked: true },
  render: (args) => (
    <>
      <style>{`.checkbox-area-theme { --mz-spacing-base: 0.3125rem; }`}</style>
      <div className="checkbox-area-theme">
        <Checkbox {...args} aria-label="Select row" />
      </div>
    </>
  ),
  play: async ({ canvas }) => {
    const checkbox = canvas.getByRole("checkbox", { name: "Select row" });
    // 5px grid: 4 and 3 steps.
    await expect(getComputedStyle(checkbox).width).toBe("20px");
    await expect(getComputedStyle(checkbox.querySelector("svg")!).width).toBe("15px");
  },
};
