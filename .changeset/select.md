---
"@matzarpellon/ui": minor
---

Adiciona o `Select`, para escolher uma opção de uma lista.

- Componente composto: `Select.Root`, `Select.Trigger` (com o visual do `Input`, nos tamanhos `sm`, `md` e `lg`, e um ícone de seta escondido do leitor de tela), `Select.Value` (o texto padrão "Select an option" pode ser trocado por `placeholder`), `Select.Content`, `Select.Item` (com um check na opção escolhida), `Select.Group`, `Select.GroupLabel` e `Select.Separator`.
- Passe `items` no `Select.Root` para o gatilho mostrar o rótulo da opção escolhida em vez do valor.
- Teclado: Enter, Espaço ou as setas abrem a lista, as setas navegam, digitar a inicial salta para a opção, Enter escolhe e Esc fecha, devolvendo o foco ao gatilho. Opções desabilitadas continuam alcançáveis pelas setas, mas não podem ser escolhidas.
- Dentro de um `Field.Root`, é anunciado com o rótulo, a descrição e o erro, e reflete `required`, `invalid` e `disabled`.
- Funciona controlado (`value` e `onValueChange`) e não controlado (`defaultValue`), e envia o valor num `form` nativo pelo `name`.
- Segue o padrão de overlay (ADR 0017): abre ao lado do gatilho e troca de lado quando não cabe na viewport (`alignItemWithTrigger` fica desligado por padrão), fica na camada do token `--mz-z-index-popover` (acima de um `Dialog`) e anima só com CSS, sem animação quando o usuário prefere reduzir movimento.
