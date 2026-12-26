# 0001. Propósito e escopo

- Status: Aceito
- Data: 2026-12-26

## Contexto

Todo projeto novo acaba recriando os mesmos botões, inputs, dialogs e decisões de cor. Os projetos atuais (capivara-cosmica, meu-dinheirinho, mhwilds-db-brasil) resolveram isso cada um do seu jeito.

## Decisão

O MatZarpellon é um **design system genérico e independente**. O objetivo é economizar tempo nos projetos futuros, oferecendo componentes prontos, acessíveis e tematizáveis.

Ele **não** é feito para os projetos atuais. Eles podem ser refatorados para adotá-lo depois, mas as necessidades deles não guiam o design do sistema.

## Consequências

- A identidade visual é neutra. Cada projeto traz a própria marca por meio de um tema (ver [0003](0003-design-tokens.md)).
- Um componente entra no sistema quando é claramente genérico e reutilizável, e não porque um projeto precisa dele. UI específica de um projeto é montada dentro desse projeto, a partir de peças do MatZarpellon.
- O catálogo cresce puxado pelo uso real, e não pela vontade de ter um catálogo completo (ver [0015](0015-v1-scope.md)).
