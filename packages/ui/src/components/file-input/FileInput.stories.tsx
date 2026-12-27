import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileSpreadsheet, Upload } from "lucide-react";
import type { CSSProperties, FormEvent, MouseEvent } from "react";
import { expect, fn, userEvent, waitFor } from "storybook/test";
import { Button } from "../button/Button";
import { ErrorSummary } from "../error-summary/ErrorSummary";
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

/* ------------------------------------------------------------------------------------ */
/* Dropzone: a block with a dashed border, where files can also be dropped.              */
/* ------------------------------------------------------------------------------------ */

const spreadsheetDropzone = {
  variant: "dropzone",
  name: "sheet",
  accept: ".xlsx,.csv",
  startIcon: <FileSpreadsheet />,
  hint: ".xlsx or .csv",
} as const satisfies Partial<FileInputProps>;

/** Fires a drag event on the input, as the browser does when files are dragged over it. */
function drag(input: HTMLElement, type: "dragenter" | "dragleave" | "drop") {
  const dataTransfer = new DataTransfer();
  dataTransfer.items.add(csv("sheet.csv"));
  input.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer }));
}

/**
 * `variant="dropzone"`: um bloco na largura toda, com borda tracejada e o ícone, o texto e
 * a dica (`hint`) em coluna. O input invisível cobre o bloco inteiro: um toque em qualquer
 * ponto abre o seletor, e os arquivos soltos nele chegam ao input. A dica faz parte da
 * descrição lida pelo leitor de tela.
 */
export const Dropzone: Story = {
  args: spreadsheetDropzone,
  render: (args) => (
    <Field.Root className="w-96">
      <Field.Label>Spreadsheet</Field.Label>
      <FileInput {...args} />
    </Field.Root>
  ),
  play: async ({ args, canvas }) => {
    const input = canvas.getByLabelText("Spreadsheet");
    const block = triggerOf(input);
    await expect(canvas.getByText("Choose a file or drop it here")).toBeVisible();
    await expect(canvas.getByText(".xlsx or .csv")).toBeVisible();
    await expect(input).toHaveAccessibleDescription("No file chosen .xlsx or .csv");

    const style = getComputedStyle(block);
    await expect(style.borderTopStyle).toBe("dashed");
    await expect(style.flexDirection).toBe("column");
    // The block spans the field, and the input covers it.
    await expect(block.getBoundingClientRect().width).toBe(canvas.getByText("Spreadsheet").parentElement!.getBoundingClientRect().width);
    const box = block.getBoundingClientRect();
    await expect(document.elementFromPoint(box.left + 8, box.top + 8)).toBe(input);
    await expect(document.elementFromPoint(box.right - 8, box.bottom - 8)).toBe(input);

    const file = csv("sheet.csv");
    await userEvent.upload(input, file);
    await expect(canvas.getByText("sheet.csv")).toBeVisible();
    await expect(args.onFilesChange).toHaveBeenLastCalledWith([file], expect.anything());
  },
};

/** Enquanto arquivos são arrastados por cima, a borda fica contínua na cor do foco; volta quando saem ou são soltos. */
export const DropzoneDragging: Story = {
  args: spreadsheetDropzone,
  render: (args) => <FileInput {...args} className="w-96" />,
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText("Choose a file or drop it here");
    const block = triggerOf(input);
    await expect(block).not.toHaveAttribute("data-dragging");
    drag(input, "dragenter");
    await waitFor(() => expect(block).toHaveAttribute("data-dragging"));
    await expect(getComputedStyle(block).borderTopStyle).toBe("solid");
    drag(input, "dragleave");
    await waitFor(() => expect(block).not.toHaveAttribute("data-dragging"));
    drag(input, "dragenter");
    await waitFor(() => expect(block).toHaveAttribute("data-dragging"));
    drag(input, "drop");
    await waitFor(() => expect(block).not.toHaveAttribute("data-dragging"));
  },
};

