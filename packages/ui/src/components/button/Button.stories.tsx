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
  "link",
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
    surface: { control: "inline-radio", options: ["default", "inverse"] },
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
- \`link\`: um botão de texto sublinhado, para a ação discreta ao lado de outras ("Cancelar", "Limpar seleção"). Mantém a altura do tamanho (a área de toque continua), sem fundo, borda, sombra nem padding. A distância do sublinhado vem do token opcional \`--mz-button-link-underline-offset\` (reserva \`2px\`).

As variantes de contorno usam o token \`*-text\` na borda e no texto, e o \`*-subtle\` no fundo do hover: os pares passam no contraste WCAG AA nos dois modos, e um tema que troca a cor primária as ajusta sozinho.

**Tamanhos**

\`sm\` 32px, \`md\` 40px, \`touch\` 44px, \`lg\` 48px e \`xl\` 52px. O \`touch\` é o \`md\` com a altura mínima de área de toque: prefira-o em telas de celular.

O tema pode mapear cada tamanho para os da marca com tokens opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)): \`--mz-button-height-<tamanho>\`, \`--mz-button-padding-x-<tamanho>\`, \`--mz-button-font-size-<tamanho>\`, \`--mz-button-line-height-<tamanho>\`, \`--mz-button-radius-<tamanho>\` e \`--mz-button-shadow-<tamanho>\`. Eles não vêm declarados: enquanto o tema não os define, valem os valores acima, a entrelinha do passo de texto do tamanho (\`--mz-font-line-height-sm\` até o \`touch\`, \`--mz-font-line-height-base\` no \`lg\` e no \`xl\`), o \`--mz-button-radius\` e o \`--mz-button-shadow\`. A entrelinha é uma proporção do tamanho do texto (por exemplo \`1.2\`) e não muda a altura do botão, só a posição do texto dentro dele. Para um tamanho que cresce numa largura de tela, defina o token dentro de um \`@media\`:

\`\`\`css
:root {
  --mz-button-height-lg: 3.5rem;
  --mz-button-font-size-lg: 1.0625rem;
  --mz-button-radius-lg: 0.875rem;
}
@media (min-width: 48rem) {
  :root { --mz-button-height-lg: 3.625rem; }
}
\`\`\`

O \`IconButton\` usa a altura do tamanho como lado do quadrado.

O \`--mz-button-height-<tamanho>\` aceita qualquer altura, e pode ser definido numa classe de uma área: um projeto com mais alturas que tamanhos (46, 50, 52, 54, 56 e 58px, por exemplo) define a altura de cada área onde ela é usada, sem mudar os cinco tamanhos do sistema:

\`\`\`css
.barra-do-pedido { --mz-button-height-lg: 3.125rem; } /* 50px */
.vitrine { --mz-button-height-lg: 3.625rem; } /* 58px */
\`\`\`

**Borda nas variantes cheias**

As variantes cheias (\`primary\`, \`danger\`, \`accent\`, \`accent-2\`, \`accent-3\`) não têm borda por padrão. \`--mz-button-filled-border-width\` (padrão \`0px\`) e \`--mz-button-filled-border-color\` (opcional, cai em \`--mz-color-border-strong\`) dão a elas a borda que as variantes de contorno já têm, por exemplo \`3px\` na cor do texto.

**Hover e desabilitado**

O fundo do hover do \`secondary\`, do \`ghost\` e das variantes de contorno vem de tokens opcionais: \`--mz-button-secondary-hover-bg\`, \`--mz-button-ghost-hover-bg\`, \`--mz-button-primary-outline-hover-bg\` e \`--mz-button-danger-outline-hover-bg\`. Para um botão que não muda no hover, aponte cada um para o fundo em repouso da variante; nas cheias, faça o mesmo com os tokens semânticos \`*-hover\`. A opacidade do botão desabilitado vem de \`--mz-button-disabled-opacity\` (padrão \`0.5\`).

**Renderizado como link**

Com \`render={<a href="…" />}\`, cada variante mantém no hover a cor do texto que tem em repouso, então uma regra da página como \`a:hover { color: … }\` não pinta o botão. Num \`<button>\` nada muda. Uma regra da página fora de qualquer \`@layer\` ganha de qualquer utility do Tailwind, com ou sem isso: ponha-a no \`@layer base\`. Quem troca a cor do texto pela \`className\` passa também a do hover, \`className="text-primary-text [&[href]]:hover:text-primary-text"\`, que substitui a da variante.

**Variante por largura de tela**

A variante é uma só por botão. Para um botão que muda de variante numa largura de tela (um \`link\` no celular, um \`secondary\` no desktop), renderize os dois e mostre um de cada vez:

\`\`\`tsx
<Button variant="link" className="md:hidden" onClick={limpar}>Limpar filtros</Button>
<Button variant="secondary" className="hidden md:inline-flex" onClick={limpar}>Limpar filtros</Button>
\`\`\`

O escondido fica com \`display: none\`: sai da árvore de acessibilidade e da ordem do Tab, então só um é anunciado. Se a mudança for só de tamanho, cor ou borda, prefira os tokens dentro de um \`@media\`, com um botão só.

**Sobre fundo escuro**

\`surface="inverse"\` é para o botão numa barra escura (\`bg-inverse\`, como uma barra de seleção): as bordas usam \`--mz-button-inverse-border-color\`, o \`link\` usa \`--mz-button-inverse-link-color\` (os dois caem em \`--mz-color-fg-inverse\`) e a sombra é \`--mz-button-inverse-shadow\` (nenhuma, por padrão), sem afundar ao apertar. Use com as variantes cheias, o \`secondary\` ou o \`link\`; o \`ghost\` e os contornos coloridos não foram pensados para fundo escuro.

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
      {
        name: "Export",
        text: "text-primary-text",
        hover: "bg-[color:var(--mz-button-primary-outline-hover-bg,var(--mz-color-primary-subtle))]",
      },
      {
        name: "Delete",
        text: "text-danger-text",
        hover: "bg-[color:var(--mz-button-danger-outline-hover-bg,var(--mz-color-danger-subtle))]",
      },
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

/**
 * With no theme, the size tokens fall back to today's values: padding from the spacing scale,
 * the semantic label size, `--mz-button-radius`, and no border on the filled variants.
 */
export const SizeTokenDefaults: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      <Button {...args} size="sm">
        Small
      </Button>
      <Button {...args} size="xl">
        Extra large
      </Button>
      <Button {...args} disabled>
        Disabled
      </Button>
    </div>
  ),
  play: async ({ canvas }) => {
    const rem = rootFontSize();
    const style = (name: string) => getComputedStyle(canvas.getByRole("button", { name }));
    await expect(Number.parseFloat(style("Small").paddingLeft)).toBeCloseTo(0.75 * rem, 1);
    await expect(Number.parseFloat(style("Small").fontSize)).toBeCloseTo(0.875 * rem, 1);
    await expect(Number.parseFloat(style("Small").lineHeight)).toBeCloseTo(1.25 * rem, 1);
    await expect(Number.parseFloat(style("Extra large").paddingLeft)).toBeCloseTo(1.75 * rem, 1);
    await expect(Number.parseFloat(style("Extra large").fontSize)).toBeCloseTo(rem, 1);
    await expect(Number.parseFloat(style("Extra large").lineHeight)).toBeCloseTo(1.5 * rem, 1);
    // `--mz-radius-md` (0.375rem) through `--mz-button-radius`.
    await expect(Number.parseFloat(style("Small").borderTopLeftRadius)).toBeCloseTo(0.375 * rem, 1);
    await expect(style("Small").borderTopWidth).toBe("0px");
    await expect(style("Disabled").opacity).toBe("0.5");
  },
};

/**
 * A theme maps the sizes and the filled border with tokens alone. Here a wrapper sets a 3px
 * border on the filled variants, a taller `lg` with its own radius, label size and shadow,
 * a `secondary` that does not change on hover and a 60% disabled opacity.
 */
export const ThemedSizeTokens: Story = {
  render: (args) => (
    <div
      className="flex items-center gap-4 p-2"
      style={
        {
          "--mz-button-filled-border-width": "3px",
          "--mz-button-filled-border-color": "var(--mz-color-fg-default)",
          "--mz-button-height-lg": "3.5rem",
          "--mz-button-padding-x-lg": "1.25rem",
          "--mz-button-font-size-lg": "1.1875rem",
          "--mz-button-radius-lg": "0.875rem",
          "--mz-button-shadow-lg": "5px 5px 0 var(--mz-color-fg-default)",
          "--mz-button-secondary-hover-bg": "var(--mz-color-bg-surface)",
          "--mz-button-disabled-opacity": "0.6",
        } as CSSProperties
      }
    >
      <Button {...args} size="lg">
        Order
      </Button>
      <Button {...args} variant="secondary">
        Back
      </Button>
      <Button {...args} variant="accent" disabled>
        Unavailable
      </Button>
    </div>
  ),
  play: async ({ canvas }) => {
    const rem = rootFontSize();
    const order = canvas.getByRole("button", { name: "Order" });
    const style = getComputedStyle(order);
    await expect(order.getBoundingClientRect().height).toBeCloseTo(3.5 * rem, 0);
    await expect(Number.parseFloat(style.paddingLeft)).toBeCloseTo(1.25 * rem, 1);
    await expect(Number.parseFloat(style.fontSize)).toBeCloseTo(1.1875 * rem, 1);
    await expect(Number.parseFloat(style.borderTopLeftRadius)).toBeCloseTo(0.875 * rem, 1);
    await expect(style.boxShadow).toContain("5px 5px 0px 0px");
    await expect(style.borderTopWidth).toBe("3px");
    await expect(style.borderTopColor).toBe(colorOf("text-fg", "color"));
    // Only `lg` changed: the `md` secondary keeps its height and the global radius.
    const back = canvas.getByRole("button", { name: "Back" });
    await expect(back.getBoundingClientRect().height).toBeCloseTo(2.5 * rem, 0);
    await expect(back).toHaveClass(
      "not-data-disabled:hover:bg-[color:var(--mz-button-secondary-hover-bg,var(--mz-color-bg-muted))]",
    );
    await expect(getComputedStyle(canvas.getByRole("button", { name: "Unavailable" })).opacity).toBe("0.6");
  },
};

/**
 * `variant="link"`: an underlined text button for a low-emphasis action, with the height of
 * its size (the touch target stays) and no padding, fill, border nor shadow.
 */
export const LinkVariant: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      <Button {...args}>Save</Button>
      <Button {...args} variant="link" size="touch">
        Cancel
      </Button>
    </div>
  ),
  play: async ({ args, canvas }) => {
    const rem = rootFontSize();
    const cancel = canvas.getByRole("button", { name: "Cancel" });
    const style = getComputedStyle(cancel);
    await expect(style.textDecorationLine).toBe("underline");
    await expect(style.color).toBe(colorOf("text-primary-text", "color"));
    await expect(style.backgroundColor).toBe("rgba(0, 0, 0, 0)");
    await expect(style.paddingLeft).toBe("0px");
    await expect(style.borderTopWidth).toBe("0px");
    await expect(cancel.getBoundingClientRect().height).toBeCloseTo(2.75 * rem, 0);
    await userEvent.tab();
    await userEvent.tab();
    await expect(cancel).toHaveFocus();
    await expect(style.outlineStyle).toBe("solid");
    await userEvent.keyboard("{Enter}");
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};

/** Every style rule of the page, also the ones nested in `@media`, `@layer` or `@supports`. */
function cssRules(): CSSRule[] {
  const walk = (rules: CSSRuleList): CSSRule[] =>
    Array.from(rules).flatMap((rule) => ("cssRules" in rule ? [rule, ...walk((rule as CSSGroupingRule).cssRules)] : [rule]));
  return Array.from(document.styleSheets).flatMap((sheet) => {
    try {
      return walk(sheet.cssRules);
    } catch {
      return [];
    }
  });
}

/** The text color class of each variant at rest, which the hover keeps on a button rendered as a link. */
const restText = {
  primary: "text-primary-fg",
  secondary: "text-fg",
  ghost: "text-fg",
  danger: "text-danger-fg",
  "primary-outline": "text-primary-text",
  "danger-outline": "text-danger-text",
  accent: "text-accent-fg",
  "accent-2": "text-accent-2-fg",
  "accent-3": "text-accent-3-fg",
  link: "text-[color:var(--mz-button-link-color,var(--mz-color-primary-text))]",
} as const satisfies Record<(typeof variants)[number], string>;

/**
 * Optional line height per size, `--mz-button-line-height-<size>` (a ratio to the label size).
 * Unset, each size keeps the line height of its semantic text step; here a wrapper sets `md`
 * to 1, and a nested area changes the semantic `sm` line height, which reaches the `sm` button.
 */
export const LineHeightTokens: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      <Button {...args}>Default</Button>
      <div className="contents" style={{ "--mz-button-line-height-md": "1" } as CSSProperties}>
        <Button {...args}>Tight</Button>
      </div>
      <div className="contents" style={{ "--mz-font-line-height-sm": "2" } as CSSProperties}>
        <Button {...args} size="sm">
          Area theme
        </Button>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const rem = rootFontSize();
    const style = (name: string) => getComputedStyle(canvas.getByRole("button", { name }));
    await expect(Number.parseFloat(style("Default").lineHeight)).toBeCloseTo(1.25 * rem, 1);
    await expect(Number.parseFloat(style("Tight").lineHeight)).toBeCloseTo(0.875 * rem, 1);
    // The fallback is read on the button, so a semantic changed in an area reaches it.
    await expect(Number.parseFloat(style("Area theme").lineHeight)).toBeCloseTo(1.75 * rem, 1);
    // The height does not change with the line height.
    await expect(canvas.getByRole("button", { name: "Tight" }).getBoundingClientRect().height).toBeCloseTo(
      2.5 * rem,
      0,
    );
  },
};

/**
 * Heights beyond the five sizes: `--mz-button-height-<size>` takes any value, and it can be set
 * in a class of an area or inside a `@media`, so a project with more heights than sizes (46, 50,
 * 52, 54, 56 and 58px here) maps each one where it is used. The five sizes do not change.
 */
export const CustomHeights: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      {[46, 50, 52, 54, 56, 58].map((px) => (
        <div key={px} className="contents" style={{ "--mz-button-height-md": `${px / 16}rem` } as CSSProperties}>
          <Button {...args}>{`${px}px`}</Button>
        </div>
      ))}
      <Button {...args}>Default md</Button>
    </div>
  ),
  play: async ({ canvas }) => {
    const rem = rootFontSize();
    for (const px of [46, 50, 52, 54, 56, 58]) {
      const button = canvas.getByRole("button", { name: `${px}px` });
      await expect(button.getBoundingClientRect().height).toBeCloseTo((px / 16) * rem, 0);
    }
    await expect(canvas.getByRole("button", { name: "Default md" }).getBoundingClientRect().height).toBeCloseTo(
      2.5 * rem,
      0,
    );
  },
};

/**
 * A button rendered as a link (`render={<a href />}`) keeps the text color of its variant on
 * hover, so a page rule such as `a:hover { color: … }` does not repaint it. At rest, and on a
 * `<button>`, nothing changes.
 */
export const HoverTextOnLink: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      {variants.map((variant) => (
        <Button key={variant} {...args} variant={variant} nativeButton={false} render={<a href={`#${variant}`} />}>
          {variant}
        </Button>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const variant of variants) {
      const button = canvas.getByRole("button", { name: variant });
      const rest = restText[variant];
      await expect(button).toHaveClass(rest);
      await expect(button).toHaveClass(`[&[href]]:hover:${rest}`);
      await expect(getComputedStyle(button).color).toBe(colorOf(rest, "color"));
    }
    // Tailwind generated the hover rules, only for an element with `href`.
    const hoverRules = cssRules().filter(
      (rule) =>
        rule instanceof CSSStyleRule &&
        rule.selectorText.includes("[href]") &&
        rule.selectorText.includes(":hover") &&
        rule.style.color !== "",
    );
    await expect(hoverRules.length).toBeGreaterThanOrEqual(variants.length - 1);
  },
};

