# 0030. Ampliação do escopo: EmptyState e ErrorSummary

- Status: Aceito
- Data: 2026-12-27
- Amplia: [0015](0015-v1-scope.md)

## Contexto

A Capivara Cósmica, um catálogo de produtos com painel de administração, vai trocar os próprios componentes pelos do design system ([issue #53](https://github.com/matheuszarpellon/matzarpellon-design-system/issues/53)). A varredura achou dois blocos que ela monta à mão e que não existem no catálogo:

- **Estado vazio** ([issue #65](https://github.com/matheuszarpellon/matzarpellon-design-system/issues/65)): ilustração, título, texto e uma ação, como o "Nada por aqui nesta galáxia" do catálogo (com "Limpar busca e filtros") e a lista vazia do painel.
- **Resumo de erros do formulário** ([issue #66](https://github.com/matheuszarpellon/matzarpellon-design-system/issues/66)): ao salvar com erros, o formulário de produto mostra no topo um resumo ("Faltam 2 campos obrigatórios") com um link para cada campo com erro, e o foco vai para o resumo. O `Field` cuida do erro de cada campo, mas não há o resumo.

Os dois são padrões comuns: quase todo app tem listas que podem ficar vazias, e o resumo de erros é o padrão recomendado para formulários longos (GOV.UK Design System, critério 3.3.1 da WCAG). Fora do sistema, cada projeto os reescreveria com estilo e acessibilidade próprios. O autor aprovou levá-los ao catálogo.

## Decisão

O catálogo ganha:

- **EmptyState**: o bloco que ocupa o lugar de um conteúdo que não existe (uma lista sem itens, uma busca sem resultado). Componente composto em HTML puro, sem Base UI: área de mídia para um ícone ou uma ilustração, título, descrição e ações, todas opcionais. Tem uma variante com borda tracejada, para quando o vazio ocupa a área de uma lista ou de um envio de arquivos. Não é região viva: quem troca a lista pelo estado vazio depois de uma busca decide se anuncia a troca.
- **ErrorSummary**: o resumo dos erros de um formulário, mostrado no topo depois de um envio que falhou. Componente composto: título, descrição opcional e uma lista de links, cada um levando o foco ao campo com erro. Ao aparecer, o resumo recebe o foco por programa, como recomenda o GOV.UK: o foco leva quem usa teclado e quem usa leitor de tela ao mesmo lugar, e o leitor lê o título, que dá nome ao resumo (um `role="group"`). Ele não é `role="alert"` por padrão: o alerta não move o foco de quem usa teclado, e junto com o foco faria o leitor anunciar o resumo duas vezes (o GOV.UK aceita essa repetição; aqui se prefere a leitura única). Quem mostra o resumo sem mover o foco, por exemplo um resumo que muda enquanto a pessoa digita, desliga o foco e passa `role="alert"`. Os links tiram o foco do resumo e o põem no campo, sem mudar a URL. Os textos vêm todos de quem usa; só o título tem um texto padrão em inglês, sobrescrito pelo conteúdo.

O ErrorSummary não valida nada nem lê o estado dos `Field`: quem usa monta a lista com os erros que já mostra em cada `Field.Error`, e liga cada link ao campo pelo `id` do controle.

Os dois seguem os ADRs [0005](0005-headless-base-ui.md), [0006](0006-component-api.md), [0010](0010-accessibility-and-testing.md) e [0011](0011-language-policy.md).

## Consequências

- A Capivara Cósmica pode trocar o próprio estado vazio e o próprio resumo de erros pelos do design system.
- O ErrorSummary depende de cada controle ter um `id` conhecido. Os controles do sistema aceitam `id` também dentro de um `Field`.
- Novos componentes fora das listas dos ADRs 0015, 0019, 0020, 0021, 0022, 0023, 0024, 0027, 0030 e 0031 continuam precisando do acordo do autor.
