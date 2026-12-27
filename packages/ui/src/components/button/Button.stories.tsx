import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowRight, Plus, Trash2 } from "lucide-react";
import { type CSSProperties, useState } from "react";
import { expect, fn, userEvent, waitFor } from "storybook/test";
import { Button, type ButtonProps } from "./Button";

const variants = [
  "primary",
  "secondary",
  "ghost",
  "danger",
  "primary-outline",
  "danger-outline",
  "accent",
  "accent-2",
  "accent-3",
] as const satisfies ButtonProps["variant"][];
const sizes = ["sm", "md", "touch", "lg", "xl"] as const satisfies ButtonProps["size"][];

/** The height of each button size, in rem (`h-8`, `h-10`, `h-11`, `h-12`, `h-13`). */
const heightRem = { sm: 2, md: 2.5, touch: 2.75, lg: 3, xl: 3.25 } as const;
/** The size Tailwind gives each icon, per button size (`size-4` = 1rem, `size-5` = 1.25rem). */
const iconRem = { sm: 1, md: 1, touch: 1, lg: 1.25, xl: 1.25 } as const;

/** The color an element with the given utility classes gets, to compare with a button state. */
function colorOf(classes: string, property: "backgroundColor" | "color") {
  const probe = document.createElement("div");
  probe.className = classes;
  document.body.append(probe);
  const value = getComputedStyle(probe)[property];
  probe.remove();
  return value;
}

function rootFontSize() {
  return Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
}

