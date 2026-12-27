import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type CSSProperties, type FormEvent } from "react";
import { expect, fn, userEvent } from "storybook/test";
import { Button } from "../button/Button";
import { Field } from "../field/Field";
import { NativeSelect, type NativeSelectProps } from "./NativeSelect";

const sizes = ["sm", "md", "lg"] as const satisfies NativeSelectProps["size"][];

function FruitOptions() {
  return (
    <>
      <option value="apple">Apple</option>
      <option value="banana">Banana</option>
      <option value="cherry">Cherry</option>
      <option value="grape">Grape</option>
    </>
  );
}

/**
 * Picks an option the way the browser does after an arrow key or type-ahead on a focused
 * select: it sets the value and fires `input` and `change`. The keystrokes themselves are
 * handled by the browser only for trusted events, which the simulated keyboard of the
 * story tests cannot send, so the play functions emit the events the browser would.
 */
async function changeFromKeyboard(select: HTMLElement, value: string) {
  await expect(select).toHaveFocus();
  await userEvent.selectOptions(select, value);
}

const meta = {
  title: "Forms/NativeSelect",
  component: NativeSelect,
  args: {
    name: "fruit",
    onValueChange: fn(),
  },
  argTypes: {
    size: { control: "inline-radio", options: sizes },
  },
  parameters: {
    docs: {
      description: {
        component: [
          "Select sobre o `<select>` do navegador, com a aparência, os tamanhos e os estados do `Input`. Abre o seletor do sistema, que no celular é mais fácil de usar com o polegar.",
          "",
          "**Quando usar:** listas simples de texto, sobretudo em telas de celular. **Quando evitar:** quando as opções precisam de ícones, descrições ou estilo próprio; nesse caso use o `Select`, que desenha a lista.",
          "",
          "Os filhos são `<option>` e `<optgroup>` nativos. Dentro de um `Field.Root`, o rótulo, a descrição, o erro e o `aria-invalid` se ligam sozinhos. Para um texto de \"escolha uma opção\", use uma primeira `<option value=\"\" disabled>`.",
        ].join("\n"),
      },
    },
  },
  render: (args) => (
    <Field.Root className="w-72">
      <Field.Label>Fruit</Field.Label>
      <NativeSelect {...args}>
        <FruitOptions />
      </NativeSelect>
      <Field.Description>Used for the weekly box.</Field.Description>
    </Field.Root>
  ),
} satisfies Meta<typeof NativeSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Labelled and described by the Field. Keyboard use is the browser's own: Tab focuses the
 * select, and the arrow keys, type-ahead or the system picker change the value.
 */
export const Default: Story = {
  play: async ({ args, canvas }) => {
    const select = canvas.getByRole("combobox", { name: "Fruit" });
    await expect(select).toHaveAccessibleDescription("Used for the weekly box.");
    await expect(select).toHaveValue("apple");
    await userEvent.tab();
    await expect(select).toHaveFocus();
    await changeFromKeyboard(select, "banana");
    await expect(select).toHaveFocus();
    await expect(select).toHaveValue("banana");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("banana", expect.anything());
  },
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex w-72 flex-col gap-4">
      {sizes.map((size) => (
        <Field.Root key={size}>
          <Field.Label>Size {size}</Field.Label>
          <NativeSelect {...args} size={size}>
            <FruitOptions />
          </NativeSelect>
        </Field.Root>
      ))}
    </div>
  ),
};

/** A first empty, disabled option works as the placeholder; `required` rejects it. */
export const WithPlaceholder: Story = {
  args: { defaultValue: "" },
  render: (args) => (
    <Field.Root required className="w-72">
      <Field.Label>Fruit</Field.Label>
      <NativeSelect {...args}>
        <option value="" disabled>
          Choose a fruit
        </option>
        <FruitOptions />
      </NativeSelect>
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const select = canvas.getByRole("combobox", { name: "Fruit" });
    await expect(select).toBeRequired();
    await expect(select).toHaveValue("");
    await expect(select).toBeInvalid();
  },
};

/** Groups options under a heading with native `<optgroup>`. */
export const WithOptgroup: Story = {
  args: { name: "payment", defaultValue: "pix" },
  render: (args) => (
    <Field.Root className="w-72">
      <Field.Label>Payment method</Field.Label>
      <NativeSelect {...args}>
        <optgroup label="Instant">
          <option value="pix">Pix</option>
          <option value="cash">Cash</option>
        </optgroup>
        <optgroup label="Cards">
          <option value="credit">Credit card</option>
          <option value="debit">Debit card</option>
        </optgroup>
      </NativeSelect>
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const select = canvas.getByRole("combobox", { name: "Payment method" });
    await expect(canvas.getByRole("group", { name: "Cards" })).toBeInTheDocument();
    await userEvent.selectOptions(select, "Credit card");
    await expect(select).toHaveValue("credit");
  },
};

