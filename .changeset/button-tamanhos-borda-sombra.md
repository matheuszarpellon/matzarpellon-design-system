---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": minor
---

`Button`, `IconButton` e `Link` com cara de botão: borda nas variantes cheias, tamanhos e sombra por tamanho pelo tema, a variante `link` e a superfície inversa (#75). Nada muda para quem não sobrescreve os tokens novos.

- **Tokens opcionais** ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)): não vêm declarados no `tokens.css`, e o botão usa o valor de antes como reserva. Por tamanho (`sm`, `md`, `touch`, `lg`, `xl`): `--mz-button-height-<tamanho>`, `--mz-button-padding-x-<tamanho>`, `--mz-button-font-size-<tamanho>`, `--mz-button-radius-<tamanho>` (cai em `--mz-button-radius`) e `--mz-button-shadow-<tamanho>` (cai em `--mz-button-shadow`). De hover: `--mz-button-secondary-hover-bg`, `--mz-button-ghost-hover-bg`, `--mz-button-primary-outline-hover-bg` e `--mz-button-danger-outline-hover-bg`. E `--mz-button-filled-border-color`, `--mz-button-link-color`, `--mz-button-link-font-weight`, `--mz-button-inverse-border-color` e `--mz-button-inverse-link-color`. O lado do `IconButton` acompanha `--mz-button-height-<tamanho>`.
- **Tokens declarados**: `--mz-button-filled-border-width` (`0px`, a borda das variantes cheias), `--mz-button-disabled-opacity` (`0.5`), `--mz-button-link-padding-x` (`0px`), `--mz-button-link-hover-decoration-thickness` (`2px`) e `--mz-button-inverse-shadow` (sombra transparente).
- **Variante `link`**: um botão de texto sublinhado ("Cancelar", "Limpar seleção"), com a altura do tamanho e sem fundo, borda, sombra nem padding.
- **Prop `surface`** (`"default"` | `"inverse"`, no `Link` é `buttonSurface`): para o botão numa barra escura, com as bordas e o texto do `link` em `--mz-color-fg-inverse` e sem sombra.
- O `@matzarpellon/tokens` passa a aceitar tokens de componente opcionais (`$extensions["com.matzarpellon"].optional`), que ficam só no `tokens.json`.
