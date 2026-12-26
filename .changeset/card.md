---
"@matzarpellon/ui": minor
---

Adiciona o `Card`.

- É composto (`Card.Root`, `Card.Header`, `Card.Title`, `Card.Description`, `Card.Body`, `Card.Footer`). Toda parte é opcional e pode aparecer em qualquer ordem: o `Card.Root` cuida do padding e do espaço entre as partes.
- Tem as variantes `outlined` (padrão, borda sobre a superfície) e `elevated` (sombra sobre a superfície elevada), nos modos claro e escuro.
- O `Card.Title` é um `<h3>` por padrão. Use a prop `render` para escolher o nível de heading certo para a página, por exemplo `render={<h2 />}`, ou `render={<div />}` quando o título não deve ser um heading. Todas as partes aceitam `render`, como `<Card.Root render={<article />}>`.
- Como usa o `useRender` da Base UI, o arquivo declara `"use client"`.