/** Hover darkens the border. Hover the select to see it (visual only). */
export const Hover: Story = {
  play: async ({ canvas }) => {
    await userEvent.hover(canvas.getByRole("combobox", { name: "Fruit" }));
  },
};

/** The focus ring is drawn around the whole box on keyboard focus. */
export const Focus: Story = {
  play: async ({ canvas }) => {
    const select = canvas.getByRole("combobox", { name: "Fruit" });
    await userEvent.tab();
    await expect(select).toHaveFocus();
  },
};

/** The arrow ignores the pointer: pressing it reaches the select underneath. */
export const ArrowLetsClicksThrough: Story = {
  play: async ({ canvas, canvasElement }) => {
    const select = canvas.getByRole("combobox", { name: "Fruit" });
    const icon = canvasElement.querySelector("[aria-hidden='true']");
    await expect(icon).not.toBeNull();
    await expect(getComputedStyle(icon as Element).pointerEvents).toBe("none");
    const box = (icon as Element).getBoundingClientRect();
    const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
    await expect(top).toBe(select);
  },
};

export const Invalid: Story = {
  args: { defaultValue: "grape" },
  render: (args) => (
    <Field.Root invalid className="w-72">
      <Field.Label>Fruit</Field.Label>
      <NativeSelect {...args}>
        <FruitOptions />
      </NativeSelect>
      <Field.Error>Grapes are out of season.</Field.Error>
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const select = canvas.getByRole("combobox", { name: "Fruit" });
    await expect(select).toBeInvalid();
    await expect(select).toHaveAttribute("aria-invalid", "true");
    await expect(select).toHaveAccessibleDescription("Grapes are out of season.");
    await expect(select.parentElement).toHaveAttribute("data-invalid");
  },
};

