# 0027. Ampliação do escopo: navegação de app, barra de ações, seletor de mês e Progress empilhado

- Status: Aceito
- Data: 2026-12-26
- Amplia: [0015](0015-v1-scope.md)

## Contexto

O meu-dinheirinho, um app de finanças pessoais que usa o design system, escreveu à mão algumas partes que a [issue #48](https://github.com/matheuszarpellon/matzarpellon-design-system/issues/48) listou como candidatas a componente:

- a navegação principal: uma barra de abas fixa embaixo no celular e um menu lateral no computador;
- uma barra de ações presa ao rodapé dos formulários no celular;
- um seletor de mês com ‹ › e o nome do mês no meio, e um seletor em forma de pílula (de mês e de cartão) que abre uma lista;
- uma barra empilhada com o limite do cartão (parte fechada, aberta e parcelas futuras).

A issue sugeria esperar um segundo uso antes de levá-las ao catálogo. O autor decidiu não esperar: são padrões comuns em apps e, fora do sistema, cada projeto os reescreveria com estilo próprio. A **Sidebar** já estava na lista da v2 do [ADR 0015](0015-v1-scope.md).

## Decisão

O catálogo ganha:

- **Sidebar**: menu lateral de navegação para telas largas, composto (`Sidebar.Root`, grupos, itens com ícone e indicação da página atual por `aria-current="page"`). Sai da lista da v2.
- **BottomNav**: barra de navegação fixa no rodapé para telas estreitas, de três a cinco destinos com ícone e rótulo, área de toque de pelo menos 44px e respeito à área segura do aparelho. É navegação (links com `aria-current`), não abas (`role="tab"`).
- **ActionBar**: barra fixa no rodapé que guarda as ações de um formulário ou de uma tela, também com área segura.
- **MonthStepper**: troca o mês com dois botões (anterior e próximo) e mostra o mês no meio, formatado pelo `Intl` na língua de quem usa. Os rótulos dos botões são sobrescritos por props.
- **Variante em pílula do `Select`**: um gatilho arredondado e compacto, para filtros como "mês" ou "cartão". O comportamento continua o do `Select`.
- **Progress empilhado**: o `Progress` aceita vários segmentos, cada um com valor, cor (um tom semântico) e rótulo, para mostrar partes de um mesmo total. A API atual, de um valor só, não muda.

Todos seguem os ADRs [0005](0005-headless-base-ui.md), [0006](0006-component-api.md) e [0010](0010-accessibility-and-testing.md). A troca entre Sidebar e BottomNav conforme a largura da tela fica com quem usa: os componentes não escondem a si mesmos.

## Consequências

- O meu-dinheirinho pode trocar as próprias versões pelas do design system.
- As listas da v2 do ADR 0015 passam a ser só DatePicker.
- Novos componentes fora das listas dos ADRs 0015, 0019, 0020, 0021, 0022, 0023, 0024 e 0027 continuam precisando do acordo do autor.