/**
 * A `className` that changes the text color of a button rendered as a link passes the hover
 * color too (`[&[href]]:hover:text-…`), which replaces the variant's one.
 */
export const HoverTextOnLinkOverride: Story = {
  render: (args) => (
    <Button
      {...args}
      variant="ghost"
      nativeButton={false}
      render={<a href="#current" />}
      className="text-primary-text [&[href]]:hover:text-primary-text"
    >
      Current
    </Button>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Current" });
    await expect(button).toHaveClass("[&[href]]:hover:text-primary-text");
    await expect(button).not.toHaveClass("[&[href]]:hover:text-fg");
    await expect(button).not.toHaveClass("text-fg");
    await expect(getComputedStyle(button).color).toBe(colorOf("text-primary-text", "color"));
  },
};

/** The `link` variant on the inverse surface keeps the inverse text color on hover. */
export const HoverTextOnLinkInverse: Story = {
  render: (args) => (
    <div className="flex items-center gap-3 rounded-lg bg-inverse p-3">
      <Button {...args} variant="link" surface="inverse" nativeButton={false} render={<a href="#clear" />}>
        Clear selection
      </Button>
    </div>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Clear selection" });
    const inverse = "text-[color:var(--mz-button-inverse-link-color,var(--mz-color-fg-inverse))]";
    await expect(button).toHaveClass(`[&[href]]:hover:${inverse}`);
    await expect(button).not.toHaveClass(`[&[href]]:hover:${restText.link}`);
    await expect(getComputedStyle(button).color).toBe(colorOf("text-fg-inverse", "color"));
  },
};

