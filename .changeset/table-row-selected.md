---
"@matzarpellon/ui": minor
---

`Table.Row` ganha a prop `selected`, que pinta a linha com o `bg-primary-subtle` e põe `data-selected` no `<tr>`, inclusive na primeira coluna fixa (`stickyFirstColumn`) e sob o ponteiro. A tabela continua sem estado de seleção (ADR 0022): quem usa guarda a seleção e põe um `Checkbox` com `aria-label` em cada linha. A nova story "Row Selection" documenta o padrão completo: caixa por linha, "selecionar todos" no cabeçalho com estado indeterminado e uma `ActionBar` com as ações em lote enquanto houver seleção.
