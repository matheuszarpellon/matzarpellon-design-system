---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": minor
---

`Progress` ganha os tokens opcionais da espessura de cada tamanho, `--mz-progress-height-sm`, `-md`, `-lg` e `-xl` ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)), por exemplo para uma barra de 22px no `xl`. Eles não vêm no `tokens.css`: sem eles, o `Progress` usa a espessura de antes (4px, 8px, 12px e 20px, a partir do `--mz-spacing-base`), lida no próprio elemento. Nada muda sem o tema.

`SortableList` ganha os tokens opcionais do tamanho da alça: `--mz-sortable-list-handle-size-sm`, `-md` e `-touch` (o lado do quadrado: 32px, 40px e 44px) e `--mz-sortable-list-handle-width-slim` (a largura da faixa, 24px), por exemplo para uma alça de 20px, e `--mz-sortable-list-handle-icon-width` e `--mz-sortable-list-handle-icon-height`, a largura e a altura do ícone dentro dela (16px no `sm`, 20px nos outros), para um ícone que não é quadrado. Também opcionais e fora do `tokens.css`: sem eles, a alça usa o tamanho de antes, lido nela mesma. Nada muda sem o tema.
