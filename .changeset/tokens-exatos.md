---
"@matzarpellon/tokens": patch
---

Alturas de linha exatas e raio cheio infinito, como no Tailwind (#71).

- `--mz-font-line-height-*` sai no CSS como a divisão exata, `calc(altura / tamanho)` (por exemplo `calc(1 / 0.75)` no `xs`), em vez do decimal arredondado (`1.3333333333333333`). Com o decimal, uma linha de 12px dava 15,99999px, o navegador arredondava para baixo e uma página com muitas linhas ficava mais baixa do que com a escala do próprio Tailwind: só importar o `styles.css` mudava o layout de quem já usava os padrões dele. O `tokens.json` continua com a proporção em número.
- `--mz-radius-full` passa de `9999px` para `calc(infinity * 1px)`, o mesmo do `rounded-full` do Tailwind.
