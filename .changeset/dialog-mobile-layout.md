---
"@matzarpellon/ui": minor
---

`Dialog.Content` ganha as props `mobile` e `breakpoint`. Com `mobile="sheet"`, o Dialog vira uma gaveta inferior abaixo do `breakpoint` (presa ao rodapé, na largura toda, sobe da borda de baixo e respeita a área segura do aparelho); com `mobile="fullscreen"`, ocupa a tela inteira. Acima do `breakpoint` (`sm`, `md` ou `lg`; padrão `sm`) continua a janela central. Só o CSS muda: o conteúdo, o foco preso, o Esc e o fundo são os mesmos, sem trocar entre `Drawer` e `Dialog`. O padrão `mobile="dialog"` não muda nada para quem já usa o Dialog. Novos tipos exportados: `DialogMobileLayout` e `DialogBreakpoint`.
