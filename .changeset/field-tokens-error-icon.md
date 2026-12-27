---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": minor
---

`Field`: tamanho, entrelinha e peso do rótulo, da descrição e do erro por tokens de componente, e ícone opcional no erro (#78).

- `--mz-field-label-font-size`, `--mz-field-label-line-height` e `--mz-field-label-font-weight` (sem valor, `sm` e `medium`), e os mesmos três para `description` e `error` (sem valor, `sm` e `regular`).
- `--mz-field-gap` (sem valor, `calc(var(--mz-spacing-base) * 1.5)`, o `gap-1.5` de antes): o espaço entre as partes do `Field`.
- `--mz-field-label-description-gap` (sem valor, o mesmo): o espaço entre o rótulo e uma descrição logo depois dele. Com `0px`, a descrição fica colada no rótulo.
- `Field.Error` ganha a prop `icon`: um ícone antes da mensagem, escondido do leitor de tela. Sem a prop, nada muda.

Todos esses tokens apontam para um token semântico, então são opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)): não vêm no `tokens.css`, e o componente os lê com o valor de antes como reserva, resolvida no próprio elemento, então um tema numa classe de uma área que muda o semântico continua chegando a ele. Sem valor, nada muda: reproduzem o visual de antes.