const meta = {
  title: "Actions/Button",
  component: Button,
  args: {
    children: "Button",
    onClick: fn(),
  },
  argTypes: {
    variant: { control: "inline-radio", options: variants },
    size: { control: "inline-radio", options: sizes },
  },
  parameters: {
    docs: {
      description: {
        component: `
Dispara uma ação. Para navegar, use o \`Link\` com \`variant="button"\`, que aceita as mesmas variantes e tamanhos.

**Variantes**

- \`primary\`: a ação principal da tela. Use no máximo uma por área.
- \`secondary\`: contorno neutro, para as demais ações.
- \`ghost\`: sem borda nem fundo até o hover, para ações discretas (barras de ferramentas, listas).
- \`danger\`: ação destrutiva, preenchida. Use na confirmação ("Excluir" dentro do AlertDialog).
- \`primary-outline\`: contorno na cor primária. Use quando uma ação precisa se destacar das \`secondary\` sem competir com a \`primary\` preenchida.
- \`danger-outline\`: contorno na cor de perigo. Use para a ação destrutiva **antes** da confirmação; a confirmação usa \`danger\`.
- \`accent\`, \`accent-2\`, \`accent-3\`: preenchidas com as cores de destaque do tema (\`--mz-color-accent-*\`, [ADR 0029](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0029-accent-colors.md)). Use quando a marca separa ações por cor além da primária, por exemplo uma cor para "Pedir" e outra para "Limpar busca". A cor não basta para explicar a ação: o texto do botão precisa dizer o que ele faz.

As variantes de contorno usam o token \`*-text\` na borda e no texto, e o \`*-subtle\` no fundo do hover: os pares passam no contraste WCAG AA nos dois modos, e um tema que troca a cor primária as ajusta sozinho.

**Tamanhos**

\`sm\` 32px, \`md\` 40px, \`touch\` 44px, \`lg\` 48px e \`xl\` 52px. O \`touch\` é o \`md\` com a altura mínima de área de toque: prefira-o em telas de celular.

**Peso do texto**

O peso vem do token de componente \`--mz-button-font-weight\` (padrão: \`medium\`). Para mudar o peso de todos os botões do projeto (incluindo o \`IconButton\` e o \`Link\` com cara de botão), sobrescreva o token no CSS:

\`\`\`css
:root { --mz-button-font-weight: var(--mz-font-weight-semibold); }
\`\`\`

Evite \`className="font-semibold"\` em cada botão: funciona, mas espalha a decisão pelo projeto.

**Sombra e estado pressionado**

Por padrão o botão não tem sombra nem muda ao ser apertado. Três tokens de componente mudam isso em todos os botões (incluindo o \`IconButton\` e o \`Link\` com cara de botão): \`--mz-button-shadow\` (sombra em repouso), \`--mz-button-active-shadow\` (sombra enquanto é apertado) e \`--mz-button-active-translate\` (quanto ele desce para a direita e para baixo enquanto é apertado). Por exemplo, um botão que "afunda":

\`\`\`css
:root {
  --mz-button-shadow: 4px 4px 0 var(--mz-color-fg-default);
  --mz-button-active-shadow: 1px 1px 0 var(--mz-color-fg-default);
  --mz-button-active-translate: 2px;
}
\`\`\`

Como a sombra usa uma cor, declare-a nos seletores de cada modo (veja o guia de tema). O movimento é instantâneo, sem transição, então não é animação para quem pede \`prefers-reduced-motion\`. Um botão desabilitado ou carregando não se mexe.
`,
      },
    },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Button" }));
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};

export const Variants: Story = {
  render: (args) => (
    <div className="flex gap-3">
      {variants.map((variant) => (
        <Button key={variant} {...args} variant={variant}>
          {variant}
        </Button>
      ))}
    </div>
  ),
};

/** Every size, with its height: `touch` is `md` at the 44px minimum touch target. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      {sizes.map((size) => (
        <Button key={size} {...args} size={size}>
          Size {size}
        </Button>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const rem = rootFontSize();
    for (const size of sizes) {
      const button = canvas.getByRole("button", { name: `Size ${size}` });
      await expect(button.getBoundingClientRect().height).toBeCloseTo(heightRem[size] * rem, 0);
    }
  },
};

/** Every variant in every size, to compare them side by side in light and dark mode. */
export const VariantsBySize: Story = {
  render: (args) => (
    <div className="flex flex-col gap-3">
      {sizes.map((size) => (
        <div key={size} className="flex items-center gap-3">
          {variants.map((variant) => (
            <Button key={variant} {...args} variant={variant} size={size}>
              {variant} {size}
            </Button>
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const size of sizes) {
      for (const variant of variants) {
        await expect(canvas.getByRole("button", { name: `${variant} ${size}` })).toBeVisible();
      }
    }
  },
};

/** The same stories in dark mode, so axe also checks the dark colors. */
export const VariantsBySizeDark: Story = {
  ...VariantsBySize,
  globals: { theme: "dark" },
  play: async (context) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await VariantsBySize.play?.(context);
  },
};

/**
 * Outlined in the status color: border and text use `primary-text` / `danger-text`, the
 * fill is the surface, and the hover tints it with `primary-subtle` / `danger-subtle`.
 */
export const Outline: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      <Button {...args} variant="primary-outline">
        Export
      </Button>
      <Button {...args} variant="danger-outline" startIcon={<Trash2 />}>
        Delete
      </Button>
    </div>
  ),
  play: async ({ canvas }) => {
    // Full class names (not built from parts), so Tailwind generates them for the probes.
    const cases = [
      { name: "Export", text: "text-primary-text", hover: "bg-primary-subtle" },
      { name: "Delete", text: "text-danger-text", hover: "bg-danger-subtle" },
    ] as const;
    for (const { name, text, hover } of cases) {
      const button = canvas.getByRole("button", { name });
      const style = getComputedStyle(button);
      await expect(style.borderTopStyle).toBe("solid");
      await expect(style.borderTopColor).toBe(colorOf(text, "color"));
      await expect(style.color).toBe(colorOf(text, "color"));
      await expect(style.backgroundColor).toBe(colorOf("bg-surface", "backgroundColor"));
      // Synthetic events do not trigger CSS `:hover`, so check the class; the hover
      // contrast is tested with the tokens (packages/tokens/test/contrast.test.ts).
      await expect(button).toHaveClass(`not-data-disabled:hover:${hover}`);
    }
  },
};

/**
 * Filled with the theme's extra brand colors: `bg-accent*` with `text-accent*-fg`, and the
 * hover uses `*-hover`. The default theme ships violet, teal and pink; a theme sets its own.
 */
export const Accent: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      <Button {...args} variant="accent">
        Order
      </Button>
      <Button {...args} variant="accent-2">
        Show more
      </Button>
      <Button {...args} variant="accent-3">
        Clear search
      </Button>
    </div>
  ),
  play: async ({ canvas }) => {
    // Full class names (not built from parts), so Tailwind generates them for the probes.
    const cases = [
      { name: "Order", bg: "bg-accent", fg: "text-accent-fg", hover: "bg-accent-hover" },
      { name: "Show more", bg: "bg-accent-2", fg: "text-accent-2-fg", hover: "bg-accent-2-hover" },
      { name: "Clear search", bg: "bg-accent-3", fg: "text-accent-3-fg", hover: "bg-accent-3-hover" },
    ] as const;
    for (const { name, bg, fg, hover } of cases) {
      const button = canvas.getByRole("button", { name });
      const style = getComputedStyle(button);
      await expect(style.backgroundColor).toBe(colorOf(bg, "backgroundColor"));
      await expect(style.color).toBe(colorOf(fg, "color"));
      await expect(button).toHaveClass(`not-data-disabled:hover:${hover}`);
    }
  },
};

/** Accent variants in dark mode, so axe also checks the dark colors. */
export const AccentDark: Story = {
  ...Accent,
  globals: { theme: "dark" },
  play: async (context) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await Accent.play?.(context);
  },
};

