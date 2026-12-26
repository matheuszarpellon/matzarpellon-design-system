---
"@matzarpellon/ui": minor
---

Adiciona o **NativeSelect** ([ADR 0024](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0024-scope-extension-native-select-input-adornments-file-input.md)): um select sobre o `<select>` do navegador, que abre o seletor do sistema (mais fácil de usar no celular). Tem a aparência, os tamanhos (`sm`, `md`, `lg`) e os estados do `Input` (foco, inválido, desabilitado), com uma seta que não recebe cliques e pode ser trocada pela prop `icon`. Dentro de um `Field.Root`, o rótulo, a descrição, o erro e o `aria-invalid` se ligam sozinhos. Aceita `<option>` e `<optgroup>` como filhos e os atributos do `<select>` nativo, funciona controlado (`value` + `onValueChange`) ou não controlado (`defaultValue`) e, no modo escuro, a lista nativa acompanha o tema. Não substitui o `Select`, que continua sendo o controle com lista própria.
