---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": minor
---

`Field`: tamanho, entrelinha e peso do rótulo, da descrição e do erro por tokens de componente, e ícone opcional no erro (#78).

- `--mz-field-label-font-size`, `--mz-field-label-line-height` e `--mz-field-label-font-weight` (padrão `sm` e `medium`), e os mesmos três para `description` e `error` (padrão `sm` e `regular`).
- `--mz-field-gap` (padrão `calc(var(--mz-spacing-base) * 1.5)`, o `gap-1.5` de antes): o espaço entre as partes do `Field`.
- `--mz-field-label-description-gap` (mesmo padrão): o espaço entre o rótulo e uma descrição logo depois dele. Com `0px`, a descrição fica colada no rótulo.
- `Field.Error` ganha a prop `icon`: um ícone antes da mensagem, escondido do leitor de tela. Sem a prop, nada muda.

Os valores padrão reproduzem o visual de antes.
