---
"@matzarpellon/ui": minor
---

Adiciona o `Radio`, para escolhas exclusivas, sempre dentro de um grupo.

- É composto: `Radio.Group` (o grupo, com papel `radiogroup`), `Radio.GroupLabel` (o rótulo visível, que dá nome ao grupo) e `Radio.Item` (uma opção, nomeada pelo próprio texto). Clicar no texto da opção a seleciona.
- Tab entra no grupo, na opção selecionada, e as setas movem a seleção entre as opções, pulando as desabilitadas.
- Integra-se ao `Field`: dentro de um `Field.Root`, o grupo é descrito por `Field.Description` e `Field.Error` e recebe `required` (com o indicador no `Radio.GroupLabel`), `invalid` e `disabled`. Fora de um `Field`, nomeie o grupo com `aria-label`.
- Funciona controlado (`value` + `onValueChange`) e não controlado (`defaultValue`), e envia o `value` da opção selecionada sob `name` num `form` nativo.
- Desabilita o grupo inteiro (`disabled` no `Radio.Group` ou no `Field.Root`) ou só uma opção (`disabled` no `Radio.Item`). Os estados hover, foco, inválido e desabilitado seguem a definição compartilhada dos controles de formulário.
