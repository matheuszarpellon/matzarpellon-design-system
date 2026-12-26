# 0013. Animações só com CSS

- Status: Aceito
- Data: 2026-12-26

## Decisão

- Animações e transições usam **só CSS**, guiadas pelos atributos `data-*` de estado da Base UI (`data-starting-style`, `data-ending-style`, `data-open`…).
- Durações e curvas de easing são **tokens de motion** (`--mz-motion-duration-*`, `--mz-motion-easing-*`).
- Toda animação respeita **`prefers-reduced-motion`**.
- **Nenhuma biblioteca de animação** (como Framer Motion) entra como dependência.

## Consequências

- Bundle menor, sem custo de animação em runtime e com tempos consistentes entre os componentes.
