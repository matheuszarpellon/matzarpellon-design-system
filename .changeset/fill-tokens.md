---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": patch
---

Adiciona os tokens de **preenchimento gráfico** `--mz-color-fill-*` (`primary`, `neutral`, `info`, `success`, `warning` e `danger`, nas utilities `bg-fill-*`), com valor claro e escuro. Cada um tem contraste de pelo menos 3:1 contra o `bg-muted` e as superfícies, nos dois modos. Os primitivos ganham `sky.400`, `sky.700`, `red.400`, `green.400` e `amber.700`.

O `Progress` passa a usar esses tokens na barra simples e nas partes do modo empilhado. Corrige o contraste da barra simples no modo escuro, que estava em 2,88:1, e deixa `primary` e `info` com cores diferentes.
