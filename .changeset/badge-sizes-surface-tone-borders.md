---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": minor
---

`Badge`: tamanhos por tokens de componente, o tom `surface` e borda por tom (#105).

- Tamanhos: `--mz-badge-<tamanho>-font-size`, `--mz-badge-<tamanho>-line-height` e `--mz-badge-<tamanho>-padding-x` em `xs`, `sm`, `md` e `lg`, `--mz-badge-<tamanho>-height` em `sm`, `md` e `lg` e `--mz-badge-xs-padding-y` no `xs`, que não tem altura fixa. Definidos dentro de um `@media`, fazem os selos crescerem a partir de um ponto de quebra, por exemplo no `md`.
- Tom `surface`: fundo da superfície (`--mz-color-bg-surface`), texto e borda na tinta (`--mz-color-fg-default`), com borda por padrão (`--mz-border-width-default`) nas três variantes; o `dashed` deixa a borda tracejada. Para selos brancos sobre uma foto ou uma área colorida. A borda muda com `--mz-badge-surface-border-color` e `--mz-badge-surface-border-width`.
- Borda por tom: `--mz-badge-<tom>-border-color` e `--mz-badge-<tom>-border-width` em cada um dos outros tons, no sólido e no suave, para contornar um tom só (por exemplo o `danger` com borda vermelha). Sem valor, voltam para `--mz-badge-border-color` e `--mz-badge-border-width`. O `dashed` continua com `--mz-badge-dashed-border-width` e a borda na cor do texto do tom.

Todos são opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)): não vêm no `tokens.css`, e o componente os lê com o valor de antes como reserva, resolvida no próprio elemento. Sem valor, os tons e tamanhos que já existiam saem iguais. Uma mudança pequena: o tamanho e a entrelinha do texto passam a ler `--mz-font-size-*` e `--mz-font-line-height-*` no próprio selo, então um tema numa classe de uma área que muda esses semânticos agora chega ao `Badge`.
