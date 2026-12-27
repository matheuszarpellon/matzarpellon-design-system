import type { Meta, StoryObj } from "@storybook/react-vite";
import { Upload } from "lucide-react";
import type { FormEvent, MouseEvent } from "react";
import { expect, fn, userEvent, waitFor } from "storybook/test";
import { Button } from "../button/Button";
import { Field } from "../field/Field";
import { FileInput, type FileInputProps } from "./FileInput";

const variants = ["primary", "secondary", "ghost", "danger"] as const satisfies FileInputProps["variant"][];
const sizes = ["sm", "md", "touch", "lg", "xl"] as const satisfies FileInputProps["size"][];

const csv = (name: string) => new File(["date,description,amount\n"], name, { type: "text/csv" });

/**
 * Puts real files in the input, as the system picker does, then fires its events.
 * `userEvent.upload` only fakes the `files` property, which native validation and
 * `FormData` do not read.
 */
function chooseFiles(input: HTMLInputElement, files: File[]) {
  const transfer = new DataTransfer();
  for (const file of files) transfer.items.add(file);
  input.files = transfer.files;
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
}

/** The visible trigger: the element with the button look, which wraps the real input. */
const triggerOf = (input: HTMLElement) => input.parentElement!;

const meta = {
  title: "Forms/FileInput",
  component: FileInput,
  args: {
    name: "invoice",
    accept: ".csv,text/csv",
    onFilesChange: fn(),
  },
  argTypes: {
    variant: { control: "inline-radio", options: variants },
    size: { control: "inline-radio", options: sizes },
  },
  render: (args) => (
    <Field.Root className="w-96">
      <Field.Label>Invoice</Field.Label>
      <FileInput {...args} />
      <Field.Description>A CSV file exported from your bank.</Field.Description>
    </Field.Root>
  ),
} satisfies Meta<typeof FileInput>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * O `<input type="file">` nativo fica invisível, esticado por cima do gatilho, e o nome do
 * arquivo escolhido aparece ao lado.
 */
export const Default: Story = {
  play: async ({ args, canvas }) => {
    const input = canvas.getByLabelText("Invoice");
    await expect(input).toHaveAttribute("type", "file");
    await expect(input).toHaveAccessibleDescription("No file chosen A CSV file exported from your bank.");

    // A press anywhere on the trigger lands on the real input.
    const box = triggerOf(input).getBoundingClientRect();
    await expect(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)).toBe(input);

    const file = csv("invoice-2026-12.csv");
    await userEvent.upload(input, file);
    await expect(canvas.getByText("invoice-2026-12.csv")).toBeVisible();
    await expect(input).toHaveAccessibleDescription("invoice-2026-12.csv A CSV file exported from your bank.");
    await expect(args.onFilesChange).toHaveBeenLastCalledWith([file], expect.anything());
  },
};

const pickerOpened = fn();

/** Pelo teclado, o Tab chega ao input, e Enter e Espaço o ativam (abrem o seletor do sistema). */
export const KeyboardActivation: Story = {
  args: {
    // Stops the real system picker from opening in the test, but records the activation.
    onClick: (event: MouseEvent<HTMLInputElement>) => {
      event.preventDefault();
      pickerOpened();
    },
  },
  play: async ({ canvas }) => {
    pickerOpened.mockClear();
    const input = canvas.getByLabelText("Invoice");
    await userEvent.tab();
    await expect(input).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(pickerOpened).toHaveBeenCalledTimes(1);
    await userEvent.keyboard(" ");
    await expect(pickerOpened).toHaveBeenCalledTimes(2);
  },
};

/** O foco do teclado fica no input invisível e o anel de foco aparece no gatilho. */
export const Focus: Story = {
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText("Invoice");
    await userEvent.tab();
    await expect(input).toHaveFocus();
    await waitFor(() => expect(getComputedStyle(triggerOf(input)).outlineStyle).toBe("solid"));
  },
};

