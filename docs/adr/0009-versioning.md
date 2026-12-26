# 0009. Versionamento e política de depreciação

- Status: Aceito
- Data: 2026-12-26

## Decisão

- **Versionamento semântico** gerenciado com **Changesets**. Toda mudança que afeta quem usa o sistema vem com um changeset e aparece no changelog.
- Começar em **`0.x`**. Enquanto estiver em `0.x`, uma versão minor pode quebrar a API, sempre com registro no changelog.
- Lançar a **`1.0`** só depois que o MatZarpellon rodar em pelo menos um projeto real.
- A partir da `1.0`, semver estrito:
  1. Depreciar numa versão **minor** (JSDoc `@deprecated` + aviso no console só em desenvolvimento, indicando o substituto).
  2. Remover na **major seguinte**.

## Consequências

- Iterar no começo continua barato. A estabilidade só é prometida depois que a API foi validada em uso.
