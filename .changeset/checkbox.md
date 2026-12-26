---
"@matzarpellon/ui": minor
---

Adiciona o `Checkbox`.

- Estados marcado, desmarcado e misto (`indeterminate`, anunciado como "misto"), alternados com Espaço. O indicador (visto ou traço) é um SVG embutido, sem depender do `lucide-react`.
- Integra-se ao `Field`: envolvido por `Field.Label`, ganha nome acessível, descrição, e recebe `required`, `invalid` e `disabled` do `Field.Root`. Fora de um `Field`, nomeie com `aria-label`.
- Funciona controlado (`checked` + `onCheckedChange`) e não controlado (`defaultChecked`), e envia `value` (padrão `"on"`) sob `name` num `form` nativo quando marcado.
- Os estados hover, foco, inválido e desabilitado seguem a definição compartilhada dos controles de formulário. O hover dela não troca mais a borda de controles marcados.
- O `Field.Label` dá mais espaço entre o controle e o texto quando envolve um checkbox ou um switch.
