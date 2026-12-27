# @matzarpellon/tokens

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
