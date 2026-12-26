# Changesets

Toda mudança que afeta quem usa o `@matzarpellon/tokens` ou o `@matzarpellon/ui` precisa de um changeset ([ADR 0009](../docs/adr/0009-versioning.md)).

```bash
pnpm changeset
```

O comando pergunta quais pacotes mudaram e qual o tipo de versão (patch, minor ou major), e cria um arquivo aqui. Escreva a descrição em português: ela vai para o changelog.

Enquanto os pacotes estiverem em `0.x`, uma quebra de API entra como **minor**.
