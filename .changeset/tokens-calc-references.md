---
"@matzarpellon/tokens": patch
---

Uma referência dentro de uma expressão (`calc({spacing.base} * 4)`) passa a sair como `var()` no `tokens.css` (`calc(var(--mz-spacing-base) * 4)`), então os tokens de recuo e espaço acompanham um tema que muda a unidade da grade.
