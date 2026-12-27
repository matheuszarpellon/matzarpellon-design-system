---
"@matzarpellon/ui": minor
---

Adiciona o `ErrorSummary`, o resumo dos erros de um formulário mostrado no topo depois de um envio que falhou. É composto: `ErrorSummary.Root`, `ErrorSummary.Title` (com o texto padrão "There is a problem"), `ErrorSummary.Description`, `ErrorSummary.List` e `ErrorSummary.Item`. Ao aparecer, o resumo recebe o foco e o leitor de tela lê o título (`focusOnMount`, ligado por padrão); para mover o foco de novo a cada envio, remonte-o com uma `key` nova. Cada `ErrorSummary.Item` recebe o `id` do controle (`targetId`) e, ao ser clicado, mostra o rótulo e põe o foco no campo, sem mudar a URL. Funciona com os controles dentro de um `Field`.
