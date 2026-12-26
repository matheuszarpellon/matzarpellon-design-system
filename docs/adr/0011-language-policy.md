# 0011. Inglês no código, português na documentação

- Status: Aceito
- Data: 2026-12-26

## Contexto

Os projetos anteriores do autor misturaram português no código. O autor quer padronizar o **código** em inglês, mas manter a **documentação** em português, que é a língua nativa dele.

## Decisão

**Em inglês** (tudo que é código ou faz parte da API):

- identificadores, nomes de arquivos de código, props, nomes de tokens e de variantes
- comentários e JSDoc no código
- **textos padrão dos componentes** (por exemplo, o rótulo de fechar do Dialog `"Close"` e o do Spinner `"Loading…"`)

**Em português** (tudo que é documentação):

- ADRs, `GLOSSARY.md`, `CLAUDE.md`, README
- páginas de documentação do Storybook (MDX, descrições de uso, o que fazer e o que evitar)
- changesets e changelog (o próprio autor é o principal leitor; se o sistema ganhar público externo, um novo ADR revê isso)
- descrições de PR
- mensagens de commit, no formato Conventional Commits: **tipo e escopo em inglês** (convenção de ferramenta), **descrição em português**. Exemplo: `feat(button): adiciona estado de carregamento`

**Por que comentários ficam em inglês:** o JSDoc aparece no autocomplete de quem usa os componentes, ao lado de props em inglês. Misturar idiomas na mesma linha é o que este ADR quer evitar. O "porquê" das decisões maiores fica nos ADRs, em português.

Termos técnicos consagrados (token, slot, headless, story, changeset) ficam em inglês mesmo dentro de textos em português.

Todo texto visível ou lido por leitor de tela pode ser **sobrescrito por prop**, para que projetos em outros idiomas (como pt-BR) localizem os componentes.

## Consequências

- O código segue a convenção do ecossistema React e npm.
- A documentação fica na língua em que o autor pensa e decide.
- Localização é responsabilidade do projeto, via props. A v1 não inclui runtime de i18n.