/**
 * The underline offset of the `link` variant comes from the optional
 * `--mz-button-link-underline-offset` (2px by default, as before).
 */
export const LinkUnderlineOffsetToken: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      <Button {...args} variant="link">
        Default offset
      </Button>
      <div className="contents" style={{ "--mz-button-link-underline-offset": "0.25rem" } as CSSProperties}>
        <Button {...args} variant="link">
          Themed offset
        </Button>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const rem = rootFontSize();
    const style = (name: string) => getComputedStyle(canvas.getByRole("button", { name }));
    await expect(style("Default offset").textUnderlineOffset).toBe("2px");
    await expect(Number.parseFloat(style("Themed offset").textUnderlineOffset)).toBeCloseTo(0.25 * rem, 1);
  },
};

/**
 * A button that changes variant at a breakpoint: render two buttons, one per variant, and show
 * one at a time with `md:hidden` and `hidden md:inline-flex`. The hidden one leaves the
 * accessibility tree and the Tab order (`display: none`), so only one is announced.
 */
export const VariantByBreakpoint: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      <Button {...args} variant="link" className="md:hidden">
        Clear filters
      </Button>
      <Button {...args} variant="secondary" className="hidden md:inline-flex">
        Clear filters
      </Button>
    </div>
  ),
  play: async ({ canvas }) => {
    const wide = window.matchMedia("(min-width: 48rem)").matches;
    const button = canvas.getByRole("button", { name: "Clear filters" });
    await expect(canvas.getAllByRole("button", { name: "Clear filters" })).toHaveLength(1);
    await expect(button).toHaveClass(wide ? "hidden" : "md:hidden");
    await expect(getComputedStyle(button).display).not.toBe("none");
  },
};

