# @matzarpellon/tokens

## 0.4.1

### Patch Changes

- 851ba2f: Alturas de linha exatas e raio cheio infinito, como no Tailwind (#71).
  
  - `--mz-font-line-height-*` sai no CSS como a divisão exata, `calc(altura / tamanho)` (por exemplo `calc(1 / 0.75)` no `xs`), em vez do decimal arredondado (`1.3333333333333333`). Com o decimal, uma linha de 12px dava 15,99999px, o navegador arredondava para baixo e uma página com muitas linhas ficava mais baixa do que com a escala do próprio Tailwind: só importar o `styles.css` mudava o layout de quem já usava os padrões dele. O `tokens.json` continua com a proporção em número.
  - `--mz-radius-full` passa de `9999px` para `calc(infinity * 1px)`, o mesmo do `rounded-full` do Tailwind.

## 0.4.0

### Minor Changes

- b750396: Cores de destaque da marca (#60, [ADR 0029](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0029-accent-colors.md)).
  
  - Tokens semânticos `--mz-color-accent-*`, `--mz-color-accent-2-*` e `--mz-color-accent-3-*` (`default`, `hover`, `fg`, `subtle` e `text`, nas utilities `bg-accent`, `text-accent-fg`, `bg-accent-2-subtle`…), com valor claro e escuro que passa WCAG AA. O tema padrão traz violeta, verde-azulado e rosa; os primitivos ganham `violet`, `teal` e `pink`.
  - `Button`, `IconButton` e `Link` com `variant="button"`: variantes `accent`, `accent-2` e `accent-3`.
  - `Badge`: tons `accent`, `accent-2`, `accent-3` e `primary`, sólido e suave.
  - `ToggleGroup`: prop `tone` no `Root` (`primary`, `accent`, `accent-2`, `accent-3` ou `inverse`) para a cor do item pressionado. `inverse` deixa o item escolhido com o fundo na cor do texto e o texto claro. Sem a prop, nada muda. A lista de tons é exportada como `toggleGroupTones`.
- 64abd45: Adiciona os tokens de espessura de borda `--mz-border-width-default` (contorno de superfícies: Card, Dialog, AlertDialog, Drawer, Popover, listas do Select, Combobox e DropdownMenu, Alert, Toast), `--mz-border-width-divider` (linhas da Table, do Accordion e das Tabs, Separator, bordas da Sidebar, BottomNav e ActionBar) e `--mz-border-width-control` (Input, Textarea, Select, Combobox, NativeSelect, FileInput, Checkbox, Radio, Switch, Button com borda e ToggleGroup), todos com 1px. Todo componente com borda passa a ler um deles, então um tema engrossa as bordas sem `className` em cada uso. O botão do Switch acompanha a espessura da borda e continua dentro da trilha. Nada muda visualmente enquanto o tema não os sobrescreve.
- 97c3f2f: Sombra e estado pressionado do `Button` e do `Card` por tokens de componente (#55).
  
  - `--mz-button-shadow`, `--mz-button-active-shadow` e `--mz-button-active-translate`: sombra em repouso, sombra enquanto é apertado e deslocamento enquanto é apertado do `Button`, do `IconButton` e do `Link` com cara de botão. Um botão desabilitado ou carregando não se mexe.
  - `--mz-card-shadow`, `--mz-card-active-shadow` e `--mz-card-active-translate`: sombra do `Card` com contorno e estado pressionado do `Card` usado como link (`render={<a href="…" />}`).
  
  Por padrão os seis não têm efeito (sombra transparente e `0px`), então nada muda no visual. O movimento ao apertar é instantâneo, sem transição.
- aeb6bca: Adiciona `--mz-focus-ring-width` e `--mz-focus-ring-offset` (2px cada), lidos pelo anel de foco de todos os componentes focáveis. Um tema com bordas mais grossas pode engrossar e afastar o anel para ele continuar visível. Nada muda visualmente enquanto o tema não os sobrescreve.
- 08c5c81: Adiciona a fonte de título `--mz-font-family-display`, com a utility `font-display`. O padrão aponta para `--mz-font-family-sans`, então nada muda visualmente. Os títulos do `Dialog`, `AlertDialog`, `Drawer`, `Card`, `Popover`, `Alert` e `Toast` passam a usá-la, e um tema dá a eles uma fonte própria sobrescrevendo só esse token. O guia de Tema explica como evitar o negrito falso em fontes de um peso só (`font-synthesis-weight: none`).
- abdedcc: Adiciona os pesos `--mz-font-weight-extrabold` (800) e `--mz-font-weight-black` (900), com as utilities `font-extrabold` e `font-black`. Um tema pode apontar `--mz-button-font-weight` e outros pesos para eles. Nenhum componente muda de peso.
- 0d48d3b: Adiciona os raios `--mz-radius-2xl` (16px) e `--mz-radius-3xl` (24px), com os mesmos valores das utilities `rounded-2xl` e `rounded-3xl` do Tailwind, e os tokens de componente `--mz-button-radius` (padrão `--mz-radius-md`), `--mz-card-radius` (padrão `--mz-radius-lg`) e `--mz-dialog-radius` (padrão `--mz-radius-lg`). O `Button`, o `IconButton`, o `Link` com cara de botão, o `Card`, o `Dialog` e o `AlertDialog` passam a ler esses tokens, então um tema arredonda cada um sem mexer nos outros. Nada muda visualmente enquanto o tema não os sobrescreve.

## 0.3.0

### Minor Changes

- da41702: Adiciona os tokens de **preenchimento gráfico** `--mz-color-fill-*` (`primary`, `neutral`, `info`, `success`, `warning` e `danger`, nas utilities `bg-fill-*`), com valor claro e escuro. Cada um tem contraste de pelo menos 3:1 contra o `bg-muted` e as superfícies, nos dois modos. Os primitivos ganham `sky.400`, `sky.700`, `red.400`, `green.400` e `amber.700`.
  
  O `Progress` passa a usar esses tokens na barra simples e nas partes do modo empilhado. Corrige o contraste da barra simples no modo escuro, que estava em 2,88:1, e deixa `primary` e `info` com cores diferentes.

## 0.2.0

### Minor Changes

- 592e3bb: Badge: novo tamanho `xs` (texto de 11px semibold, padding de 3px × 8px, altura dada pela linha do texto) e a prop `inline`, que alinha o badge na linha de base do texto ao redor, para usar no meio de uma frase ou de uma célula de tabela. Sem `inline`, o badge continua centralizado na linha, como antes.
  
  Tokens: novo tamanho `2xs` na escala tipográfica (`--mz-font-size-2xs`, 11px, com `--mz-font-line-height-2xs`, 12px), exposto como a utility `text-2xs`.
- c9d4451: `Button`: novas variantes `primary-outline` (borda e texto na cor primária) e `danger-outline` (borda e texto na cor de perigo), com fundo da superfície e hover tingido com `primary-subtle` / `danger-subtle`. Os pares passam no contraste WCAG AA nos modos claro e escuro.
  
  `Button`: novos tamanhos `touch` (44px, o `md` com a altura mínima de área de toque) e `xl` (52px). O `lg` continua com 48px. O `IconButton` e o `Link` com `variant="button"` ganham as mesmas variantes e tamanhos.
  
  `@matzarpellon/tokens`: primeiro token de componente, `--mz-button-font-weight` (padrão `var(--mz-font-weight-medium)`, sem mudança visual). Para deixar todos os botões em semibold, sobrescreva no CSS do projeto: `:root { --mz-button-font-weight: var(--mz-font-weight-semibold); }`. Os tokens de componente ficam em `packages/tokens/src/component/`.
- 655b869: `Card`: nova prop `padding` (`none`, `sm`, `md` ou `lg`; o padrão `md` é o espaçamento de antes). `padding="none"` tira o padding e o espaço entre as partes, para conteúdo que vai até a borda (uma tabela, uma lista) ou para espaçamentos que mudam por tamanho de tela, definidos por `className`.
  
  Novo token de componente `--mz-card-border-color`, a cor da borda do `Card` com contorno. O padrão é `var(--mz-color-border-default)`, então nada muda visualmente; um tema pode sobrescrevê-lo para dar aos cards uma borda mais forte que as divisórias de dentro. Os tokens de componente são declarados de novo em cada bloco de modo do `tokens.css` e não viram utility do Tailwind (ADR 0025).

### Patch Changes

- a59691c: As alturas de linha `--mz-font-line-height-*` agora são proporções sem unidade (as mesmas do Tailwind) em vez de `rem` fixo. Com `text-xs` a `text-3xl` o resultado é o mesmo, mas a altura de linha passa a acompanhar a fonte num texto com tamanho arbitrário (`text-[15px]`) ou dentro de um elemento com outro tamanho. Quem sobrescreve esses tokens num tema deve usar números sem unidade.

## 0.1.0

### Minor Changes

- 2d63f1b: Adiciona o `Field` e o `Input`.
  
  - `Field` é composto (`Field.Root`, `Field.Label`, `Field.Description`, `Field.Error`) e liga sozinho rótulo, texto de ajuda e mensagem de erro ao controle, sem `id` manual. `required`, `invalid` e `disabled` são marcados uma vez no `Field.Root` e chegam ao controle, ao rótulo (indicador de obrigatório, trocável pela prop `requiredIndicator`) e ao leitor de tela.
  - `Input` tem os tamanhos `sm`, `md` e `lg`, com as mesmas alturas do `Button`, adornos antes e depois (`startAdornment` e `endAdornment`, ícone ou texto) e os estados hover, foco, inválido, desabilitado e somente leitura. Funciona controlado e não controlado e envia o valor num `form` nativo.
  - Os estados visuais do `Input` ficam numa definição compartilhada, que os próximos controles de formulário vão reaproveitar.
  - Novos tokens semânticos de cor `color.border.hover` (borda de controle no hover) e `color.border.danger` (borda de controle inválido), com valor claro e escuro e contraste de 3:1 verificado. Utilities: `border-border-hover` e `border-border-danger`.
- 0bd648a: Adiciona o token semântico `color.bg.scrim` (`--mz-color-bg-scrim`, utility `bg-scrim`): uma camada escura e translúcida nos dois modos, para o fundo de overlays modais como o `Dialog`. Os valores vêm dos novos primitivos `color.black-alpha.50` e `color.black-alpha.70`.
