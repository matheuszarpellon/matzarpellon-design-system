# 0010. Meta de acessibilidade e estratégia de testes

- Status: Aceito
- Data: 2026-12-26

## Decisão

**Meta: WCAG 2.2 nível AA.**

- O **contraste** é validado nos pares de tokens semânticos (texto sobre superfície, nos modos claro e escuro), como parte do build ou dos testes dos tokens.
- **Storybook + Vitest (browser mode)**, pela integração do Storybook com o Vitest: cada story é um teste.
- O **`@storybook/addon-a11y` (axe)** roda em todas as stories e **falha o build** quando encontra violações.
- **Testes de interação** cobrem teclado e foco nos componentes interativos (Dialog, Select, DropdownMenu, Tabs etc.).
- **Sem teste de regressão visual na v1.** Reavaliar (Chromatic ou screenshots com Playwright) quando houver projetos reais usando o sistema.

## Consequências

- Escrever uma story também é escrever um teste. Componente sem story é componente sem teste.
- Regressões de acessibilidade são pegas no CI, e não em produção.
