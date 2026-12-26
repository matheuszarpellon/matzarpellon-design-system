# 0018. lucide-react como dependência do ui

- Status: Aceito
- Data: 2026-12-26
- Substitui: [0012](0012-icons.md)

## Contexto

O [ADR 0012](0012-icons.md) definiu o `lucide-react` como peer dependency opcional e, ao mesmo tempo, como fonte dos ícones internos dos componentes (o "x" do Dialog e do Toast, o "check" do Checkbox e do Select, a seta do Select, o ícone de link externo e os ícones dos tons do Alert).

As duas coisas não combinam. O primeiro release (`0.1.0`), instalado num projeto limpo seguindo o guia, falhou no build: sem o `lucide-react` instalado, o bundler não encontra os ícones que os componentes importam.

## Decisão

- O `lucide-react` passa a ser **dependência** (`dependencies`) do `@matzarpellon/ui`, e deixa de ser peer dependency.
- Os componentes continuam aceitando **qualquer ícone** via props ou `children`. O MatZarpellon não inclui um conjunto de ícones próprio.
- O `lucide-react` continua sendo o conjunto padrão da documentação, dos exemplos e dos ícones internos.

## Consequências

- Quem instala o `@matzarpellon/ui` não precisa instalar mais nada para os componentes funcionarem.
- O tree-shaking mantém no bundle só os ícones que os componentes usam.
- Se o projeto também usar o `lucide-react` numa versão compatível, o gerenciador de pacotes reaproveita a mesma instalação. Numa versão incompatível, as duas convivem.
- Um projeto que use outro conjunto de ícones ainda carrega os poucos ícones internos do Lucide.
