# 0014. Tipografia neutra e escala de espaçamento

- Status: Aceito, ampliado por [0026](0026-typography-2xs.md) e [0028](0028-theme-shape-tokens.md)
- Data: 2026-12-26

## Decisão

- **Fonte:** pilha `system-ui` por padrão, sem custo de carregamento. Cada projeto troca pelo token de fonte (`--mz-font-sans`).
- **Espaçamento:** grade com base de 4px.
- **Escala tipográfica:** cerca de 7 tamanhos, de `xs` a `3xl`, cada um com o line-height já embutido.

## Consequências

- O visual padrão é propositalmente simples. A personalidade da marca vem do tema de cada projeto.
