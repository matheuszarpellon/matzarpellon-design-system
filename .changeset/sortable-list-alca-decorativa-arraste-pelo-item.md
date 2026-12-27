---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": minor
---

`SortableList`: alça decorativa, arraste pelo item inteiro e botões de mover, espaço e opacidade por token (#90).

- `SortableList.Handle` ganha `decorative`: um `<span>` com `aria-hidden`, fora do Tab e sem fundo no hover, que só arrasta com o mouse e com o dedo. Use em itens com `SortableList.MoveButtons`, que continuam sendo o caminho do teclado e do leitor de tela. E ganha `size="slim"`, uma faixa de 24px de largura com a altura da linha do item.
- `SortableList.Root` ganha `dragFrom` (`"handle"` por padrão ou `"item"`): com `"item"`, o item inteiro arrasta, o mouse depois de andar alguns pixels e o dedo depois de segurar por `touchDelay`. Botões, links e campos de dentro do item continuam com o próprio comportamento.
- `SortableList.MoveButtons` ganha `stretch`: os dois botões viram itens da linha flex em volta, com `flex-1`, e dividem a largura com o que mais estiver nela (por exemplo uma lixeira).
- Tokens novos no `@matzarpellon/tokens`: `--mz-sortable-list-dragging-opacity` (`0.6`) e `--mz-sortable-list-move-button-disabled-opacity` (`0.5`).
- Tokens opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)), sem valor no `tokens.css` e listados no `tokens.json` com o valor da reserva, lidos com o valor de antes quando não estão definidos: `--mz-sortable-list-list-gap` e `--mz-sortable-list-grid-gap` (o `gap-2` e o `gap-3`), `--mz-sortable-list-handle-color` (`--mz-color-fg-muted`), `--mz-sortable-list-move-button-radius`, `-shadow`, `-active-shadow` e `-active-translate` (os tokens do `Button`) e `--mz-sortable-list-move-button-border-width` (`--mz-border-width-control`, só nas variantes com contorno). Assim os botões de mover continuam seguindo os tokens do `Button` até num tema aplicado só numa área da página.

Nada muda no visual nem no comportamento enquanto o tema não define os tokens e as props novas não são usadas.
