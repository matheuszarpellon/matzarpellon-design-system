---
"@matzarpellon/ui": minor
---

Adiciona a **SortableList**, lista reordenável ([ADR 0031](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0031-sortable-list.md)):

- Composta (`Root`, `Item`, `Handle`, `MoveButtons`), em linha (`layout="list"`) ou em grade (`layout="grid"`).
- Controlada: `value` com os ids na ordem e `onValueChange(value, details)` a cada mudança; `onValueCommitted` quando a ordem é final, para gravar.
- Arraste pela alça com o mouse ou com o dedo, que segura por `touchDelay` (250 ms) antes de arrastar, para não brigar com a rolagem. Escape cancela o arraste.
- Teclado: setas, Home e End na alça, e botões de mover em cada item. O foco segue o item e a nova posição é anunciada a leitores de tela.
- Todos os textos lidos por leitor de tela são sobrescritos por props (`getAnnouncement`, `instructions`, `getLabel`, `getPreviousLabel`, `getNextLabel`).
