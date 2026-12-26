# 0016. Repositório, CI e documentação publicada

- Status: Aceito
- Data: 2026-12-26

## Decisão

- **Repositório público no GitHub**: `matzarpellon-design-system`.
- **GitHub Actions** em todo pull request: lint, typecheck, testes (incluindo acessibilidade) e build.
- A **release** é automatizada com a GitHub Action do Changesets: quando changesets entram na `main`, ela abre um PR de release, e o merge desse PR publica no npm.
- O **Storybook** é publicado no **GitHub Pages** como documentação viva.
- O token de publicação do npm é criado e cadastrado como secret no GitHub **pelo autor**. Nenhum agente manipula esse token.
- **Nenhum `git push`, de nenhum tipo, sem aprovação explícita do autor, a cada vez.**

## Consequências

- A `main` está sempre pronta para release. A publicação é reproduzível e não depende de uma máquina local.
