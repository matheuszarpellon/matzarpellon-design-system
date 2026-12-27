import type { Meta, StoryObj } from "@storybook/react-vite";
import { Mail, Scale, Search } from "lucide-react";
import { useId, useRef, useState, type CSSProperties, type FormEvent } from "react";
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

function CurrencyInput(props: InputProps) {
  const currencyId = useId();
  return (
    <Field.Root className="w-72">
      <Field.Label>Amount</Field.Label>
      <Input
        {...props}
        name="amount"
        placeholder="0,00"
        inputMode="decimal"
        aria-describedby={currencyId}
        startAdornment={<span id={currencyId}>R$</span>}
      />
      <Field.Description>Use a comma for cents.</Field.Description>
    </Field.Root>
  );
}

/**
 * Prefixo de moeda. O adorno fica dentro da caixa e não entra no valor nem no nome
 * acessível. Como o "R$" dá sentido ao valor, ele ganha um `id` e o input aponta para
 * ele com `aria-describedby`, que se soma à descrição do `Field`. Outra saída é o
 * rótulo já dizer a unidade, como "Amount (R$)".
 */
export const CurrencyPrefix: Story = {
  render: (args) => <CurrencyInput {...args} />,
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Amount" });
    await expect(input).toHaveAccessibleDescription("R$ Use a comma for cents.");
    await userEvent.click(canvas.getByText("R$"));
    await expect(input).toHaveFocus();
    await userEvent.keyboard("1234,56");
    // The adornment is not part of the value.
    await expect(input).toHaveValue("1234,56");
  },
};

/** Sufixo de unidade. Aqui o rótulo já diz a unidade, então o "kg" é só visual. */
export const UnitSuffix: Story = {
  render: (args) => (
    <Field.Root className="w-72">
      <Field.Label>Weight (kg)</Field.Label>
      <Input {...args} name="weight" placeholder="0" inputMode="decimal" endAdornment="kg" />
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Weight (kg)" });
    await userEvent.click(canvas.getByText("kg"));
    await expect(input).toHaveFocus();
    await userEvent.keyboard("12");
    await expect(input).toHaveValue("12");
  },
};

/**
 * Ícone como adorno. O ícone é decorativo: o `lucide-react` já o marca com
 * `aria-hidden`, e o rótulo do `Field` dá o nome ao campo.
 */
export const IconAdornment: Story = {
  render: (args) => (
    <Field.Root className="w-72">
      <Field.Label>Weight</Field.Label>
      <Input {...args} name="weight" placeholder="0" inputMode="decimal" startAdornment={<Scale />} endAdornment="kg" />
    </Field.Root>
  ),
  play: async ({ canvas, canvasElement }) => {
    const input = canvas.getByRole("textbox", { name: "Weight" });
    // The icon itself ignores the pointer, so the press lands on the adornment around it.
    const adornment = canvasElement.querySelector("svg")?.parentElement;
    if (!adornment) throw new Error("Icon not rendered");
    await userEvent.click(adornment);
    await expect(input).toHaveFocus();
    // The focus ring is drawn around the whole box, adornments included.
    await userEvent.tab({ shift: true });
    await userEvent.tab();
    const box = input.parentElement as HTMLElement;
    await expect(getComputedStyle(box).outlineStyle).toBe("solid");
  },
};

/**
 * Largura automática com fonte grande, para um valor em destaque. Com `autoWidth` a
 * caixa abraça o conteúdo e o input cresce com o número digitado (`field-sizing:
 * content`), a partir de uma largura mínima. A fonte grande vem do `className`, que vai
 * para a caixa visível. Navegadores sem `field-sizing` mostram uma largura fixa de cerca
 * de dez caracteres.
 */
export const AutoWidth: Story = {
  render: (args) => (
    <Field.Root className="w-96 items-center">
      <Field.Label>Amount (R$)</Field.Label>
      <Input
        {...args}
        name="amount"
        placeholder="0,00"
        inputMode="decimal"
        autoWidth
        startAdornment="R$"
        className="h-16 text-4xl font-semibold"
      />
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Amount (R$)" });
    const box = input.parentElement as HTMLElement;
    const container = box.parentElement as HTMLElement;
    const emptyWidth = input.getBoundingClientRect().width;
    await expect(box.getBoundingClientRect().width).toBeLessThan(container.getBoundingClientRect().width);
    await userEvent.click(input);
    await userEvent.keyboard("12345,67");
    await expect(input.getBoundingClientRect().width).toBeGreaterThan(emptyWidth);
    await userEvent.clear(input);
    // Never collapses to nothing, even without a placeholder to measure.
    await expect(input.getBoundingClientRect().width).toBeGreaterThan(0);
  },
};

