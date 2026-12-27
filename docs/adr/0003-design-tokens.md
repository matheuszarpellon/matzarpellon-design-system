# 0003. Design tokens: JSON DTCG, três camadas, prefixo `--mz-`

- Status: Aceito, ampliado por [0025](0025-component-tokens.md), [0028](0028-theme-shape-tokens.md) e [0029](0029-accent-colors.md)
- Data: 2026-12-26

## Contexto

Os tokens são a parte do design system que dá para compartilhar entre plataformas. Uma versão futura do MatZarpellon em Flutter/Dart está prevista. Os componentes não podem ser compartilhados com ela, mas os tokens podem. O sistema também precisa ser neutro e tematizável por projeto, com modos claro e escuro.

## Decisão

1. **Formato da fonte:** os tokens são escritos em JSON no formato do [W3C Design Tokens (DTCG)](https://www.designtokens.org/) e compilados com o **Style Dictionary**.
   - Hoje: JSON → CSS custom properties + `@theme` do Tailwind 4.
   - No futuro: o mesmo JSON → Dart (`ThemeData` / `ColorScheme`).
2. **Três camadas:**
   - **Primitivo**: valores brutos, sem significado (`blue.500`, `space.4`).
   - **Semântico**: a intenção de uso, apontando para primitivos (`color.bg.surface`, `color.text.danger`, `color.action.primary`).
   - **Componente** (opcional): ajustes restritos a um componente (`button.radius`).
3. **Componentes só consomem tokens semânticos (ou de componente), nunca primitivos.** É isso que permite a um tema mudar a cara de tudo.
4. **Temas** sobrescrevem apenas tokens semânticos. Todo token semântico de cor tem valor claro e escuro desde a v1.
5. **Prefixo:** toda CSS custom property começa com `--mz-` (por exemplo `--mz-color-bg-surface`), para não colidir com o CSS do projeto. As utilities do Tailwind continuam curtas (`bg-surface`, `text-danger`).
6. Categorias de token na v1: cor, tipografia, espaçamento, raio, sombra, z-index e motion.

## Consequências

- O Style Dictionary adiciona uma etapa de build em `packages/tokens`, mas evita reescrever todos os valores quando o Flutter chegar.
- O contraste entre pares semânticos de texto e superfície pode ser validado no build ([0010](0010-accessibility-and-testing.md)).
- Um projeto personaliza o MatZarpellon sobrescrevendo as variáveis semânticas `--mz-*`, por exemplo:

  ```css
  [data-theme="store"] { --mz-color-action-primary: #7c3aed; }
  ```
