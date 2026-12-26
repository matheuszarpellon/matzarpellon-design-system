# 0008. Estrutura do monorepo pnpm

- Status: Aceito
- Data: 2026-12-26

## Decisão

Um monorepo com **pnpm workspace**:

```
packages/
  tokens/   → JSON DTCG + build com Style Dictionary → @matzarpellon/tokens
  ui/       → componentes React → @matzarpellon/ui (depende de tokens)
apps/
  docs/     → Storybook: vitrine, playground e execução dos testes
docs/
  adr/      → estes registros
```

## Consequências

- A direção das dependências fica explícita: `ui` → `tokens`, `docs` → `ui`. O `tokens` não depende de nada interno.
- Um projeto pode adotar só os tokens (por exemplo, uma landing page sem React).
- Um futuro pacote Flutter pode entrar em `packages/`, reaproveitando o `tokens`.
