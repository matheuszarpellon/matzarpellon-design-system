---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": minor
---

Os campos ganham tokens de componente para o tema mudar a forma deles sem `className` (`Input`, `Textarea`, `NativeSelect`, o gatilho do `Select` e o `Combobox`). Os padrões reproduzem o visual de antes:

- `--mz-control-radius` (`var(--mz-radius-md)`);
- `--mz-control-height-sm`, `-md` e `-lg` (`calc(var(--mz-spacing-base) * 8)`, `* 10` e `* 12`, como `h-8`, `h-10` e `h-12`);
- `--mz-control-padding-x-sm`, `-md` e `-lg` (`* 2.5`, `* 3` e `* 4`, como `px-2.5`, `px-3` e `px-4`);
- `--mz-control-font-size-sm`, `-md` e `-lg` (`var(--mz-font-size-sm)`, `var(--mz-font-size-sm)` e `var(--mz-font-size-base)`), com a altura de linha do degrau de texto;
- `--mz-control-font-weight` (`inherit`: o valor continua com o peso do texto em volta);
- `--mz-control-adornment-color` (`var(--mz-color-fg-muted)`), a cor dos adornos do `Input` e do `Combobox` e da seta do `Select` e do `NativeSelect`.

Novidades opcionais:

- `Input` com `adornmentVariant="cell"`: o adorno vira uma célula na borda da caixa, com fundo `--mz-control-adornment-cell-bg` (`var(--mz-color-bg-muted)`), peso `--mz-control-adornment-cell-font-weight` (`var(--mz-font-weight-medium)`) e uma borda da espessura e da cor da caixa separando-o do valor. O padrão continua `inline`.
- `Input` com `clearable`: um botão no fim da caixa esvazia o valor (útil nas datas opcionais, que o seletor do iPhone não deixa apagar). Ele só aparece com valor, fora de desabilitado e só leitura, chama `onValueChange` com `""` e devolve o foco ao campo. O texto vem de `clearLabel` (padrão "Clear").
- `NativeSelect` com `nativeArrow`: o navegador desenha a própria seta, em vez do ícone.

Todos esses tokens, menos o `--mz-control-font-weight`, apontam para um token semântico, então são opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)): não vêm no `tokens.css`, e os campos os leem com o valor de antes como reserva, resolvida no próprio elemento. Assim, um tema numa classe de uma área que muda a grade, o raio `md`, o degrau de texto ou a cor `fg-muted` continua chegando aos campos. O `--mz-control-font-weight` (`inherit`) continua declarado.
