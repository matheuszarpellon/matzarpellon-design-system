---
"@matzarpellon/ui": minor
---

Adiciona as `Tabs`, compostas por `Tabs.Root`, `Tabs.List`, `Tabs.Tab`, `Tabs.Indicator` e `Tabs.Panel`, sobre a Base UI.

- Só na orientação horizontal. As setas esquerda e direita movem o foco entre as abas (voltando ao início no fim), Home e End vão para a primeira e a última, Enter ou Espaço ativam a aba focada e Tab leva ao painel ativo.
- Abas desabilitadas (`disabled`) não podem ser ativadas e são puladas pelas setas, mas continuam visíveis para o leitor de tela (com `aria-disabled`).
- Os papéis `tablist`, `tab` e `tabpanel` e o estado selecionado são anunciados, e cada painel recebe o nome da sua aba. Dê um `aria-label` ao `Tabs.List` quando houver mais de um conjunto de abas na página.
- Funciona controlado (`value` + `onValueChange`) e não controlado (`defaultValue`).
- O `Tabs.Indicator`, opcional, fica dentro do `Tabs.List` e desliza até a aba ativa com uma transição curta, que é desligada com "reduzir movimento".
