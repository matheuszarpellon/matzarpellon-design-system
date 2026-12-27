---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": minor
---

`Button`: entrelinha por tamanho, cor do texto no hover como link e distância do sublinhado do `link` (#104).

- Tokens opcionais `--mz-button-line-height-<tamanho>` (`sm`, `md`, `touch`, `lg`, `xl`), com reserva na entrelinha do passo de texto de cada tamanho (`--mz-font-line-height-sm` até o `touch`, `--mz-font-line-height-base` no `lg` e no `xl`). Valem também para o `IconButton` e o `Link` com cara de botão.
- Token opcional `--mz-button-link-underline-offset` (reserva `2px`, como antes) na variante `link`.
- Um botão renderizado como link (`render={<a href />}`, e o `Link` com `variant="button"`) mantém no hover a cor do texto da variante, então uma regra da página como `a:hover { color: … }` não o pinta mais. Num `<button>` nada muda. Quem troca a cor do texto pela `className` passa também `[&[href]]:hover:text-…`, que substitui a da variante. A página atual da `Pagination` com `getHref` já faz isso.
- A documentação do `Button` mostra como cobrir mais alturas que os cinco tamanhos (o `--mz-button-height-<tamanho>` numa classe de uma área) e como trocar a variante numa largura de tela (dois botões com `md:hidden` e `hidden md:inline-flex`).
