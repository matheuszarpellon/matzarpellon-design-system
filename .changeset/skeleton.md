---
"@matzarpellon/ui": minor
---

Adiciona o `Skeleton`, que mostra o layout enquanto o conteúdo carrega.

- Formas `text` (uma linha de texto, na largura toda), `rect` (bloco, como imagem ou cartão) e `circle` (avatar), pela prop `shape`. As dimensões se ajustam por `className` (por exemplo `w-1/2`, `h-8` ou `size-12`), que vence os tamanhos padrão da forma.
- Pulsa devagar, no ritmo dos tokens de motion, e fica parado quando o usuário pede "reduzir movimento".
- Fica sempre oculto para leitores de tela (`aria-hidden`). Para anunciar o carregamento, marque a região com `aria-busy="true"` e coloque nela um texto visualmente oculto, como `<span className="sr-only">Carregando…</span>`.
