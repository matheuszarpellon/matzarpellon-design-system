---
"@matzarpellon/ui": minor
---

`Radio.Group` ganha a prop `variant`. Com `variant="card"`, cada opção vira um cartão com borda, clicável em qualquer ponto, que aceita conteúdo mais rico, como uma amostra de cor ou uma descrição. O cartão escolhido mantém a bolinha preenchida (o estado não depende só da cor) e ganha borda, anel e fundo na cor primária, e o anel de foco do teclado fica no cartão inteiro. A disposição dos cartões fica com quem usa, via `className` (por exemplo `grid grid-cols-3`). O padrão `variant="default"` não muda nada. Novo tipo exportado: `RadioVariant`.
