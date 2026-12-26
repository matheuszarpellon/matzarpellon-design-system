---
"@matzarpellon/ui": minor
---

Adiciona o `DropdownMenu`, um menu de ações aberto por um botão.

- Componente composto: `DropdownMenu.Root`, `DropdownMenu.Trigger` (use `render` para envolver um `Button`), `DropdownMenu.Content` (aceita `side`, `align`, `sideOffset` e as opções de colisão), `DropdownMenu.Item`, `DropdownMenu.Group`, `DropdownMenu.GroupLabel`, `DropdownMenu.Separator` e `DropdownMenu.Shortcut`. Não tem submenus na v1.
- Enter, Espaço e seta para baixo abrem o menu pelo gatilho, as setas (e Home, End e a digitação do rótulo) navegam entre os itens, Enter aciona o item e Esc fecha e devolve o foco ao gatilho.
- `DropdownMenu.Item` aceita `onClick`, `icon` (qualquer ícone, escondido dos leitores de tela), `disabled` (o item continua visível e anunciado como indisponível, mas as setas o pulam) e `tone="danger"` para ações destrutivas, com as cores de perigo.
- `DropdownMenu.Shortcut` mostra o atalho de teclado do item sem entrar no nome acessível dele. Ele não registra o atalho: quem trata as teclas é o projeto.
- Troca de lado quando não cabe na viewport, fica na camada do token `--mz-z-index-popover` (acima do Dialog, para funcionar dentro dele) e anima a entrada e a saída só com CSS, sem animação quando o usuário prefere reduzir movimento (ADR 0017).
