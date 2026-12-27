---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": minor
---

O `Dialog` e o `AlertDialog` ganham tokens de componente para recuo, espaço, sombra, largura e título, um painel sem padding, um rodapé empilhado e uma `Action` que não fecha sozinha (#79). Os valores padrão reproduzem o visual e o comportamento de antes: nada muda enquanto o tema não sobrescreve os tokens.

- Recuo e espaço: os opcionais `--mz-dialog-padding-x` e `--mz-dialog-padding-y` (`calc(var(--mz-spacing-base) * 6)`, 24px) e `--mz-dialog-gap` (`calc(var(--mz-spacing-base) * 4)`, 16px). A gaveta (`mobile="sheet"`) tem `--mz-dialog-sheet-padding-top` e `--mz-dialog-sheet-padding-bottom` (24px, mais a área segura embaixo).
- Sombra: `--mz-dialog-shadow`, opcional (sem valor, `var(--mz-shadow-lg)`).
- Raio da gaveta: `--mz-dialog-sheet-radius`, opcional ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)), sem valor no `tokens.css`. Arredonda os cantos de cima da gaveta só abaixo do `breakpoint`; sem valor, a gaveta continua com `--mz-dialog-radius`.
- Largura: `--mz-dialog-max-width-sm` (24rem), `--mz-dialog-max-width-md` (32rem) e `--mz-dialog-max-width-lg` (42rem), lidos pelos `size` do `Dialog` e do `AlertDialog`.
- Título: os opcionais `--mz-dialog-title-font-size` (sem valor, `var(--mz-font-size-lg)`) e `--mz-dialog-title-line-height` (sem valor, `var(--mz-font-line-height-lg)`).
- Os tokens de recuo, espaço, sombra e título apontam para um token semântico, então são opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)): não vêm no `tokens.css`, e o `Dialog` e o `AlertDialog` os leem com o valor de antes como reserva, resolvida no próprio painel. Assim, um tema numa classe de uma área que muda a grade, a sombra `lg` ou o degrau de texto `lg` continua chegando à janela. As larguras, com valores em `rem`, são declaradas.
- `padding="none"` no `Dialog.Content`: tira o padding, o espaço entre as partes e as áreas seguras, para o conteúdo encostar nas bordas (uma faixa colorida no topo de uma janela de tela cheia, por exemplo).
- `layout="stacked"` no `Dialog.Footer` e no `AlertDialog.Footer`: botões um embaixo do outro, em largura cheia, na ordem em que foram escritos. O padrão continua `inline`.
- `closeOnClick={false}` no `AlertDialog.Action`: roda o `onClick` e não fecha, para a ação que espera uma requisição e mostra o erro. O padrão continua fechando.
- O `initialFocus` do `AlertDialog.Content` documenta o `true`, que leva o foco ao primeiro elemento focável em vez do Cancelar. O padrão continua o Cancelar.
