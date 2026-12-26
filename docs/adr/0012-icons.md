# 0012. Ícones com lucide-react

- Status: Substituído por [0018](0018-lucide-dependency.md)
- Data: 2026-12-26

## Decisão

- Os componentes aceitam **qualquer ícone** via props ou `children`. O MatZarpellon não inclui um conjunto de ícones próprio.
- O **`lucide-react`** é o conjunto padrão: usado na documentação, nos exemplos e internamente, onde um componente precisa de ícone (o "x" de fechar do Dialog, o "check" do Checkbox, a seta do Select).
- O `lucide-react` é **peer dependency opcional** do `@matzarpellon/ui`.

## Consequências

- Não há amarração a uma biblioteca de ícones. Um projeto pode usar outro conjunto em tudo, exceto nos poucos ícones internos do MatZarpellon.
