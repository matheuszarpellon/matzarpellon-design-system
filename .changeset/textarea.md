---
"@matzarpellon/ui": minor
---

Adiciona o `Textarea`, para textos longos.

- Tem o mesmo visual e os mesmos estados do `Input` (hover, foco, inválido, desabilitado e somente leitura), reaproveitando a definição compartilhada dos controles de formulário.
- Dentro de um `Field.Root`, é anunciado com rótulo, descrição e erro, e herda `required`, `invalid` e `disabled`.
- Tamanhos `sm`, `md` e `lg`, que mudam o texto e o espaçamento interno. A altura inicial vem de `rows` (3 por padrão) e o usuário pode redimensionar na vertical.
- Funciona controlado (`value` e `onValueChange`) e não controlado (`defaultValue`) e envia o valor num `form` nativo.
