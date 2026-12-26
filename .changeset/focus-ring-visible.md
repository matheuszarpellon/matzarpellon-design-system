---
"@matzarpellon/ui": patch
---

Corrige o anel de foco invisível do `Button` e dos controles de formulário (`Input`, `Textarea`, `Checkbox`, `Switch`). No Tailwind 4, o `outline-none` também zera o estilo do contorno, então o foco só definia a largura e nenhum anel aparecia. Agora o foco define o contorno como sólido.