/** Pelo teclado, o Tab chega ao input da área de soltar, o anel aparece no bloco, e Enter e Espaço abrem o seletor. */
export const DropzoneKeyboard: Story = {
  args: {
    ...spreadsheetDropzone,
    onClick: (event: MouseEvent<HTMLInputElement>) => {
      event.preventDefault();
      pickerOpened();
    },
  },
  render: (args) => <FileInput {...args} className="w-96" />,
  play: async ({ canvas }) => {
    pickerOpened.mockClear();
    const input = canvas.getByLabelText("Choose a file or drop it here");
    await userEvent.tab();
    await expect(input).toHaveFocus();
    await waitFor(() => expect(getComputedStyle(triggerOf(input)).outlineStyle).toBe("solid"));
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    await expect(pickerOpened).toHaveBeenCalledTimes(2);
  },
};

/**
 * Com um `id`, o input da área de soltar recebe o foco a partir de um link do
 * `ErrorSummary` (ou de `focus()` no código). Inválido, o bloco ganha a borda de erro.
 */
export const DropzoneFocusFromErrorSummary: Story = {
  args: { ...spreadsheetDropzone, id: "sheet-input" },
  render: (args) => (
    <div className="flex w-96 flex-col gap-6">
      <ErrorSummary.Root>
        <ErrorSummary.Title>There is a problem</ErrorSummary.Title>
        <ErrorSummary.List>
          <ErrorSummary.Item targetId="sheet-input">Choose a spreadsheet</ErrorSummary.Item>
        </ErrorSummary.List>
      </ErrorSummary.Root>
      <Field.Root invalid>
        <Field.Label>Spreadsheet</Field.Label>
        <FileInput {...args} />
        <Field.Error>Choose a spreadsheet</Field.Error>
      </Field.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText("Spreadsheet");
    await expect(input).toHaveAttribute("id", "sheet-input");
    await expect(input).toHaveAttribute("aria-invalid", "true");
    const block = triggerOf(input);
    await expect(block).toHaveAttribute("data-invalid");
    // The danger border color, resolved by the browser on a probe element.
    const probe = document.createElement("span");
    probe.style.borderColor = "var(--mz-color-border-danger)";
    document.body.append(probe);
    const danger = getComputedStyle(probe).borderTopColor;
    probe.remove();
    await expect(getComputedStyle(block).borderTopColor).toBe(danger);

    // From the keyboard: Tab to the link, Enter moves the focus and shows the ring.
    await userEvent.tab();
    await expect(canvas.getByRole("link", { name: "Choose a spreadsheet" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(input).toHaveFocus();
    await waitFor(() => expect(getComputedStyle(block).outlineStyle).toBe("solid"));

    // With the mouse it moves the focus too.
    input.blur();
    await userEvent.click(canvas.getByRole("link", { name: "Choose a spreadsheet" }));
    await expect(input).toHaveFocus();
  },
};

/** Desabilitada, a área de soltar fica apagada, fora da ordem do Tab e não reage ao arrastar. */
export const DropzoneDisabled: Story = {
  args: { ...spreadsheetDropzone, disabled: true },
  render: (args) => <FileInput {...args} className="w-96" />,
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText("Choose a file or drop it here");
    const block = triggerOf(input);
    await expect(input).toBeDisabled();
    await expect(block).toHaveAttribute("data-disabled");
    await userEvent.tab();
    await expect(input).not.toHaveFocus();
    drag(input, "dragenter");
    await expect(block).not.toHaveAttribute("data-dragging");
  },
};

/** Com `multiple`, o texto padrão vai para o plural; todo texto pode ser trocado por prop. */
export const DropzoneTexts: Story = {
  args: { variant: "dropzone", multiple: true, clearable: true, startIcon: <Upload /> },
  render: (args) => (
    <div className="flex w-96 flex-col gap-6">
      <FileInput {...args} name="photos" />
      <FileInput
        {...args}
        name="fotos"
        hint="JPG ou PNG, até 5 MB"
        noFileLabel="Nenhuma foto escolhida"
        clearLabel="Limpar fotos"
        formatFiles={(files) => `${files.length} fotos`}
      >
        Escolher fotos
      </FileInput>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText("Choose files or drop them here")).toBeInTheDocument();
    const input = canvas.getByLabelText<HTMLInputElement>("Escolher fotos");
    await expect(input).toHaveAccessibleDescription("Nenhuma foto escolhida JPG ou PNG, até 5 MB");
    chooseFiles(input, [csv("a.csv"), csv("b.csv")]);
    await expect(canvas.getByText("2 fotos")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Limpar fotos" }));
    await expect(input).toHaveFocus();
    await expect(canvas.getByText("Nenhuma foto escolhida")).toBeVisible();
  },
};

/**
 * O tema muda a área de soltar só com os tokens `--mz-file-input-dropzone-*` (aqui num
 * elemento em volta): raio, espessura e cor da borda, fundo, sombra, altura mínima,
 * tamanho e peso do texto e tamanho do ícone.
 */
export const DropzoneThemed: Story = {
  args: spreadsheetDropzone,
  render: (args) => (
    <div
      className="w-96"
      style={
        {
          "--mz-file-input-dropzone-radius": "14px",
          "--mz-file-input-dropzone-border-width": "3px",
          "--mz-file-input-dropzone-border-color": "var(--mz-color-fg-default)",
          "--mz-file-input-dropzone-bg": "var(--mz-color-bg-canvas)",
          "--mz-file-input-dropzone-shadow": "4px 4px 0 var(--mz-color-fg-default)",
          "--mz-file-input-dropzone-min-height": "110px",
          "--mz-file-input-dropzone-font-size": "17px",
          "--mz-file-input-dropzone-font-weight": "900",
          "--mz-file-input-dropzone-icon-size": "34px",
        } as CSSProperties
      }
    >
      <FileInput {...args} hideFileName />
    </div>
  ),
  play: async ({ canvas }) => {
    const block = triggerOf(canvas.getByLabelText("Choose a file or drop it here"));
    const style = getComputedStyle(block);
    await expect(style.borderTopLeftRadius).toBe("14px");
    await expect(style.borderTopWidth).toBe("3px");
    await expect(style.minHeight).toBe("110px");
    await expect(style.fontSize).toBe("17px");
    await expect(style.fontWeight).toBe("900");
    await expect(style.boxShadow).not.toBe("none");
    await expect(block.querySelector("svg")!.getBoundingClientRect().width).toBe(34);
  },
};

/** A área de soltar no modo escuro, para o axe conferir as cores escuras. */
export const DropzoneDarkMode: Story = {
  args: spreadsheetDropzone,
  globals: { theme: "dark" },
  render: (args) => (
    <div className="w-96 rounded-lg bg-canvas p-6">
      <Field.Root>
        <Field.Label>Spreadsheet</Field.Label>
        <FileInput {...args} />
      </Field.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await expect(canvas.getByLabelText("Spreadsheet")).toBeInTheDocument();
  },
};

/**
 * A theme set in a class of an area that changes only semantic tokens: the large radius, the control
 * border width, the strong border, the surface, the base text step and the medium weight. The dropzone
 * tokens that point to them are optional and fall back to them on the block itself, so it follows the area.
 */
export const DropzoneAreaTheme: Story = {
  args: spreadsheetDropzone,
  render: (args) => (
    <>
      <style>{`.file-input-area-theme {
  --mz-radius-lg: 0px;
  --mz-border-width-control: 3px;
  --mz-color-border-strong: var(--mz-color-fg-default);
  --mz-color-bg-surface: var(--mz-color-bg-muted);
  --mz-font-size-base: 1.125rem;
  --mz-font-weight-medium: 800;
}`}</style>
      <div className="file-input-area-theme w-96">
        <FileInput {...args} hideFileName />
      </div>
    </>
  ),
  play: async ({ canvas }) => {
    const block = triggerOf(canvas.getByLabelText("Choose a file or drop it here"));
    const style = getComputedStyle(block);
    const probe = document.createElement("span");
    probe.style.color = "var(--mz-color-bg-muted)";
    block.append(probe);
    const muted = getComputedStyle(probe).color;
    probe.remove();
    await expect(style.borderTopLeftRadius).toBe("0px");
    await expect(style.borderTopWidth).toBe("3px");
    await expect(style.borderTopColor).toBe(style.color);
    await expect(style.backgroundColor).toBe(muted);
    await expect(style.fontSize).toBe("18px");
    await expect(style.fontWeight).toBe("800");
  },
};