/** Inválido com adorno: a borda de erro vale para a caixa inteira, adorno incluído. */
export const InvalidWithAdornment: Story = {
  args: { defaultValue: "-5" },
  render: (args) => (
    <Field.Root invalid className="w-72">
      <Field.Label>Amount (R$)</Field.Label>
      <Input {...args} name="amount" inputMode="decimal" startAdornment="R$" />
      <Field.Error>Enter an amount greater than zero.</Field.Error>
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Amount (R$)" });
    await expect(input).toBeInvalid();
    await expect(input).toHaveAccessibleDescription("Enter an amount greater than zero.");
    await expect(input.parentElement).toHaveAttribute("data-invalid");
  },
};

/** Desabilitado com adorno: a caixa inteira esmaece, e clicar no adorno não foca o input. */
export const DisabledWithAdornment: Story = {
  args: { defaultValue: "250" },
  render: (args) => (
    <Field.Root disabled className="w-72">
      <Field.Label>Amount (R$)</Field.Label>
      <Input {...args} name="amount" inputMode="decimal" startAdornment="R$" />
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Amount (R$)" });
    await expect(input).toBeDisabled();
    await expect(input.parentElement).toHaveAttribute("data-disabled");
    await userEvent.click(canvas.getByText("R$"));
    await expect(input).not.toHaveFocus();
  },
};

function RefProbe(props: InputProps) {
  const ref = useRef<HTMLInputElement>(null);
  const [tag, setTag] = useState("");
  return (
    <div className="flex w-72 flex-col items-start gap-4">
      <Field.Root className="w-full">
        <Field.Label>Email</Field.Label>
        <Input {...props} ref={ref} className="rounded-none" />
      </Field.Root>
      <Button size="sm" variant="secondary" onClick={() => setTag(ref.current?.tagName ?? "none")}>
        Read ref
      </Button>
      <output>{tag}</output>
    </div>
  );
}

/**
 * Sem adornos nem `autoWidth`, o Input continua como antes: a caixa ocupa a linha,
 * `className` vai para a caixa visível e `ref` vai para o `<input>`.
 */
