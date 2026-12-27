# 0028. Tokens de forma do tema: borda, anel de foco, fonte de título, pesos e raios

- Status: Aceito
- Data: 2026-12-27
- Amplia: [0003](0003-design-tokens.md), [0014](0014-typography-and-scale.md)

## Contexto

A Capivara Cósmica vai trocar os próprios componentes pelos do MatZarpellon sem mudar o visual aprovado (issue #53). O visual dela tem bordas de 3px, um anel de foco de 3px a 3px de distância, uma fonte de título de um peso só, pesos 800 e 900 e raios de 12 a 20px. O tema só alcançava cores, raio, fonte de corpo e o peso do botão: espessura de borda, largura do anel de foco e fonte dos títulos estavam fixas nas classes dos componentes (`border`, `outline-2`, `outline-offset-2`), e as escalas de peso e raio paravam em `bold` e `xl`. Reproduzir esse visual exigiria `className` em cada uso, o que vai contra a ideia de tema do [ADR 0003](0003-design-tokens.md).

As issues #54, #56, #57, #58 e #59 pedem os tokens que faltam.

## Decisão

1. **Espessura de borda (#54): três tokens semânticos**, todos com 1px:
   - `border.width.default`: o contorno de uma superfície fechada (`Card` com contorno, `Dialog`, `AlertDialog`, `Drawer`, `Popover`, as listas do `Select`, do `Combobox` e do `DropdownMenu`, `Alert`, `Toast`).
   - `border.width.divider`: as linhas que separam itens ou regiões (linhas da `Table`, itens do `Accordion`, a linha das `Tabs`, `Separator`, as bordas da `Sidebar`, da `BottomNav` e da `ActionBar`).
   - `border.width.control`: a borda dos controles interativos (`Input`, `Textarea`, `Select`, `Combobox`, `NativeSelect`, `FileInput`, `Checkbox`, `Radio`, `Switch`, as variantes do `Button` com borda e o `ToggleGroup`).

   Três e não dois: um tema de bordas grossas engrossa contornos e controles, mas costuma querer as divisórias de tabela e de lista mais finas, como o `--mz-card-border-color` ([ADR 0025](0025-component-tokens.md)) já separa a cor do contorno do card da cor das divisórias. Um token por componente seria granular demais: o tema precisaria de dezenas de sobrescritas para uma mudança só.

2. **Anel de foco (#58):** `focus.ring.width` e `focus.ring.offset`, 2px cada, lidos pelo `focusRing` compartilhado e pelas variantes `has-focus-visible` dos controles que envolvem o elemento focável.

3. **Fonte de título (#56):** `font.family.display`, com padrão `{font.family.sans}`, exposto como `--font-display` no `@theme` (utility `font-display`) e usado pelos títulos do `Dialog`, `AlertDialog`, `Drawer`, `Card`, `Popover`, `Alert` e `Toast`. O peso dos títulos não ganha token: para fontes de um peso só, o guia de Tema recomenda `font-synthesis-weight: none`, que evita o negrito falso sem mais um token.

4. **Pesos (#57):** `font.weight.extrabold` (800) e `font.weight.black` (900), no `@theme`. Nenhum componente os usa por padrão; existem para o tema apontar `--mz-button-font-weight` e outros pesos para eles.

5. **Raios (#59):** `radius.2xl` (1rem) e `radius.3xl` (1.5rem), com os mesmos valores do tema padrão do Tailwind, para que `rounded-2xl` e `rounded-3xl` não mudem em quem já os usa. E três tokens de componente, pela regra do ADR 0025 (o tema precisa mudar um componente sem mudar o semântico que outros também usam):
   - `--mz-button-radius` → `{radius.md}` (o `Button`, o `IconButton` e o `Link` com cara de botão; os campos também usam `radius.md`);
   - `--mz-card-radius` → `{radius.lg}` (o `Card`; popovers e menus também usam `radius.lg`);
   - `--mz-dialog-radius` → `{radius.lg}` (o `Dialog` e o `AlertDialog`).

6. Os tokens de espessura e de foco não têm namespace no Tailwind 4, então não entram no `@theme`. Os componentes os leem pela forma com variável, com a dica `length:` quando a utility também aceita cor: `border-(length:--mz-border-width-control)`, `border-b-(length:--mz-border-width-divider)`, `outline-(length:--mz-focus-ring-width)`, `outline-offset-(--mz-focus-ring-offset)`. O `tailwind-merge` reconhece essas formas, então o `className` de quem usa continua vencendo (`border-0`, `rounded-full`).

7. Todo token novo reproduz o visual anterior: nenhum componente muda para quem não sobrescreve.

## Consequências

- O ADR 0003 ganha a categoria de espessura de borda e a de anel de foco, além das sete da v1.
- A escala de pesos vai de `regular` a `black`, e a de raios de `none` a `3xl`, além de `full`.
- O botão do `Switch` passa a ter a altura interna da trilha (`h-full aspect-square`), em vez de um tamanho fixo: com uma borda mais grossa, ele encolhe e continua dentro da trilha, e o deslocamento (largura menos altura da trilha) não muda. Com 1px, os tamanhos são os de antes (14px e 20px).
- O `Checkbox` e o `Radio` têm 16px com a borda incluída. Com bordas de 3px, sobra pouco espaço para o ícone; o tema que engrossa os controles confere esses dois.
- Com bordas grossas, o anel de 2px pode sumir ao lado delas: o tema engrossa e afasta o anel junto (a página de tokens Bordas e foco mostra o exemplo).
- Os tokens de componente de raio são declarados de novo em cada bloco de modo, como todo token de componente (ADR 0025): o tema os define no `:root` e nos seletores de modo, ou numa classe dentro do elemento com `data-theme`.
- A lista de tokens de componente continua crescendo só a pedido de um tema real.
