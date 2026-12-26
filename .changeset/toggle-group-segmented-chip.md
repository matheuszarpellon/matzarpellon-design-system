---
"@matzarpellon/ui": minor
---

ToggleGroup ganha duas variantes novas (issues #42 e #43):

- `variant="segmented"`: controle segmentado, com os itens de mesma largura sobre um trilho neutro (`bg-muted`) e o item escolhido em superfície elevada com sombra (`shadow-sm`). Para duas a quatro opções exclusivas; com `className="w-full"` o trilho ocupa a largura do contêiner.
- `variant="chip"`: pílulas que quebram em várias linhas, com o item escolhido em fundo e borda na cor primária (`primary-subtle` e `primary-text`). Funciona com seleção única e com `multiple`.

A variante padrão continua `outline`, sem mudança visual.
