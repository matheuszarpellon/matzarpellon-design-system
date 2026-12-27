# 0024. NativeSelect, largura automática do Input e FileInput

- Status: Aceito
- Data: 2026-12-26
- Amplia: [0015](0015-v1-scope.md)

## Contexto

O meu-dinheirinho, app de controle financeiro em Next.js, passou a usar o design system e ficou com três controles de formulário escritos à mão, fora dos tokens:

- **selects** de categoria, cartão e forma de pagamento. O `Select` abre uma lista própria, e no celular o app prefere o `<select>` nativo, que abre o seletor do sistema ([#44](https://github.com/matheuszarpellon/matzarpellon-design-system/issues/44));
- o **campo de valor**, com "R$" na frente, fonte grande e largura que acompanha o número digitado ([#45](https://github.com/matheuszarpellon/matzarpellon-design-system/issues/45));
- a **escolha de arquivo** da importação de fatura: um rótulo com cara de botão em volta de um `<input type="file">` escondido ([#46](https://github.com/matheuszarpellon/matzarpellon-design-system/issues/46)).

Como prevê o [ADR 0001](0001-purpose-and-scope.md), o uso real traz esses controles para o catálogo. O autor aprovou os três.

## Decisão

- **NativeSelect**: componente simples em HTML puro sobre o `<select>` nativo, com o visual do `Input` (altura, borda, raio, foco, estado inválido, desabilitado), um ícone de seta que não recebe cliques e os mesmos tamanhos do `Input`. Integra-se ao `Field` como o `Input`: rótulo, descrição, erro e `aria-invalid` ligados sem ids escritos à mão. Não substitui o `Select`: o `Select` continua sendo o controle com lista própria (opções ricas, estilização total), e o NativeSelect serve quando o seletor do sistema é melhor, como no celular.
- **Adornos do Input**: em vez de um componente de moeda, usa-se o `Input`, que já aceita conteúdo antes e depois do texto (`startAdornment` e `endAdornment`, como "R$" ou "kg"). Ele ganha a opção de largura automática, que acompanha o conteúdo (`autoWidth`, com `field-sizing: content` e largura mínima), e a documentação de como ligar o adorno ao valor para leitores de tela. Formatar e interpretar números fica com quem usa.
- **FileInput**: componente que esconde o `<input type="file">` de forma acessível e mostra um gatilho com cara de botão (reusando as classes do `Button`), com foco visível, estado desabilitado e o nome do arquivo escolhido, que pode ser omitido. Aceita `accept`, `multiple` e os atributos do input nativo, e integra-se ao `Field`. Todo texto padrão ("Choose file", "No file chosen") pode ser trocado por prop.

## Consequências

- Arrastar e soltar arquivos, prévia de imagem e barra de progresso de envio ficam fora do FileInput. Se virarem necessidade, pedem um novo ADR.
- Um campo de moeda com máscara enquanto se digita também fica fora: os adornos do Input cobrem o visual, e a máscara fica com quem usa.
- Novos componentes fora das listas dos ADRs 0015, 0019, 0020, 0021, 0022, 0023 e 0024 continuam precisando do acordo do autor.
