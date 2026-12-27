---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": minor
---

A `Table` e o `ToggleGroup` `chip` ganham tokens opcionais de tamanho do texto, e a `Table`, de recuo das células por `density` (#106). São opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)): não entram no `tokens.css`, e enquanto o tema não os define vale o mesmo de antes.

- Texto da `Table`: `--mz-table-font-size` (`var(--mz-font-size-sm)`) e `--mz-table-line-height` (`var(--mz-font-line-height-sm)`). A legenda continua em `sm`.
- Recuo das células da `Table`, para cada `density` (`default`, `comfortable`, `compact`): `--mz-table-cell-padding-x-<density>` (16px, 12px, 12px), `--mz-table-cell-padding-y-<density>` (12px, 8px, 6px, no `Table.Cell`) e `--mz-table-header-cell-padding-y-<density>` (12px, 10px, 6px, no `Table.HeaderCell`). As reservas seguem a grade (`--mz-spacing-base`), como antes.
- Texto do chip: `--mz-toggle-group-chip-font-size-sm`, `-md` (`var(--mz-font-size-sm)`) e `-lg` (`var(--mz-font-size-base)`). A altura de linha continua a do tamanho semântico.
- Os tokens do chip são lidos em cada item, então um grupo só pode ter raio, borda ou texto próprios com os tokens no `className` do `ToggleGroup.Root` dele. A story `ChipPerGroupTokens` mostra como.