export const WithoutAdornments: Story = {
  render: (args) => <RefProbe {...args} />,
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Email" });
    const box = input.parentElement as HTMLElement;
    await expect(box).toHaveClass("rounded-none", "w-full");
    await expect(box.children).toHaveLength(1);
    await expect(getComputedStyle(input).getPropertyValue("field-sizing")).not.toBe("content");
    await userEvent.click(canvas.getByRole("button", { name: "Read ref" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("INPUT");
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

/**
 * `type="date"` shows the browser's date field, with its calendar button. The focus ring
 * stays on the box while focus moves through the parts of the field, including the
 * calendar button, where Chrome does not match `:focus-visible`. On Safari for iOS the
 * field fits its column and the date is aligned to the start.
 */
export const DateField: Story = {
  render: (args: InputProps) => (
    <Field.Root className="w-56">
      <Field.Label>Promotion start</Field.Label>
      <Input {...args} type="date" name="start" defaultValue="2026-12-21" />
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText<HTMLInputElement>("Promotion start");
    const box = input.parentElement!;
    await expect(input).toHaveAttribute("type", "date");
    await expect(input.value).toBe("2026-12-21");
    await expect(input).toHaveClass("supports-[-webkit-touch-callout:none]:appearance-none");

    await userEvent.tab();
    await expect(input).toHaveFocus();
    await expect(getComputedStyle(box).outlineStyle).toBe("solid");
    input.blur();
    await expect(getComputedStyle(box).outlineStyle).toBe("none");

    // The box rings on any focus of the input (`:focus`), not only on `:focus-visible`:
    // with focus on the calendar button, Chrome keeps `:focus` on the input but drops
    // `:focus-visible`. (Simulated keyboard events cannot reach the calendar button.)
    await expect(box).toHaveClass("has-[input:focus]:outline-solid");
    input.focus();
    await expect(getComputedStyle(box).outlineStyle).toBe("solid");
  },
};

function DateRange(args: InputProps) {
  const [start, setStart] = useState("2026-12-21");
  return (
    <fieldset className="grid w-72 grid-cols-2 gap-3">
      <legend className="mb-2 text-sm font-medium text-fg">Promotion period</legend>
      <Field.Root className="min-w-0">
        <Field.Label>Start</Field.Label>
        <Input {...args} type="date" name="start" value={start} onValueChange={setStart} />
      </Field.Root>
      <Field.Root className="min-w-0">
        <Field.Label>End</Field.Label>
        <Input {...args} type="date" name="end" min={start} defaultValue="2026-12-31" />
      </Field.Root>
    </fieldset>
  );
}

/**
 * A pair of dates, start and end, side by side in a two-column grid. The end field's
 * `min` follows the start date. Each field stays in its column (`min-w-0` on the field).
 */
export const DateRangePair: Story = {
  render: (args: InputProps) => <DateRange {...args} />,
  play: async ({ canvas }) => {
    const start = canvas.getByLabelText<HTMLInputElement>("Start");
    const end = canvas.getByLabelText<HTMLInputElement>("End");
    await expect(canvas.getByRole("group", { name: "Promotion period" })).toBeInTheDocument();
    await expect(end).toHaveAttribute("min", "2026-12-21");
    // The two boxes do not overlap.
    await expect(start.parentElement!.getBoundingClientRect().right).toBeLessThanOrEqual(
      end.parentElement!.getBoundingClientRect().left,
    );
  },
};

/**
 * Com tema de anel mais grosso, o campo de data segue `--mz-focus-ring-width` e
 * `--mz-focus-ring-offset`, como os outros controles.
 */
export const DateFieldFocusRingTokens: Story = {
  render: (args: InputProps) => (
    <Field.Root
      className="w-56"
      style={{ "--mz-focus-ring-width": "3px", "--mz-focus-ring-offset": "3px" } as CSSProperties}
    >
      <Field.Label>Promotion start</Field.Label>
      <Input {...args} type="date" name="start" defaultValue="2026-12-21" />
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText<HTMLInputElement>("Promotion start");
    input.focus();
    const box = getComputedStyle(input.parentElement!);
    await expect(box.outlineStyle).toBe("solid");
    await expect(box.outlineWidth).toBe("3px");
    await expect(box.outlineOffset).toBe("3px");
  },
};

function ClearableDate(args: InputProps) {
  const [end, setEnd] = useState("2026-12-31");
  return (
    <div className="flex w-64 flex-col gap-4">
      <Field.Root>
        <Field.Label>Promotion end</Field.Label>
        <Input
          {...args}
          type="date"
          name="end"
          value={end}
          onValueChange={(value, details) => {
            setEnd(value);
            args.onValueChange?.(value, details);
          }}
          clearable
          clearLabel={
            <>
              Clear<span className="sr-only"> promotion end</span>
            </>
          }
        />
      </Field.Root>
      <Field.Root>
        <Field.Label>Banner start</Field.Label>
        <Input type="date" name="bannerStart" defaultValue="2026-12-21" clearable />
      </Field.Root>
    </div>
  );
}

/**
 * `clearable` mostra um botão que esvazia uma data opcional. No iPhone, o seletor de data
 * não tem como apagar a data escolhida. O botão só aparece com valor, chama
 * `onValueChange` com `""` (controlado ou não) e devolve o foco ao campo, já que ele
 * some. O texto vem de `clearLabel`; para distinguir os campos no leitor de tela, ponha o
 * nome do campo num `sr-only`.
 */
export const ClearableDateField: Story = {
  render: (args: InputProps) => <ClearableDate {...args} />,
  play: async ({ args, canvas }) => {
    // Controlled: the parent empties its state through `onValueChange`.
    const end = canvas.getByLabelText<HTMLInputElement>("Promotion end");
    await userEvent.click(canvas.getByRole("button", { name: "Clear promotion end" }));
    await expect(end.value).toBe("");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("", expect.anything());
    await expect(end).toHaveFocus();
    await expect(canvas.queryByRole("button", { name: "Clear promotion end" })).not.toBeInTheDocument();

    // Uncontrolled, from the keyboard: Tab reaches the button after the field, Enter clears.
    const start = canvas.getByLabelText<HTMLInputElement>("Banner start");
    const clear = canvas.getByRole("button", { name: "Clear" });
    start.focus();
    await userEvent.tab();
    await expect(clear).toHaveFocus();
    await expect(getComputedStyle(clear).outlineStyle).toBe("solid");
    await userEvent.keyboard("{Enter}");
    await expect(start.value).toBe("");
    await expect(start).toHaveFocus();
    await expect(canvas.queryByRole("button", { name: "Clear" })).not.toBeInTheDocument();
  },
};

/** Sem valor, desabilitado ou só leitura, o campo não mostra o botão de limpar. */
export const ClearableHidden: Story = {
  render: () => (
    <div className="flex w-64 flex-col gap-4">
      <Field.Root>
        <Field.Label>Empty</Field.Label>
        <Input type="date" name="empty" clearable />
      </Field.Root>
      <Field.Root disabled>
        <Field.Label>Disabled</Field.Label>
        <Input type="date" name="disabled" defaultValue="2026-12-21" clearable />
      </Field.Root>
      <Field.Root>
        <Field.Label>Read only</Field.Label>
        <Input type="date" name="readOnly" defaultValue="2026-12-21" readOnly clearable />
      </Field.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("button")).not.toBeInTheDocument();
  },
};

function PriceCell(props: InputProps) {
  const currencyId = useId();
  return (
    <Field.Root className="w-60">
      <Field.Label>Price</Field.Label>
      <Input
        {...props}
        name="price"
        placeholder="0,00"
        inputMode="decimal"
        aria-describedby={currencyId}
        adornmentVariant="cell"
        startAdornment={<span id={currencyId}>R$</span>}
      />
    </Field.Root>
  );
}

/**
 * `adornmentVariant="cell"`: o adorno vira uma célula na borda da caixa, com fundo
 * `--mz-control-adornment-cell-bg`, peso `--mz-control-adornment-cell-font-weight` e uma
 * borda da espessura e da cor da caixa separando-o do valor (a cor acompanha o hover e o
 * erro).
 */
export const CellAdornment: Story = {
  render: (args) => <PriceCell {...args} />,
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Price" });
    const box = input.parentElement!;
    const cell = canvas.getByText("R$").parentElement!;
    const boxRect = box.getBoundingClientRect();
    const cellRect = cell.getBoundingClientRect();
    const border = Number.parseFloat(getComputedStyle(box).borderLeftWidth);
    // The cell reaches the start edge and the full height inside the border.
    await expect(cellRect.left).toBeCloseTo(boxRect.left + border, 0);
    await expect(cellRect.height).toBeCloseTo(boxRect.height - 2 * border, 0);
    await expect(getComputedStyle(cell).borderRightWidth).toBe(getComputedStyle(box).borderLeftWidth);
    await expect(getComputedStyle(cell).backgroundColor).not.toBe(getComputedStyle(box).backgroundColor);
    await userEvent.click(canvas.getByText("R$"));
    await expect(input).toHaveFocus();
  },
};

/**
 * Um tema muda a forma dos campos pelos tokens `--mz-control-*`, sem `className`: raio,
 * altura, espaçamento lateral, tamanho e peso do texto e cor do adorno. Aqui, os valores
 * da Capivara Cósmica (raio de 12px, 48px de altura, 14px de lado, texto de 16px em
 * negrito e a lupa na cor do texto). Para crescer em telas maiores, o tema redefine a
 * altura numa media query. A altura e o tamanho do texto valem para um `size` escolhido.
 */
export const ThemedControl: Story = {
  render: (args) => (
    <div
      className="w-72"
      style={
        {
          "--mz-control-radius": "var(--mz-radius-xl)",
          "--mz-control-height-md": "3rem",
          "--mz-control-padding-x-md": "0.875rem",
          "--mz-control-font-size-md": "var(--mz-font-size-base)",
          "--mz-control-font-weight": "var(--mz-font-weight-bold)",
          "--mz-control-adornment-color": "var(--mz-color-fg-default)",
          "--mz-border-width-control": "3px",
        } as CSSProperties
      }
    >
      <Field.Root>
        <Field.Label>Search</Field.Label>
        <Input {...args} size="md" name="query" type="search" placeholder="Search…" startAdornment={<Search />} />
      </Field.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("searchbox", { name: "Search" });
    const box = getComputedStyle(input.parentElement!);
    await expect(box.borderTopLeftRadius).toBe("12px");
    await expect(box.height).toBe("48px");
    await expect(box.paddingLeft).toBe("14px");
    await expect(box.fontSize).toBe("16px");
    await expect(box.fontWeight).toBe("700");
    await expect(getComputedStyle(input.previousElementSibling!).color).toBe(box.color);
  },
};

/**
 * Sem tema, os tokens dão os valores de antes: `rounded-md`, `h-10`, `px-3`, `text-sm` e o
 * peso do texto em volta (`--mz-control-font-weight` é `inherit`).
 */
export const DefaultControlTokens: Story = {
  render: (args) => (
    <Field.Root className="w-72 font-semibold">
      <Field.Label>Email</Field.Label>
      <Input {...args} size="md" />
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Email" });
    const box = getComputedStyle(input.parentElement!);
    await expect(box.borderTopLeftRadius).toBe("6px");
    await expect(box.height).toBe("40px");
    await expect(box.paddingLeft).toBe("12px");
    await expect(box.fontSize).toBe("14px");
    await expect(box.lineHeight).toBe("20px");
    await expect(box.fontWeight).toBe("600");
  },
};

/**
 * A theme set in a class of an area that changes only semantic tokens: the medium radius, the grid
 * unit, the `sm` text step and the muted color. The `--mz-control-*` tokens are optional and fall back
 * to them on the field itself, so it follows the area.
 */
export const AreaTheme: Story = {
  render: (args) => (
    <>
      <style>{`.control-area-theme {
  --mz-radius-md: 0px;
  --mz-spacing-base: 0.3125rem;
  --mz-font-size-sm: 0.9375rem;
  --mz-color-fg-muted: var(--mz-color-fg-default);
}`}</style>
      <div className="control-area-theme w-72">
        <Field.Root>
          <Field.Label>Search</Field.Label>
          <Input {...args} size="md" name="query" type="search" placeholder="Search…" startAdornment={<Search />} />
        </Field.Root>
      </div>
    </>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("searchbox", { name: "Search" });
    const box = getComputedStyle(input.parentElement!);
    await expect(box.borderTopLeftRadius).toBe("0px");
    // 10 and 3 units of a 5px grid.
    await expect(box.height).toBe("50px");
    await expect(box.paddingLeft).toBe("15px");
    await expect(box.fontSize).toBe("15px");
    await expect(getComputedStyle(input.previousElementSibling!).color).toBe(box.color);
    // `--mz-control-placeholder-color` falls back to the muted color of the area.
    await expect(getComputedStyle(input, "::placeholder").color).toBe(box.color);
  },
};

/**
 * Sem `size`, o campo tem o tamanho `md`: a mesma altura (40px), o mesmo texto e o mesmo
 * espaçamento lateral do `size="md"` explícito.
 */
export const WithoutSize: Story = {
  render: (args) => (
    <div className="flex w-72 flex-col gap-4">
      <Field.Root>
        <Field.Label>Default size</Field.Label>
        <Input {...args} />
      </Field.Root>
      <Field.Root>
        <Field.Label>Medium size</Field.Label>
        <Input {...args} size="md" />
      </Field.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    const box = getComputedStyle(canvas.getByRole("textbox", { name: "Default size" }).parentElement!);
    const md = getComputedStyle(canvas.getByRole("textbox", { name: "Medium size" }).parentElement!);
    await expect(box.height).toBe("40px");
    for (const property of ["height", "fontSize", "lineHeight", "paddingLeft", "gap"] as const) {
      await expect(box[property]).toBe(md[property]);
    }
  },
};

/**
 * O peso pode mudar por tipo de campo: `--mz-control-input-font-weight` no `Input` e
 * `--mz-control-date-font-weight` nos campos de data e hora. Sem eles, vale
 * `--mz-control-font-weight`; a data sem token próprio segue o peso do `Input`.
 */
export const FontWeightByKind: Story = {
  render: () => (
    <div className="flex w-72 flex-col gap-4">
      <div className="flex flex-col gap-4" style={{ "--mz-control-font-weight": "500" } as CSSProperties}>
        <Field.Root>
          <Field.Label>Shared weight</Field.Label>
          <Input name="shared" />
        </Field.Root>
      </div>
      <div className="flex flex-col gap-4" style={{ "--mz-control-input-font-weight": "600" } as CSSProperties}>
        <Field.Root>
          <Field.Label>Input weight</Field.Label>
          <Input name="text" />
        </Field.Root>
        <Field.Root>
          <Field.Label>Date with input weight</Field.Label>
          <Input name="date-input" type="date" />
        </Field.Root>
      </div>
      <div
        className="flex flex-col gap-4"
        style={{ "--mz-control-input-font-weight": "600", "--mz-control-date-font-weight": "700" } as CSSProperties}
      >
        <Field.Root>
          <Field.Label>Date weight</Field.Label>
          <Input name="date" type="date" />
        </Field.Root>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const weight = (name: string) => getComputedStyle(canvas.getByLabelText(name).parentElement!).fontWeight;
    await expect(weight("Shared weight")).toBe("500");
    await expect(weight("Input weight")).toBe("600");
    await expect(weight("Date with input weight")).toBe("600");
    await expect(weight("Date weight")).toBe("700");
  },
};

/**
 * Um tema muda a cor do placeholder (`--mz-control-placeholder-color`) e põe uma sombra na
 * caixa (`--mz-control-shadow`), como a busca com sombra dura da Capivara Cósmica.
 */
export const ThemedPlaceholderAndShadow: Story = {
  render: (args) => (
    <div
      className="w-72"
      style={
        {
          "--mz-control-placeholder-color": "var(--mz-color-fg-default)",
          "--mz-control-shadow": "3px 3px 0 var(--mz-color-fg-default)",
        } as CSSProperties
      }
    >
      <Field.Root>
        <Field.Label>Search</Field.Label>
        <Input {...args} name="query" type="search" placeholder="Search…" startAdornment={<Search />} />
      </Field.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("searchbox", { name: "Search" });
    const box = getComputedStyle(input.parentElement!);
    await expect(getComputedStyle(input, "::placeholder").color).toBe(box.color);
    await expect(box.boxShadow.endsWith(`${box.color} 3px 3px 0px 0px`)).toBe(true);
  },
};

/** Sem tema, o placeholder tem a cor apagada do texto e a caixa não tem sombra, como antes. */
export const DefaultPlaceholderAndShadow: Story = {
  render: (args) => (
    <Field.Root className="w-72">
      <Field.Label>Email</Field.Label>
      <Input {...args} />
      <span data-testid="muted" className="text-fg-muted" />
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Email" });
    const muted = getComputedStyle(canvas.getByTestId("muted")).color;
    await expect(getComputedStyle(input, "::placeholder").color).toBe(muted);
    await expect(getComputedStyle(input.parentElement!).boxShadow).toMatch(/^rgba\(0, 0, 0, 0\) 0px 0px 0px 0px(, rgba\(0, 0, 0, 0\) 0px 0px 0px 0px)*$/);
  },
};

/**
 * Os tokens de controle mudam numa media query, como o `md:` do Tailwind: os campos crescem
 * no desktop sem `className`. Aqui a regra vale em qualquer largura (`min-width: 1px`), para o
 * teste conferir que ela chega ao campo.
 */
export const ResponsiveTheme: Story = {
  render: (args) => (
    <>
      <style>{`@media (min-width: 1px) {
  .control-responsive-theme {
    --mz-control-height-md: 2.75rem;
    --mz-control-padding-x-md: 0.625rem;
    --mz-control-font-size-md: 1rem;
    --mz-control-radius: 0.625rem;
    --mz-border-width-control: 2px;
  }
}`}</style>
      <div className="control-responsive-theme w-72">
        <Field.Root>
          <Field.Label>Email</Field.Label>
          <Input {...args} />
        </Field.Root>
      </div>
    </>
  ),
  play: async ({ canvas }) => {
    const box = getComputedStyle(canvas.getByRole("textbox", { name: "Email" }).parentElement!);
    await expect(box.height).toBe("44px");
    await expect(box.paddingLeft).toBe("10px");
    await expect(box.fontSize).toBe("16px");
    await expect(box.borderTopLeftRadius).toBe("10px");
    await expect(box.borderTopWidth).toBe("2px");
  },
};