/** Outline variants in dark mode: `*-text` switches to its lighter dark value. */
export const OutlineDark: Story = {
  ...Outline,
  globals: { theme: "dark" },
  play: async (context) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await Outline.play?.(context);
  },
};

/** The outline variants keep the keyboard behavior and the visible focus ring. */
export const OutlineKeyboard: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      <Button {...args} variant="primary-outline">
        Export
      </Button>
      <Button {...args} variant="danger-outline">
        Delete
      </Button>
    </div>
  ),
  play: async ({ args, canvas }) => {
    await userEvent.tab();
    const exportButton = canvas.getByRole("button", { name: "Export" });
    await expect(exportButton).toHaveFocus();
    await expect(getComputedStyle(exportButton).outlineStyle).toBe("solid");
    await userEvent.keyboard("{Enter}");
    await userEvent.tab();
    const deleteButton = canvas.getByRole("button", { name: "Delete" });
    await expect(deleteButton).toHaveFocus();
    await expect(getComputedStyle(deleteButton).outlineStyle).toBe("solid");
    await userEvent.keyboard(" ");
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
};

/**
 * `--mz-button-shadow`, `--mz-button-active-shadow` and `--mz-button-active-translate`
 * give every button a shadow and a pressed state. Here a wrapper sets a hard offset shadow
 * that shrinks while the button is pressed; by default there is no shadow.
 */
export const ShadowTokens: Story = {
  render: (args) => (
    <div className="flex items-center gap-4 p-2">
      <Button {...args}>No shadow</Button>
      <div
        className="contents"
        style={
          {
            "--mz-button-shadow": "4px 4px 0 var(--mz-color-fg-default)",
            "--mz-button-active-shadow": "1px 1px 0 var(--mz-color-fg-default)",
            "--mz-button-active-translate": "2px",
          } as CSSProperties
        }
      >
        <Button {...args}>Hard shadow</Button>
        <Button {...args} disabled>
          Disabled
        </Button>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const style = (name: string) => getComputedStyle(canvas.getByRole("button", { name }));
    // Transparent by default: the shadow resolves to a zero-size transparent one.
    await expect(style("No shadow").boxShadow).toMatch(/rgba\(0, 0, 0, 0\) 0px 0px 0px 0px/);
    await expect(style("Hard shadow").boxShadow).toContain("4px 4px 0px 0px");
    await expect(style("Hard shadow").translate).toBe("none");
  },
};

/** The label weight comes from `--mz-button-font-weight`, which defaults to `medium`. */
export const FontWeightToken: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      <Button {...args}>Default weight</Button>
      <div
        className="contents"
        style={{ "--mz-button-font-weight": "var(--mz-font-weight-semibold)" } as CSSProperties}
      >
        <Button {...args} variant="primary-outline">
          Semibold from the token
        </Button>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const weight = (name: string) => getComputedStyle(canvas.getByRole("button", { name })).fontWeight;
    await expect(weight("Default weight")).toBe("500");
    await expect(weight("Semibold from the token")).toBe("600");
  },
};