export const Disabled: Story = {
  args: { defaultValue: "banana" },
  render: (args) => (
    <Field.Root disabled className="w-72">
      <Field.Label>Fruit</Field.Label>
      <NativeSelect {...args}>
        <FruitOptions />
      </NativeSelect>
    </Field.Root>
  ),
  play: async ({ args, canvas }) => {
    const select = canvas.getByRole("combobox", { name: "Fruit" });
    await expect(select).toBeDisabled();
    await expect(select.parentElement).toHaveAttribute("data-disabled");
    await userEvent.tab();
    await expect(select).not.toHaveFocus();
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

function ControlledNativeSelect(props: NativeSelectProps) {
  const [value, setValue] = useState("cherry");
  return (
    <Field.Root className="w-72">
      <Field.Label>Fruit</Field.Label>
      <NativeSelect
        {...props}
        value={value}
        onValueChange={(next, details) => {
          setValue(next);
          props.onValueChange?.(next, details);
        }}
      >
        <FruitOptions />
      </NativeSelect>
      <Field.Description>Selected: {value}</Field.Description>
    </Field.Root>
  );
}

/** The parent owns the value. */
export const Controlled: Story = {
  render: (args) => <ControlledNativeSelect {...args} />,
  play: async ({ args, canvas }) => {
    const select = canvas.getByRole("combobox", { name: "Fruit" });
    await expect(select).toHaveValue("cherry");
    await userEvent.tab();
    await changeFromKeyboard(select, "banana");
    await expect(select).toHaveValue("banana");
    await expect(select).toHaveAccessibleDescription("Selected: banana");
    await expect(args.onValueChange).toHaveBeenCalledTimes(1);
  },
};

/** In dark mode the control and the options of the native list use the dark values of the same tokens. */
export const DarkMode: Story = {
  globals: { theme: "dark" },
  play: async ({ canvas }) => {
    await expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    const select = canvas.getByRole("combobox", { name: "Fruit" });
    await expect(getComputedStyle(select).colorScheme).toBe("dark");
    const option = canvas.getByRole("option", { name: "Apple" });
    const box = select.parentElement as HTMLElement;
    await expect(getComputedStyle(option).backgroundColor).toBe(getComputedStyle(box).backgroundColor);
    await expect(getComputedStyle(option).color).toBe(getComputedStyle(box).color);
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
      <Field.Root>
        <Field.Label>Fruit</Field.Label>
        <NativeSelect {...args} defaultValue="banana">
          <FruitOptions />
        </NativeSelect>
      </Field.Root>
      <Button type="submit">Order</Button>
    </form>
  ),
  play: async ({ canvas }) => {
    onSubmit.mockClear();
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Fruit" }), "grape");
    await userEvent.click(canvas.getByRole("button", { name: "Order" }));
    await expect(onSubmit).toHaveBeenCalledWith({ fruit: "grape" });
  },
};

/**
 * `nativeArrow` deixa o navegador desenhar a própria seta, como num `<select>` comum, em vez
 * do ícone. O resto (borda, tamanhos, estados) continua o do controle.
 */
export const NativeArrow: Story = {
  args: { nativeArrow: true },
  play: async ({ canvas, canvasElement }) => {
    const select = canvas.getByRole("combobox", { name: "Fruit" });
    await expect(getComputedStyle(select).appearance).not.toBe("none");
    await expect(canvasElement.querySelector("svg")).toBeNull();
    await userEvent.tab();
    await expect(select).toHaveFocus();
    await changeFromKeyboard(select, "cherry");
    await expect(select).toHaveValue("cherry");
  },
};

/** Sem tema, a seta desenhada continua com o espaço de antes no fim (`pe-9` no `md`). */
export const IconRoom: Story = {
  play: async ({ canvas }) => {
    const select = getComputedStyle(canvas.getByRole("combobox", { name: "Fruit" }));
    await expect(select.appearance).toBe("none");
    await expect(select.paddingInlineStart).toBe("12px");
    await expect(select.paddingInlineEnd).toBe("36px");
  },
};

/**
 * Sem `size`, o campo tem o tamanho `md`: a mesma altura (40px), o mesmo texto e o mesmo
 * espaçamento do `size="md"` explícito.
 */
export const WithoutSize: Story = {
  render: (args) => (
    <div className="flex w-72 flex-col gap-4">
      <Field.Root>
        <Field.Label>Default size</Field.Label>
        <NativeSelect {...args}>
          <FruitOptions />
        </NativeSelect>
      </Field.Root>
      <Field.Root>
        <Field.Label>Medium size</Field.Label>
        <NativeSelect {...args} size="md">
          <FruitOptions />
        </NativeSelect>
      </Field.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    const select = canvas.getByRole("combobox", { name: "Default size" });
    const mdSelect = canvas.getByRole("combobox", { name: "Medium size" });
    const box = getComputedStyle(select.parentElement!);
    const md = getComputedStyle(mdSelect.parentElement!);
    await expect(box.height).toBe("40px");
    for (const property of ["height", "fontSize", "lineHeight"] as const) {
      await expect(box[property]).toBe(md[property]);
    }
    await expect(getComputedStyle(select).paddingLeft).toBe(getComputedStyle(mdSelect).paddingLeft);
  },
};

/**
 * O peso do valor tem token próprio dos selects (`--mz-control-select-font-weight`, o mesmo do
 * `Select`), que vale por cima de `--mz-control-font-weight`. A caixa lê `--mz-control-shadow`.
 */
export const ThemedKindTokens: Story = {
  render: (args) => (
    <div className="flex w-72 flex-col gap-4">
      <div style={{ "--mz-control-font-weight": "500" } as CSSProperties}>
        <Field.Root>
          <Field.Label>Shared weight</Field.Label>
          <NativeSelect {...args}>
            <FruitOptions />
          </NativeSelect>
        </Field.Root>
      </div>
      <div
        style={
          {
            "--mz-control-font-weight": "500",
            "--mz-control-select-font-weight": "700",
            "--mz-control-shadow": "3px 3px 0 var(--mz-color-fg-default)",
          } as CSSProperties
        }
      >
        <Field.Root>
          <Field.Label>Select weight</Field.Label>
          <NativeSelect {...args}>
            <FruitOptions />
          </NativeSelect>
        </Field.Root>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const shared = getComputedStyle(canvas.getByRole("combobox", { name: "Shared weight" }).parentElement!);
    const box = getComputedStyle(canvas.getByRole("combobox", { name: "Select weight" }).parentElement!);
    await expect(shared.fontWeight).toBe("500");
    await expect(box.fontWeight).toBe("700");
    await expect(box.boxShadow.endsWith(`${box.color} 3px 3px 0px 0px`)).toBe(true);
  },
};

/** Sem tema, a caixa não tem sombra e o valor tem o peso do texto em volta, como antes. */
export const DefaultKindTokens: Story = {
  render: (args) => (
    <Field.Root className="w-72 font-semibold">
      <Field.Label>Fruit</Field.Label>
      <NativeSelect {...args}>
        <FruitOptions />
      </NativeSelect>
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const box = getComputedStyle(canvas.getByRole("combobox", { name: "Fruit" }).parentElement!);
    await expect(box.fontWeight).toBe("600");
    await expect(box.boxShadow).toMatch(/^rgba\(0, 0, 0, 0\) 0px 0px 0px 0px(, rgba\(0, 0, 0, 0\) 0px 0px 0px 0px)*$/);
  },
};
