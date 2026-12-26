# 0005. Base UI como camada headless

- Status: Aceito
- Data: 2026-12-26

## Contexto

Componentes interativos (Dialog, Select, Tooltip, Tabs, Menu…) precisam de gestão de foco, navegação por teclado, ARIA, portais e posicionamento. Escrever isso do zero é o erro clássico de design systems caseiros. Opções avaliadas: do zero, Base UI, React Aria e Radix Primitives.

## Decisão

Usar a **Base UI** (`@base-ui/react`) como camada de comportamento sem estilo dos componentes interativos. Componentes simples (Button, Badge, Card, Spinner…) são elementos HTML puros.

## Consequências

- O comportamento acessível vem de uma biblioteca bem mantida. O MatZarpellon se concentra em estilo, API e tokens.
- Os ganchos de estilo vêm dos atributos `data-*` de estado da Base UI (`data-open`, `data-disabled`…), que o Tailwind estiliza diretamente.
- A prop `render` da Base UI vira o mecanismo de polimorfismo do MatZarpellon ([0006](0006-component-api.md)).
- A Base UI é dependência de runtime do `@matzarpellon/ui`.
