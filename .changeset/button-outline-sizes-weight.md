---
"@matzarpellon/ui": minor
"@matzarpellon/tokens": minor
---

`Button`: novas variantes `primary-outline` (borda e texto na cor primária) e `danger-outline` (borda e texto na cor de perigo), com fundo da superfície e hover tingido com `primary-subtle` / `danger-subtle`. Os pares passam no contraste WCAG AA nos modos claro e escuro.

`Button`: novos tamanhos `touch` (44px, o `md` com a altura mínima de área de toque) e `xl` (52px). O `lg` continua com 48px. O `IconButton` e o `Link` com `variant="button"` ganham as mesmas variantes e tamanhos.

`@matzarpellon/tokens`: primeiro token de componente, `--mz-button-font-weight` (padrão `var(--mz-font-weight-medium)`, sem mudança visual). Para deixar todos os botões em semibold, sobrescreva no CSS do projeto: `:root { --mz-button-font-weight: var(--mz-font-weight-semibold); }`. Os tokens de componente ficam em `packages/tokens/src/component/`.
