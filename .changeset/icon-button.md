---
"@matzarpellon/ui": minor
---

Adiciona o `IconButton`, para ações só com ícone.

- O rótulo acessível é obrigatório no tipo: a prop `label` (texto) é exigida pelo TypeScript e vira o nome anunciado pelo leitor de tela, para que nenhum botão só com ícone fique mudo. Um `aria-label` não substitui o `label`.
- Reaproveita o `Button`: mesmas variantes (`primary`, `secondary`, `ghost`, `danger`) e tamanhos (`sm`, `md`, `lg`), em formato quadrado, com a largura igual à altura do `Button` de cada tamanho.
- Aceita `loading` (com `loadingLabel`), `disabled` e `focusableWhenDisabled` como o `Button`.
- O ícone vai em `children` ou na prop `icon`. Funciona com o `lucide-react`, com outra biblioteca ou com um `<svg>` qualquer, com o tamanho ajustado ao `size` e escondido do leitor de tela.
