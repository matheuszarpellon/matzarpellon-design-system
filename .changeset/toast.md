---
"@matzarpellon/ui": minor
---

Adiciona o `Toast`, para mensagens curtas que aparecem e somem sozinhas.

- API imperativa, que funciona fora de componentes React: `toast.add({ tone, title, description, action, timeout })` devolve o id, `toast.update(id, …)` muda um toast aberto e `toast.dismiss(id?)` fecha um ou todos. O `toast` é o gerenciador padrão; `createToastManager()` cria outro, para um `Toaster` separado.
- O `<Toaster />` é montado uma vez perto da raiz do app e renderiza a pilha no canto inferior direito, na camada de z-index de toast, com a animação de fade do padrão de overlay (desligada com `prefers-reduced-motion`).
- Os mesmos tons e ícones do `Alert` (`info`, `success`, `warning`, `danger`). A região é uma região viva educada; `warning` e `danger` são anunciados de forma assertiva (a opção `priority` sobrescreve).
- Cada toast fecha sozinho depois do `timeout` (padrão 5000 ms, `0` desliga), e os timers pausam com o ponteiro em cima ou o foco do teclado dentro dos toasts. F6 leva o foco aos toasts e o devolve.
- Ação opcional (um `Button`, que fecha o toast depois do `onClick`) e botão de fechar (`IconButton`), ambos alcançáveis pelo teclado. Os textos padrão `"Close"` e `"Notifications"` são sobrescritos por `closeLabel` e `aria-label`.
- `className` estiliza a região que guarda os toasts, e `toastClassName` estiliza cada toast.
