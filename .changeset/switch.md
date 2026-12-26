---
"@matzarpellon/ui": minor
---

Adiciona o `Switch`, para ligar e desligar uma configuração com efeito imediato (para escolhas que só valem ao enviar o formulário, use o `Checkbox`).

- Anunciado como switch e alternado com Espaço.
- Integra-se ao `Field` como o `Checkbox`: envolvido por `Field.Label`, recebe nome, descrição, `required`, `invalid` e `disabled`.
- Funciona controlado (`checked` + `onCheckedChange`) e não controlado (`defaultChecked`), e envia `value` (padrão `"on"`) sob `name` num `form` nativo quando ligado.
- O movimento do botão usa os tokens de motion e respeita `prefers-reduced-motion`.
