---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": minor
---

Badge: borda e peso por token, caixa alta e tamanho `lg` (#81).

- Tokens de componente novos: `--mz-badge-border-width` (`0px`) e `--mz-badge-border-color` (`var(--mz-color-fg-default)`), a borda do sólido e do suave; `--mz-badge-dashed-border-width` (`var(--mz-border-width-default)`), o tracejado do `dashed`; `--mz-badge-font-weight` (`var(--mz-font-weight-medium)`) e `--mz-badge-xs-font-weight` (`var(--mz-font-weight-semibold)`), o peso do texto.
- Prop `uppercase` (padrão `false`): mostra o texto em caixa alta sem mudar o que o leitor de tela lê.
- Tamanho `lg`: 28px de altura, texto de 16px e ícone de 16px.
- No `xs`, o padding vertical cede a espessura da borda, então uma borda do tema não muda a altura.

Com os valores padrão, nada muda no visual.
