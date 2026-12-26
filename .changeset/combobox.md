---
"@matzarpellon/ui": minor
---

Adiciona o **Combobox** ([ADR 0023](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0023-combobox.md)): um campo de texto com sugestões que abrem enquanto se digita, construído sobre o Autocomplete da Base UI. Serve para buscas que levam ao resultado escolhido: quem usa pode carregar e filtrar os itens por conta própria (`filter={null}`), controlar o texto e reagir à escolha com `onItemSelect`, sem guardar valor. Os itens aceitam conteúdo livre (`ItemText` e `ItemDescription` para duas linhas), `Status` e `Empty` anunciam carregando, erro, contagem e "nenhum resultado" a leitores de tela, e o campo tem a aparência do `Input`, com um tamanho `xl` para buscas de destaque. Todos os textos vêm de quem usa.
