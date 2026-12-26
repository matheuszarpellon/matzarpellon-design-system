---
"@matzarpellon/ui": minor
---

`Input` ganha a opção `autoWidth` ([ADR 0024](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0024-scope-extension-native-select-input-adornments-file-input.md)): a caixa abraça o conteúdo e o campo cresce com o valor digitado (`field-sizing: content`), a partir de uma largura mínima, o que serve para um valor em destaque com fonte grande, como um campo de valor em reais. Navegadores sem `field-sizing` mostram uma largura fixa de cerca de dez caracteres.

Os adornos (`startAdornment` e `endAdornment`) agora levam `aria-disabled` quando o campo está desabilitado, para que o texto esmaecido de um adorno como "R$" não seja apontado como falta de contraste pelo axe. A documentação explica como ligar um adorno que dá sentido ao valor a leitores de tela: com a unidade no rótulo ou com `aria-describedby` apontando para o adorno. Quem usa o `Input` sem as props novas não vê mudança.
