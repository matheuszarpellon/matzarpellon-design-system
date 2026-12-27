---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": minor
---

Correção: `Input`, `NativeSelect`, `Select.Trigger` e `Combobox.Input` sem a prop `size` ficavam sem altura (o `<Input />` saía com uns 23px a 26px), porque o tamanho padrão `md` não chegava às classes de altura e de texto compartilhadas dos controles. Agora, sem `size`, eles têm o tamanho `md`, como diz a documentação: 40px de altura, o texto e o espaçamento do `md`. Quem usava esses controles sem `size` vê o campo mudar de altura e de texto: essa é a correção esperada, e o visual passa a ser o mesmo do `size="md"`. O `Textarea`, o `Checkbox`, o `Radio` e o `Switch` não mudam.

Novos tokens dos campos, que não mudam nada enquanto o tema não os define:

- peso por tipo de campo, opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)), lidos com `--mz-control-font-weight` como reserva: `--mz-control-input-font-weight` (`Input`), `--mz-control-date-font-weight` (`Input` de data e hora, com reserva no peso do `Input`), `--mz-control-textarea-font-weight`, `--mz-control-select-font-weight` (`NativeSelect` e gatilho do `Select`; o `pill` continua médio) e `--mz-control-combobox-font-weight`;
- `--mz-control-placeholder-color`, opcional, com reserva `var(--mz-color-fg-muted)`: cor do placeholder do `Input`, do `Textarea`, do `Combobox` e do gatilho do `Select`;
- `--mz-control-shadow`, declarado e transparente: sombra da caixa do `Input`, do `Textarea`, do `NativeSelect`, do gatilho do `Select` e do `Combobox`.

O guia de Tema explica como mudar as medidas dos campos a partir de uma largura de tela (o `md:` do Tailwind), no `:root` ou numa classe de um grupo de campos.
