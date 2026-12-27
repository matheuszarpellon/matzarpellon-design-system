---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": minor
---

ToggleGroup `chip`: raio, altura, peso e borda por token, e largura mínima por prop (#82).

- Tokens de componente novos: `--mz-toggle-group-chip-radius` (`var(--mz-radius-full)`), `--mz-toggle-group-chip-min-height` (`0px`, a altura continua a do tamanho), `--mz-toggle-group-chip-font-weight` (`var(--mz-font-weight-medium)`) e `--mz-toggle-group-chip-border-color` (`var(--mz-color-border-strong)`, a borda do chip que não está apertado).
- O raio, o peso e a cor da borda apontam para um token semântico, então são opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)): não vêm no `tokens.css`, e o chip os lê com o valor de antes como reserva, resolvida no próprio elemento. O `--mz-toggle-group-chip-min-height` (`0px`) é declarado.
- Prop `itemMinWidth` no `ToggleGroup.Root`: largura mínima de todos os itens, em qualquer variante (por exemplo `"3.25rem"`). O `style` de cada item continua vencendo.

Com os valores padrão, nada muda no visual.
