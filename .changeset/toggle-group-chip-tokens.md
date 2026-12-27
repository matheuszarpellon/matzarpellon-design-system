---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": minor
---

ToggleGroup `chip`: raio, altura, peso e borda por token, e largura mínima por prop (#82).

- Tokens de componente novos: `--mz-toggle-group-chip-radius` (`var(--mz-radius-full)`), `--mz-toggle-group-chip-min-height` (`0px`, a altura continua a do tamanho), `--mz-toggle-group-chip-font-weight` (`var(--mz-font-weight-medium)`) e `--mz-toggle-group-chip-border-color` (`var(--mz-color-border-strong)`, a borda do chip que não está apertado).
- Prop `itemMinWidth` no `ToggleGroup.Root`: largura mínima de todos os itens, em qualquer variante (por exemplo `"3.25rem"`). O `style` de cada item continua vencendo.

Com os valores padrão, nada muda no visual.
