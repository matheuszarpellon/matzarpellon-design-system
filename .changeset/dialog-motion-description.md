---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": minor
---

`Dialog` e `AlertDialog`: duração da animação e tamanho, entrelinha e cor da descrição por token (#108).

- Token opcional `--mz-dialog-motion-duration` (reserva `--mz-motion-duration-normal`, 200ms, como antes) na animação de entrada e saída do painel e do fundo. `0ms` desliga a animação; com `prefers-reduced-motion` ela continua desligada, qualquer que seja o valor.
- Tokens opcionais `--mz-dialog-description-font-size`, `--mz-dialog-description-line-height` e `--mz-dialog-description-color` (reservas `--mz-font-size-sm`, `--mz-font-line-height-sm` e `--mz-color-fg-muted`, o `text-sm text-fg-muted` de antes) no `Dialog.Description` e no `AlertDialog.Description`.
- O guia de Tema mostra como mudar os tokens do `Dialog` a partir do `md` numa janela só (uma classe no `Dialog.Content` com a media query) e explica a fração de pixel que uma entrelinha em proporção (`1.1` num título de 28px dá 30,8px) deixa na altura da janela. Sem tema, a altura continua um número inteiro de pixels.
