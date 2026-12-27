---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": minor
---

O `Dialog` e o `AlertDialog` ganham tokens de componente para recuo, espaço, sombra, largura e título, um painel sem padding, um rodapé empilhado e uma `Action` que não fecha sozinha (#79). Os valores padrão reproduzem o visual e o comportamento de antes: nada muda enquanto o tema não sobrescreve os tokens.

- Recuo e espaço: `--mz-dialog-padding-x` e `--mz-dialog-padding-y` (`calc(var(--mz-spacing-base) * 6)`, 24px) e `--mz-dialog-gap` (`calc(var(--mz-spacing-base) * 4)`, 16px). A gaveta (`mobile="sheet"`) tem `--mz-dialog-sheet-padding-top` e `--mz-dialog-sheet-padding-bottom` (24px, mais a área segura embaixo).
- Sombra: `--mz-dialog-shadow` (`var(--mz-shadow-lg)`).
- Raio da gaveta: `--mz-dialog-sheet-radius`, opcional ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)), sem valor no `tokens.css`. Arredonda os cantos de cima da gaveta só abaixo do `breakpoint`; sem valor, a gaveta continua com `--mz-dialog-radius`.
- Largura: `--mz-dialog-max-width-sm` (24rem), `--mz-dialog-max-width-md` (32rem) e `--mz-dialog-max-width-lg` (42rem), lidos pelos `size` do `Dialog` e do `AlertDialog`.
- Título: `--mz-dialog-title-font-size` (`var(--mz-font-size-lg)`) e `--mz-dialog-title-line-height` (`var(--mz-font-line-height-lg)`).
- `padding="none"` no `Dialog.Content`: tira o padding, o espaço entre as partes e as áreas seguras, para o conteúdo encostar nas bordas (uma faixa colorida no topo de uma janela de tela cheia, por exemplo).
- `layout="stacked"` no `Dialog.Footer` e no `AlertDialog.Footer`: botões um embaixo do outro, em largura cheia, na ordem em que foram escritos. O padrão continua `inline`.
- `closeOnClick={false}` no `AlertDialog.Action`: roda o `onClick` e não fecha, para a ação que espera uma requisição e mostra o erro. O padrão continua fechando.
- O `initialFocus` do `AlertDialog.Content` documenta o `true`, que leva o foco ao primeiro elemento focável em vez do Cancelar. O padrão continua o Cancelar.
- No build dos tokens, uma referência dentro de uma expressão (`calc({spacing.base} * 6)`) sai no CSS como `var(--mz-*)`, para o valor acompanhar o token de que é feito.
