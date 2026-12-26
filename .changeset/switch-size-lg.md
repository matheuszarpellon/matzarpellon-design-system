---
"@matzarpellon/ui": minor
---

O `Switch` ganha a prop `size` (`"md"` | `"lg"`). O `md` é o tamanho de antes e continua sendo o padrão, sem mudança visual. O `lg` tem trilho de 26×44px e polegar de 20px, para telas de toque, e dispensa ajustes com seletores como `[&>span]` no `className`.

Os dois tamanhos ganham uma área de toque invisível, centrada no trilho, sem mudar o tamanho visível nem o layout: 44px de altura no `lg` e 24px no `md` (mínimo do critério 2.5.8 da WCAG 2.2). A transição do polegar agora some também quando o usuário prefere movimento reduzido.