/**
 * `surface="inverse"` on a dark bar: borders and the link text use `fg-inverse`, and there is
 * no shadow, even when the theme gives the other buttons one.
 */
export const InverseSurface: Story = {
  render: (args) => (
    <div
      className="flex items-center gap-3 rounded-lg bg-inverse p-3 text-fg-inverse"
      style={
        {
          "--mz-button-filled-border-width": "3px",
          "--mz-button-shadow": "4px 4px 0 var(--mz-color-fg-default)",
        } as CSSProperties
      }
    >
      <span className="text-sm">3 selected</span>
      <Button {...args} surface="inverse" variant="link">
        Clear selection
      </Button>
      <Button {...args} surface="inverse" variant="accent">
        Apply
      </Button>
      <Button {...args} surface="inverse" variant="secondary">
        Remove
      </Button>
    </div>
  ),
  play: async ({ canvas }) => {
    const style = (name: string) => getComputedStyle(canvas.getByRole("button", { name }));
    const inverse = colorOf("text-fg-inverse", "color");
    await expect(style("Clear selection").color).toBe(inverse);
    await expect(style("Apply").borderTopWidth).toBe("3px");
    await expect(style("Apply").borderTopColor).toBe(inverse);
    await expect(style("Remove").borderTopColor).toBe(inverse);
    for (const name of ["Clear selection", "Apply", "Remove"]) {
      await expect(style(name).boxShadow).toMatch(/rgba\(0, 0, 0, 0\) 0px 0px 0px 0px|none/);
    }
  },
};

/** The inverse surface in dark mode, where `bg-inverse` is light and `fg-inverse` dark. */
export const InverseSurfaceDark: Story = {
  ...InverseSurface,
  globals: { theme: "dark" },
  play: async (context) => {
    await expect(document.documentElement.dataset.theme).toBe("dark");
    await InverseSurface.play?.(context);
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