/** Com `multiple`, aceita vários arquivos e mostra quantos foram escolhidos. */
export const Multiple: Story = {
  args: { multiple: true, name: "invoices" },
  render: (args) => (
    <Field.Root className="w-96">
      <Field.Label>Invoices</Field.Label>
      <FileInput {...args} />
    </Field.Root>
  ),
  play: async ({ args, canvas }) => {
    const input = canvas.getByLabelText<HTMLInputElement>("Invoices");
    await expect(canvas.getByText("Choose files")).toBeVisible();
    await expect(canvas.getByText("No files chosen")).toBeVisible();
    const files = [csv("october.csv"), csv("november.csv"), csv("december.csv")];
    await userEvent.upload(input, files);
    await expect(input.files).toHaveLength(3);
    await expect(canvas.getByText("3 files")).toBeVisible();
    await expect(args.onFilesChange).toHaveBeenLastCalledWith(files, expect.anything());
  },
};

/** `formatFiles` troca o texto dos arquivos escolhidos, por exemplo para listar todos os nomes. */
export const FormattedFileNames: Story = {
  args: {
    multiple: true,
    name: "invoices",
    formatFiles: (files: File[]) => files.map((file) => file.name).join(", "),
  },
  render: (args) => (
    <Field.Root className="w-96">
      <Field.Label>Invoices</Field.Label>
      <FileInput {...args} />
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    await userEvent.upload(canvas.getByLabelText("Invoices"), [csv("october.csv"), csv("november.csv")]);
    await expect(canvas.getByText("october.csv, november.csv")).toBeVisible();
  },
};

/** Dentro de um `Field.Root` inválido, o input é marcado com `aria-invalid` e o erro vira a descrição. */
export const WithFieldError: Story = {
  render: (args) => (
    <Field.Root invalid className="w-96">
      <Field.Label>Invoice</Field.Label>
      <FileInput {...args} />
      <Field.Error>Choose a CSV file.</Field.Error>
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText("Invoice");
    await expect(input).toBeInvalid();
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(input).toHaveAccessibleDescription("No file chosen Choose a CSV file.");
    await expect(triggerOf(input)).toHaveAttribute("data-invalid");
  },
};

/** O `required` do `Field.Root` chega ao input nativo, que bloqueia o envio sem arquivo. */
export const Required: Story = {
  render: (args) => (
    <Field.Root required className="w-96">
      <Field.Label>Invoice</Field.Label>
      <FileInput {...args} />
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    // The visible "*" is hidden from assistive technology, but is part of the label text.
    const input = canvas.getByLabelText<HTMLInputElement>(/^Invoice/);
    await expect(input).toBeRequired();
    await expect(input.validity.valueMissing).toBe(true);
  },
};

/** Desabilitado (aqui pelo `Field.Root`): fora da ordem do Tab e sem aceitar arquivo. */
export const Disabled: Story = {
  render: (args) => (
    <Field.Root disabled className="w-96">
      <Field.Label>Invoice</Field.Label>
      <FileInput {...args} />
    </Field.Root>
  ),
  play: async ({ args, canvas }) => {
    const input = canvas.getByLabelText("Invoice");
    await expect(input).toBeDisabled();
    await expect(triggerOf(input)).toHaveAttribute("data-disabled");
    await userEvent.tab();
    await expect(input).not.toHaveFocus();
    await userEvent.upload(input, csv("invoice.csv"));
    await expect(canvas.getByText("No file chosen")).toBeVisible();
    await expect(args.onFilesChange).not.toHaveBeenCalled();
  },
};

/**
 * Com `hideFileName`, o nome do arquivo some da tela, mas continua como descrição do input
 * para leitores de tela.
 */
export const HiddenFileName: Story = {
  args: { hideFileName: true },
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText("Invoice");
    await userEvent.upload(input, csv("invoice.csv"));
    const name = canvas.getByText("invoice.csv");
    await expect(name).toHaveClass("sr-only");
    await expect(input).toHaveAccessibleDescription("invoice.csv A CSV file exported from your bank.");
  },
};