export const WithIcons: Story = {
  render: (args) => (
    <div className="flex flex-col items-start gap-3">
      {sizes.map((size) => (
        <div key={size} className="flex items-center gap-3">
          <Button {...args} size={size} startIcon={<Plus />}>
            Add {size}
          </Button>
          <Button {...args} size={size} variant="secondary" endIcon={<ArrowRight />}>
            Next {size}
          </Button>
          <Button {...args} size={size} variant="danger" startIcon={<Trash2 />} endIcon={<ArrowRight />}>
            Delete {size}
          </Button>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const rem = rootFontSize();
    for (const size of sizes) {
      const button = canvas.getByRole("button", { name: `Add ${size}` });
      const icon = button.querySelector("svg");
      await expect(icon).not.toBeNull();
      await expect(icon).toHaveAttribute("aria-hidden", "true");
      const { width, height } = icon!.getBoundingClientRect();
      await expect(width).toBeCloseTo(iconRem[size] * rem, 0);
      await expect(height).toBeCloseTo(iconRem[size] * rem, 0);
    }
  },
};

/** Any icon works, not only lucide-react: a plain `<svg>` gets the same size. */
export const WithCustomIcon: Story = {
  args: {
    startIcon: (
      <svg viewBox="0 0 24 24" fill="currentColor" data-testid="custom-icon">
        <circle cx="12" cy="12" r="6" />
      </svg>
    ),
    children: "Record",
  },
  play: async ({ canvas }) => {
    const icon = canvas.getByTestId("custom-icon");
    await expect(icon.getBoundingClientRect().width).toBeCloseTo(rootFontSize(), 0);
    await expect(canvas.getByRole("button", { name: "Record" })).toBeVisible();
  },
};

export const Loading: Story = {
  args: { loading: true, children: "Save" },
  play: async ({ args, canvas }) => {
    const button = canvas.getByRole("button", { name: /Save/ });
    await expect(button).toHaveAttribute("aria-busy", "true");
    await expect(button).toHaveAttribute("aria-disabled", "true");
    await expect(button).toHaveAccessibleName("Save Loading…");
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const LoadingLabel: Story = {
  name: "Loading (custom label)",
  args: { loading: true, loadingLabel: "Salvando…", children: "Salvar" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button")).toHaveAccessibleName("Salvar Salvando…");
  },
};

/** Toggling `loading` keeps the button width and keeps focus on it. */
export const LoadingKeepsWidth: Story = {
  render: function Render(args) {
    const [loading, setLoading] = useState(false);
    return (
      <Button
        {...args}
        loading={loading}
        startIcon={<Plus />}
        onClick={(event) => {
          args.onClick?.(event);
          setLoading(true);
        }}
      >
        Create project
      </Button>
    );
  },
  play: async ({ args, canvas }) => {
    const button = canvas.getByRole("button", { name: "Create project" });
    const before = button.getBoundingClientRect();
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await expect(args.onClick).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(button).toHaveAttribute("aria-busy", "true"));
    const after = button.getBoundingClientRect();
    await expect(after.width).toBe(before.width);
    await expect(after.height).toBe(before.height);
    await expect(button).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ args, canvas }) => {
    const button = canvas.getByRole("button", { name: "Button" });
    await expect(button).toBeDisabled();
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
    await userEvent.tab();
    await expect(button).not.toHaveFocus();
  },
};

/** A disabled button that stays in the Tab order, so it can explain why it is disabled. */
export const FocusableWhenDisabled: Story = {
  args: {
    disabled: true,
    focusableWhenDisabled: true,
    children: "Publish",
    "aria-describedby": "publish-hint",
  },
  render: (args) => (
    <div className="flex flex-col items-start gap-2">
      <Button {...args} />
      <p id="publish-hint" className="text-sm text-fg-muted">
        Fill in the title before publishing.
      </p>
    </div>
  ),
  play: async ({ args, canvas }) => {
    const button = canvas.getByRole("button", { name: "Publish" });
    await expect(button).toHaveAttribute("aria-disabled", "true");
    await expect(button).toHaveAccessibleDescription("Fill in the title before publishing.");
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const KeyboardActivation: Story = {
  play: async ({ args, canvas }) => {
    const button = canvas.getByRole("button", { name: "Button" });
    await userEvent.tab();
    await expect(button).toHaveFocus();
    // The focus ring is visible: a solid outline, not only an outline width.
    await expect(getComputedStyle(button).outlineStyle).toBe("solid");
    // Width and offset come from the `--mz-focus-ring-*` tokens: 2px each by default.
    await expect(getComputedStyle(button).outlineWidth).toBe("2px");
    await expect(getComputedStyle(button).outlineOffset).toBe("2px");
    await userEvent.keyboard("{Enter}");
    await expect(args.onClick).toHaveBeenCalledTimes(1);
    await userEvent.keyboard(" ");
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
};

/** The consumer's `className` wins over the variant classes. */
export const CustomClassName: Story = {
  args: { className: "rounded-full font-semibold", children: "Rounded" },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Rounded" });
    await expect(button).toHaveClass("rounded-full");
    await expect(button).not.toHaveClass("rounded-md");
    // A font weight utility replaces the token-based weight class.
    await expect(button).toHaveClass("font-semibold");
    await expect(button).not.toHaveClass("font-(--mz-button-font-weight)");
    await expect(getComputedStyle(button).fontWeight).toBe("600");
  },
};
