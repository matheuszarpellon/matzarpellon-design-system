# Glossário

Vocabulário comum do design system MatZarpellon. Use estes termos exatamente assim no código, na documentação e nas conversas. Os termos ficam em inglês porque é assim que aparecem no código. As definições ficam em português.

## Tokens

- **Design token**: uma decisão de design com nome (uma cor, um tamanho, uma duração) guardada como dado. Fonte da verdade: JSON DTCG em `packages/tokens`.
- **DTCG**: o formato do W3C Design Tokens Community Group (`$value`, `$type`, `$description`) usado nos arquivos-fonte dos tokens.
- **Style Dictionary**: a ferramenta de build que transforma o JSON DTCG nas saídas de cada plataforma (CSS hoje, Dart no futuro).
- **Primitive token** (token primitivo): camada 1. Um valor bruto, sem significado (`color.blue.500`, `space.4`). Os componentes nunca usam diretamente.
- **Semantic token** (token semântico): camada 2. Um token nomeado pela intenção de uso, que aponta para um primitivo (`color.bg.surface`, `color.text.danger`, `color.action.primary`). É a camada que os componentes consomem e que os temas sobrescrevem.
- **Component token** (token de componente): camada 3, opcional. Um token restrito a um componente (`card.border-color`, ou `--mz-card-border-color` no CSS), que por padrão aponta para um token semântico. Existe só quando um tema precisa mudar um componente sem mudar o token semântico ([ADR 0025](docs/adr/0025-component-tokens.md)).
- **Alias / reference**: um token cujo valor aponta para outro token (`{color.blue.500}`) em vez de ter um valor bruto.
- **Prefixo `--mz-`**: o prefixo de toda CSS custom property do MatZarpellon (`--mz-color-bg-surface`), que evita colisão com o CSS do projeto.
- **Theme** (tema): um conjunto de sobrescritas de tokens semânticos (e, quando preciso, de tokens de componente) que dá a um projeto a própria marca (cores, raio, fonte). Temas nunca mexem em primitivos nem no código dos componentes.
- **Color mode** (modo de cor): claro ou escuro. Todo token semântico de cor tem um valor para cada modo.

## Componentes

- **Headless**: um componente que oferece comportamento e acessibilidade, mas nenhum estilo. O MatZarpellon usa a Base UI como camada headless.
- **Base UI**: `@base-ui/react`, a biblioteca headless por trás dos componentes interativos do MatZarpellon.
- **Variant** (variante): uma alternativa visual tipada e nomeada de um componente (`variant="primary"`, `size="sm"`), definida com `tailwind-variants`.
- **Slot**: uma parte nomeada de um componente com várias partes, estilizada de forma independente dentro da mesma definição de variantes (por exemplo, `header`, `body` e `footer` de um Card).
- **Compound component** (componente composto): um componente exposto como partes com namespace, montadas por quem usa (`Dialog.Root`, `Dialog.Trigger`, `Dialog.Content`).
- **Prop `render`**: o mecanismo de polimorfismo. Troca o elemento renderizado pelo componente, mantendo o comportamento, a semântica e o estilo (`<Dialog.Trigger render={<Button>Open</Button>} />`).
- **Data attribute state** (estado em data attribute): atributos `data-*` (`data-open`, `data-disabled`) que a Base UI aplica para expor o estado, usados em estilo e animação.
- **Overlay**: um componente que aparece por cima da página, num portal (Tooltip, Popover, Dialog, AlertDialog, Drawer, DropdownMenu, Select, Combobox, Toast). Todos seguem o mesmo padrão de camada, animação e posicionamento, definido em `components/overlay/overlay.ts` ([ADR 0017](docs/adr/0017-overlay-pattern.md)).
- **Adornment** (adorno): ícone ou texto curto dentro da caixa de um campo, antes ou depois do valor (`startAdornment` e `endAdornment` do `Input`), como uma lupa, "R$" ou "kg". Não faz parte do valor nem do nome acessível; quando dá sentido ao valor, a unidade vai no rótulo ou o adorno é ligado ao campo por `aria-describedby`.
- **Host project** (projeto consumidor): qualquer aplicação que instala e usa os pacotes do MatZarpellon.

## Processo

- **ADR**: Architecture Decision Record (registro de decisão de arquitetura), em `docs/adr/`. Uma decisão estrutural por arquivo. Um ADR é substituído por outro, nunca apagado.
- **Changeset**: um arquivo pequeno que descreve uma mudança e o tipo de versão que ela gera. O Changesets junta esses arquivos em versões e changelogs.
- **Deprecation** (depreciação): marcar uma API como programada para remoção (JSDoc `@deprecated` + aviso só em desenvolvimento) numa versão minor, antes de removê-la na major seguinte.
- **Story**: um exemplo de um estado de componente no Storybook. Toda story também é um teste (renderização, acessibilidade e interações).
