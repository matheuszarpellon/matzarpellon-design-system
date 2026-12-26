---
"@matzarpellon/ui": minor
---

Adiciona o `Dialog`, uma janela modal sobre a Base UI.

- Componente composto: `Dialog.Root`, `Dialog.Trigger` (use `render` para envolver um `Button`), `Dialog.Content` (backdrop + painel, num portal), `Dialog.Header`, `Dialog.Title`, `Dialog.Description`, `Dialog.Footer` e `Dialog.Close`.
- `Dialog.Content` tem os tamanhos `sm`, `md` (padrão) e `lg`, que limitam a largura máxima do painel, e nunca passa da viewport.
- Ao abrir, o foco entra no Dialog e fica preso nele; ao fechar, volta ao gatilho. Esc, o clique no backdrop e o `Dialog.Close` fecham o Dialog. O título dá o nome acessível e a descrição, a descrição acessível.
- Funciona controlado (`open`/`onOpenChange`, com o motivo em `eventDetails.reason`) e não controlado (`defaultOpen`). `disablePointerDismissal` impede que o clique no backdrop feche.
- `Dialog.Close` é, por padrão, um `IconButton` com um X no canto, com o rótulo "Close", que a prop `label` troca. Com `render`, qualquer botão fecha o Dialog, como um "Cancelar" no `Dialog.Footer`.
- O painel fica na camada do token `--mz-z-index-modal` e o backdrop na do `--mz-z-index-overlay`. O backdrop usa o token `bg-scrim`, que escurece a página nos dois modos. Os dois aparecem e somem com a animação do padrão de overlay, sem animação quando o usuário prefere reduzir movimento.