/** O gatilho usa as variantes e os tamanhos do `Button`, e aceita um ícone. */
export const ButtonVariants: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      {sizes.map((size) => (
        <div key={size} className="flex flex-wrap items-center gap-6">
          {variants.map((variant) => (
            <FileInput
              key={variant}
              {...args}
              variant={variant}
              size={size}
              startIcon={<Upload />}
              aria-label={`Invoice (${variant} ${size})`}
            />
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const size of sizes) {
      for (const variant of variants) {
        const input = canvas.getByLabelText(`Invoice (${variant} ${size})`);
        await expect(triggerOf(input)).toBeVisible();
      }
    }
  },
};

/** Com `clearable`, um botão limpa a seleção e devolve o foco ao input. */
export const Clearable: Story = {
  args: { clearable: true },
  play: async ({ args, canvas }) => {
    const input = canvas.getByLabelText<HTMLInputElement>("Invoice");
    await expect(canvas.queryByRole("button", { name: "Clear selection" })).not.toBeInTheDocument();
    chooseFiles(input, [csv("invoice.csv")]);
    await expect(input.files).toHaveLength(1);
    await userEvent.click(canvas.getByRole("button", { name: "Clear selection" }));
    await expect(input.files).toHaveLength(0);
    await expect(canvas.getByText("No file chosen")).toBeVisible();
    await expect(args.onFilesChange).toHaveBeenLastCalledWith([], expect.anything());
    await expect(input).toHaveFocus();
    await expect(canvas.queryByRole("button", { name: "Clear selection" })).not.toBeInTheDocument();
  },
};

/** Fora de um `Field`, o nome acessível do input é o texto do gatilho. */
export const WithoutField: Story = {
  render: (args) => <FileInput {...args} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText("Choose file")).toHaveAttribute("type", "file");
  },
};

/** Todo texto pode ser trocado por prop, por exemplo para traduzir. */
export const CustomTexts: Story = {
  args: { clearable: true, clearLabel: "Limpar seleção", noFileLabel: "Nenhum arquivo escolhido" },
  render: (args) => (
    <Field.Root className="w-96">
      <Field.Label>Fatura</Field.Label>
      <FileInput {...args}>Escolher arquivo</FileInput>
    </Field.Root>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText("Fatura");
    await expect(canvas.getByText("Escolher arquivo")).toBeVisible();
    await expect(input).toHaveAccessibleDescription("Nenhum arquivo escolhido");
    await userEvent.upload(input, csv("fatura.csv"));
    await expect(canvas.getByRole("button", { name: "Limpar seleção" })).toBeVisible();
  },
};

const onSubmit = fn();

/** Num formulário nativo, o arquivo vai no envio pelo `name`, e o reset do formulário limpa a seleção. */
export const FormSubmission: Story = {
  render: (args) => (
    <form
      className="flex w-96 flex-col gap-4"
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        onSubmit(new FormData(event.currentTarget).get("invoice"));
      }}
    >
      <Field.Root required>
        <Field.Label>Invoice</Field.Label>
        <FileInput {...args} />
      </Field.Root>
      <div className="flex gap-3">
        <Button type="submit">Import</Button>
        <Button type="reset" variant="secondary">
          Reset
        </Button>
      </div>
    </form>
  ),
  play: async ({ canvas }) => {
    onSubmit.mockClear();
    const file = csv("invoice.csv");
    chooseFiles(canvas.getByLabelText<HTMLInputElement>(/^Invoice/), [file]);
    await expect(canvas.getByText("invoice.csv")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Import" }));
    await expect(onSubmit).toHaveBeenCalledTimes(1);
    const submitted = onSubmit.mock.calls[0]![0] as File;
    await expect(submitted).toBeInstanceOf(File);
    await expect(submitted.name).toBe("invoice.csv");

    await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
    await waitFor(() => expect(canvas.getByText("No file chosen")).toBeVisible());
  },
};
