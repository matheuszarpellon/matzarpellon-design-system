# 0007. Distribuição como pacotes públicos no npm

- Status: Aceito
- Data: 2026-12-26

## Contexto

Opções avaliadas: pacote versionado, registry de copiar e colar no estilo shadcn, ou os dois. Copiar o código-fonte faz cada projeto divergir com o tempo, e o objetivo é reaproveitar sem retrabalho. Registries privados (GitHub Packages) exigem token de autenticação em cada projeto, CI e deploy.

## Decisão

- Publicar **pacotes públicos no npm**, no escopo **`@matzarpellon`**:
  - `@matzarpellon/tokens`: tokens compilados (CSS e, no futuro, Dart), utilizáveis sem React.
  - `@matzarpellon/ui`: componentes React.
- **Só ESM**, build com **`tsdown`**, com declarações de tipo.
- **Entrega do CSS:** o `@matzarpellon/ui` inclui um `styles.css` com o `@theme` dos tokens e um `@source` apontando para os componentes compilados do pacote. O Tailwind do próprio projeto compila as classes:

  ```css
  @import "tailwindcss";
  @import "@matzarpellon/ui/styles.css";
  ```

- Componentes interativos levam `"use client"` no resultado do build.

## Consequências

- As correções chegam aos projetos numa atualização normal de dependência.
- Nenhum CSS pronto de componente é distribuído. Não há CSS duplicado, e os temas funcionam sobrescrevendo variáveis.
- O projeto pode usar as utilities de tokens do MatZarpellon (`bg-surface`) no próprio markup.
- Exige um token do npm, cadastrado pelo autor como secret no GitHub ([0016](0016-repository-ci-docs.md)).
